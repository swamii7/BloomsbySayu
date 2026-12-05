import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { products, type Product } from "@/data/products";
import { trackEvent } from "@/lib/analytics";

type Line = { id: string; qty: number };
type Ctx = { lines: (Line & { product: Product })[]; add: (id: string, qty?: number) => void; setQty: (id: string, qty: number) => void; remove: (id: string) => void; count: number; subtotal: number; open: boolean; setOpen: (o: boolean) => void };
const BagCtx = createContext<Ctx | null>(null);
const KEY = "bloomsbysayu-bag";

export function BagProvider({ children }: { children: ReactNode }) {
  const [raw, setRaw] = useState<Line[]>(() => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } });
  const [open, setOpen] = useState(false);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(raw)); }, [raw]);
  const value = useMemo<Ctx>(() => {
    const lines = raw.map((l) => ({ ...l, product: products.find((p) => p.id === l.id)! })).filter((l) => l.product);
    return {
      lines, open, setOpen,
      count: lines.reduce((a, l) => a + l.qty, 0),
      subtotal: lines.reduce((a, l) => a + l.qty * l.product.price, 0),
      add: (id, qty = 1) => {
        const product = products.find((p) => p.id === id);
        if (!product || !Number.isInteger(qty) || qty < 1) return;
        setRaw((r) => r.some((l) => l.id === id) ? r.map((l) => l.id === id ? { ...l, qty: l.qty + qty } : l) : [...r, { id, qty }]);
        trackEvent("add_to_bag", { product_id: id, category_id: product.category, quantity: qty, value: product.price * qty, currency: "INR", example_product: product.isExample !== false });
      },
      setQty: (id, qty) => {
        const line = lines.find((l) => l.id === id);
        if (!line || !Number.isInteger(qty) || qty === line.qty) return;
        setRaw((r) => qty < 1 ? r.filter((l) => l.id !== id) : r.map((l) => l.id === id ? { ...l, qty } : l));
        trackEvent(qty < 1 ? "remove_from_bag" : "bag_quantity_changed", { product_id: id, previous_quantity: line.qty, quantity: Math.max(0, qty) });
      },
      remove: (id) => {
        const line = lines.find((l) => l.id === id);
        if (!line) return;
        setRaw((r) => r.filter((l) => l.id !== id));
        trackEvent("remove_from_bag", { product_id: id, quantity: line.qty });
      },
    };
  }, [raw, open]);
  return <BagCtx.Provider value={value}>{children}</BagCtx.Provider>;
}
export const useBag = () => { const c = useContext(BagCtx); if (!c) throw new Error("BagProvider missing"); return c; };
