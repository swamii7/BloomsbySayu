import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { site } from "@/data/site";
import { trackEvent } from "@/lib/analytics";

export function Faq() {
  return (
    <section id="faq" className="max-w-[1440px] mx-auto px-5 md:px-10 py-24 md:py-32 grid md:grid-cols-[1fr_1.4fr] gap-12">
      <div><p className="label text-[hsl(343_45%_55%)]">Questions</p><h2 className="font-serif text-5xl md:text-6xl mt-4 leading-[1]">Before you <em>gift</em>.</h2></div>
      <Accordion type="single" collapsible onValueChange={(value) => {
        const index = site.faqs.findIndex((_, i) => value === `f${i}`);
        if (index >= 0) trackEvent("faq_opened", { question_id: `f${index}`, question: site.faqs[index].q });
      }} className="border-t border-border">
        {site.faqs.map((f, i) => (
          <AccordionItem key={i} value={`f${i}`} className="border-border">
            <AccordionTrigger className="font-serif text-2xl text-left hover:no-underline py-6" data-testid={`button-faq-${i}`}>{f.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground text-base leading-relaxed pb-6 max-w-xl">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
