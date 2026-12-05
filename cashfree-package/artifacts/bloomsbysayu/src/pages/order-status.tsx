import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import { CheckCircle2, Clock3, XCircle, RefreshCw } from "lucide-react";
import { useBag } from "@/hooks/use-bag";
import { formatPrice } from "@/data/products";

const API_BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
type Status = "PENDING" | "PAID" | "FAILED" | "CANCELLED";
export default function OrderStatusPage() {
  const params = new URLSearchParams(useSearch());
  const orderId = params.get("order_id") || "";
  const [status, setStatus] = useState<Status>("PENDING");
  const [amount, setAmount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { clearIfActiveOrder } = useBag();

  const verify = async () => {
    if (!orderId) { setError("Order reference is missing."); setLoading(false); return; }
    setLoading(true); setError("");
    try {
      const response = await fetch(`${API_BASE}/cashfree/orders/${encodeURIComponent(orderId)}/status`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not verify this payment.");
      setStatus(data.status as Status);
      setAmount(Number(data.amount));
      if (data.status === "PAID" && Array.isArray(data.items)) {
        clearIfActiveOrder(orderId, data.items.map((item: { productId: string; quantity: number }) => ({ id: item.productId, qty: item.quantity })));
      }
    } catch (e) { setError(e instanceof Error ? e.message : "Payment status could not be verified."); }
    finally { setLoading(false); }
  };
  useEffect(() => { void verify(); }, [orderId]);
  useEffect(() => {
    if (status !== "PENDING") return;
    const timer = window.setInterval(() => { void verify(); }, 5000);
    return () => window.clearInterval(timer);
  }, [status, orderId]);

  const content = status === "PAID"
    ? { icon: <CheckCircle2 className="w-14 h-14 text-green-700" />, title: "Your order is confirmed", body: "Cashfree has verified your payment. Thank you for choosing handmade blooms." }
    : status === "FAILED"
    ? { icon: <XCircle className="w-14 h-14 text-destructive" />, title: "Payment unsuccessful", body: "The payment was not completed. Your order has not been marked as paid." }
    : status === "CANCELLED"
    ? { icon: <XCircle className="w-14 h-14 text-muted-foreground" />, title: "Checkout was cancelled", body: "No successful payment was verified. You can return to your bag and try again." }
    : { icon: <Clock3 className="w-14 h-14 text-amber-700" />, title: "Payment is being confirmed", body: "We have not received a final confirmation yet. Please keep this page open or check again shortly." };

  return (
    <div className="max-w-2xl mx-auto px-5 py-24 md:py-32 text-center">
      <div className="flex justify-center">{content.icon}</div>
      <p className="label text-[hsl(343_45%_55%)] mt-8">BloomsbySayu · Order status</p>
      <h1 className="font-serif text-4xl md:text-6xl mt-3">{loading ? "Checking payment…" : content.title}</h1>
      <p className="text-muted-foreground mt-5 leading-relaxed">{loading ? "Checking directly with Cashfree." : content.body}</p>
      {orderId && <p className="text-xs text-muted-foreground mt-6 break-all">Order reference: {orderId}</p>}
      {amount !== null && <p className="font-serif text-2xl mt-3">{formatPrice(amount)}</p>}
      {error && <p role="alert" className="text-sm text-destructive mt-6">{error}</p>}
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {(status === "PENDING" || error) && <button onClick={() => void verify()} disabled={loading} className="inline-flex items-center gap-2 border border-foreground px-5 py-3 label disabled:opacity-50"><RefreshCw className="w-4 h-4" /> Check payment</button>}
        {status === "PAID" ? <Link href="/shop" className="bg-primary text-primary-foreground px-6 py-3 label">Continue shopping</Link> : <Link href="/shop" className="border border-foreground px-6 py-3 label">Return to shop</Link>}
      </div>
      <p className="text-xs text-muted-foreground mt-8">Payment status is confirmed by our server, not by the browser redirect alone.</p>
    </div>
  );
}
