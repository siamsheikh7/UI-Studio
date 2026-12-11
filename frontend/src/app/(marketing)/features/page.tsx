import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Braces,
  Cloud,
  FileStack,
  Image,
  LayoutTemplate,
  Monitor,
  MousePointer2,
  ShieldCheck,
  Smartphone,
  WandSparkles,
} from "lucide-react";
import { CapabilityStatus, PageIntro, SectionHeading } from "@/components/marketing/page-primitives";
import { MarketingArtwork } from "@/components/marketing/marketing-artwork";

export const metadata: Metadata = {
  title: "Features",
  description: "See what UI Studio can do today and which website-building capabilities are still planned.",
  alternates: { canonical: "/features" },
  openGraph: {
    title: "Features | UI Studio",
    description: "A transparent guide to available project and AI generation features and planned editor tools.",
    url: "/features",
  },
};

const live = [
  { title: "Private project management", text: "Create and manage projects with ownership checks, search, status filters, and pagination.", icon: FileStack },
  { title: "AI design generation", text: "Send a brief to a configured provider through the synchronous generation workflow.", icon: Bot },
  { title: "Structured output validation", text: "Validate provider output against the shared Design schema before saving it.", icon: Braces },
  { title: "Cloud provider adapters", text: "Backend adapters support OpenAI, Google Gemini, and Anthropic when configured server-side.", icon: Cloud },
  { title: "Generation history", text: "Review persisted generation requests and their lifecycle results in the project workspace.", icon: ShieldCheck },
  { title: "Brief-based reference context", text: "Include a reference URL as text in a brief; the page itself is not fetched or analyzed.", icon: LayoutTemplate },
];

const planned = [
  { title: "Manual visual editing", text: "DOM-based selection and controls for content, layout, and styles.", icon: MousePointer2 },
  { title: "Section-level AI editing", text: "Refine one selected area while preserving unrelated sections.", icon: WandSparkles },
  { title: "Responsive device previews", text: "Inspect and edit breakpoint-specific layouts on device frames.", icon: Smartphone },
  { title: "Reference screenshots and uploads", text: "Upload images and analyze visual references with storage infrastructure.", icon: Image },
  { title: "Live rendered website preview", text: "Render the saved design into an interactive website preview.", icon: Monitor },
  { title: "Independent Next.js export", text: "Generate a standalone project from the validated design data.", icon: Braces },
];

export default function FeaturesPage() {
  return (
    <main>
      <PageIntro
        eyebrow="Features"
        title="Clear about what works today—and what comes next."
        description="UI Studio is building toward a complete AI website builder. The live foundation covers projects and structured AI generation; the hands-on visual tools are still planned."
        action={{ label: "Start Building", href: "/register" }}
        secondaryAction={{ label: "View the product", href: "/product" }}
        visual={<MarketingArtwork variant="capabilities" />}
      />

      <section className="mx-auto max-w-[1320px] px-5 pb-14 sm:px-8 sm:pb-20">
        <div className="flex flex-wrap items-end justify-between gap-5 border-b border-border pb-5">
          <SectionHeading eyebrow="Available now" title="The working foundation." description="Generation depends on server-side provider configuration. No API credentials are exposed to the browser." />
          <CapabilityStatus tone="available">6 available or limited foundations</CapabilityStatus>
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {live.map(({ title, text, icon: Icon }, index) => (
            <article key={title} className={`rounded-2xl border p-5 sm:p-6 ${index === 0 ? "border-zinc-900 bg-zinc-900 text-white" : "border-border bg-white"}`}>
              <div className="flex items-start justify-between gap-3">
                <span className={`grid h-10 w-10 place-items-center rounded-lg ${index === 0 ? "bg-white/10" : "bg-secondary-background"}`}><Icon className="h-4 w-4" /></span>
                <CapabilityStatus tone={title === "Brief-based reference context" ? "limited" : "available"}>{title === "Brief-based reference context" ? "Limited" : "Available"}</CapabilityStatus>
              </div>
              <h3 className="mt-8 text-[14px] font-semibold">{title}</h3>
              <p className={`mt-2 text-[13px] leading-6 ${index === 0 ? "text-white/60" : "text-secondary-text"}`}>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-[#F6F6F5] px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[1320px]">
          <div className="flex flex-wrap items-end justify-between gap-5 border-b border-zinc-200 pb-5">
            <SectionHeading eyebrow="Planned capabilities" title="The editor experience is still ahead." description="These capabilities describe the product direction. They are not active features or mock controls that perform real edits." />
            <CapabilityStatus tone="planned">6 planned capabilities</CapabilityStatus>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {planned.map(({ title, text, icon: Icon }) => (
              <article key={title} className="flex gap-4 rounded-xl border border-dashed border-zinc-300 bg-white/80 p-4 sm:p-5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-secondary-background text-zinc-600"><Icon className="h-4 w-4" /></span>
                <div><CapabilityStatus tone="planned">Planned</CapabilityStatus><h3 className="mt-3 text-[14px] font-semibold">{title}</h3><p className="mt-2 text-[13px] leading-6 text-secondary-text">{text}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1320px] gap-8 px-5 py-14 sm:px-8 sm:py-20 md:grid-cols-2 md:items-center">
        <div>
          <CapabilityStatus tone="limited">Reference URLs · limited</CapabilityStatus>
          <h2 className="mt-5 text-2xl font-medium leading-tight tracking-[-.05em] sm:text-3xl">A URL is context, not a page analysis.</h2>
          <p className="mt-4 text-[15px] leading-7 text-secondary-text">The project brief can include a reference website address. UI Studio currently passes it as text to generation; it does not crawl the site, inspect its design, or accept screenshot uploads.</p>
        </div>
        <div className="rounded-2xl border border-border bg-white p-5 sm:p-7">
          <p className="text-[9px] font-semibold uppercase tracking-[.15em] text-secondary-text">Current input path</p>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-[9px]">
            {["Project brief", "Optional URL text", "Configured provider", "Validated design"].map((step, index) => <span key={step} className="flex items-center gap-2"><span className="rounded-lg border border-border bg-[#F6F6F5] px-3 py-2">{step}</span>{index < 3 && <ArrowRight className="h-3 w-3 text-zinc-400" />}</span>)}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1320px] px-5 pb-14 sm:px-8">
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-[11px] leading-5 text-secondary-text">Want more detail about the generation flow, project workspace, or future capabilities?</p>
          <Link href="/how-it-works" className="inline-flex items-center gap-2 text-[10px] font-medium">Read how it works <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
      </section>
    </main>
  );
}
