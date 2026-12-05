import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingBag, Search, Menu, X, ChevronDown, Minus, Plus, MessageCircle, Instagram, Facebook, Mail, ArrowUpRight } from "lucide-react";
import { categories, products, formatPrice, type Product } from "@/data/products";
import { site } from "@/data/site";
import { useBag } from "@/hooks/use-bag";
import { trackEvent } from "@/lib/analytics";

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`${className} transition-all duration-1000 ease-out ${on ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

export function Wordmark() {
  return <Link href="/" className="font-serif text-2xl tracking-wide whitespace-nowrap" data-testid="link-home-logo">Blooms<span className="italic text-[hsl(343_45%_55%)]">by</span>Sayu</Link>;
}

function Header({ onSearch }: { onSearch: () => void }) {
  const { count, setOpen } = useBag();
  const [mobile, setMobile] = useState(false);
  const [loc] = useLocation();
  useEffect(() => setMobile(false), [loc]);
  useEffect(() => {
    if (!mobile) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobile(false);
    };
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => { if (desktop.matches) setMobile(false); };
    document.addEventListener("keydown", closeOnEscape);
    desktop.addEventListener("change", closeOnDesktop);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
      desktop.removeEventListener("change", closeOnDesktop);
    };
  }, [mobile]);
  const nav = "label text-foreground/80 hover:text-foreground transition-colors relative after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-foreground hover:after:w-full after:transition-all";
  return (
    <header className="sticky top-0 z-40 h-20 md:h-24 shrink-0 bg-background border-b border-border shadow-[0_2px_10px_hsl(340_45%_30%/.04)]">
      <div className="h-full max-w-[1440px] mx-auto px-5 md:px-10 grid grid-cols-[1fr_auto_1fr] lg:grid-cols-[auto_1fr_auto] gap-4 lg:gap-10 items-center">
        <div className="flex items-center gap-3">
          <button className="lg:hidden p-1" onClick={() => setMobile(true)} aria-label="Open menu" aria-expanded={mobile} aria-controls="mobile-navigation" data-testid="button-menu"><Menu className="w-5 h-5" /></button>
          <div className="hidden lg:block"><Wordmark /></div>
        </div>
        <div className="lg:hidden"><Wordmark /></div>
        <nav aria-label="Main navigation" className="hidden lg:flex justify-center items-center gap-7 xl:gap-10 whitespace-nowrap">
          <Link href="/" className={nav} data-testid="link-nav-home">Home</Link>
          <div className="relative group">
            <Link href="/shop" className={`${nav} inline-flex items-center gap-1`} data-testid="link-nav-shop">Shop By <ChevronDown className="w-3 h-3" /></Link>
            <div className="absolute z-50 left-1/2 -translate-x-1/2 top-full pt-5 invisible opacity-0 pointer-events-none group-hover:visible group-hover:opacity-100 group-hover:pointer-events-auto group-focus-within:visible group-focus-within:opacity-100 group-focus-within:pointer-events-auto transition-[opacity,visibility]">
              <div className="bg-background border border-border w-72 max-h-[70dvh] overflow-y-auto overscroll-contain whitespace-normal py-3 shadow-[0_12px_32px_hsl(340_45%_30%/.18)]">
                <Link href="/shop" className="block px-5 py-2 text-sm hover:bg-secondary" data-testid="link-dropdown-all">All flowers</Link>
                {categories.map((c) => <Link key={c.slug} href={`/shop?c=${c.slug}`} className="block px-5 py-2 text-sm hover:bg-secondary" data-testid={`link-dropdown-${c.slug}`}>{c.name}</Link>)}
              </div>
            </div>
          </div>
          <Link href="/story" className={nav} data-testid="link-nav-story">Our Story</Link>
          <Link href="/contact" className={nav} data-testid="link-nav-contact">Contact</Link>
        </nav>
        <div className="flex justify-end items-center gap-4">
          <button onClick={onSearch} aria-label="Search" data-testid="button-search"><Search className="w-5 h-5" strokeWidth={1.4} /></button>
          <button onClick={() => setOpen(true)} aria-label="Bag" className="relative" data-testid="button-bag">
            <ShoppingBag className="w-5 h-5" strokeWidth={1.4} />
            {count > 0 && <span className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-primary text-primary-foreground text-[10px] grid place-items-center" data-testid="text-bag-count">{count}</span>}
          </button>
        </div>
      </div>
      {mobile && (
        <div id="mobile-navigation" role="dialog" aria-modal="true" aria-label="Navigation menu" className="fixed inset-0 z-50 bg-background flex flex-col p-6 overflow-y-auto">
          <div className="flex justify-between items-center"><Wordmark /><button onClick={() => setMobile(false)} aria-label="Close menu" data-testid="button-close-menu"><X className="w-5 h-5" /></button></div>
          <nav className="mt-14 flex flex-col gap-6 font-serif text-4xl" onClick={(event) => { if ((event.target as HTMLElement).closest("a")) setMobile(false); }}>
            <Link href="/" data-testid="link-mobile-home">Home</Link>
            <Link href="/shop" data-testid="link-mobile-shop">Shop all</Link>
            {categories.map((c) => <Link key={c.slug} href={`/shop?c=${c.slug}`} className="text-2xl italic pl-4 text-foreground/70" data-testid={`link-mobile-${c.slug}`}>{c.name}</Link>)}
            <Link href="/story" data-testid="link-mobile-story">Our Story</Link>
            <Link href="/contact" data-testid="link-mobile-contact">Contact</Link>
          </nav>
        </div>
      )}
    </header>
  );
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [, nav] = useLocation();
  const res = q.trim() ? products.filter((p) => (p.name + p.short + p.category).toLowerCase().includes(q.toLowerCase())) : [];
  return (
    <div className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-background px-5 md:px-10 py-10 rise" onClick={(e) => e.stopPropagation()}>
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-4 border-b border-foreground/30 pb-3">
            <Search className="w-5 h-5" strokeWidth={1.3} />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") onClose(); if (e.key === "Enter" && q.trim()) { trackEvent("search_submitted", { result_count: res.length, method: "enter" }); nav(`/shop?q=${encodeURIComponent(q)}`); onClose(); } }} placeholder="Search roses, posies, boxes..." className="flex-1 bg-transparent outline-none font-serif text-3xl placeholder:text-foreground/30" data-testid="input-search" />
            <button onClick={onClose} aria-label="Close search" data-testid="button-close-search"><X className="w-5 h-5" /></button>
          </div>
          <div className="mt-6 grid gap-3">
            {q && res.length === 0 && <p className="text-muted-foreground font-serif italic text-xl">Nothing by that name yet. Try “rose” or “box”.</p>}
            {res.map((p) => (
              <button key={p.id} onClick={() => { trackEvent("search_submitted", { result_count: res.length, method: "result_click" }); trackEvent("search_result_selected", { product_id: p.id, category_id: p.category }); nav(`/product/${p.id}`); onClose(); }} className="flex items-center gap-4 text-left hover:bg-secondary p-2 transition-colors" data-testid={`result-${p.id}`}>
                <img src={p.image} alt="" className="w-14 h-14 object-contain bg-white" /><span className="font-serif text-xl flex-1">{p.name}</span><span className="text-sm">{formatPrice(p.price)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BagDrawer() {
  const { open, setOpen, lines, setQty, remove, subtotal } = useBag();
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current) trackEvent("bag_viewed", { item_count: lines.reduce((sum, line) => sum + line.qty, 0), subtotal, currency: "INR" });
    wasOpen.current = open;
  }, [open, lines, subtotal]);
  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}>
      <div className={`absolute inset-0 bg-foreground/30 transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
      <aside className={`absolute right-0 top-0 h-full w-full max-w-md bg-background flex flex-col transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between px-6 h-20 border-b border-border">
          <h2 className="font-serif text-3xl">Your bag</h2>
          <button onClick={() => setOpen(false)} aria-label="Close bag" data-testid="button-close-bag"><X className="w-5 h-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {lines.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-4">
              <p className="font-serif italic text-3xl text-foreground/70">Nothing tucked in yet.</p>
              <p className="text-sm text-muted-foreground max-w-[16rem]">Gather a few blooms and they will wait here for you.</p>
              <Link href="/shop" onClick={() => setOpen(false)} className="label border-b border-foreground pb-1" data-testid="link-bag-shop">Browse flowers</Link>
            </div>
          ) : lines.map((l) => (
            <div key={l.id} className="flex gap-4 py-4 border-b border-border" data-testid={`row-bag-${l.id}`}>
              <img src={l.product.image} alt={l.product.name} className="w-20 h-24 object-contain bg-white" />
              <div className="flex-1">
                <div className="flex justify-between gap-2"><p className="font-serif text-xl leading-tight">{l.product.name}</p><p className="text-sm">{formatPrice(l.product.price * l.qty)}</p></div>
                <p className="text-xs text-muted-foreground mt-1">{l.product.short}</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center border border-border">
                    <button className="p-2 hover:bg-secondary" onClick={() => setQty(l.id, l.qty - 1)} aria-label="Decrease" data-testid={`button-dec-${l.id}`}><Minus className="w-3 h-3" /></button>
                    <span className="w-8 text-center text-sm" data-testid={`text-qty-${l.id}`}>{l.qty}</span>
                    <button className="p-2 hover:bg-secondary" onClick={() => setQty(l.id, l.qty + 1)} aria-label="Increase" data-testid={`button-inc-${l.id}`}><Plus className="w-3 h-3" /></button>
                  </div>
                  <button className="text-xs underline underline-offset-4 text-muted-foreground hover:text-foreground" onClick={() => remove(l.id)} data-testid={`button-remove-${l.id}`}>Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {lines.length > 0 && (
          <div className="border-t border-border p-6 bg-secondary/50">
            <div className="flex justify-between font-serif text-2xl"><span>Subtotal</span><span data-testid="text-subtotal">{formatPrice(subtotal)}</span></div>
            <p className="text-xs text-muted-foreground mt-1">Example prices. Taxes and delivery not calculated.</p>
            {import.meta.env.VITE_CASHFREE_CHECKOUT_ENABLED === "true" ? (
              <Link href="/checkout" onClick={() => setOpen(false)} className="mt-5 block w-full bg-primary text-primary-foreground py-4 text-center label hover:bg-[hsl(340_48%_32%)] transition-colors" data-testid="button-checkout">Continue to checkout</Link>
            ) : (
              <button disabled className="mt-5 w-full bg-primary/40 text-primary-foreground py-4 label cursor-not-allowed" data-testid="button-checkout">Sandbox testing in progress</button>
            )}
            <p className="text-xs text-muted-foreground mt-3 leading-relaxed">Cashfree sandbox only. Checkout stays disabled until successful, failed, cancelled and retry tests are completed.</p>
          </div>
        )}
      </aside>
    </div>
  );
}

function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground mt-0">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-20 grid sm:grid-cols-2 lg:grid-cols-[1.6fr_.8fr_.8fr_1.4fr] gap-12">
        <div>
          <p className="font-serif text-5xl">Blooms<span className="italic text-[hsl(345_72%_85%)]">by</span>Sayu</p>
          <p className="mt-4 max-w-sm text-primary-foreground/70 text-sm leading-relaxed">Handmade forever flowers, wrapped for the people you keep thinking about.</p>
        </div>
        <div><p className="label text-[hsl(345_72%_85%)] mb-4">Shop</p>{categories.map((c) => <Link key={c.slug} href={`/shop?c=${c.slug}`} className="block text-sm py-1 hover:text-[hsl(345_72%_85%)]" data-testid={`link-footer-${c.slug}`}>{c.name}</Link>)}</div>
        <div><p className="label text-[hsl(345_72%_85%)] mb-4">Studio</p>
          <Link href="/story" className="block text-sm py-1 hover:text-[hsl(345_72%_85%)]" data-testid="link-footer-story">Our Story</Link>
          <Link href="/contact" className="block text-sm py-1 hover:text-[hsl(345_72%_85%)]" data-testid="link-footer-contact">Contact</Link>
          <Link href="/#faq" className="block text-sm py-1 hover:text-[hsl(345_72%_85%)]" data-testid="link-footer-faq">FAQs</Link>
        </div>
        <div className="min-w-0">
          <p className="label text-[hsl(345_72%_85%)] mb-5">Say hello</p>
          <div className="space-y-4">
            {[
              { label: "WhatsApp", value: site.contact.whatsapp, href: site.contact.whatsappUrl, Icon: MessageCircle },
              { label: "Instagram", value: site.contact.instagram, href: site.contact.instagramUrl, Icon: Instagram },
              { label: "Facebook", value: "Blooms.by.Sayu", href: site.contact.facebookUrl, Icon: Facebook },
            ].map(({ label, value, href, Icon }) => (
              <a key={label} href={href} onClick={() => trackEvent("contact_clicked", { channel: label.toLowerCase(), location: "footer" })} target="_blank" rel="noopener noreferrer" aria-label={`${label}: ${value}`} className="group flex items-center gap-3 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[hsl(345_72%_85%)]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary-foreground/20 text-[hsl(345_72%_85%)] transition-colors group-hover:bg-primary-foreground/10"><Icon size={16} strokeWidth={1.5} aria-hidden="true" /></span>
                <span className="min-w-0 flex-1"><span className="block text-[10px] uppercase tracking-[.16em] text-primary-foreground/55 mb-1">{label}</span><span className="block text-sm leading-relaxed break-words text-primary-foreground/90 group-hover:underline underline-offset-4">{value}</span></span>
                <ArrowUpRight size={14} className="shrink-0 text-primary-foreground/40 transition-colors group-hover:text-primary-foreground" aria-hidden="true" />
              </a>
            ))}
            <div className="flex items-center gap-3 border-t border-primary-foreground/15 pt-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary-foreground/10 text-primary-foreground/40"><Mail size={16} strokeWidth={1.5} aria-hidden="true" /></span>
              <div><span className="block text-[10px] uppercase tracking-[.16em] text-primary-foreground/55 mb-1">Email</span><span className="text-sm text-primary-foreground/50">{site.contact.email}</span></div>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-primary-foreground/15 px-5 md:px-10 py-6 text-xs text-primary-foreground/50 max-w-[1440px] mx-auto flex justify-between flex-wrap gap-2">
        <span>© {new Date().getFullYear()} {site.name}</span><span>Example catalog. Details will be updated.</span>
      </div>
    </footer>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [search, setSearch] = useState(false);
  const [loc] = useLocation();
  useEffect(() => { if (!window.location.hash) window.scrollTo(0, 0); }, [loc]);
  return (
    <div className="min-h-[100dvh] flex flex-col">
      <Header onSearch={() => { trackEvent("search_opened", { location: "header" }); setSearch(true); }} />
      <main className="flex-1">{children}</main>
      <Footer />
      <BagDrawer />
      {search && <SearchOverlay onClose={() => setSearch(false)} />}
    </div>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const [location] = useLocation();
  const trackSelection = () => trackEvent("product_selected", {
    product_id: p.id,
    category_id: p.category,
    location: location === "/" ? "home" : location === "/shop" ? "shop" : "related_products",
    example_product: p.isExample !== false,
  });
  return (
    <div className="group" data-testid={`card-product-${p.id}`}>
      <Link href={`/product/${p.id}`} onClick={trackSelection} className="block relative overflow-hidden bg-white aspect-[4/5]" data-testid={`link-product-${p.id}`}>
        <img src={p.image} alt={p.name} loading="lazy" className="w-full h-full object-contain transition-transform duration-[1200ms] ease-out group-hover:scale-105" />
      </Link>
      <div className="mt-4 flex justify-between items-start gap-3">
        <Link href={`/product/${p.id}`} onClick={trackSelection} className="font-serif text-2xl leading-tight hover:italic" data-testid={`text-name-${p.id}`}>{p.name}</Link>
        <p className="text-sm whitespace-nowrap" data-testid={`text-price-${p.id}`}>{formatPrice(p.price)}</p>
      </div>
    </div>
  );
}
