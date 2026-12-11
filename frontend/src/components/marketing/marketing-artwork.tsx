import {
  ArrowDown,
  ArrowRight,
  Check,
  Code2,
  FileText,
  Layers3,
  LayoutGrid,
  Monitor,
  Smartphone,
  Sparkles,
  Tablet,
  Type,
} from "lucide-react";

type ArtworkVariant =
  | "workspace"
  | "workflow"
  | "devices"
  | "plans"
  | "library"
  | "gallery"
  | "schema"
  | "brief"
  | "capabilities";

const captions: Record<ArtworkVariant, string> = {
  workspace: "Illustrative workspace · not a live editor",
  workflow: "Current synchronous generation flow",
  devices: "Responsive editing concept · planned",
  plans: "Pricing has not been announced",
  library: "Illustrative resource library",
  gallery: "Original concept artwork · not customer work",
  schema: "Illustrative schema-validation flow",
  brief: "A framework for a useful project brief",
  capabilities: "Available and planned capabilities",
};

function WindowBar({ label }: { label: string }) {
  return (
    <div className="flex h-11 items-center justify-between border-b border-zinc-200 px-4">
      <span className="flex gap-1.5" aria-hidden="true">
        <i className="h-2 w-2 rounded-full bg-zinc-300" />
        <i className="h-2 w-2 rounded-full bg-zinc-300" />
        <i className="h-2 w-2 rounded-full bg-zinc-300" />
      </span>
      <span className="rounded-md bg-zinc-100 px-2.5 py-1 text-[10px] text-zinc-500">
        {label}
      </span>
      <span className="w-8" />
    </div>
  );
}

