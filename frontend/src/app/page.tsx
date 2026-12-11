import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  Check,
  FileStack,
  LayoutTemplate,
  MousePointer2,
  Sparkles,
} from "lucide-react";

const points = [
  {
    number: "01",
    title: "Start with a clear brief",
    description:
      "Describe your audience, purpose, and visual direction. Keep the important decisions in your hands.",
    icon: MousePointer2,
  },
  {
    number: "02",
    title: "Generate a structured first draft",
    description:
      "A configured AI provider turns your requirements into a design that is validated before it is saved.",
    icon: Sparkles,
  },
  {
    number: "03",
    title: "Keep your work in one place",
    description:
      "Projects belong to your workspace, with their brief, status, and saved design together.",
    icon: FileStack,
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-xl">
        <nav className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between px-5 sm:px-8" aria-label="Main navigation">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <FileStack className="h-[18px] w-[18px]" />
            </span>
            <span className="text-[14px] font-semibold tracking-tight">UI Studio</span>
          </Link>
          <div className="hidden items-center gap-8 text-[12px] font-medium text-secondary-text sm:flex">
            <a href="#approach" className="transition-colors hover:text-foreground">How it works</a>
            <a href="#workspace" className="transition-colors hover:text-foreground">Workspace</a>
          </div>
          <div className="flex items-center gap-2.5">
            <Link href="/login" className="rounded-lg px-3 py-2 text-[12px] font-medium text-secondary-text transition-colors hover:text-foreground">
              Sign in
            </Link>
            <Link href="/register" className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3.5 text-[12px] font-medium text-primary-foreground transition-colors hover:bg-primary-hover">
              Get started <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </nav>
      </header>

      <section className="relative mx-auto grid max-w-[1320px] items-center gap-12 px-5 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:pt-28">
        <div className="relative z-10 animate-in">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 text-[10px] font-medium tracking-wide text-secondary-text">
            <span className="h-1.5 w-1.5 rounded-full bg-zinc-900" />
            A considered way to start building
          </p>
          <h1 className="mt-7 max-w-[680px] text-[clamp(3rem,7vw,6.1rem)] font-medium leading-[.99] tracking-[-.075em]">
            Make the first draft feel like{" "}
            <span className="font-serif italic font-normal">your own.</span>
          </h1>
          <p className="mt-6 max-w-[540px] text-[14px] leading-7 text-secondary-text sm:text-[15px]">
            Turn a thoughtful brief into a structured website design. UI Studio brings AI-assisted generation and project work together in one quiet, focused workspace.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/register" className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-[12px] font-medium text-primary-foreground transition-all hover:-translate-y-0.5 hover:bg-primary-hover">
              Create your workspace <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#approach" className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-white px-4 text-[12px] font-medium transition-colors hover:bg-secondary-background">
              Explore the approach <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[10px] text-secondary-text">
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-foreground" /> Your brief stays yours</span>
            <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-foreground" /> Design output is validated</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[560px] animate-in-delayed">
          <div aria-hidden="true" className="absolute -inset-8 rounded-[40%] bg-zinc-100/80 blur-3xl" />
          <div className="relative overflow-hidden rounded-[22px] border border-zinc-300/70 bg-white shadow-[0_32px_100px_rgba(9,9,11,.12)]">
            <div className="flex h-12 items-center justify-between border-b border-border px-4">
              <div className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-zinc-200" /><span className="h-2 w-2 rounded-full bg-zinc-200" /><span className="h-2 w-2 rounded-full bg-zinc-200" /></div>
              <span className="rounded-md bg-secondary-background px-3 py-1 text-[9px] text-secondary-text">northline.studio / draft</span>
              <span className="w-8" />
            </div>
            <div className="grid min-h-[370px] grid-cols-[116px_1fr] sm:min-h-[420px] sm:grid-cols-[140px_1fr]">
              <aside className="border-r border-border bg-zinc-50/80 p-3 sm:p-4">
                <div className="mb-6 flex items-center gap-2">
                  <span className="h-5 w-5 rounded-md bg-zinc-900" />
                  <span className="h-1.5 w-12 rounded bg-zinc-300" />
                </div>
                <p className="mb-3 text-[8px] font-semibold uppercase tracking-widest text-zinc-400">Structure</p>
                {["Navigation", "Hero", "Services", "Selected work", "Contact"].map((item, index) => (
                  <div key={item} className={`mb-1.5 flex items-center gap-2 rounded-md px-2 py-2 text-[8px] ${index === 1 ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>
                    <span className={`h-1.5 w-1.5 rounded-sm ${index === 1 ? "bg-white/70" : "bg-zinc-300"}`} />
                    {item}
                  </div>
                ))}
                <div className="mt-8 rounded-lg border border-dashed border-zinc-300 p-2.5 text-[8px] text-zinc-400">+ Add a section</div>
              </aside>
              <div className="p-3 sm:p-5">
                <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                  <span className="text-[8px] text-zinc-400">northline.studio</span>
                  <div className="flex items-center gap-3"><span className="h-1 w-6 rounded bg-zinc-200" /><span className="h-1 w-6 rounded bg-zinc-200" /><span className="h-4 w-12 rounded bg-zinc-900" /></div>
                </div>
                <div className="relative mt-3 min-h-[285px] overflow-hidden rounded-md bg-[#F0EFEC] p-5 sm:min-h-[335px] sm:p-8">
                  <div className="absolute right-0 top-0 h-full w-[48%] bg-[linear-gradient(135deg,#d9d7d1,#b7b5af_45%,#e9e8e4)]" />
                  <div className="absolute right-[9%] top-[17%] h-[68%] w-[33%] rotate-[7deg] rounded-t-[48%] bg-zinc-800 shadow-[0_18px_32px_rgba(0,0,0,.12)]" />
                  <div className="absolute right-[15%] top-[25%] h-[58%] w-[21%] rotate-[7deg] rounded-t-[48%] bg-zinc-500" />
                  <div className="relative z-10 max-w-[58%]">
                    <span className="text-[7px] font-medium uppercase tracking-[.2em] text-zinc-500">Independent design studio</span>
                    <h2 className="mt-5 text-[clamp(1.25rem,3vw,2.4rem)] font-medium leading-[1.02] tracking-[-.06em]">Form follows<br />feeling.</h2>
                    <p className="mt-3 max-w-[150px] text-[8px] leading-4 text-zinc-500">Brand and digital experiences for a more considered world.</p>
                    <div className="mt-5 inline-flex items-center gap-1.5 rounded bg-zinc-900 px-2.5 py-1.5 text-[7px] text-white">Explore our work <ArrowRight className="h-2.5 w-2.5" /></div>
                  </div>
                  <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between border-t border-zinc-400/30 pt-2 text-[7px] text-zinc-500">
                    <span>Independent by nature</span><span>© 2025 Northline</span>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between text-[8px] text-zinc-400">
                  <span>Validated design · 5 sections</span>
                  <span className="inline-flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-zinc-800" /> Saved</span>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-xl border border-border bg-white px-3 py-2.5 shadow-lg sm:flex">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-zinc-900 text-white"><Sparkles className="h-3.5 w-3.5" /></span>
            <span><span className="block text-[9px] font-semibold">Brief understood</span><span className="mt-0.5 block text-[8px] text-secondary-text">Your direction, made tangible</span></span>
          </div>
          <div className="absolute -right-2 top-10 hidden items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 shadow-lg md:flex">
            <LayoutTemplate className="h-4 w-4 text-zinc-600" />
            <span className="text-[9px] font-medium">One structured design</span>
          </div>
        </div>
      </section>

      <section id="workspace" className="border-y border-border bg-[#F6F6F5]">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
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
        </div>
      </section>

      <section id="approach" className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-secondary-text">A simple beginning</p>
            <h2 className="mt-4 max-w-xl text-3xl font-medium leading-tight tracking-[-.05em] sm:text-[42px]">A thoughtful brief is a powerful starting point.</h2>
          </div>
          <p className="max-w-sm text-[12px] leading-6 text-secondary-text">The first version focuses on clear inputs, dependable project storage, and a validated AI generation flow.</p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {points.map(({ number, title, description, icon: Icon }) => (
            <article key={number} className="rounded-xl border border-border bg-white p-5 transition-transform duration-200 hover:-translate-y-1 sm:p-6">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-medium tracking-[.14em] text-secondary-text">{number}</span>
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-secondary-background"><Icon className="h-4 w-4" /></span>
              </div>
              <h3 className="mt-9 text-[15px] font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 text-[12px] leading-6 text-secondary-text">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="px-5 pb-16 sm:px-8 sm:pb-24">
        <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-2xl bg-[#09090B] px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <div aria-hidden="true" className="absolute inset-0 opacity-[.14]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,.55) 1px, transparent 0)", backgroundSize: "22px 22px" }} />
          <div className="relative">
            <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-white/50">Your next idea, in focus</p>
            <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-medium leading-tight tracking-[-.05em] sm:text-[44px]">Start with what you want to make.</h2>
            <p className="mx-auto mt-4 max-w-lg text-[12px] leading-6 text-white/55">A blank canvas is just a place to begin. Bring your brief and make the next move.</p>
            <Link href="/register" className="mt-7 inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-[12px] font-medium text-zinc-950 transition-colors hover:bg-zinc-200">
              Create an account <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-3 px-5 py-6 text-[10px] text-secondary-text sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Link href="/" className="font-semibold tracking-tight text-foreground">UI Studio</Link>
          <p>AI-assisted website design, with your direction at the center.</p>
          <Link href="/login" className="font-medium hover:text-foreground">Sign in</Link>
        </div>
      </footer>
    </main>
  );
}
