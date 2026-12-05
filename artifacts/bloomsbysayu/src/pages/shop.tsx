import { useEffect, useMemo, useRef, useState } from "react";
import { useSearch, useLocation } from "wouter";
import { X } from "lucide-react";
import { ProductCard } from "@/components/site";
import { categories, products } from "@/data/products";
import { trackEvent } from "@/lib/analytics";

export default function Shop() {
  const params = new URLSearchParams(useSearch());
  const [, nav] = useLocation();
  const cat = params.get("c") || "all";
  const q = params.get("q") || "";
  const [sort, setSort] = useState("featured");
  const list = useMemo(() => {
    let l = products.filter((p) => (cat === "all" || p.category === cat) && (!q || (p.name + p.short).toLowerCase().includes(q.toLowerCase())));
    if (sort === "low") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") l = [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [cat, q, sort]);
  const current = categories.find((c) => c.slug === cat);
  const lastView = useRef("");
  useEffect(() => {
    const key = JSON.stringify([cat, q]);
    if (lastView.current === key) return;
    lastView.current = key;
    trackEvent("category_viewed", { category_id: current?.slug || "all", product_count: list.length, search_active: Boolean(q) });
    if (q) trackEvent("search_results_viewed", { category_id: current?.slug || "all", result_count: list.length });
  }, [cat, q, current, list.length]);
  const go = (c: string) => nav(c === "all" ? "/shop" : `/shop?c=${c}`);
  return (
    <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-16 md:py-24">
      <p className="label text-[hsl(343_45%_55%)] rise">Shop</p>
      <h1 className="font-serif text-6xl md:text-8xl mt-3 rise" data-testid="text-shop-title">{current ? current.name : <>All <em>flowers</em></>}</h1>
      <p className="text-muted-foreground mt-3 rise">{current ? current.blurb : "Every piece handmade. Every piece keeps."}</p>
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
        <div className="flex flex-wrap gap-2">
          {[{ slug: "all", name: "All" }, ...categories].map((c) => (
            <button key={c.slug} onClick={() => go(c.slug)} className={`px-4 py-2 text-sm border transition-colors ${cat === c.slug ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-foreground"}`} data-testid={`button-filter-${c.slug}`}>{c.name}</button>
          ))}
        </div>
        <select value={sort} onChange={(e) => { setSort(e.target.value); trackEvent("products_sorted", { sort: e.target.value, category_id: current?.slug || "all" }); }} className="bg-transparent border border-border px-3 py-2 text-sm" data-testid="select-sort">
          <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
        </select>
      </div>
      {q && <button onClick={() => go(cat)} className="mt-6 inline-flex items-center gap-2 text-sm bg-secondary px-3 py-1" data-testid="button-clear-search">Results for “{q}” <X className="w-3 h-3" /></button>}
      {list.length === 0 ? (
        <div className="py-32 text-center"><p className="font-serif italic text-4xl text-foreground/60">Nothing blooming here yet.</p><button onClick={() => go("all")} className="mt-6 label border-b border-foreground pb-1" data-testid="button-reset">See all flowers</button></div>
      ) : (
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-14">
          {list.map((p, i) => <div key={p.id} className="rise" style={{ animationDelay: `${i * 60}ms` }}><ProductCard p={p} /></div>)}
        </div>
      )}
    </div>
  );
}
