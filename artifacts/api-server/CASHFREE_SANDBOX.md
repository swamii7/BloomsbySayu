# BloomsbySayu — Cashfree sandbox integration

## Safety defaults

- The backend is hard-pinned to `https://sandbox.cashfree.com/pg`.
- The storefront checkout is **disabled by default**. Do not set `VITE_CASHFREE_CHECKOUT_ENABLED=true` until the sandbox scenarios below have been executed and reviewed.
- Do not add live credentials, a production base URL, or a provider switch without the owner's explicit approval.
- `CASHFREE_SECRET_KEY` is read only by the API server. Never prefix it with `VITE_`.

## API server environment

Configure these variables in the API server's secret manager:

```env
CASHFREE_APP_ID=your_sandbox_app_id
CASHFREE_SECRET_KEY=your_sandbox_secret_key
DATABASE_URL=postgresql://...
STOREFRONT_URL=https://bloomsbysayu.com
CASHFREE_WEBHOOK_URL=https://bloomsbysayu.com/api/cashfree/webhook
```

The API creates `bloomsby_sayu_orders` and `bloomsby_sayu_webhook_events` tables in the configured PostgreSQL database. The database must be persistent and available to every API instance.

## Storefront environment

```env
VITE_API_URL=/api
VITE_CASHFREE_CHECKOUT_ENABLED=false
```

Keep the checkout flag false until every sandbox acceptance test below passes. This does not enable live payments.

## Routes

- `POST /api/cashfree/orders` — accepts customer/delivery details and product IDs/quantities. The backend uses its own 40-item price allowlist and ignores browser-supplied prices.
- `GET /api/cashfree/orders/:orderId/status` — fetches payment attempts from Cashfree and returns the server-verified order state.
- `POST /api/cashfree/webhook` — verifies Cashfree's HMAC signature against the exact raw request body, checks payment status against Cashfree, and de-duplicates events.

The webhook URL must be configured in the Cashfree sandbox dashboard as well as supplied as `CASHFREE_WEBHOOK_URL`.

## Required sandbox acceptance tests

Use Cashfree's sandbox test payment instruments and confirm both the Cashfree dashboard and the API database after each case.

1. **Order creation**
   - Create an order using a valid cart and delivery details.
   - Confirm the backend calculates the total from the server-owned 40-product catalogue, persists one pending order, and returns a Cashfree payment session ID.
   - Confirm an unknown product and browser-supplied price manipulation cannot alter the amount.

2. **Successful payment**
   - Place an order with known products.
   - Confirm the server amount equals the sum of catalog prices × quantities.
   - Complete a successful sandbox payment.
   - Confirm the status endpoint returns `PAID`, the DB row is `PAID`, and the UI shows the verified success state.

3. **Failed payment**
   - Start a separate order and use a sandbox failure instrument.
   - Confirm the status remains non-paid and eventually returns `FAILED` where Cashfree reports a terminal failure.
   - Confirm the UI never displays success.

4. **Cancelled / dropped checkout**
   - Start a separate order and close or cancel the Cashfree checkout.
   - Confirm the status is not `PAID`; when Cashfree reports `USER_DROPPED` or `CANCELLED`, confirm the DB/UI state becomes `CANCELLED`.
   - If Cashfree reports an in-progress state, it must remain `PENDING` until the provider returns a terminal status.

5. **Server-side confirmation and webhooks**
   - Confirm the order-status endpoint fetches the payment attempts from Cashfree and only reports `PAID` when the amount and INR currency match the stored order.
   - Confirm a valid signed webhook is accepted, an invalid signature returns 401, and a webhook updates the database only after Cashfree's current payment state is verified.

6. **Retried payment and duplicate notifications**
   - Retry the same create-order request with the same `x-idempotency-key`; confirm only one local order and one Cashfree order exist.
   - Replay the exact same signed webhook twice; confirm only one webhook event row is recorded and the order is not duplicated.
   - Deliver a delayed failure/cancel event after a verified success; confirm `PAID` is never downgraded.

An amount mismatch must never mark an order paid.

## Notes / assumptions to confirm before production

- Product prices are copied into `src/data/catalog.ts` from the storefront's current 40-product catalogue. Update both catalogues together when products or prices change.
- The current storefront says delivery charges and taxes are not calculated; this integration charges only the listed product subtotal. Configure shipping/tax pricing only after the owner supplies those rules.
- Orders are persisted in PostgreSQL. This package needs the workspace's normal database connectivity and the `pg` package installed.
- This integration stores delivery details with the order. Restrict database access and apply the site's retention/privacy policy.
- No live payment activation, production endpoint, or provider change is included.


## Required deployment configuration

Set these as Replit Secrets / server environment variables (do not commit real credentials):

- `CASHFREE_APP_ID`: Cashfree sandbox App ID.
- `CASHFREE_SECRET_KEY`: Cashfree sandbox secret key.
- `DATABASE_URL`: PostgreSQL connection string reachable by the API server.
- `STOREFRONT_URL`: `https://bloomsbysayu.com`.
- `CASHFREE_WEBHOOK_URL`: `https://bloomsbysayu.com/api/cashfree/webhook`; configure this same endpoint in Cashfree Sandbox Dashboard Webhooks.

For this same-host deployment, set `VITE_API_URL=/api`. Keep `VITE_CASHFREE_CHECKOUT_ENABLED=false` until all sandbox acceptance tests pass. Then enable it only in the frontend deployment environment. The backend remains pinned to Cashfree sandbox.

## Workspace install and lockfile

The supplied artifacts are packages from a pnpm workspace, not a complete workspace root. In the original repository root (where `pnpm-workspace.yaml` and the root `package.json` live), run `pnpm install` to update the workspace lockfile. Confirm `pg` is in the API server dependencies and `@types/pg` is in its dev dependencies. Do not create a package-local lockfile for a workspace package.

## Safety notes

- Reusing an idempotency key requires an exact match of normalized delivery details and the full priced item/quantity list, not merely the total. Concurrent requests with the same key converge on one local order.
- A paid confirmation only clears the bag if the current bag exactly matches the item/quantity snapshot returned for that paid order. An old confirmation cannot erase a newer or modified bag.
- Webhook deduplication and order status mutation run in one PostgreSQL transaction. A failure rolls both operations back so Cashfree can safely retry.


## Install dependencies in the existing workspace

From the repository root (the directory containing `pnpm-workspace.yaml`), run `pnpm install`. The API package declares `pg` and `@types/pg`; this workspace install installs both and updates the root `pnpm-lock.yaml`.
