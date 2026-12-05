import { Link } from "wouter";
import { Reveal } from "@/components/site";
import { site, img } from "@/data/site";

export default function Story() {
  const s = site.story;
  return (
    <>
      <section className="max-w-[1440px] mx-auto px-5 md:px-10 pt-16 md:pt-24 pb-16">
        <p className="label text-[hsl(343_45%_55%)] rise">{s.label}</p>
        <h1 className="font-serif text-6xl md:text-[110px] leading-[0.9] mt-4 max-w-5xl rise" style={{ animationDelay: ".15s" }}>Made slowly, <em className="text-[hsl(343_45%_55%)]">one petal</em> at a time.</h1>
      </section>
      <section className="max-w-[1440px] mx-auto px-5 md:px-10 grid md:grid-cols-[1.2fr_1fr] gap-12 md:gap-20 pb-24">
        <Reveal>
          <figure>
            <img src={img(s.founder.portrait)} alt={`${s.founder.name}, founder and florist of BloomsbySayu`} width={1024} height={1024} className="w-full aspect-[4/5] object-cover object-top" />
            <figcaption className="mt-5">
              <p className="font-serif text-3xl">{s.founder.name}</p>
              <p className="label text-[hsl(343_45%_55%)] mt-2">{s.founder.role}</p>
              <p className="text-sm text-muted-foreground mt-2">{s.founder.location}</p>
            </figcaption>
          </figure>
        </Reveal>
        <Reveal delay={150} className="md:pt-20 space-y-6 text-lg text-foreground/80 leading-relaxed">
          {s.paragraphs.map((p, i) => <p key={i} className={i === 0 ? "font-serif text-3xl text-foreground leading-snug" : ""}>{p}</p>)}
        </Reveal>
      </section>
      <section className="py-28 text-center px-5">
        <h2 className="font-serif text-5xl md:text-6xl">Find something to <em>keep</em>.</h2>
        <Link href="/shop" className="mt-10 inline-block bg-primary text-primary-foreground px-10 py-4 label hover:bg-[hsl(340_48%_32%)]" data-testid="button-story-shop">Shop the flowers</Link>
      </section>
    </>
  );
}
