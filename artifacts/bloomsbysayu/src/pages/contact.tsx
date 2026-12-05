import { Link } from "wouter";
import { site, img } from "@/data/site";
import { trackEvent } from "@/lib/analytics";

export default function Contact() {
  const c = site.contact;
  const rows = [["WhatsApp", c.whatsapp], ["Email", c.email], ["Instagram", c.instagram], ["Facebook", "Blooms.by.Sayu"]];
  const socialLinks: Record<string, string> = { WhatsApp: c.whatsappUrl, Instagram: c.instagramUrl, Facebook: c.facebookUrl };
  return (
    <section className="max-w-[1440px] mx-auto px-5 md:px-10 py-16 md:py-24 grid md:grid-cols-2 gap-12 md:gap-20 items-start">
      <div className="rise">
        <p className="label text-[hsl(343_45%_55%)]">Contact</p>
        <h1 className="font-serif text-6xl md:text-8xl mt-4 leading-[0.92]">Let’s make <em>something</em> lovely.</h1>
        <p className="mt-6 text-foreground/75 max-w-md leading-relaxed">Message us on WhatsApp for flower enquiries, custom colours and gift questions.</p>
        <dl className="mt-12 border-t border-border">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between py-5 border-b border-border gap-6" data-testid={`text-contact-${k.toLowerCase()}`}>
              <dt className="label">{k}</dt><dd className="font-serif italic text-xl text-foreground/60 text-right break-words min-w-0">{socialLinks[k] ? <a href={socialLinks[k]} onClick={() => trackEvent("contact_clicked", { channel: k.toLowerCase(), location: "contact_page" })} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground" aria-label={k === "WhatsApp" ? `Chat on WhatsApp at ${v}` : `Visit ${site.name} on ${k}`}>{v}</a> : v}</dd>
            </div>
          ))}
        </dl>
        <Link href="/shop" onClick={() => trackEvent("shop_cta_clicked", { location: "contact_page" })} className="mt-10 inline-block bg-primary text-primary-foreground px-10 py-4 label hover:bg-[hsl(340_48%_32%)]" data-testid="button-contact-shop">Browse meanwhile</Link>
      </div>
      <img src={img("gallery1.jpg")} alt="A wrapped bouquet as a gift" className="w-full aspect-[4/5] object-cover rise" style={{ animationDelay: ".2s" }} />
    </section>
  );
}
