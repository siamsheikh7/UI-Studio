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
import { HeroSection } from "@/components/landing/hero-section";


function HeroArtwork() {
  return (
    <div className="relative mx-auto w-full max-w-[650px]">
      {/* Background glow */}
      <div className="absolute -inset-8 rounded-full bg-zinc-200/70 blur-[90px]" />

      {/* Main editor window */}
      <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_35px_100px_rgba(0,0,0,0.16)]">

        {/* Browser top bar */}
        <div className="flex h-12 items-center justify-between border-b border-zinc-200 px-4">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
          </div>

          <div className="rounded-md bg-zinc-100 px-5 py-1.5 text-[10px] text-zinc-500">
            app.uistudio.ai / editor
          </div>

          <Sparkles className="h-4 w-4 text-zinc-500" />
        </div>

        {/* Editor layout */}
        <div className="grid min-h-[390px] grid-cols-[105px_1fr] sm:grid-cols-[145px_1fr]">

          {/* Left sidebar */}
          <aside className="border-r border-zinc-200 bg-zinc-50 p-3 sm:p-4">
            <div className="mb-7 flex items-center gap-2">
              <div className="grid h-7 w-7 place-items-center rounded-lg bg-zinc-950 text-white">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <span className="hidden text-xs font-semibold sm:block">UI Studio</span>
            </div>

            <p className="mb-3 text-[8px] font-semibold uppercase tracking-widest text-zinc-400">
              Layers
            </p>

            {["Navbar", "Hero", "Features", "Gallery", "Footer"].map((item) => (
              <div
                key={item}
                className={`mb-1.5 flex items-center gap-2 rounded-md px-2 py-2 text-[9px] ${
                  item === "Hero"
                    ? "bg-zinc-950 text-white"
                    : "text-zinc-500 hover:bg-zinc-100"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-sm bg-current opacity-60" />
                {item}
              </div>
            ))}

            <div className="mt-6 rounded-lg border border-dashed border-zinc-300 px-2 py-3 text-center text-[9px] text-zinc-400">
              + Add section
            </div>

            <div className="mt-8 border-t border-zinc-200 pt-4">
              <p className="text-[8px] font-semibold uppercase tracking-widest text-zinc-400">
                AI Assistant
              </p>
              <div className="mt-3 rounded-lg bg-white p-2 text-[8px] leading-4 text-zinc-500 shadow-sm">
                Refine this section with AI...
              </div>
            </div>
          </aside>

          {/* Website preview area */}
          <div className="min-w-0 bg-white p-3 sm:p-5">

            {/* Preview toolbar */}
            <div className="mb-4 flex items-center justify-between border-b border-zinc-100 pb-3">
              <span className="text-[9px] font-medium text-zinc-500">
                Live Preview
              </span>

              <div className="flex items-center gap-2">
                <span className="rounded bg-zinc-100 px-2 py-1 text-[8px] text-zinc-500">
                  Desktop
                </span>
                <span className="rounded bg-zinc-950 px-2 py-1 text-[8px] text-white">
                  Preview
                </span>
              </div>
            </div>

            {/* Generated website preview */}
            <div className="relative min-h-[310px] overflow-hidden bg-[#F0EFEC] sm:min-h-[340px]">

              {/* Website navbar */}
              <div className="relative z-10 flex items-center justify-between border-b border-black/10 px-4 py-3 sm:px-6">
                <span className="text-[10px] font-bold tracking-tight text-zinc-900">
                  NORTHLINE<span className="text-zinc-400">.</span>
                </span>

                <div className="hidden items-center gap-4 text-[8px] text-zinc-600 sm:flex">
                  <span>Studio</span>
                  <span>Our Work</span>
                  <span>About</span>
                </div>

                <span className="rounded-full bg-zinc-950 px-3 py-1.5 text-[8px] text-white">
                  Let&apos;s talk
                </span>
              </div>

              {/* Hero content */}
              <div className="relative z-10 grid min-h-[265px] grid-cols-[1fr_.8fr] items-center px-4 py-6 sm:px-6">
                <div className="relative z-20">
                  <span className="text-[7px] font-semibold uppercase tracking-[.2em] text-zinc-500 sm:text-[8px]">
                    Independent creative studio
                  </span>

                  <h2 className="mt-4 text-[clamp(1.5rem,3.5vw,3rem)] font-medium leading-[.95] tracking-[-.07em] text-zinc-950">
                    Design that
                    <br />
                    makes you
                    <br />
                    <span className="font-serif italic font-normal">
                      feel something.
                    </span>
                  </h2>

                  <p className="mt-4 max-w-[180px] text-[8px] leading-4 text-zinc-600 sm:text-[9px]">
                    We build meaningful digital experiences for ambitious brands.
                  </p>

                  <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-zinc-950 px-3 py-2 text-[8px] text-white">
                    Explore our work <ArrowRight className="h-3 w-3" />
                  </span>
                </div>

                {/* Visual composition */}
                <div className="relative ml-auto h-[190px] w-full max-w-[190px] sm:h-[225px] sm:max-w-[220px]">
                  <div className="absolute right-0 top-0 h-[88%] w-[85%] rounded-t-full bg-[#C9C5BC]" />
                  <div className="absolute right-[12%] top-[10%] h-[76%] w-[65%] rounded-t-full bg-[#A29D92]" />
                  <div className="absolute right-[25%] top-[20%] h-[65%] w-[42%] rounded-t-full bg-[#34332F]" />
                  <div className="absolute bottom-0 right-[5%] h-[28%] w-[90%] rounded-t-full bg-[#D9D5CC]" />
                </div>
              </div>

              {/* Bottom label */}
              <div className="absolute bottom-0 left-0 right-0 flex justify-between border-t border-black/10 px-4 py-2 text-[7px] text-zinc-500 sm:px-6">
                <span>Creative direction / 2026</span>
                <span>01 — 04</span>
              </div>
            </div>

            {/* Preview footer */}
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[8px] text-zinc-400">
                Generated website preview
              </span>
              <span className="flex items-center gap-1.5 text-[8px] text-zinc-500">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                Design ready
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Floating AI card */}
      <div className="absolute -bottom-5 -left-3 hidden items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3 shadow-xl sm:flex">
        <div className="grid h-9 w-9 place-items-center rounded-lg bg-zinc-950 text-white">
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <p className="text-[10px] font-semibold text-zinc-900">
            AI design generated
          </p>
          <p className="mt-1 text-[9px] text-zinc-400">
            Your idea, transformed.
          </p>
        </div>
      </div>

      {/* Floating validation card */}
      <div className="absolute -right-3 top-16 hidden items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 shadow-xl md:flex">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-zinc-100">
          <Check className="h-4 w-4 text-zinc-900" />
        </span>
        <div>
          <p className="text-[9px] font-semibold text-zinc-900">
            Schema validated
          </p>
          <p className="text-[8px] text-zinc-400">Ready for preview</p>
        </div>
      </div>
    </div>
  );
}


export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <HeroSection />

      <TrustBar />

      <section id="workspace" className="relative mx-auto grid max-w-[1440px] items-center gap-14 px-5 pb-24 pt-16 sm:px-8 sm:pb-32 sm:pt-24 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:px-10 lg:pt-28">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-secondary-text">A calmer workspace</p>
          <h2 className="mt-7 max-w-[680px] text-[clamp(3.2rem,6.2vw,5.8rem)] font-medium leading-[.98] tracking-[-.075em]">A good process makes room for good work.</h2>
          <p className="mt-7 max-w-[510px] text-[15px] leading-7 text-secondary-text sm:text-[17px] sm:leading-8">Create a project, write a brief, and keep the generated design alongside the decisions that shaped it.</p>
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