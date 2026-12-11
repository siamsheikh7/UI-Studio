import Link from "next/link";
import {
  ArrowRight,
  Check,
  Code2,
  Compass,
  FileStack,
  LayoutTemplate,
  Monitor,
  Palette,
  PanelsTopLeft,
  Smartphone,
  Sparkles,
  Tablet,
  Users,
} from "lucide-react";

const featureItems = [
  { title: "AI website generation", copy: "Turn a detailed brief into structured design data through a configured cloud provider.", state: "Available", icon: Sparkles, dark: true },
  { title: "Project workspace", copy: "Create, search, update, and manage private website projects with clear status.", state: "Available", icon: FileStack, dark: false },
  { title: "Visual website editor", copy: "Select and change DOM elements with direct layout and style controls.", state: "Planned", icon: PanelsTopLeft, dark: false },
  { title: "Hybrid AI editing", copy: "Ask AI to refine one selected section while preserving the surrounding design.", state: "Planned", icon: Compass, dark: false },
  { title: "Responsive design tools", copy: "Inspect and refine layouts for desktop, tablet, and mobile breakpoints.", state: "Planned", icon: Monitor, dark: false },
  { title: "Shared design system", copy: "A common schema keeps generated design output structured and validated.", state: "Foundation available", icon: Palette, dark: false },
  { title: "Next.js project export", copy: "Take a validated website design into a standalone, editable Next.js project.", state: "Planned", icon: Code2, dark: false },
  { title: "Reference-led creation", copy: "Reference URLs can be included as prompt context; page analysis and screenshot upload are not yet supported.", state: "Limited support", icon: LayoutTemplate, dark: false },
];

const workflow = [
  { number: "01", name: "Describe your idea", text: "Write a project brief, audience, website type, and visual direction.", state: "Available" },
  { number: "02", name: "Generate a first design", text: "A configured provider returns structured data; the backend validates it before saving.", state: "Available" },
  { number: "03", name: "Customize your website", text: "A DOM-based visual editor and section-level AI refinement are planned.", state: "Planned" },
  { number: "04", name: "Export your project", text: "Independent Next.js export is planned, but is not available yet.", state: "Planned" },
];

const modes = [
  { title: "AI mode", status: "Available", icon: Sparkles, description: "Create a project brief and request a validated first design from your configured AI provider.", fill: "bg-[#09090B] text-white", chip: "bg-white/10 text-white/75" },
  { title: "Manual mode", status: "Planned", icon: PanelsTopLeft, description: "The project foundation is ready for a future DOM-based editor; direct visual editing is not live yet.", fill: "bg-white text-foreground", chip: "bg-zinc-100 text-zinc-600" },
  { title: "Hybrid mode", status: "Planned", icon: Users, description: "Section-level AI changes that preserve unrelated parts of a design are a future capability.", fill: "bg-[#F4F4F5] text-foreground", chip: "bg-white text-zinc-600" },
];

