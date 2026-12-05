import { useMemo, useRef, useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { load } from "@cashfreepayments/cashfree-js";
import { useBag } from "@/hooks/use-bag";
import { formatPrice } from "@/data/products";

const API_BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
type Customer = {
  name: string; email: string; phone: string; addressLine1: string;
  addressLine2: string; city: string; state: string; pincode: string;
};
const empty: Customer = { name: "", email: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "", pincode: "" };

export default function CheckoutPage() {
  const { lines, subtotal, revision, setActiveCheckoutOrder } = useBag();
  const [, navigate] = useLocation();
  const [customer, setCustomer] = useState<Customer>(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const idempotency = useRef({ fingerprint: "", key: "" });
  const update = (key: keyof Customer, value: string) => setCustomer((c) => ({ ...c, [key]: value }));

  const items = useMemo(() => lines.map((line) => ({ productId: line.id, quantity: line.qty })), [lines]);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!items.length) return;
    setBusy(true); setError("");
    try {
      const checkoutRevision = revision;
      const fingerprint = JSON.stringify({ customer, items });
      if (idempotency.current.fingerprint !== fingerprint) {
        idempotency.current = { fingerprint, key: crypto.randomUUID().replace(/-/g, "") };
      }
      const response = await fetch(`${API_BASE}/cashfree/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-idempotency-key": idempotency.current.key },
        body: JSON.stringify({ customer, items }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create your order.");
      setActiveCheckoutOrder(data.orderId, checkoutRevision);
      const cashfree = await load({ mode: "sandbox" });
      await cashfree.checkout({ paymentSessionId: data.paymentSessionId, redirectTarget: "_self" });
      // Cashfree redirects to the verified order-status page.
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout could not be started. Please try again.");
      setBusy(false);
    }
  };

  if (import.meta.env.VITE_CASHFREE_CHECKOUT_ENABLED !== "true") return (
    <div className="max-w-3xl mx-auto px-5 py-28 text-center">
      <p className="font-serif text-4xl">Sandbox checkout is being tested.</p>
      <p className="text-muted-foreground mt-4">Checkout will open after successful, failed, cancelled and retry scenarios are verified.</p>
      <Link href="/shop" className="inline-block mt-6 label border-b border-foreground pb-1">Return to shop</Link>
    </div>
  );

  if (!lines.length) return (
    <div className="max-w-3xl mx-auto px-5 py-28 text-center">
      <p className="font-serif text-4xl">Your bag is waiting for blooms.</p>
      <Link href="/shop" className="inline-block mt-6 label border-b border-foreground pb-1">Return to shop</Link>
    </div>
  );

  return (
    <div className="max-w-[1200px] mx-auto px-5 md:px-10 py-12 md:py-20">
      <Link href="/shop" className="inline-flex items-center gap-2 label text-foreground/70"><ArrowLeft className="w-4 h-4" /> Continue shopping</Link>
      <p className="label text-[hsl(343_45%_55%)] mt-10">Almost yours</p>
      <h1 className="font-serif text-5xl md:text-7xl mt-2">Delivery <em>details</em></h1>
      <div className="grid lg:grid-cols-[1.3fr_.7fr] gap-12 mt-12">
        <form onSubmit={submit} className="space-y-8">
          <section>
            <h2 className="font-serif text-2xl mb-5">Who should we reach?</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Full name" value={customer.name} onChange={(v) => update("name",v)} required />
              <Field label="Email address" type="email" value={customer.email} onChange={(v) => update("email",v)} required />
              <Field label="Mobile number" type="tel" value={customer.phone} onChange={(v) => update("phone",v)} required pattern="[6-9][0-9]{9}" hint="10-digit Indian mobile number" />
            </div>
          </section>
          <section>
            <h2 className="font-serif text-2xl mb-5">Where should your flowers go?</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2"><Field label="Address line 1" value={customer.addressLine1} onChange={(v) => update("addressLine1",v)} required /></div>
              <div className="sm:col-span-2"><Field label="Apartment, landmark (optional)" value={customer.addressLine2} onChange={(v) => update("addressLine2",v)} /></div>
              <Field label="City" value={customer.city} onChange={(v) => update("city",v)} required />
              <Field label="State" value={customer.state} onChange={(v) => update("state",v)} required />
              <Field label="PIN code" value={customer.pincode} onChange={(v) => update("pincode",v)} required pattern="[0-9]{6}" />
            </div>
          </section>
          {error && <p role="alert" className="text-sm text-destructive border border-destructive/30 p-3">{error}</p>}
          <button disabled={busy} className="w-full bg-primary text-primary-foreground py-4 label disabled:opacity-50" data-testid="button-pay">
            {busy ? "Preparing secure checkout…" : `Continue to payment · ${formatPrice(subtotal)}`}
          </button>
          <p className="text-xs text-muted-foreground flex items-center gap-2"><LockKeyhole className="w-4 h-4" /> Secure Cashfree sandbox checkout. No live payment will be taken.</p>
        </form>
        <aside className="bg-secondary/50 p-6 h-fit">
          <h2 className="font-serif text-2xl">Your order</h2>
          <div className="mt-5 divide-y divide-border">
            {lines.map((line) => <div key={line.id} className="py-4 flex gap-3 justify-between text-sm">
              <span>{line.product.name} <span className="text-muted-foreground">× {line.qty}</span></span>
              <span className="whitespace-nowrap">{formatPrice(line.product.price * line.qty)}</span>
            </div>)}
          </div>
          <div className="border-t border-border pt-5 flex justify-between font-serif text-2xl"><span>Total</span><span>{formatPrice(subtotal)}</span></div>
          <p className="text-xs text-muted-foreground mt-3">Delivery charges and taxes are not currently added.</p>
        </aside>
      </div>
    </div>
  );
}
function Field({ label, value, onChange, type="text", required=false, pattern, hint }: {
  label: string; value: string; onChange: (value: string) => void; type?: string; required?: boolean; pattern?: string; hint?: string;
}) {
  return <label className="block text-sm">{label}<input className="mt-2 w-full border border-border bg-background px-3 py-3 outline-none focus:border-primary" type={type} value={value} onChange={(e) => onChange(e.target.value)} required={required} pattern={pattern} autoComplete="on" /><span className="sr-only">{hint}</span></label>;
}
