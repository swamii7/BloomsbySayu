import { Link } from "wouter";
import { ArrowRight, Flower2 } from "lucide-react";
import { Reveal, ProductCard } from "@/components/site";
import { Faq } from "@/components/faq";
import { categories, products } from "@/data/products";
import { site, img } from "@/data/site";
import { trackEvent } from "@/lib/analytics";

export default function Home() {
  const h = site.hero;
  return (
    <>
      <section className="flex flex-col bg-background">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 pt-12 pb-10 md:pt-16 md:pb-12 w-full text-center">
          <div className="max-w-4xl w-full mx-auto">
            <p className="label text-[hsl(343_45%_40%)]">{h.label}</p>
            <h1 className="font-serif text-[clamp(2.5rem,11vw,3.25rem)] md:text-[60px] lg:text-[72px] xl:text-[82px] leading-[1.05] mt-5 text-foreground" data-testid="text-hero-title">{h.titleA} <em className="text-[hsl(343_45%_40%)]">{h.titleItalic}</em><br />{h.titleB}</h1>
            <p className="mt-6 max-w-xl mx-auto text-foreground/90 leading-relaxed">{h.body}</p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-6 lg:gap-8">
              <Link href="/shop" onClick={() => trackEvent("shop_cta_clicked", { location: "home_hero" })} className="bg-primary text-primary-foreground px-10 py-4 label hover:bg-[hsl(340_48%_32%)] transition-colors" data-testid="button-hero-shop">Shop the flowers</Link>
              <Link href="/story" className="label border-b border-foreground/60 pb-1 hover:border-foreground" data-testid="link-hero-story">Our story</Link>
            </div>
          </div>
        </div>
        <img src={img("home-hero-sharp.webp")} alt="Pink velvet-wire roses and white daisies wrapped in blush paper" width={1024} height={1024} fetchPriority="high" loading="eager" decoding="async" className="block w-[80%] h-auto max-w-[480px] mx-auto object-contain" />
      </section>

      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-24 md:py-32">
        <Reveal className="flex items-end justify-between mb-12 gap-6">
          <div><p className="label text-[hsl(343_45%_55%)]">Collections</p><h2 className="font-serif text-5xl md:text-6xl mt-3">Shop by <em>category</em></h2></div>
          <Link href="/shop" onClick={() => trackEvent("shop_cta_clicked", { location: "home_categories" })} className="hidden md:inline-flex items-center gap-2 label hover:gap-3 transition-all" data-testid="link-all-categories">View all <ArrowRight className="w-4 h-4" /></Link>
        </Reveal>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {categories.map((c, i) => (
            <Reveal key={c.slug} delay={(i % 4) * 60}>
              <Link href={`/shop?c=${c.slug}`} className="group block" data-testid={`link-category-${c.slug}`}>
                <div className="overflow-hidden aspect-square bg-secondary">
                  {c.image ? <img src={c.image} alt={c.name} loading="lazy" className="w-full h-full object-contain bg-white transition-transform duration-[1400ms] group-hover:scale-105" /> : <div className="h-full flex flex-col items-center justify-center gap-4 border border-border/60 text-primary px-4 text-center transition-colors group-hover:bg-primary/5"><span className="label text-muted-foreground">{String(i + 1).padStart(2, "0")}</span><Flower2 className="w-12 h-12 md:w-16 md:h-16" strokeWidth={1} aria-hidden="true" /><span className="label text-[10px]">Explore collection</span></div>}
                </div>
                <p className="font-serif text-2xl md:text-3xl mt-4 group-hover:italic">{c.name}</p>
                <p className="text-xs text-muted-foreground mt-1">{c.blurb}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-secondary/60 py-24 md:py-32">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <Reveal className="text-center mb-14"><p className="label text-[hsl(343_45%_55%)]">Our collection</p><h2 className="font-serif text-5xl md:text-6xl mt-3">Explore our <em>blooms</em></h2></Reveal>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {products.slice(0, 4).map((p, i) => <Reveal key={p.id} delay={i * 90}><ProductCard p={p} /></Reveal>)}
          </div>
        </div>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-24 md:py-36 grid md:grid-cols-2 gap-12 md:gap-20 items-center">
        <Reveal className="relative">
          <img src={img(site.story.founder.portrait)} alt={`${site.story.founder.name}, founder of BloomsbySayu`} width={1024} height={1024} loading="lazy" className="w-full aspect-[4/5] object-cover object-top" />
          <div className="hidden md:block absolute -bottom-8 -right-8 w-40 h-40 bg-accent -z-10" />
        </Reveal>
        <Reveal delay={150}>
          <p className="label text-[hsl(343_45%_55%)]">Meet the maker</p>
          <h2 className="font-serif text-5xl md:text-7xl mt-4 leading-[0.95]">Made slowly,<br /><em>one petal</em> at a time.</h2>
          <p className="mt-6 text-foreground/75 leading-relaxed max-w-md">{site.story.paragraphs[0]}</p>
          <Link href="/story" className="mt-10 inline-flex items-center gap-2 label border-b border-foreground pb-1 hover:gap-3 transition-all" data-testid="link-craft-story">Read our story <ArrowRight className="w-4 h-4" /></Link>
        </Reveal>
      </section>

      <section className="bg-accent/50 py-20 overflow-hidden">
        <p className="font-serif italic text-[13vw] md:text-[9vw] leading-none whitespace-nowrap text-primary/80 text-center">a bouquet that keeps</p>
      </section>

      <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-24 md:py-32">
        <Reveal className="mb-12"><p className="label text-[hsl(343_45%_55%)]">In their homes</p><h2 className="font-serif text-5xl md:text-6xl mt-3">Where they <em>end up</em></h2></Reveal>
        <div className="grid grid-cols-2 md:grid-cols-12 gap-4 md:gap-6">
          <Reveal className="col-span-2 md:col-span-7"><img src={img("gallery1.jpg")} alt="A wrapped bouquet held as a gift" loading="lazy" className="w-full aspect-[4/3] object-cover" /></Reveal>
          <Reveal className="md:col-span-5" delay={100}><img src={img("gallery2.jpg")} alt="Arrangement on a bedside table" loading="lazy" className="w-full aspect-[4/5] md:aspect-auto md:h-full object-cover" /></Reveal>
          <Reveal className="md:col-span-5" delay={150}><img src={img("gallery3.jpg")} alt="Ribbons and paper roses flat lay" loading="lazy" className="w-full aspect-[4/5] object-cover" /></Reveal>
          <Reveal className="col-span-2 md:col-span-7 flex flex-col justify-center bg-secondary p-10 md:p-16" delay={200}>
            <p className="font-serif text-3xl md:text-5xl leading-tight">“Flowers for the people who keep their birthday cards.”</p>
            <p className="label mt-6 text-[hsl(343_45%_55%)]">— the studio</p>
          </Reveal>
        </div>
      </section>

      <Faq />
    </>
  );
}
