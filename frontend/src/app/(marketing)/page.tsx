import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Check,
  FileStack,
  Sparkles,
} from "lucide-react";
import { ProductShowcase } from "@/components/marketing/product-showcase";
import { FAQSection } from "@/components/marketing/faq-section";
import {
  FeaturesSection,
  FinalCTA,
  TrustBar,
} from "@/components/marketing/marketing-sections";

function HeroArtwork() {
  return (
    <div className="relative mx-auto w-full max-w-[570px] animate-in-delayed">
      <div aria-hidden="true" className="absolute -inset-8 rounded-[40%] bg-zinc-100/80 blur-3xl" />
      <div className="relative overflow-hidden rounded-[22px] border border-zinc-300/70 bg-white shadow-[0_32px_100px_rgba(9,9,11,.12)]">
        <div className="flex h-12 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-1.5" aria-hidden="true"><span className="h-2 w-2 rounded-full bg-zinc-200" /><span className="h-2 w-2 rounded-full bg-zinc-200" /><span className="h-2 w-2 rounded-full bg-zinc-200" /></div>
          <span className="rounded-md bg-secondary-background px-3 py-1 text-[9px] text-secondary-text">northline.studio / concept</span>
          <span className="w-8" />
        </div>
        <div className="grid min-h-[350px] grid-cols-[104px_1fr] sm:min-h-[410px] sm:grid-cols-[138px_1fr]">
          <aside className="border-r border-border bg-zinc-50/80 p-3 sm:p-4">
            <div className="mb-6 flex items-center gap-2"><span className="h-5 w-5 rounded-md bg-zinc-900" /><span className="h-1.5 w-12 rounded bg-zinc-300" /></div>
            <p className="mb-3 text-[8px] font-semibold uppercase tracking-widest text-zinc-400">Structure</p>
            {["Navigation", "Hero", "Services", "Selected work", "Contact"].map((item, index) => (
              <div key={item} className={`mb-1.5 flex items-center gap-2 rounded-md px-2 py-2 text-[8px] ${index === 1 ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>
                <span className={`h-1.5 w-1.5 rounded-sm ${index === 1 ? "bg-white/70" : "bg-zinc-300"}`} />{item}
              </div>
            ))}
            <div className="mt-7 rounded-lg border border-dashed border-zinc-300 p-2 text-[8px] text-zinc-400">+ Add a section</div>
          </aside>
          <div className="min-w-0 p-3 sm:p-5">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <span className="text-[8px] text-zinc-400">northline.studio</span>
              <div className="flex items-center gap-3"><span className="h-1 w-6 rounded bg-zinc-200" /><span className="h-1 w-6 rounded bg-zinc-200" /><span className="h-4 w-12 rounded bg-zinc-900" /></div>
            </div>
            <div className="relative mt-3 min-h-[285px] overflow-hidden rounded-md bg-[#F0EFEC] p-5 sm:min-h-[325px] sm:p-8">
              <div className="absolute right-0 top-0 h-full w-[48%] bg-[linear-gradient(135deg,#d9d7d1,#b7b5af_45%,#e9e8e4)]" />
              <div className="absolute right-[9%] top-[17%] h-[68%] w-[33%] rotate-[7deg] rounded-t-[48%] bg-zinc-800 shadow-[0_18px_32px_rgba(0,0,0,.12)]" />
              <div className="absolute right-[15%] top-[25%] h-[58%] w-[21%] rotate-[7deg] rounded-t-[48%] bg-zinc-500" />
              <div className="relative z-10 max-w-[58%]">
                <span className="text-[7px] font-medium uppercase tracking-[.2em] text-zinc-500">Independent design studio</span>
                <h2 className="mt-5 text-[clamp(1.25rem,3vw,2.4rem)] font-medium leading-[1.02] tracking-[-.06em]">Form follows<br />feeling.</h2>
                <p className="mt-3 max-w-[150px] text-[8px] leading-4 text-zinc-500">Brand and digital experiences for a more considered world.</p>
                <span className="mt-5 inline-flex items-center gap-1.5 rounded bg-zinc-900 px-2.5 py-1.5 text-[7px] text-white">Explore our work <ArrowRight className="h-2.5 w-2.5" /></span>
              </div>
              <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between border-t border-zinc-400/30 pt-2 text-[7px] text-zinc-500"><span>Independent by nature</span><span>Visual concept</span></div>
            </div>
            <div className="mt-3 flex items-center justify-between text-[8px] text-zinc-400">
              <span>Design output · concept preview</span>
              <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-zinc-800" /> Illustrative</span>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-xl border border-border bg-white px-3 py-2.5 shadow-lg sm:flex">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-zinc-900 text-white"><Sparkles className="h-3.5 w-3.5" /></span>
        <span><span className="block text-[9px] font-semibold">Brief understood</span><span className="mt-0.5 block text-[8px] text-secondary-text">Your direction, made tangible</span></span>
      </div>
      <div className="absolute -right-2 top-10 hidden items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 shadow-lg md:flex">
        <FileStack className="h-4 w-4 text-zinc-600" />
        <span className="text-[9px] font-medium">One structured design</span>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <section className="relative mx-auto grid max-w-[1320px] items-center gap-12 px-5 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:pt-28">
        <div className="relative z-10 animate-in">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-[10px] font-medium tracking-wide text-secondary-text">
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-900" />
            A considered way to start building
          </p>
          <h1 className="mt-7 max-w-[680px] text-[clamp(3rem,7vw,6.1rem)] font-medium leading-[.99] tracking-[-.075em]">
            Transform your ideas into{" "}
            <span className="font-serif italic font-normal">beautiful websites</span>
          </h1>
          <p className="mt-6 max-w-[540px] text-[14px] leading-7 text-secondary-text sm:text-[15px]">
            Turn a clear creative brief into a validated website design foundation. Shape the direction, generate structured design data, and keep each project organized in one workspace.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/register" className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-[12px] font-medium text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-primary-hover">
              Start Building <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/product" className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-white px-4 text-[12px] font-medium transition-colors hover:bg-secondary-background">
              Explore the product <ArrowDown className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[10px] text-secondary-text">
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-foreground" /> Your brief stays yours</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-foreground" /> Design output is validated</span>
          </div>
        </div>
        <HeroArtwork />
      </section>

      <TrustBar />

      <section id="workspace" className="mx-auto grid max-w-[1320px] gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-secondary-text">A calmer workspace</p>
          <h2 className="mt-4 max-w-md text-3xl font-medium leading-tight tracking-[-.05em] sm:text-[42px]">A good process makes room for good work.</h2>
          <p className="mt-4 max-w-md text-[13px] leading-6 text-secondary-text">Create a project, write a brief, and keep the generated design alongside the decisions that shaped it.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: "Your projects", value: "One workspace", note: "Private to your account" },
            { label: "Your brief", value: "Clear direction", note: "Saved with the project" },
            { label: "Your design", value: "Schema checked", note: "Validated before saving" },
          ].map((item, index) => (
            <div key={item.label} className={`rounded-xl border border-border p-4 ${index === 1 ? "bg-[#09090B] text-white" : "bg-white"}`}>
              <span className={`text-[9px] uppercase tracking-[.14em] ${index === 1 ? "text-white/50" : "text-secondary-text"}`}>{item.label}</span>
              <p className="mt-8 text-[14px] font-medium tracking-tight">{item.value}</p>
              <p className={`mt-1 text-[10px] ${index === 1 ? "text-white/50" : "text-secondary-text"}`}>{item.note}</p>
            </div>
          ))}
        </div>
      </section>

      <FeaturesSection />
      <section className="border-y border-border bg-[#F6F6F5] px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-[1320px] gap-8 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-secondary-text">A clear workflow</p>
            <h2 className="mt-4 text-3xl font-medium leading-tight tracking-[-.05em] sm:text-[42px]">A brief becomes a first design, one clear step at a time.</h2>
            <p className="mt-4 max-w-md text-[12px] leading-6 text-secondary-text">Generation runs synchronously through your configured AI provider. Output is checked against the shared Design schema before being saved.</p>
            <Link href="/how-it-works" className="mt-5 inline-flex items-center gap-2 text-[11px] font-medium hover:underline">See how it works <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[["01", "Write a brief", "Describe your audience and direction."], ["02", "Generate", "Request structured design data."], ["03", "Keep it organized", "Return to the project workspace."]].map(([number, title, copy]) => (
              <article key={number} className="rounded-xl border border-border bg-white p-4 sm:p-5">
                <span className="font-mono text-[10px] text-secondary-text">{number}</span>
                <h3 className="mt-7 text-[13px] font-semibold">{title}</h3>
                <p className="mt-2 text-[10px] leading-5 text-secondary-text">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <ProductShowcase />
      <FAQSection />
      <FinalCTA />
    </main>
  );
}
