import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { products, type Product } from "@/data/products";
import { trackEvent } from "@/lib/analytics";

type Line = { id: string; qty: number };
type ActiveCheckout = { orderId: string; revision: number };
type Ctx = { lines: (Line & { product: Product })[]; revision: number; clear: () => void; setActiveCheckoutOrder: (orderId: string, checkoutRevision: number) => boolean; clearIfActiveOrder: (orderId: string, expected: Line[]) => void; add: (id: string, qty?: number) => void; setQty: (id: string, qty: number) => void; remove: (id: string) => void; count: number; subtotal: number; open: boolean; setOpen: (o: boolean) => void };
const BagCtx = createContext<Ctx | null>(null);
const KEY = "bloomsbysayu-bag";
const REVISION_KEY = "bloomsbysayu-bag-revision";
const ACTIVE_CHECKOUT_KEY = "bloomsbysayu-active-checkout";
function readRevision(): number {
  const value = Number(localStorage.getItem(REVISION_KEY) || "0");
  return Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

export function BagProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<Line[]>(() => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } });
  const [open, setOpen] = useState(false);
  const [revision, setRevision] = useState<number>(() => readRevision());
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(raw)); }, [raw]);
  const value = useMemo<Ctx>(() => {
    const lines = raw.map((l) => ({ ...l, product: products.find((p) => p.id === l.id)! })).filter((l) => l.product);
    const advanceRevision = () => {
      const next = readRevision() + 1;
      localStorage.setItem(REVISION_KEY, String(next));
      setRevision(next);
      return next;
    };
    const sameLines = (currentRaw: Line[], expected: Line[]) => {
      const current = currentRaw.filter((line) => products.some((product) => product.id === line.id)).slice().sort((a, b) => a.id.localeCompare(b.id));
      const purchased = expected.slice().sort((a, b) => a.id.localeCompare(b.id));
      return current.length === purchased.length && current.every((line, index) => line.id === purchased[index]?.id && line.qty === purchased[index]?.qty);
    };
    return {
      lines, open, setOpen, revision,
      clear: () => { advanceRevision(); localStorage.removeItem(ACTIVE_CHECKOUT_KEY); setRaw([]); },
      setActiveCheckoutOrder: (orderId, checkoutRevision) => {
        // Do not let a delayed response from an older checkout replace a newer cart's claim.
        if (!orderId || readRevision() !== checkoutRevision) return false;
        const claim: ActiveCheckout = { orderId, revision: checkoutRevision };
        localStorage.setItem(ACTIVE_CHECKOUT_KEY, JSON.stringify(claim));
        return true;
      },
      clearIfActiveOrder: (orderId, expected) => {
        let claim: ActiveCheckout | null = null;
        try { claim = JSON.parse(localStorage.getItem(ACTIVE_CHECKOUT_KEY) || "null") as ActiveCheckout | null; } catch { claim = null; }
        // The order must still own the current bag generation. Matching products alone is insufficient.
        if (!claim || claim.orderId !== orderId || claim.revision !== readRevision() || claim.revision !== revision || !sameLines(raw, expected)) return;
        localStorage.removeItem(ACTIVE_CHECKOUT_KEY);
        advanceRevision();
        setRaw([]);
      },
      count: lines.reduce((a, l) => a + l.qty, 0),
      subtotal: lines.reduce((a, l) => a + l.qty * l.product.price, 0),
      add: (id, qty = 1) => {
        const product = products.find((p) => p.id === id);
        if (!product || !Number.isInteger(qty) || qty < 1) return;
        advanceRevision();
        setRaw((r) => r.some((l) => l.id === id) ? r.map((l) => l.id === id ? { ...l, qty: l.qty + qty } : l) : [...r, { id, qty }]);
        trackEvent("add_to_bag", { product_id: id, category_id: product.category, quantity: qty, value: product.price * qty, currency: "INR", example_product: product.isExample !== false });
      },
      setQty: (id, qty) => {
        const line = lines.find((l) => l.id === id);
        if (!line || !Number.isInteger(qty) || qty === line.qty) return;
        advanceRevision();
        setRaw((r) => qty < 1 ? r.filter((l) => l.id !== id) : r.map((l) => l.id === id ? { ...l, qty } : l));
        trackEvent(qty < 1 ? "remove_from_bag" : "bag_quantity_changed", { product_id: id, previous_quantity: line.qty, quantity: Math.max(0, qty) });
      },
      remove: (id) => {
        const line = lines.find((l) => l.id === id);
        if (!line) return;
        advanceRevision();
        setRaw((r) => r.filter((l) => l.id !== id));
        trackEvent("remove_from_bag", { product_id: id, quantity: line.qty });
      },
    };
  }, [raw, open, revision]);
  return <BagCtx.Provider value={value}>{children}</BagCtx.Provider>;
}
export const useBag = () => { const c = useContext(BagCtx); if (!c) throw new Error("BagProvider missing"); return c; };
