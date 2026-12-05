import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "wouter";
import { Minus, Plus, ArrowLeft } from "lucide-react";
import { ProductCard } from "@/components/site";
import { categories, products, formatPrice } from "@/data/products";
import { useBag } from "@/hooks/use-bag";
import { trackEvent } from "@/lib/analytics";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const p = products.find((x) => x.id === id);
  const [qty, setQty] = useState(1);
  const [selectedPhoto, setSelectedPhoto] = useState<{ productId: string; url: string } | null>(null);
  const { add, setOpen } = useBag();
  const lastViewed = useRef<string | null>(null);
  useEffect(() => {
    if (!p || lastViewed.current === p.id) return;
    lastViewed.current = p.id;
    trackEvent("product_viewed", { product_id: p.id, category_id: p.category, price: p.price, currency: "INR", example_product: p.isExample !== false });
  }, [p]);
  if (!p) return <div className="py-40 text-center"><p className="font-serif text-5xl italic">This flower wandered off.</p><Link href="/shop" className="mt-6 inline-block label border-b border-foreground pb-1" data-testid="link-back-shop">Back to shop</Link></div>;
  const cat = categories.find((c) => c.slug === p.category);
  const related = products.filter((x) => x.id !== p.id).slice(0, 4);
  const photos = [p.image, ...(p.gallery || [])];
  const activePhoto = selectedPhoto?.productId === p.id && photos.includes(selectedPhoto.url) ? selectedPhoto.url : p.image;
  return (
    <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-10 md:py-16">
      <Link href="/shop" className="inline-flex items-center gap-2 label text-foreground/70 hover:text-foreground" data-testid="link-back"><ArrowLeft className="w-4 h-4" /> Shop</Link>
      <div className="mt-8 grid md:grid-cols-2 gap-10 md:gap-20">
        <div className="self-start">
          <div className="bg-white overflow-hidden"><img src={activePhoto} alt={`${p.name} — ${activePhoto === p.image ? "front view" : "detail view"}`} className="w-full h-auto object-contain" data-testid="image-product-main" /></div>
          {photos.length > 1 && <div className="mt-4 flex gap-3" aria-label="Product photos">
            {photos.map((photo, index) => <button key={photo} type="button" onClick={() => setSelectedPhoto({ productId: p.id, url: photo })} aria-label={`View ${index === 0 ? "front" : "detail"} photo of ${p.name}`} aria-pressed={activePhoto === photo} className={`w-24 h-24 border-2 bg-white p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${activePhoto === photo ? "border-primary" : "border-border hover:border-primary/50"}`} data-testid={`button-product-photo-${index}`}><img src={photo} alt={index === 0 ? "Front view" : "Detail view"} className="w-full h-full object-contain" /></button>)}
          </div>}
        </div>
        <div className="md:py-10 rise" style={{ animationDelay: ".15s" }}>
          <Link href={`/shop?c=${p.category}`} className="label text-[hsl(343_45%_55%)]" data-testid="link-category">{p.categoryLabel || cat?.name}</Link>
          <h1 className="font-serif text-5xl md:text-7xl mt-3 leading-[0.95]" data-testid="text-product-name">{p.name}</h1>
          <p className="text-2xl mt-5" data-testid="text-product-price">{formatPrice(p.price)}</p>
          <h2 className="font-serif text-2xl mt-8">Product Description</h2>
          <p className="mt-3 text-foreground/75 leading-relaxed max-w-md whitespace-pre-line">{p.description}</p>
          <h2 className="font-serif text-2xl mt-8">{p.detailsTitle || "Product Details"}</h2>
          <ul className="mt-6 space-y-2 text-sm">{p.details.map((d) => <li key={d} className="flex gap-3"><span className="w-4 h-px bg-[hsl(343_45%_55%)] mt-2.5" />{d}</li>)}</ul>
          {p.occasions && <section className="mt-8"><h2 className="font-serif text-2xl">Perfect For</h2><ul className="mt-4 flex flex-wrap gap-2">{p.occasions.map((occasion) => <li key={occasion} className="bg-secondary border border-border px-3 py-2 text-sm">{occasion}</li>)}</ul></section>}
          <div className="mt-10 flex gap-3">
            <div className="flex items-center border border-foreground/60">
              <button className="p-4 hover:bg-secondary" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease" data-testid="button-qty-dec"><Minus className="w-3 h-3" /></button>
              <span className="w-8 text-center" data-testid="text-qty">{qty}</span>
              <button className="p-4 hover:bg-secondary" onClick={() => setQty(qty + 1)} aria-label="Increase" data-testid="button-qty-inc"><Plus className="w-3 h-3" /></button>
            </div>
            <button onClick={() => { add(p.id, qty); setQty(1); setOpen(true); }} className="flex-1 bg-primary text-primary-foreground label hover:bg-[hsl(340_48%_32%)] transition-colors" data-testid="button-add-to-bag">Add to bag</button>
          </div>
          <p className="text-xs text-muted-foreground mt-4">{p.isExample !== false && "Example product. "}Secure sandbox checkout is available from your bag.</p>
        </div>
      </div>
      <div className="mt-28"><h2 className="font-serif text-4xl md:text-5xl mb-10">You may also <em>love</em></h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
      </div>
    </div>
  );
}
