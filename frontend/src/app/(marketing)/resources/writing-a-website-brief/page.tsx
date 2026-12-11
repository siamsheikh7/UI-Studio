import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, FileText } from "lucide-react";
import { CapabilityStatus } from "@/components/marketing/page-primitives";
import { MarketingArtwork } from "@/components/marketing/marketing-artwork";

export const metadata: Metadata = {
  title: "Writing an Effective Website Brief",
  description: "Use a simple audience, goal, content, and visual direction framework to write clearer briefs for AI-assisted website generation.",
  alternates: { canonical: "/resources/writing-a-website-brief" },
  openGraph: {
    title: "Writing an Effective Website Brief | UI Studio",
    description: "A practical brief-writing framework for AI-assisted website generation.",
    url: "/resources/writing-a-website-brief",
  },
};

const prompts = [
  ["Purpose", "What does this website do, and what should a visitor understand first?"],
  ["Audience", "Who is it for? Include needs, context, and familiarity with the subject."],
  ["Content", "What information, sections, calls to action, or proof points are essential?"],
  ["Visual direction", "Describe the mood, typography, color preferences, and layout references in words."],
  ["Constraints", "Mention responsive needs, accessibility expectations, content length, or technical limits."],
];

export default function BriefGuidePage() {
  return (
    <main className="mx-auto max-w-[900px] px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16">
      <Link href="/resources" className="inline-flex items-center gap-2 text-[10px] font-medium text-secondary-text hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" />All resources</Link>
      <article className="mt-8">
        <div className="flex flex-wrap items-center gap-3"><CapabilityStatus tone="neutral">Prompt writing</CapabilityStatus><span className="text-[9px] text-secondary-text">4 minute read</span></div>
        <h1 className="mt-5 text-[clamp(2.4rem,5vw,4.2rem)] font-medium leading-[1.02] tracking-[-.065em]">Writing an effective website brief</h1>
        <p className="mt-5 max-w-2xl text-[14px] leading-7 text-secondary-text">A useful website brief replaces vague adjectives with context. Tell the generation system what the site is for, who it serves, and what the design should help visitors do.</p>
        <div className="mt-8"><MarketingArtwork variant="brief" /></div>

        <div className="mt-9 grid gap-3 sm:grid-cols-2">
          {prompts.map(([title, question], index) => (
            <section key={title} className={`rounded-xl border p-4 sm:p-5 ${index === 0 ? "border-zinc-900 bg-zinc-900 text-white sm:col-span-2" : "border-border bg-white"}`}>
              <span className={`font-mono text-[9px] ${index === 0 ? "text-white/50" : "text-secondary-text"}`}>0{index + 1}</span>
              <h2 className="mt-3 text-[12px] font-semibold">{title}</h2>
              <p className={`mt-2 text-[13px] leading-6 ${index === 0 ? "text-white/60" : "text-secondary-text"}`}>{question}</p>
            </section>
          ))}
        </div>

        <div className="mt-9 rounded-2xl border border-border bg-[#F6F6F5] p-5 sm:p-7">
          <div className="flex items-center gap-2"><FileText className="h-4 w-4" /><h2 className="text-[12px] font-semibold">A compact brief template</h2></div>
          <p className="mt-4 rounded-xl border border-zinc-200 bg-white p-4 text-[14px] leading-7 text-secondary-text">Create a [website type] for [audience]. Its main goal is [visitor outcome]. Include [essential content or sections]. Use a [visual direction] style with [specific color or typography preferences]. Make sure the brief accounts for [constraints or responsive needs].</p>
        </div>

        <div className="mt-8 space-y-5">
          <section><h2 className="text-xl font-medium tracking-tight">Be concrete without over-prescribing</h2><p className="mt-3 text-[15px] leading-7 text-secondary-text">“Premium” or “modern” can mean many things. Add useful details: quiet typography, generous margins, clear product photography, or a concise editorial tone. Keep the goal and audience more important than decorative instructions.</p></section>
          <section><h2 className="text-xl font-medium tracking-tight">Treat references as written context</h2><p className="mt-3 text-[15px] leading-7 text-secondary-text">UI Studio can pass a reference URL in the brief, but the current service does not fetch or analyze that page. Describe what you want to take from a reference rather than assuming it will be inspected automatically.</p></section>
          <p className="flex gap-2 rounded-xl border border-border bg-white p-4 text-[13px] leading-6 text-secondary-text"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Review generated data before treating it as finished content or a publishable site. The visual editor and live website export are not available yet.</p>
        </div>
      </article>
      <div className="mt-10 border-t border-border pt-5">
        <Link href="/resources" className="flex items-center justify-between gap-4 rounded-xl border border-border bg-white p-4 hover:bg-secondary-background">
          <span><span className="block text-[9px] text-secondary-text">Continue exploring</span><strong className="mt-1 block text-[11px]">Browse all resources</strong></span><ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </main>
  );
}
