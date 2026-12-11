import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, FileText, Lightbulb } from "lucide-react";
import { FAQSection } from "@/components/marketing/faq-section";
import { PageIntro } from "@/components/marketing/page-primitives";
import { MarketingArtwork } from "@/components/marketing/marketing-artwork";

export const metadata: Metadata = {
  title: "Resources",
  description: "Practical guides to AI website generation, structured design data, and writing a useful website brief.",
  alternates: { canonical: "/resources" },
  openGraph: {
    title: "Resources | UI Studio",
    description: "Guides for getting started with AI-assisted website design.",
    url: "/resources",
  },
};

const guides = [
  {
    title: "Getting started with AI website generation",
    summary: "What you need before your first generation request and what happens after you submit a brief.",
    href: "/resources/getting-started-with-ai-website-generation",
    label: "Getting started",
    icon: BookOpen,
  },
  {
    title: "How schema validation keeps AI output predictable",
    summary: "A practical explanation of structured design data, validation boundaries, and why valid JSON is not the same as a finished site.",
    href: "/resources/how-schema-validation-works",
    label: "Design data",
    icon: FileText,
  },
  {
    title: "Writing an effective website brief",
    summary: "A simple framework for describing goals, audience, content, and visual direction to an AI provider.",
    href: "/resources/writing-a-website-brief",
    label: "Prompt writing",
    icon: Lightbulb,
  },
];

export default function ResourcesPage() {
  return (
    <main>
      <PageIntro
        eyebrow="Resources"
        title="Useful context for your next website brief."
        description="Start with the practical guides below. They explain the current generation foundation and how to provide clear input without overstating what the product can do."
        visual={<MarketingArtwork variant="library" />}
      />
      <section className="mx-auto max-w-[1160px] px-5 pb-12 sm:px-8 sm:pb-16">
        <div className="grid gap-3 md:grid-cols-3">
          {guides.map(({ title, summary, href, label, icon: Icon }, index) => (
            <article key={href} className={`flex min-h-[270px] flex-col rounded-2xl border p-5 sm:p-6 ${index === 1 ? "border-zinc-900 bg-zinc-900 text-white" : "border-border bg-white"}`}>
              <div className="flex items-center justify-between gap-3">
                <span className={`grid h-10 w-10 place-items-center rounded-lg ${index === 1 ? "bg-white/10" : "bg-secondary-background"}`}><Icon className="h-4 w-4" /></span>
                <span className={`text-[9px] ${index === 1 ? "text-white/50" : "text-secondary-text"}`}>{label}</span>
              </div>
              <h2 className="mt-8 text-[15px] font-semibold leading-snug">{title}</h2>
              <p className={`mt-3 text-[13px] leading-6 ${index === 1 ? "text-white/60" : "text-secondary-text"}`}>{summary}</p>
              <Link href={href} className={`mt-auto inline-flex items-center gap-2 pt-6 text-[13px] font-medium ${index === 1 ? "text-white" : "text-foreground"}`}>Read guide <ArrowRight className="h-3.5 w-3.5" /></Link>
            </article>
          ))}
        </div>
      </section>
      <section className="border-t border-border bg-[#F6F6F5]">
        <FAQSection />
      </section>
    </main>
  );
}
