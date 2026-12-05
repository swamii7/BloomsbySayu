import { Router, type IRouter, type Request, type Response } from "express";
import { Pool, type PoolClient } from "pg";
import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";
import { CATALOG } from "../data/catalog";
import { logger } from "../lib/logger";

const router: IRouter = Router();
const API_VERSION = "2025-01-01";
const SANDBOX_BASE = "https://sandbox.cashfree.com/pg";
const pool = new Pool({ connectionString: process.env["DATABASE_URL"] });
let schemaReady: Promise<void> | undefined;

type Delivery = {
  name: string; email: string; phone: string; addressLine1: string;
  addressLine2?: string; city: string; state: string; pincode: string;
};
type CartLine = { productId: string; quantity: number };
type OrderStatus = "PENDING" | "PAID" | "FAILED" | "CANCELLED";
type PricedLine = { productId: string; quantity: number; unitPrice: number; lineTotal: number };
type PaymentRecord = { payment_status?: string; payment_amount?: string | number; payment_currency?: string; cf_payment_id?: string | number };

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}
function apiBase(): string {
  // Deliberately hard-pinned to sandbox. There is no production switch in this integration.
  return SANDBOX_BASE;
}
function cashfreeHeaders() {
  return {
    "x-client-id": requiredEnv("CASHFREE_APP_ID"),
    "x-client-secret": requiredEnv("CASHFREE_SECRET_KEY"),
    "x-api-version": API_VERSION,
    "content-type": "application/json",
    accept: "application/json",
  };
}
async function ensureSchema() {
  // Fail closed rather than silently connecting to a local/default PostgreSQL instance.
  requiredEnv("DATABASE_URL");
  if (!schemaReady) {
    schemaReady = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS bloomsby_sayu_orders (
          id TEXT PRIMARY KEY,
          idempotency_key TEXT NOT NULL UNIQUE,
          cashfree_order_id TEXT NOT NULL UNIQUE,
          amount_paise BIGINT NOT NULL,
          currency TEXT NOT NULL DEFAULT 'INR',
          status TEXT NOT NULL DEFAULT 'PENDING'
            CHECK (status IN ('PENDING','PAID','FAILED','CANCELLED')),
          customer JSONB NOT NULL,
          items JSONB NOT NULL,
          payment_session_id TEXT,
          cf_payment_id TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS bloomsby_sayu_webhook_events (
          event_key TEXT PRIMARY KEY,
          order_id TEXT NOT NULL,
          event_type TEXT NOT NULL,
          received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
        CREATE INDEX IF NOT EXISTS bloomsby_sayu_orders_created_idx
          ON bloomsby_sayu_orders (created_at DESC);
      `);
    })().catch((error) => {
      schemaReady = undefined;
      throw error;
    });
  }
  await schemaReady;
}
function validDelivery(input: unknown): Delivery | null {
  if (!input || typeof input !== "object") return null;
  const v = input as Record<string, unknown>;
  const fields = ["name", "email", "phone", "addressLine1", "city", "state", "pincode"];
  if (fields.some((k) => typeof v[k] !== "string" || !(v[k] as string).trim())) return null;
  const d = Object.fromEntries(fields.map((k) => [k, String(v[k]).trim()])) as unknown as Delivery;
  d.addressLine2 = typeof v.addressLine2 === "string" ? v.addressLine2.trim() : "";
  if (d.name.length > 120 || d.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return null;
  if (!/^[6-9]\d{9}$/.test(d.phone.replace(/\D/g, ""))) return null;
  d.phone = d.phone.replace(/\D/g, "");
  if (!/^\d{6}$/.test(d.pincode)) return null;
  return d;
}
function priceCart(input: unknown): { items: { productId: string; quantity: number; unitPrice: number; lineTotal: number }[]; total: number } | null {
  if (!Array.isArray(input) || input.length < 1 || input.length > 40) return null;
  const merged = new Map<string, number>();
  for (const raw of input as CartLine[]) {
    if (!raw || typeof raw.productId !== "string" || !Number.isInteger(raw.quantity) || raw.quantity < 1 || raw.quantity > 20) return null;
    if (!Object.prototype.hasOwnProperty.call(CATALOG, raw.productId)) return null;
    merged.set(raw.productId, (merged.get(raw.productId) || 0) + raw.quantity);
  }
  const items = [...merged.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([productId, quantity]) => {
    const unitPrice = CATALOG[productId];
    return { productId, quantity, unitPrice, lineTotal: unitPrice * quantity };
  });
  const total = items.reduce((sum, item) => sum + item.lineTotal, 0);
  if (!Number.isSafeInteger(total) || total < 1 || total > 1000000) return null;
  return { items, total };
}
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    const object = value as Record<string, unknown>;
    return `{${Object.keys(object).sort().map((key) => `${JSON.stringify(key)}:${canonical(object[key])}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}
async function cashfreeFetch(path: string, init: RequestInit = {}) {
  const response = await fetch(`${apiBase()}${path}`, { ...init, headers: { ...cashfreeHeaders(), ...(init.headers || {}) } });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    // Response JSON is untrusted: guard both its shape and the message field type.
    const message =
      body !== null && typeof body === "object" && !Array.isArray(body) &&
      "message" in body && typeof (body as { message?: unknown }).message === "string"
        ? (body as { message: string }).message
        : "Cashfree request failed";
    throw new Error(`${response.status}: ${message}`);
  }
  return body as Record<string, any>;
}
function statusFromPayments(payments: PaymentRecord[], expectedAmount: number): { status: OrderStatus; paymentId?: string } {
  const success = payments.find((p) =>
    p?.payment_status === "SUCCESS" &&
    Number.isFinite(Number(p?.payment_amount)) &&
    Math.round(Number(p.payment_amount) * 100) === expectedAmount &&
    p.payment_currency === "INR"
  );
  if (success) return { status: "PAID", paymentId: String(success.cf_payment_id || "") };
  if (payments.some((p) => p?.payment_status === "PENDING" || p?.payment_status === "NOT_ATTEMPTED")) return { status: "PENDING" };
  if (payments.some((p) => p?.payment_status === "USER_DROPPED" || p?.payment_status === "CANCELLED")) return { status: "CANCELLED" };
  if (payments.some((p) => p?.payment_status === "FAILED")) return { status: "FAILED" };
  return { status: "PENDING" };
}
async function updateStatus(orderId: string, status: OrderStatus, paymentId?: string, db: Pool | PoolClient = pool) {
  // PAID is terminal: delayed failure/cancel notifications cannot downgrade a successful order.
  await db.query(
    `UPDATE bloomsby_sayu_orders
       SET status = CASE WHEN status = 'PAID' THEN 'PAID' ELSE $2 END,
           cf_payment_id = COALESCE($3, cf_payment_id), updated_at = NOW()
     WHERE cashfree_order_id = $1`,
    [orderId, status, paymentId || null],
  );
}

async function createProviderOrder(cashfreeOrderId: string, localId: string, amount: number, delivery: Delivery) {
  const origin = process.env["STOREFRONT_URL"];
  if (!origin) throw new Error("STOREFRONT_URL is not configured");
  const webhookUrl = requiredEnv("CASHFREE_WEBHOOK_URL");
  return cashfreeFetch("/orders", {
    method: "POST",
    body: JSON.stringify({
      order_id: cashfreeOrderId,
      order_amount: amount,
      order_currency: "INR",
      customer_details: {
        customer_id: `bs_${localId.slice(0, 24)}`,
        customer_name: delivery.name,
        customer_email: delivery.email,
        customer_phone: delivery.phone,
      },
      order_meta: {
        return_url: `${origin.replace(/\/$/, "")}/order-status?order_id=${cashfreeOrderId}`,
        notify_url: webhookUrl,
      },
      order_note: `BloomsbySayu order ${localId}`,
    }),
  });
}

async function findOrder(orderId: string) {
  const result = await pool.query(
    `SELECT id, cashfree_order_id, amount_paise, currency, status, customer, items,
            payment_session_id, created_at
       FROM bloomsby_sayu_orders WHERE cashfree_order_id = $1`,
    [orderId],
  );
  return result.rows[0] || null;
}

router.post("/cashfree/orders", async (req: Request, res: Response) => {
  try {
    await ensureSchema();
    const delivery = validDelivery(req.body?.customer);
    const cart = priceCart(req.body?.items);
    const idempotencyKey = req.header("x-idempotency-key");
    if (!delivery || !cart || !idempotencyKey || !/^[a-zA-Z0-9_-]{12,100}$/.test(idempotencyKey)) {
      res.status(400).json({ error: "Please provide valid customer, delivery and cart details." });
      return;
    }

    // Insert-first with ON CONFLICT makes simultaneous retries for the same key safe.
    const localId = randomUUID();
    const cashfreeOrderId = `bs_${localId.replace(/-/g, "")}`;
    const inserted = await pool.query(
      `INSERT INTO bloomsby_sayu_orders
       (id, idempotency_key, cashfree_order_id, amount_paise, customer, items)
       VALUES ($1,$2,$3,$4,$5::jsonb,$6::jsonb)
       ON CONFLICT (idempotency_key) DO NOTHING
       RETURNING id, cashfree_order_id, amount_paise, status, payment_session_id, customer, items`,
      [localId, idempotencyKey, cashfreeOrderId, cart.total * 100, JSON.stringify(delivery), JSON.stringify(cart.items)],
    );

    let row = inserted.rows[0];
    const isNewOrder = Boolean(row);
    if (!row) {
      const existing = await pool.query(
        `SELECT id, cashfree_order_id, amount_paise, status, payment_session_id, customer, items
           FROM bloomsby_sayu_orders WHERE idempotency_key = $1`,
        [idempotencyKey],
      );
      row = existing.rows[0];
      if (!row) {
        res.status(503).json({ error: "Checkout is temporarily unavailable. Please retry." });
        return;
      }
      if (
        Number(row.amount_paise) !== cart.total * 100 ||
        canonical(row.items) !== canonical(cart.items) ||
        canonical(row.customer) !== canonical(delivery)
      ) {
        res.status(409).json({ error: "This checkout key belongs to different cart or delivery details. Start a new checkout attempt." });
        return;
      }
    }

    if (row.status === "PAID") {
      res.status(409).json({ error: "This order is already paid. Please check your order status." });
      return;
    }
    if (row.payment_session_id) {
      res.setHeader("Cache-Control", "no-store");
      res.json({ orderId: row.cashfree_order_id, paymentSessionId: row.payment_session_id, amount: cart.total, status: row.status });
      return;
    }

    // If the first request timed out after Cashfree created the order, fetch that
    // provider order by the same stable ID instead of creating a second order.
    let cfOrder: Record<string, any>;
    try {
      cfOrder = await createProviderOrder(row.cashfree_order_id, row.id, cart.total, row.customer as Delivery);
    } catch {
      // The create call may have reached Cashfree even if its response was lost.
      // Fetching by the same stable provider order ID prevents a second order.
      cfOrder = await cashfreeFetch(`/orders/${encodeURIComponent(row.cashfree_order_id)}`);
    }
    if (!cfOrder.payment_session_id) {
      res.status(409).json({ error: "Your payment session is still being prepared. Please retry shortly." });
      return;
    }
    await pool.query(
      `UPDATE bloomsby_sayu_orders SET payment_session_id=$2, updated_at=NOW() WHERE cashfree_order_id=$1`,
      [row.cashfree_order_id, cfOrder.payment_session_id],
    );
    res.status(isNewOrder ? 201 : 200).json({
      orderId: row.cashfree_order_id,
      paymentSessionId: cfOrder.payment_session_id,
      amount: cart.total,
      status: row.status,
    });
  } catch (error) {
    logger.error({ err: error }, "Cashfree order creation failed");
    res.status(500).json({ error: "Unable to start checkout. Please try again." });
  }
});

router.get("/cashfree/orders/:orderId/status", async (req: Request, res: Response) => {
  try {
    await ensureSchema();
    const orderId = String(req.params.orderId || "");
    res.setHeader("Cache-Control", "no-store");
    const order = await findOrder(orderId);
    if (!order) { res.status(404).json({ error: "Order not found." }); return; }
    if (order.status !== "PAID") {
      const payments = await cashfreeFetch(`/orders/${encodeURIComponent(order.cashfree_order_id)}/payments`);
      const result = statusFromPayments((Array.isArray(payments) ? payments : []) as PaymentRecord[], Number(order.amount_paise));
      await updateStatus(order.cashfree_order_id, result.status, result.paymentId);
      const refreshed = await findOrder(order.cashfree_order_id);
      res.json({ orderId: order.cashfree_order_id, status: refreshed.status, amount: Number(order.amount_paise) / 100, items: order.items });
      return;
    }
    res.json({ orderId: order.cashfree_order_id, status: order.status, amount: Number(order.amount_paise) / 100, items: order.items });
  } catch (error) {
    logger.error({ err: error }, "Cashfree payment verification failed");
    res.status(502).json({ error: "Payment status could not be verified. Please check again." });
  }
});

router.post("/cashfree/webhook", async (req: Request, res: Response) => {
  try {
    await ensureSchema();
    const signature = req.header("x-webhook-signature") || "";
    const timestamp = req.header("x-webhook-timestamp") || "";
    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;
    if (!rawBody || !signature || !timestamp) { res.status(400).send("Missing webhook signature."); return; }
    const expected = createHmac("sha256", requiredEnv("CASHFREE_SECRET_KEY"))
      .update(timestamp + rawBody.toString("utf8")).digest("base64");
    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) { res.status(401).send("Invalid signature."); return; }

    const event = JSON.parse(rawBody.toString("utf8"));
    const data = event?.data || {};
    const cfOrderId = String(data?.order?.order_id || data?.order_id || "");
    const payment = data?.payment || {};
    const paymentStatus = String(payment?.payment_status || data?.payment_status || "");
    const paymentId = String(payment?.cf_payment_id || data?.cf_payment_id || "");
    if (!cfOrderId || !paymentStatus || !paymentId) { res.status(400).send("Invalid webhook payload."); return; }

    const order = await findOrder(cfOrderId);
    if (!order) { res.status(200).send("Ignored unknown order."); return; }
    const eventKey = `${cfOrderId}:${paymentId || "none"}:${paymentStatus}`;
    // Verify with Cashfree before recording the event, so transient provider errors can be retried.
    const payments = await cashfreeFetch(`/orders/${encodeURIComponent(cfOrderId)}/payments`);
    const verified = statusFromPayments((Array.isArray(payments) ? payments : []) as PaymentRecord[], Number(order.amount_paise));
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO bloomsby_sayu_webhook_events (event_key, order_id, event_type)
         VALUES ($1,$2,$3) ON CONFLICT (event_key) DO NOTHING`,
        [eventKey, cfOrderId, String(event.type || "PAYMENT_WEBHOOK")],
      );
      // Re-checking current provider state on duplicate delivery is intentional:
      // it repairs a prior transient status race while the unique key prevents
      // duplicate event records. PAID remains terminal in updateStatus().
      await updateStatus(cfOrderId, verified.status, verified.paymentId || paymentId, client);
      await client.query("COMMIT");
    } catch (transactionError) {
      await client.query("ROLLBACK");
      throw transactionError;
    } finally {
      client.release();
    }
    res.status(200).send("OK");
  } catch (error) {
    logger.error({ err: error }, "Cashfree webhook processing failed");
    res.status(500).send("Webhook processing failed.");
  }
});

export default router;
