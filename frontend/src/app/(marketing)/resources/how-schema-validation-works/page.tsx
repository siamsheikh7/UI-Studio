import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Braces, Check, CircleAlert } from "lucide-react";
import { CapabilityStatus } from "@/components/marketing/page-primitives";
import { MarketingArtwork } from "@/components/marketing/marketing-artwork";

export const metadata: Metadata = {
  title: "How Schema Validation Works",
  description: "Learn how UI Studio validates AI-generated design data against one shared schema and what that validation does—and does not—guarantee.",
  alternates: { canonical: "/resources/how-schema-validation-works" },
  openGraph: {
    title: "How Schema Validation Works | UI Studio",
    description: "A plain-language guide to structured design output and schema validation.",
    url: "/resources/how-schema-validation-works",
  },
};

export default function SchemaGuidePage() {
  return (
    <main className="mx-auto max-w-[900px] px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16">
      <Link href="/resources" className="inline-flex items-center gap-2 text-[10px] font-medium text-secondary-text hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" />All resources</Link>
      <article className="mt-8">
        <div className="flex flex-wrap items-center gap-3"><CapabilityStatus tone="available">Design data</CapabilityStatus><span className="text-[9px] text-secondary-text">6 minute read</span></div>
        <h1 className="mt-5 text-[clamp(2.4rem,5vw,4.2rem)] font-medium leading-[1.02] tracking-[-.065em]">How schema validation keeps AI output predictable</h1>
        <p className="mt-5 max-w-2xl text-[14px] leading-7 text-secondary-text">AI responses can be inconsistent in shape. A shared schema gives UI Studio a defined structure to check before generated design data is stored.</p>
        <div className="mt-8"><MarketingArtwork variant="schema" /></div>

        <div className="mt-9 rounded-2xl bg-zinc-900 p-5 text-white sm:p-7">
          <div className="flex items-center gap-2"><Braces className="h-4 w-4 text-white/70" /><p className="text-[10px] font-semibold">One validation boundary</p></div>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-[8px]">
            {["Provider response", "Shared Design schema", "Saved project data"].map((item, index) => <span key={item} className="flex items-center gap-2"><span className="rounded-lg border border-white/15 bg-white/5 px-3 py-2">{item}</span>{index < 2 && <ArrowRight className="h-3 w-3 text-white/40" />}</span>)}
          </div>
        </div>

        <div className="mt-10 space-y-8">
          <section><h2 className="text-xl font-medium tracking-tight">What the schema describes</h2><p className="mt-3 text-[15px] leading-7 text-secondary-text">The shared schema defines a versioned design object with a root page or component, registered components, and export settings. Component data can include layout, color, typography, spacing, responsive fields, assets, and metadata. The generation service checks the provider output against this existing schema rather than inventing a separate format.</p></section>
          <section><h2 className="text-xl font-medium tracking-tight">Why validate before saving?</h2><p className="mt-3 text-[15px] leading-7 text-secondary-text">Validation catches missing or malformed fields at the boundary between an external provider and project storage. That gives the application a consistent data shape to persist and retrieve, and lets invalid output fail explicitly instead of becoming saved project data.</p></section>
          <section><h2 className="text-xl font-medium tracking-tight">What validation cannot guarantee</h2><p className="mt-3 text-[15px] leading-7 text-secondary-text">A schema-valid response is not proof that its copy is accurate, its design is visually polished, it meets accessibility standards, or it renders as a finished website. Validation checks structure and declared constraints—not subjective quality or business truth.</p></section>
        </div>

        <aside className="mt-9 flex gap-3 rounded-xl border border-zinc-300 border-dashed bg-white p-4">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
          <p className="text-[13px] leading-6 text-secondary-text">UI Studio’s visual editor, live renderer, and standalone export are planned. The current validated design is structured project data, not an interactive page preview.</p>
        </aside>
      </article>
      <div className="mt-10 border-t border-border pt-5">
        <Link href="/resources/writing-a-website-brief" className="flex items-center justify-between gap-4 rounded-xl border border-border bg-white p-4 hover:bg-secondary-background">
          <span><span className="block text-[9px] text-secondary-text">Next guide</span><strong className="mt-1 block text-[11px]">Writing an effective website brief</strong></span><ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </main>
  );
}
