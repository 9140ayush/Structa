import React from "react";
import { FAQ_ITEMS } from "@/lib/marketing-content";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SectionHeading } from "@/components/marketing/primitives/SectionHeading";
import { Reveal } from "@/components/marketing/primitives/Reveal";

// TODO(verify): Review AI provider wording (Gemini + OpenAI) and final pricing FAQ details in lib/marketing-content.ts before general availability launch.

interface FaqSectionProps {
  title?: string;
  subtitle?: string;
  className?: string;
}

export function FaqSection({
  title = "Frequently asked questions",
  subtitle = "Answers grounded in Structa's current architecture, supported languages, and billing setup.",
  className = "",
}: FaqSectionProps) {
  return (
    <section
      id="faq"
      className={`relative py-20 sm:py-24 ${className}`}
      aria-labelledby="faq-heading"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="FAQ"
            headingId="faq-heading"
            title={title}
            subtitle={subtitle}
            className="mb-12"
          />
        </Reveal>

        <Reveal delay={0.05}>
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface/70 px-6 backdrop-blur-xl shadow-sm">
            <Accordion defaultValue={[FAQ_ITEMS[0].id]}>
              {FAQ_ITEMS.map((item) => (
                <AccordionItem key={item.id} value={item.id}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionContent>{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
