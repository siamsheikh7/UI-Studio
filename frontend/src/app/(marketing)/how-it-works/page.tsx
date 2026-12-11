import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, CircleDot, Clock3, FileText, Layers3, ShieldCheck, Sparkles } from "lucide-react";
import { CapabilityStatus, PageIntro, SectionHeading } from "@/components/marketing/page-primitives";
import { MarketingArtwork } from "@/components/marketing/marketing-artwork";

export const metadata: Metadata = {
  title: "How It Works",
  description: "Follow the current UI Studio workflow from project brief through synchronous AI generation, schema validation, and saved design history.",
  alternates: { canonical: "/how-it-works" },
  openGraph: {
    title: "How It Works | UI Studio",
    description: "A transparent, step-by-step guide to the UI Studio generation foundation.",
    url: "/how-it-works",
  },
};

const steps = [
  { number: "01", title: "Create a project", detail: "Set up a project in your authenticated workspace. Project data is scoped to your account.", state: "Available", icon: Layers3 },
  { number: "02", title: "Write a clear brief", detail: "Describe the website, audience, type, and visual direction. A reference URL can be included as text context.", state: "Available", icon: FileText },
  { number: "03", title: "Choose an available provider", detail: "The backend uses its validated provider configuration. The provider API key remains server-side.", state: "Available", icon: CircleDot },
  { number: "04", title: "Request generation", detail: "The API sends the brief to the provider and processes the request synchronously; it does not claim to start a background worker.", state: "Available", icon: Sparkles },
  { number: "05", title: "Validate the response", detail: "The returned design data must pass the shared Design schema before it can be saved to the project.", state: "Available", icon: ShieldCheck },
  { number: "06", title: "Review the generation record", detail: "The saved design and generation lifecycle metadata can be retrieved through the authenticated project APIs.", state: "Available", icon: Clock3 },
  { number: "07", title: "Continue in the planned editor", detail: "DOM-based editing, section-level AI refinement, visual previews, and Next.js export are future capabilities.", state: "Planned", icon: Check },
];

export default function HowItWorksPage() {
  return (
    <main>
      <PageIntro
        eyebrow="How it works"
        title="From a written brief to validated design data."
        description="The current generation path is deliberately straightforward. You own the project, a configured provider returns structured data, and the backend validates it before saving."
        action={{ label: "Create a project", href: "/register" }}
        secondaryAction={{ label: "Explore features", href: "/features" }}
        visual={<MarketingArtwork variant="workflow" />}
      />

      <section className="mx-auto max-w-[1000px] px-5 pb-14 sm:px-8 sm:pb-20">
        <div className="relative">
          <div aria-hidden="true" className="absolute bottom-8 left-[19px] top-8 hidden w-px bg-zinc-200 sm:block" />
          <ol className="space-y-3">
            {steps.map(({ number, title, detail, state, icon: Icon }) => (
              <li key={number} className="relative grid gap-4 rounded-2xl border border-border bg-white p-4 sm:grid-cols-[48px_1fr_auto] sm:items-center sm:gap-5 sm:p-5">
                <span className={`relative z-10 grid h-10 w-10 place-items-center rounded-xl ${state === "Available" ? "bg-zinc-900 text-white" : "border border-dashed border-zinc-300 bg-white text-zinc-500"}`}><Icon className="h-4 w-4" /></span>
                <div>
                  <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-[9px] text-secondary-text">{number}</span><CapabilityStatus tone={state === "Available" ? "available" : "planned"}>{state}</CapabilityStatus></div>
                  <h2 className="mt-2 text-[13px] font-semibold">{title}</h2>
                  <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-secondary-text">{detail}</p>
                </div>
                {number === "04" && <span className="inline-flex items-center gap-1.5 text-[9px] text-secondary-text sm:justify-self-end"><Clock3 className="h-3.5 w-3.5" /> Synchronous request</span>}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-border bg-[#F6F6F5] px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-[1200px] gap-8 md:grid-cols-[.8fr_1.2fr] md:items-center">
          <SectionHeading eyebrow="Under the hood" title="A provider-independent generation pipeline." description="Each provider adapter returns a normalized response. Project generation validates the design before persistence and returns a structured outcome." />
          <div className="rounded-2xl border border-border bg-white p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2 text-[9px]">
              {["Your brief", "Generation service", "AI provider", "Design schema", "Project"].map((item, index) => <span key={item} className="flex items-center gap-2"><span className={`rounded-lg px-3 py-2 ${index === 4 ? "bg-zinc-900 text-white" : "border border-border bg-[#F6F6F5]"}`}>{item}</span>{index < 4 && <ArrowRight className="h-3 w-3 text-zinc-400" />}</span>)}
            </div>
            <p className="mt-5 border-t border-border pt-4 text-[13px] leading-6 text-secondary-text">If a provider is not configured, generation cannot proceed. Requests do not silently produce a success-shaped placeholder design.</p>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-secondary-text">Looking for the exact current product boundaries?</p>
          <Link href="/features" className="inline-flex items-center gap-2 text-[10px] font-medium">View available and planned features <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
      </section>
    </main>
  );
}