function WorkspaceArtwork() {
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <WindowBar label="Northline Studio · project concept" />
      <div className="grid min-h-[300px] grid-cols-[82px_minmax(0,1fr)] sm:grid-cols-[118px_minmax(0,1fr)_138px]">
        <aside className="border-r border-zinc-200 bg-zinc-50 p-2.5 sm:p-3.5">
          <div className="mb-5 flex items-center gap-2">
            <span className="h-5 w-5 rounded-md bg-zinc-900" />
            <span className="hidden h-1.5 w-12 rounded bg-zinc-300 sm:block" />
          </div>
          <p className="mb-2 text-[9px] font-semibold uppercase tracking-[.13em] text-zinc-400">Project</p>
          {["Brief", "Design data", "History"].map((item, index) => (
            <div key={item} className={`mb-1 rounded-md px-2 py-2 text-[9px] ${index === 0 ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>
              {item}
            </div>
          ))}
          <div className="mt-5 border-t border-zinc-200 pt-3 text-[8px] leading-4 text-zinc-400">
            Private to your workspace
          </div>
        </aside>
        <div className="min-w-0 p-3 sm:p-4">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div>
              <p className="text-[9px] text-zinc-400">PROJECT / WEBSITE BRIEF</p>
              <p className="mt-1 text-[12px] font-semibold text-zinc-900 sm:text-sm">Northline Studio</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 text-[9px] text-zinc-600">
              <Check className="h-3 w-3" /> Structured data
            </span>
          </div>
          <div className="relative mt-3 min-h-[220px] overflow-hidden rounded-xl bg-[#F0EFEC] p-4 sm:min-h-[235px] sm:p-6">
            <div aria-hidden="true" className="absolute inset-y-0 right-0 w-[42%] bg-[linear-gradient(145deg,#d9d7d1,#b7b5af_50%,#e9e8e4)]" />
            <div aria-hidden="true" className="absolute right-[8%] top-[15%] h-[72%] w-[28%] rotate-[7deg] rounded-t-[48%] bg-zinc-700" />
            <div className="relative z-10 max-w-[62%]">
              <p className="text-[8px] font-medium uppercase tracking-[.18em] text-zinc-500">Independent design studio</p>
              <h3 className="mt-4 font-serif text-[clamp(1.5rem,3vw,2.4rem)] leading-[.98] tracking-[-.045em] text-zinc-900">
                Form follows<br />feeling.
              </h3>
              <p className="mt-2 max-w-[190px] text-[10px] leading-4 text-zinc-600">
                A considered starting point for the story ahead.
              </p>
            </div>
            <span className="absolute bottom-3 left-4 text-[8px] text-zinc-500">Illustrative website direction</span>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 text-[9px] text-zinc-500">
            <span>Generation is processed synchronously</span>
            <span className="hidden sm:inline">Output is validated before saving</span>
          </div>
        </div>
        <aside className="hidden border-l border-zinc-200 bg-zinc-50 p-3 sm:block">
          <p className="text-[9px] font-semibold uppercase tracking-[.13em] text-zinc-400">Project details</p>
          <div className="mt-3 rounded-lg border border-zinc-200 bg-white p-2.5">
            <p className="text-[9px] text-zinc-400">Website type</p>
            <p className="mt-1 text-[10px] font-medium">Creative studio</p>
          </div>
          <div className="mt-2 rounded-lg border border-zinc-200 bg-white p-2.5">
            <p className="text-[9px] text-zinc-400">Visual direction</p>
            <p className="mt-1 text-[10px] font-medium">Quietly editorial</p>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[9px] text-zinc-500">
            <Layers3 className="h-3 w-3" /> Shared design schema
          </div>
        </aside>
      </div>
    </div>
  );
}

function WorkflowArtwork() {
  const steps = [
    { number: "01", label: "Your brief", detail: "Requirements & direction", icon: FileText },
    { number: "02", label: "AI provider", detail: "Configured server-side", icon: Sparkles },
    { number: "03", label: "Schema check", detail: "Validate before saving", icon: Check },
    { number: "04", label: "Your project", detail: "Owned workspace record", icon: LayoutGrid },
  ];

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-zinc-400">Generation pipeline</p>
          <p className="mt-1 text-sm font-medium">A clear, synchronous path</p>
        </div>
        <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-[9px] text-zinc-600">No background queue</span>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {steps.map(({ number, label, detail, icon: Icon }, index) => (
          <div key={number} className="relative flex min-h-[82px] items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-zinc-900 text-white">
              <Icon className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-[9px] font-mono text-zinc-400">{number}</span>
              <span className="mt-0.5 block text-[12px] font-semibold">{label}</span>
              <span className="mt-0.5 block text-[10px] text-zinc-500">{detail}</span>
            </span>
            {index < steps.length - 1 && <ArrowRight className="ml-auto hidden h-3.5 w-3.5 text-zinc-300 sm:block" />}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2 rounded-lg border border-dashed border-zinc-300 px-3 py-2.5 text-[10px] leading-4 text-zinc-500">
        <Check className="h-3.5 w-3.5 shrink-0 text-zinc-800" />
        Invalid provider output is rejected rather than saved as a finished design.
      </div>
    </div>
  );
}

function DevicesArtwork() {
  return (
    <div className="relative flex min-h-[300px] items-end justify-center gap-3 overflow-hidden rounded-2xl border border-zinc-200 bg-[#F1F1F0] p-5 sm:gap-5 sm:p-7">
      <div className="absolute left-6 top-6 max-w-[190px]">
        <span className="text-[9px] font-semibold uppercase tracking-[.16em] text-zinc-500">Responsive direction</span>
        <p className="mt-2 font-serif text-2xl leading-tight tracking-tight">One idea,<br />many screens.</p>
      </div>
      <div className="relative w-[56%] max-w-[285px] rounded-t-xl border border-zinc-300 bg-white p-2 shadow-lg">
        <div className="flex h-4 items-center gap-1 border-b border-zinc-100">
          <i className="h-1 w-1 rounded-full bg-zinc-300" /><i className="h-1 w-1 rounded-full bg-zinc-300" />
          <span className="ml-auto h-1 w-12 rounded bg-zinc-100" />
        </div>
        <div className="mt-2 grid h-[126px] grid-cols-[1.2fr_.8fr] gap-2 rounded bg-[#E8E7E3] p-3">
          <div><span className="text-[7px] uppercase tracking-widest text-zinc-500">Independent studio</span><p className="mt-3 text-[15px] font-medium leading-none">Make room<br />for ideas.</p><span className="mt-3 inline-block h-3 w-12 rounded-sm bg-zinc-900" /></div>
          <div className="rounded-t-[50%] bg-zinc-400" />
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-[8px] text-zinc-500"><Monitor className="h-3 w-3" /> Desktop concept</div>
      </div>
      <div className="relative hidden w-[24%] max-w-[124px] rounded-t-xl border border-zinc-300 bg-white p-1.5 shadow-lg sm:block">
        <div className="h-3 border-b border-zinc-100" />
        <div className="mt-2 h-[117px] rounded bg-[#E8E7E3] p-2">
          <span className="text-[5px] uppercase text-zinc-500">Independent studio</span>
          <p className="mt-2 text-[10px] font-medium leading-none">Make room<br />for ideas.</p>
          <div className="mt-2 h-10 rounded-t-[50%] bg-zinc-400" />
        </div>
        <div className="mt-2 flex items-center gap-1 text-[7px] text-zinc-500"><Tablet className="h-2.5 w-2.5" /> Tablet</div>
      </div>
      <div className="relative w-[18%] max-w-[78px] rounded-t-[18px] border border-zinc-400 bg-white p-1.5 shadow-lg">
        <div className="mx-auto mb-2 h-1 w-5 rounded-full bg-zinc-200" />
        <div className="h-[102px] rounded bg-[#E8E7E3] p-1.5">
          <span className="text-[4px] uppercase text-zinc-500">Studio</span>
          <p className="mt-2 text-[9px] font-medium leading-none">Make room<br />for ideas.</p>
          <div className="mt-2 h-8 rounded-t-[50%] bg-zinc-400" />
        </div>
        <div className="mt-2 flex items-center gap-1 text-[7px] text-zinc-500"><Smartphone className="h-2.5 w-2.5" /> Mobile</div>
      </div>
    </div>
  );
}

function PlansArtwork() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#09090B] p-5 text-white shadow-sm sm:p-7">
      <div aria-hidden="true" className="absolute -right-10 -top-12 h-56 w-56 rounded-full border border-white/10" />
      <div aria-hidden="true" className="absolute -right-2 -top-4 h-40 w-40 rounded-full border border-white/10" />
      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-[.17em] text-white/50">Pricing status</span>
          <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[9px] text-white/60">Not announced</span>
        </div>
        <div className="mt-8 max-w-sm">
          <p className="font-serif text-[clamp(2rem,4vw,3rem)] leading-[.98] tracking-[-.045em]">Built with care.<br /><span className="italic text-white/55">Priced with clarity.</span></p>
          <p className="mt-4 max-w-xs text-[13px] leading-6 text-white/55">Plans and usage limits will be shared when they are defined. No invented tiers or checkout flow.</p>
        </div>
        <div className="mt-7 grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/[.05] p-3">
            <p className="text-[10px] text-white/45">Product access</p>
            <p className="mt-1 text-[12px] font-medium">Explore the current foundation</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[.05] p-3">
            <p className="text-[10px] text-white/45">AI provider usage</p>
            <p className="mt-1 text-[12px] font-medium">Provider billing may apply</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function LibraryArtwork() {
  return (
    <div className="grid gap-3 sm:grid-cols-[1.05fr_.95fr]">
      <div className="relative flex min-h-[230px] flex-col justify-between overflow-hidden rounded-2xl bg-[#09090B] p-5 text-white sm:min-h-[270px] sm:p-6">
        <div aria-hidden="true" className="absolute -right-10 bottom-0 h-48 w-48 rounded-full border border-white/10" />
        <div className="relative flex items-center justify-between">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10"><FileText className="h-4 w-4" /></span>
          <span className="text-[9px] uppercase tracking-[.15em] text-white/45">Field notes · 01</span>
        </div>
        <div className="relative">
          <p className="text-[10px] text-white/45">A practical guide to</p>
          <h3 className="mt-2 max-w-xs font-serif text-3xl leading-[1.02] tracking-tight">Writing a brief that gives design direction.</h3>
          <div className="mt-4 flex items-center gap-2 text-[10px] text-white/60"><span className="h-px w-8 bg-white/35" /> Read the guide</div>
        </div>
      </div>
      <div className="space-y-3">
        {[
          ["01", "Describe the goal", "What should visitors understand or do?"],
          ["02", "Name the audience", "Who is this experience for?"],
          ["03", "Set the tone", "How should the design feel?"],
        ].map(([number, title, detail]) => (
          <div key={number} className="flex min-h-[78px] items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3.5">
            <span className="font-mono text-[10px] text-zinc-400">{number}</span>
            <span><span className="block text-[12px] font-semibold">{title}</span><span className="mt-1 block text-[10px] text-zinc-500">{detail}</span></span>
            {number === "03" && <Type className="ml-auto h-4 w-4 text-zinc-400" />}
          </div>
        ))}
      </div>
    </div>
  );
}

function GalleryArtwork() {
  const concepts = [
    { title: "Northline", type: "Studio", surface: "bg-[#E8E7E3]", accent: "bg-zinc-500", line: "bg-zinc-800" },
    { title: "Field Notes", type: "Portfolio", surface: "bg-[#E9EAE5]", accent: "bg-zinc-400", line: "bg-zinc-700" },
    { title: "Objects & Form", type: "Commerce", surface: "bg-[#EAE7E2]", accent: "bg-zinc-500", line: "bg-zinc-800" },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {concepts.map(({ title, type, surface, accent, line }, index) => (
        <div key={title} className={`overflow-hidden rounded-2xl border border-zinc-200 bg-white p-2.5 ${index === 1 ? "sm:translate-y-5" : ""}`}>
          <div className={`relative min-h-[185px] overflow-hidden rounded-xl p-4 ${surface}`}>
            <div className="relative z-10 flex items-center justify-between text-[8px] font-medium uppercase tracking-[.12em] text-zinc-500"><span>{title}</span><span>Menu</span></div>
            <div className="relative z-10 mt-7 max-w-[70%]">
              <p className="font-serif text-[22px] leading-[.98] tracking-tight">{index === 0 ? "Form follows feeling." : index === 1 ? "Make room for ideas." : "Everyday, considered."}</p>
              <span className={`mt-3 inline-block h-1.5 w-12 rounded-full ${line}`} />
            </div>
            <span className={`absolute -bottom-5 -right-3 h-[78%] w-[39%] rounded-t-[45%] ${accent}`} />
          </div>
          <div className="flex items-center justify-between px-1 pb-1 pt-3">
            <span className="text-[11px] font-semibold">{title}</span>
            <span className="text-[9px] text-zinc-500">{type} · concept</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function SchemaArtwork() {
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#111113] text-white shadow-sm">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2"><Code2 className="h-3.5 w-3.5 text-white/55" /><span className="text-[10px] text-white/70">design.json · validation</span></div>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-1 text-[9px] text-white/55"><Check className="h-3 w-3" /> illustrative</span>
      </div>
      <div className="grid gap-3 p-4 sm:grid-cols-[1.15fr_.85fr] sm:p-5">
        <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black/20 p-3 font-mono text-[10px] leading-6 text-white/65"><code>{`{
  "type": "page",
  "theme": {
    "colors": {
      "background": "#FFFFFF"
    }
  },
  "sections": [ ... ]
}`}</code></pre>
        <div className="flex flex-col justify-center">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-zinc-950"><Check className="h-5 w-5" /></span>
          <p className="mt-4 text-sm font-semibold">Validate before saving</p>
          <p className="mt-2 text-[11px] leading-5 text-white/50">The shared schema checks structure. It does not certify visual quality or render a finished website.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-[10px] text-white/65"><ArrowRight className="h-3 w-3" /> Project data</span>
        </div>
      </div>
    </div>
  );
}

function BriefArtwork() {
  const rows = [
    ["Purpose", "A clear outcome for visitors"],
    ["Audience", "Who the experience serves"],
    ["Content", "Pages, sections, and essentials"],
    ["Visual direction", "Mood, type, and palette"],
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-[.8fr_1.2fr]">
      <div className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-zinc-900 text-white"><FileText className="h-4 w-4" /></span>
        <p className="mt-6 text-[10px] font-semibold uppercase tracking-[.14em] text-zinc-400">Your creative brief</p>
        <p className="mt-3 font-serif text-2xl leading-tight tracking-tight">Make the important things clear.</p>
        <p className="mt-3 text-[12px] leading-5 text-zinc-500">Give the system grounded context, not just a list of adjectives.</p>
      </div>
      <div className="space-y-2 rounded-2xl border border-zinc-200 bg-[#F3F3F2] p-3 sm:p-4">
        {rows.map(([label, hint], index) => (
          <div key={label} className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-3 py-2.5">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-zinc-100 text-[9px] font-mono text-zinc-500">{index + 1}</span>
            <span className="min-w-0 flex-1"><span className="block text-[11px] font-semibold">{label}</span><span className="mt-0.5 block text-[10px] text-zinc-500">{hint}</span></span>
            {index === rows.length - 1 && <ArrowDown className="h-3.5 w-3.5 text-zinc-400" />}
          </div>
        ))}
      </div>
    </div>
  );
}

function CapabilitiesArtwork() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-2xl bg-zinc-900 p-5 text-white">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[9px] text-white/70"><Check className="h-3 w-3" /> Available</span>
        <h3 className="mt-6 font-serif text-2xl leading-tight">A reliable foundation.</h3>
        <div className="mt-4 space-y-2">
          {["Project ownership", "Provider adapters", "Schema validation"].map((item) => <p key={item} className="flex items-center gap-2 text-[11px] text-white/65"><Check className="h-3 w-3" /> {item}</p>)}
        </div>
      </div>
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-5">
        <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-zinc-300 px-2.5 py-1 text-[9px] text-zinc-500"><Sparkles className="h-3 w-3" /> Planned</span>
        <h3 className="mt-6 font-serif text-2xl leading-tight">The hands-on tools.</h3>
        <div className="mt-4 space-y-2 text-[11px] text-zinc-500">
          <p>DOM-based editing</p><p>Responsive previews</p><p>Standalone export</p>
        </div>
      </div>
    </div>
  );
}

export function MarketingArtwork({
  variant,
  className = "",
}: {
  variant: ArtworkVariant;
  className?: string;
}) {
  const artwork = {
    workspace: <WorkspaceArtwork />,
    workflow: <WorkflowArtwork />,
    devices: <DevicesArtwork />,
    plans: <PlansArtwork />,
    library: <LibraryArtwork />,
    gallery: <GalleryArtwork />,
    schema: <SchemaArtwork />,
    brief: <BriefArtwork />,
    capabilities: <CapabilitiesArtwork />,
  }[variant];

  return (
    <figure className={className} aria-label={captions[variant]}>
      <div className="relative rounded-[26px] border border-zinc-200/80 bg-white/80 p-2.5 shadow-[0_28px_90px_rgba(9,9,11,.09)] sm:p-3.5">
        {artwork}
        <figcaption className="mt-3 flex items-center justify-between gap-3 px-1 text-[10px] text-zinc-500">
          <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-zinc-900" />Illustrative product visual</span>
          <span className="hidden sm:inline">{captions[variant]}</span>
        </figcaption>
      </div>
    </figure>
  );
}
