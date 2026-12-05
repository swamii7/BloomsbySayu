# BloomsbySayu source export

This repository contains the BloomsbySayu storefront and API workspace.

## Cashfree sandbox integration

The `cashfree-sandbox-integration` branch merges the Cashfree sandbox checkout into the existing app. It includes server-priced order creation, PostgreSQL order persistence, payment-status verification, signed webhook handling, idempotency, and storefront checkout/order-status routes. Checkout remains disabled by default with `VITE_CASHFREE_CHECKOUT_ENABLED=false`.

See [`artifacts/api-server/CASHFREE_SANDBOX.md`](artifacts/api-server/CASHFREE_SANDBOX.md) for required Replit Secrets, sandbox configuration, routes, and acceptance tests.

**Verification status:** changes are staged for review. A GitHub commit does not mean the workspace build, PostgreSQL connection, Cashfree API, checkout, or webhook tests have passed. Do not enable checkout until those tests are executed. Live payments are not configured or enabled.