export function TrustBar() {
  return (
    <section className="border-y border-border bg-white">
      <div className="mx-auto grid max-w-[1320px] gap-3 px-5 py-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        {[
          ["Structured AI generation", "Schema-validated responses"],
          ["Private projects", "Owned by your account"],
          ["Cloud provider adapters", "OpenAI · Gemini · Anthropic"],
          ["Clear product scope", "See what’s live today"],
        ].map(([title, detail]) => (
          <div key={title} className="flex items-start gap-2.5 rounded-lg px-2 py-2">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-foreground" />
            <span><span className="block text-[12px] font-semibold">{title}</span><span className="mt-1 block text-[11px] leading-5 text-secondary-text">{detail}</span></span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-24">
      <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-secondary-text">A product taking shape</p>
          <h2 className="mt-4 max-w-xl text-3xl font-medium leading-tight tracking-[-.05em] sm:text-[42px]">A stronger foundation for the whole creative process.</h2>
        </div>
        <p className="max-w-xl text-[15px] leading-7 text-secondary-text lg:justify-self-end">The generation and project foundation is implemented. Editing, collaboration, and export are clearly identified as future work.</p>
      </div>
      <div className="mt-10 grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {featureItems.map(({ title, copy, state, icon: Icon, dark }, index) => (
          <article key={title} className={`group relative overflow-hidden rounded-xl border p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-6 ${dark ? "border-zinc-900 bg-[#09090B] text-white sm:col-span-2 lg:row-span-2" : index === 1 ? "border-zinc-300 bg-[#F6F6F5] lg:col-span-2" : "border-border bg-white"}`}>
            {dark && <div aria-hidden="true" className="absolute -right-10 -top-10 h-48 w-48 rounded-full border border-white/10 bg-[radial-gradient(circle_at_center,rgba(255,255,255,.13),transparent_65%)]" />}
            <div className="relative flex h-full flex-col">
              <div className="flex items-start justify-between gap-3">
                <span className={`grid h-10 w-10 place-items-center rounded-lg ${dark ? "bg-white/10 text-white" : "bg-secondary-background text-foreground"}`}><Icon className="h-4 w-4" /></span>
                <span className={`rounded-full border px-2.5 py-1 text-[8px] font-medium ${dark ? "border-white/15 bg-white/5 text-white/65" : "border-border bg-white text-secondary-text"}`}>{state}</span>
              </div>
              <h3 className={`mt-8 text-[14px] font-semibold tracking-tight sm:text-[16px] ${dark ? "max-w-xs" : ""}`}>{title}</h3>
              <p className={`mt-2 text-[13px] leading-6 ${dark ? "max-w-sm text-white/60" : "text-secondary-text"}`}>{copy}</p>
              {dark && (
                <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.05] p-3.5">
                  <div className="flex items-center gap-2 text-[9px] text-white/55"><Sparkles className="h-3 w-3" /> Generation pipeline</div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[8px]">
                    {["Your brief", "AI provider", "Design validation", "Project"].map((step, stepIndex) => (
                      <span key={step} className="inline-flex items-center gap-1.5">
                        <span className="rounded-md border border-white/10 bg-white/5 px-2 py-1.5 text-white/80">{step}</span>
                        {stepIndex < 3 && <span className="text-white/30">→</span>}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {index === 1 && (
                <div className="mt-7 flex items-end gap-2" aria-hidden="true">
                  {["h-8", "h-14", "h-8", "h-10"].map((height, column) => <span key={column} className={`${height} flex-1 rounded-t-md border border-zinc-200 bg-white`} />)}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section id="approach" className="border-y border-border bg-[#F6F6F5] px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[1320px]">
        <div className="max-w-2xl">
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-secondary-text">A clear workflow</p>
          <h2 className="mt-4 text-3xl font-medium leading-tight tracking-[-.05em] sm:text-[42px]">From a brief to a validated first draft.</h2>
        </div>
        <div className="relative mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {workflow.map((step, index) => (
            <article key={step.number} className="relative rounded-xl border border-border bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-secondary-text">{step.number}</span>
                <span className={`rounded-full px-2 py-1 text-[8px] font-medium ${index < 2 ? "bg-zinc-900 text-white" : "bg-secondary-background text-secondary-text"}`}>{step.state}</span>
              </div>
              <h3 className="mt-8 text-[14px] font-semibold">{step.name}</h3>
              <p className="mt-2 text-[13px] leading-6 text-secondary-text">{step.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CreationModesSection() {
  return (
    <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-24">
      <div className="grid gap-8 lg:grid-cols-[.75fr_1.25fr] lg:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-secondary-text">Ways to work</p>
          <h2 className="mt-4 text-3xl font-medium leading-tight tracking-[-.05em] sm:text-[42px]">Three modes. One design foundation.</h2>
        </div>
        <p className="max-w-xl text-[15px] leading-7 text-secondary-text">AI generation is available now. Manual editing and hybrid AI refinement are future phases, built around the same project and design model.</p>
      </div>
      <div className="mt-9 grid gap-3 md:grid-cols-3">
        {modes.map(({ title, status, icon: Icon, description, fill, chip }) => (
          <article key={title} className={`rounded-xl border border-border p-5 sm:p-6 ${fill}`}>
            <div className="flex items-center justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-lg border border-current/10 bg-current/5"><Icon className="h-4 w-4" /></span>
              <span className={`rounded-full px-2.5 py-1 text-[8px] font-medium ${chip}`}>{status}</span>
            </div>
            <h3 className="mt-8 text-[15px] font-semibold">{title}</h3>
            <p className={`mt-2 text-[13px] leading-6 ${title === "AI mode" ? "text-white/60" : "text-secondary-text"}`}>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ResponsiveShowcase() {
  return (
    <section className="border-y border-border bg-white px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-[1320px] gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-center">
        <div>
          <span className="rounded-full border border-border px-2.5 py-1 text-[9px] font-medium text-secondary-text">Responsive preview · planned</span>
          <h2 className="mt-5 text-3xl font-medium leading-tight tracking-[-.05em] sm:text-[42px]">One idea, considered across every screen.</h2>
          <p className="mt-4 max-w-md text-[15px] leading-7 text-secondary-text">Responsive requirements can be included in a generation brief today. Dedicated device previews and breakpoint editing are still in development.</p>
          <div className="mt-6 flex flex-wrap gap-2 text-[9px] text-secondary-text">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-background px-2.5 py-1.5"><Monitor className="h-3 w-3" /> Desktop concept</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-background px-2.5 py-1.5"><Tablet className="h-3 w-3" /> Tablet concept</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-background px-2.5 py-1.5"><Smartphone className="h-3 w-3" /> Mobile concept</span>
          </div>
        </div>
        <div className="flex min-h-[290px] items-end justify-center gap-2 overflow-hidden rounded-2xl border border-border bg-[#F4F4F5] p-5 sm:gap-5 sm:p-8">
          <div className="w-[64%] max-w-[390px] rounded-t-xl border border-zinc-300 bg-white p-2 shadow-lg sm:p-3">
            <div className="flex h-4 items-center gap-1 border-b border-zinc-100"><span className="h-1 w-1 rounded-full bg-zinc-300" /><span className="h-1 w-1 rounded-full bg-zinc-300" /><span className="h-1 w-1 rounded-full bg-zinc-300" /></div>
            <div className="mt-2 grid h-[155px] grid-cols-2 gap-2 overflow-hidden rounded bg-[#ecebe7] p-3">
              <div><span className="text-[5px] uppercase tracking-widest text-zinc-500">A considered studio</span><p className="mt-4 text-[13px] font-medium leading-none tracking-tight sm:text-[20px]">Make room<br />for ideas.</p><span className="mt-3 inline-block h-3 w-10 rounded-sm bg-zinc-900" /></div>
              <div className="rounded-t-[50%] bg-zinc-400" />
            </div>
          </div>
          <div className="hidden w-[22%] max-w-[150px] rounded-t-xl border border-zinc-300 bg-white p-1.5 shadow-lg sm:block">
            <div className="h-3 border-b border-zinc-100" /><div className="mt-2 grid h-[135px] grid-cols-2 gap-1 overflow-hidden rounded bg-[#ecebe7] p-2"><div><span className="text-[4px] uppercase">A considered</span><p className="mt-3 text-[9px] font-medium leading-none">Make room<br />for ideas.</p></div><div className="rounded-t-[50%] bg-zinc-400" /></div>
          </div>
          <div className="w-[18%] max-w-[88px] rounded-t-[18px] border border-zinc-400 bg-white p-1.5 shadow-lg">
            <div className="mx-auto mb-2 h-1 w-5 rounded-full bg-zinc-200" /><div className="h-[118px] overflow-hidden rounded bg-[#ecebe7] p-2"><span className="text-[4px] uppercase">A considered studio</span><p className="mt-3 text-[10px] font-medium leading-none">Make room<br />for ideas.</p><div className="mt-3 h-12 rounded-t-[50%] bg-zinc-400" /></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DesignSystemSection() {
  return (
    <section id="design-system" className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8 sm:py-24">
      <div className="grid gap-8 lg:grid-cols-[.85fr_1.15fr] lg:items-center">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-secondary-text">One shared language</p>
          <h2 className="mt-4 text-3xl font-medium leading-tight tracking-[-.05em] sm:text-[42px]">Structure makes good design easier to evolve.</h2>
          <p className="mt-4 max-w-md text-[15px] leading-7 text-secondary-text">UI Studio validates generated output against a shared Design schema, providing a consistent base for future editor and export experiences.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-white p-5">
            <span className="text-[9px] font-semibold uppercase tracking-[.14em] text-secondary-text">Monochrome palette</span>
            <div className="mt-5 flex h-14 overflow-hidden rounded-lg border border-border">
              {["#09090B", "#27272A", "#71717A", "#E4E4E7", "#FFFFFF"].map((color) => <span key={color} style={{ backgroundColor: color }} className="flex-1 border-r border-zinc-200/50 last:border-0" />)}
            </div>
            <div className="mt-2 flex justify-between font-mono text-[7px] text-secondary-text"><span>#09090B</span><span>#FFFFFF</span></div>
          </div>
          <div className="rounded-xl border border-border bg-white p-5">
            <span className="text-[9px] font-semibold uppercase tracking-[.14em] text-secondary-text">Typography scale</span>
            <div className="mt-3 space-y-1.5">
              <p className="text-[20px] font-medium tracking-tight">Editorial heading</p>
              <p className="text-[11px] leading-5 text-secondary-text">Readable supporting copy with room to breathe.</p>
              <p className="font-mono text-[8px] text-zinc-400">Label / 10px / medium</p>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-[#F6F6F5] p-5 sm:col-span-2">
            <span className="text-[9px] font-semibold uppercase tracking-[.14em] text-secondary-text">Reusable design tokens</span>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[["Spacing", "8 · 16 · 24 · 32"], ["Corners", "8 · 12 · 16"], ["Surfaces", "Canvas · Card · Inset"]].map(([label, example]) => <div key={label} className="rounded-lg border border-border bg-white p-3"><span className="block text-[9px] font-semibold">{label}</span><span className="mt-1 block text-[8px] text-secondary-text">{example}</span></div>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CodeExportSection() {
  return (
    <section className="px-5 pb-16 sm:px-8 sm:pb-24">
      <div className="relative mx-auto grid max-w-[1320px] gap-10 overflow-hidden rounded-2xl bg-[#09090B] px-6 py-10 text-white sm:px-10 sm:py-14 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
        <div aria-hidden="true" className="absolute inset-0 opacity-[.1]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,.55) 1px, transparent 0)", backgroundSize: "24px 24px" }} />
        <div className="relative">
          <span className="inline-flex rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[9px] font-medium text-white/60">Next.js export · planned</span>
          <h2 className="mt-5 max-w-lg text-3xl font-medium leading-tight tracking-[-.05em] sm:text-[42px]">Your design. Your code. Your freedom.</h2>
          <p className="mt-4 max-w-md text-[15px] leading-7 text-white/55">A standalone Next.js export is a product goal, not a feature available in this foundation. Today, validated designs are saved to your project.</p>
          <a href="#roadmap" className="mt-6 inline-flex items-center gap-2 text-[11px] font-medium text-white/80 hover:text-white">See current roadmap <ArrowRight className="h-3.5 w-3.5" /></a>
        </div>
        <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#111113] p-4 sm:p-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2"><Code2 className="h-3.5 w-3.5 text-white/60" /><span className="text-[9px] text-white/60">design-output.ts</span></div>
            <span className="rounded-full border border-white/10 px-2 py-1 text-[7px] text-white/40">Illustrative</span>
          </div>
          <pre className="mt-4 overflow-x-auto font-mono text-[9px] leading-6 text-white/65"><code>{`{
  "type": "page",
  "theme": {
    "fontFamily": "Inter",
    "colors": {
      "background": "#FFFFFF",
      "foreground": "#09090B"
    }
  },
  "sections": [
    { "type": "hero", "id": "..." }
  ]
}`}</code></pre>
          <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3 text-[8px] text-white/45"><Check className="h-3 w-3" /> Schema-validated design data; not a generated code download</div>
        </div>
      </div>
    </section>
  );
}

export function RoadmapAndPricing() {
  return (
    <section id="roadmap" className="border-y border-border bg-[#F6F6F5] px-5 py-14 sm:px-8 sm:py-20">
      <div className="mx-auto grid max-w-[1320px] gap-8 lg:grid-cols-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-secondary-text">Product roadmap</p>
          <h2 className="mt-4 text-2xl font-medium tracking-[-.04em] sm:text-3xl">Built in phases, with a solid base.</h2>
          <div className="mt-6 space-y-3">
            {[
              ["Live", "Project management, account settings, and synchronous AI design generation."],
              ["Planned", "The DOM-based visual editor and responsive preview controls."],
              ["Planned", "Section-level hybrid editing and standalone Next.js export."],
            ].map(([label, text]) => <div key={text} className="flex gap-3 rounded-lg border border-border bg-white p-3.5"><span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${label === "Live" ? "bg-zinc-900" : "border border-zinc-400"}`} /><p className="text-[10px] leading-5"><strong className="mr-2">{label}</strong><span className="text-secondary-text">{text}</span></p></div>)}
          </div>
        </div>
        <div id="pricing" className="rounded-xl border border-border bg-white p-5 sm:p-7">
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-secondary-text">Pricing</p>
          <h2 className="mt-4 text-2xl font-medium tracking-[-.04em]">Plans haven’t been announced.</h2>
          <p className="mt-3 max-w-md text-[11px] leading-5 text-secondary-text">UI Studio is currently establishing its product foundation. No subscription tiers, trial length, or usage limits are being advertised here.</p>
          <Link href="/register" className="mt-6 inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-[10px] font-medium text-primary-foreground transition-colors hover:bg-primary-hover">
            Create a workspace <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function FinalCTA() {
  return (
    <section className="px-5 py-16 sm:px-8 sm:py-24">
      <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-2xl bg-[#09090B] px-6 py-12 text-center text-white sm:px-12 sm:py-16">
        <div aria-hidden="true" className="absolute inset-0 opacity-[.14]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,.55) 1px, transparent 0)", backgroundSize: "22px 22px" }} />
        <div className="relative">
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-white/50">Your next website starts with an idea</p>
          <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-medium leading-tight tracking-[-.05em] sm:text-[44px]">Bring your brief. We’ll take it from there.</h2>
          <p className="mx-auto mt-4 max-w-lg text-[15px] leading-7 text-white/55">Create a workspace, save a project, and generate a schema-validated first design when your AI provider is configured.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-[11px] font-medium text-zinc-950 transition-colors hover:bg-zinc-200">Create your workspace <ArrowRight className="h-4 w-4" /></Link>
            <a href="#features" className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/20 px-4 text-[11px] font-medium text-white/80 transition-colors hover:bg-white/10">Explore features</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto grid max-w-[1320px] gap-9 px-5 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 text-[13px] font-semibold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground"><FileStack className="h-4 w-4" /></span>UI Studio</Link>
          <p className="mt-3 max-w-xs text-[13px] leading-6 text-secondary-text">A focused workspace for turning clear website briefs into structured AI-assisted designs.</p>
        </div>
        {[
          { title: "Product", links: [["Product overview", "/product"], ["Features", "/features"], ["Showcase", "/showcase"], ["Pricing", "/pricing"]] },
          { title: "Explore", links: [["How it works", "/how-it-works"], ["Resources", "/resources"], ["FAQs", "/resources#faq"]] },
          { title: "Account", links: [["Sign in", "/login"], ["Create account", "/register"]] },
        ].map((column) => (
          <div key={column.title}>
            <h3 className="text-[10px] font-semibold">{column.title}</h3>
            <ul className="mt-3 space-y-2.5">
              {column.links.map(([label, href]) => (
                <li key={label}><Link href={href} className="text-[12px] text-secondary-text transition-colors hover:text-foreground">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-2 px-5 py-4 text-[11px] text-secondary-text sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© {new Date().getFullYear()} UI Studio</span>
          <span>Capabilities are labeled as available, in development, or planned.</span>
        </div>
      </div>
    </footer>
  );
}
