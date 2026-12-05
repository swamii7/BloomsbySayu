# BloomsbySayu Cashfree Sandbox implementation

This archive contains the reviewed Cashfree Sandbox implementation for the existing BloomsbySayu Replit workspace.

## Included changes

- Backend Cashfree routes for server-priced order creation, payment-status verification, and signed webhook processing.
- PostgreSQL persistence for orders and webhook events.
- Concurrent-safe idempotency-key insertion and stable Cashfree order IDs for retry recovery.
- Server-side amount and INR-currency verification before an order can become `PAID`.
- Webhook HMAC verification using the raw request body, constant-time signature comparison, event de-duplication, and transactional event/order updates.
- Terminal `PAID` protection against delayed failure/cancel notifications.
- Frontend hosted-checkout and order-status pages, with cart ownership checks so an older paid order cannot clear a newer cart.
- Cashfree JS SDK dependency and PostgreSQL dependencies in the API package manifest.

## Deployment values for this app

API/server secrets:

- `CASHFREE_APP_ID` — Cashfree Sandbox App ID
- `CASHFREE_SECRET_KEY` — Cashfree Sandbox Secret Key
- `DATABASE_URL` — existing Replit PostgreSQL connection string
- `STOREFRONT_URL=https://bloomsbysayu.com`
- `CASHFREE_WEBHOOK_URL=https://bloomsbysayu.com/api/cashfree/webhook`

Frontend build environment:

- `VITE_API_URL=/api`
- `VITE_CASHFREE_CHECKOUT_ENABLED=false`

The backend is hard-pinned to `https://sandbox.cashfree.com/pg`. No live endpoint or live-payment switch is included. The checkout feature flag remains `false` until the sandbox acceptance tests have passed and the owner separately approves enabling sandbox checkout.

## Apply to the existing Replit workspace

The source exports supplied for this project are artifact-folder exports, not a complete pnpm workspace. Merge the `artifacts/` directory from this archive into the existing Replit workspace root, preserving unrelated files. Do not replace the workspace root, shared libraries, or existing database schema.

Then, from the workspace root (the directory containing `pnpm-workspace.yaml`):

1. Run `pnpm install` so the root lockfile is regenerated with the API package's `pg` and `@types/pg` dependencies.
2. Confirm the Replit Secrets listed above are configured. Do not paste secret values into chat or commit them.
3. Set the storefront build variables as listed above; keep checkout disabled for now.
4. Configure the exact webhook URL in the Cashfree **Sandbox** dashboard.
5. Run the workspace API and frontend typechecks/builds.
6. Execute every sandbox acceptance test in `artifacts/api-server/CASHFREE_SANDBOX.md` before enabling the checkout flag.

## Verification boundary

The archive was statically reviewed. The API route TypeScript was checked with TypeScript 5.8.3 using local ambient declarations for the unavailable workspace dependencies. The 40 server catalogue IDs and prices were compared against the 40 storefront products and matched exactly. The full Replit workspace build, PostgreSQL connection, Cashfree API calls, hosted checkout, and webhook delivery have **not** been run from this archive. Do not treat these as passed sandbox tests.
