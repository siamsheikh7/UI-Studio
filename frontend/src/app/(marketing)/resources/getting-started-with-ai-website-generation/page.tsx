import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, CircleAlert } from "lucide-react";
import { CapabilityStatus } from "@/components/marketing/page-primitives";
import { MarketingArtwork } from "@/components/marketing/marketing-artwork";

export const metadata: Metadata = {
  title: "Getting Started with AI Website Generation",
  description: "Prepare a UI Studio project, write a useful website brief, and understand the current synchronous AI generation workflow.",
  alternates: { canonical: "/resources/getting-started-with-ai-website-generation" },
  openGraph: {
    title: "Getting Started with AI Website Generation | UI Studio",
    description: "A practical introduction to setting up and sending your first generation request.",
    url: "/resources/getting-started-with-ai-website-generation",
  },
};

const preparation = [
  ["Create an account and project", "The project workspace keeps your brief, saved design, and generation records together. Projects are private to the authenticated owner."],
  ["Write the brief before choosing details", "State the website’s purpose, intended audience, core pages or sections, content priorities, and desired visual character."],
  ["Check provider availability", "Generation requires a supported provider and API key configured on the backend. UI Studio does not ask you to put provider credentials in the browser."],
  ["Submit and review the result", "A request runs synchronously. The backend validates provider output against the shared Design schema before saving it to your project."],
];

export default function GettingStartedGuidePage() {
  return (
    <main className="mx-auto max-w-[900px] px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-16">
      <Link href="/resources" className="inline-flex items-center gap-2 text-[10px] font-medium text-secondary-text hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" />All resources</Link>
      <article className="mt-8">
        <div className="flex flex-wrap items-center gap-3"><CapabilityStatus tone="available">Getting started</CapabilityStatus><span className="text-[9px] text-secondary-text">5 minute read</span></div>
        <h1 className="mt-5 text-[clamp(2.4rem,5vw,4.2rem)] font-medium leading-[1.02] tracking-[-.065em]">Getting started with AI website generation</h1>
        <p className="mt-5 max-w-2xl text-[14px] leading-7 text-secondary-text">A good first generation starts with a clear project brief and an available server-side AI provider. Here is what to expect from the current UI Studio workflow.</p>
        <div className="mt-8"><MarketingArtwork variant="workflow" /></div>

        <div className="mt-9 rounded-2xl border border-zinc-200 bg-[#F6F6F5] p-5 sm:p-7">
          <h2 className="text-[16px] font-semibold">Before you begin</h2>
          <ul className="mt-4 space-y-3">
            {preparation.map(([title, text]) => <li key={title} className="flex gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0" /><span><strong className="block text-[13px]">{title}</strong><span className="mt-1 block text-[13px] leading-6 text-secondary-text">{text}</span></span></li>)}
          </ul>
        </div>

        <div className="prose-copy mt-10 space-y-7">
          <section><h2 className="text-xl font-medium tracking-tight">What happens when you generate</h2><p className="mt-3 text-[15px] leading-7 text-secondary-text">UI Studio sends your project brief to the configured provider using the backend adapter. The provider response is normalized, checked against the shared Design schema, and saved only when it passes validation. A generation history record lets you review the request lifecycle.</p></section>
          <section><h2 className="text-xl font-medium tracking-tight">Keep the brief specific and grounded</h2><p className="mt-3 text-[15px] leading-7 text-secondary-text">Describe what the website is for, who it serves, what visitors should do, and the tone or visual direction you prefer. Avoid relying on an AI response to infer business facts or provide final, publication-ready copy.</p></section>
          <section><h2 className="text-xl font-medium tracking-tight">Know the current limits</h2><p className="mt-3 text-[15px] leading-7 text-secondary-text">The current output is structured design data; it is not a rendered interactive site. UI Studio does not currently crawl reference URLs, analyze uploaded screenshots, provide a DOM-based visual editor, or export an independent Next.js project.</p></section>
        </div>

        <aside className="mt-9 flex gap-3 rounded-xl border border-zinc-300 border-dashed bg-white p-4">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
          <p className="text-[13px] leading-6 text-secondary-text">AI generation is unavailable until an administrator configures a provider and valid API key on the server. Provider usage and billing are determined by that provider.</p>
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
