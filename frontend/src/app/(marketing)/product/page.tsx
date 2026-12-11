import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Layers3, Sparkles } from "lucide-react";
import { CapabilityStatus, DarkCallout, PageIntro, ProductWindow, SectionHeading } from "@/components/marketing/page-primitives";
import { MarketingArtwork } from "@/components/marketing/marketing-artwork";

export const metadata: Metadata = {
  title: "Product",
  description: "Explore UI Studio’s AI-assisted website generation and private project workspace, plus what is still in development.",
  alternates: { canonical: "/product" },
  openGraph: {
    title: "Product | UI Studio",
    description: "A focused project workspace and validated AI design generation foundation.",
    url: "/product",
  },
};

const foundation = [
  { number: "01", title: "A private project workspace", text: "Create, find, update, and manage projects tied to your authenticated account. Project access is scoped to its owner." },
  { number: "02", title: "AI generation that is explicit", text: "Submit a project brief to a configured cloud provider. Generation runs synchronously, with request status and history stored by the backend." },
  { number: "03", title: "A validated design foundation", text: "Provider output is checked against the shared Design schema before it is saved. The saved design is structured data, not a rendered preview." },
];

export default function ProductPage() {
  return (
    <main className="overflow-hidden">
      <PageIntro
        eyebrow="The product"
        title="A thoughtful foundation for website creation."
        description="UI Studio brings project management and AI-assisted design generation into one focused workspace. Start with a clear brief, then keep the validated design data with the project it belongs to."
        action={{ label: "Start Building", href: "/register" }}
        secondaryAction={{ label: "See available features", href: "/features" }}
        visual={<MarketingArtwork variant="workspace" />}
      />

      <section className="mx-auto max-w-[1320px] px-5 pb-16 sm:px-8 sm:pb-24">
        <div className="grid items-center gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-12">
          <div className="max-w-lg">
            <CapabilityStatus tone="available">Available foundation</CapabilityStatus>
            <h2 className="mt-5 text-2xl font-medium leading-tight tracking-[-.05em] sm:text-3xl">The current product, shown honestly.</h2>
            <p className="mt-4 text-[15px] leading-7 text-secondary-text">This is an illustrative view of the project and generation workflow. UI Studio currently saves structured design data; a live DOM preview and visual editor are not available yet.</p>
            <div className="mt-6 space-y-3">
              {["Project CRUD with ownership checks", "Configured OpenAI, Gemini, or Anthropic adapters", "Schema validation before design persistence"].map((item) => (
                <p key={item} className="flex items-start gap-2 text-[13px] leading-6 text-secondary-text"><Check className="mt-1 h-3.5 w-3.5 shrink-0 text-foreground" />{item}</p>
              ))}
            </div>
          </div>
          <ProductWindow />
        </div>
      </section>

      <section className="border-y border-border bg-[#F6F6F5] px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[1320px]">
          <SectionHeading eyebrow="The foundation" title="Three parts working together." description="The live product is focused on a reliable project and generation base—not a claim that the full editor is already here." />
          <div className="mt-9 grid gap-3 lg:grid-cols-3">
            {foundation.map((item, index) => (
              <article key={item.number} className={`rounded-2xl border p-5 sm:p-6 ${index === 1 ? "border-zinc-900 bg-zinc-900 text-white" : "border-border bg-white"}`}>
                <span className={`font-mono text-[10px] ${index === 1 ? "text-white/45" : "text-secondary-text"}`}>{item.number}</span>
                <h3 className="mt-8 text-[15px] font-semibold">{item.title}</h3>
                <p className={`mt-3 text-[14px] leading-6 ${index === 1 ? "text-white/60" : "text-secondary-text"}`}>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1320px] gap-8 px-5 py-14 sm:px-8 sm:py-20 md:grid-cols-[.8fr_1.2fr]">
        <div>
          <CapabilityStatus tone="planned">In development</CapabilityStatus>
          <h2 className="mt-5 text-2xl font-medium leading-tight tracking-[-.05em] sm:text-3xl">The broader vision is still ahead.</h2>
          <p className="mt-4 text-[15px] leading-7 text-secondary-text">Manual visual editing, section-level AI changes, live responsive previews, and standalone export are planned capabilities. They are not represented as working controls in the current product.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ["DOM-based editing", "Select real page elements and adjust layout, content, and styles."],
            ["Hybrid AI refinement", "Ask AI to revise a selected section while keeping unrelated sections intact."],
            ["Responsive preview", "Inspect and refine layouts across device sizes and breakpoints."],
            ["Next.js export", "Export an independent, editable project when the workflow is implemented."],
          ].map(([title, text]) => <div key={title} className="rounded-xl border border-dashed border-zinc-300 bg-white p-4"><CapabilityStatus tone="planned">Planned</CapabilityStatus><h3 className="mt-4 text-[14px] font-semibold">{title}</h3><p className="mt-2 text-[13px] leading-6 text-secondary-text">{text}</p></div>)}
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 pb-4 sm:px-8">
        <div className="flex flex-col gap-5 rounded-2xl border border-border bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-secondary-background"><Layers3 className="h-4 w-4" /></span>
            <div><h2 className="text-[15px] font-semibold">One shared design foundation</h2><p className="mt-1 max-w-xl text-[13px] leading-6 text-secondary-text">Generated data uses the existing versioned Design schema, intended to support future editing and export without introducing a second format.</p></div>
          </div>
          <Link href="/features" className="inline-flex items-center gap-2 text-[10px] font-medium">Explore features <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>
      </section>
      <DarkCallout title="Start with the brief. Build on a solid base." description="Create an account to organize a project and use generation when a server-side AI provider is configured." />
    </main>
  );
}
