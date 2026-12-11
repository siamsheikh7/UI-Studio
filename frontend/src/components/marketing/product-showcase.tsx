"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Code2,
  Layers3,
  Monitor,
  MousePointer2,
  PanelLeft,
  Smartphone,
  Sparkles,
  Tablet,
} from "lucide-react";

type ShowcaseMode = "generate" | "edit" | "responsive" | "export";

const modes: { id: ShowcaseMode; label: string; icon: typeof Sparkles }[] = [
  { id: "generate", label: "Generate", icon: Sparkles },
  { id: "edit", label: "Edit", icon: MousePointer2 },
  { id: "responsive", label: "Responsive", icon: Monitor },
  { id: "export", label: "Export", icon: Code2 },
];

const modeCopy: Record<ShowcaseMode, { eyebrow: string; title: string; description: string; state: string }> = {
  generate: {
    eyebrow: "Available now",
    title: "A brief becomes a structured design.",
    description: "Submit project requirements to a configured AI provider. The response is validated against the shared design schema before it is saved.",
    state: "Generation foundation",
  },
  edit: {
    eyebrow: "Planned",
    title: "A visual editor is on the roadmap.",
    description: "The current foundation stores a validated design. Direct, DOM-based editing controls are not yet available.",
    state: "Editor preview",
  },
  responsive: {
    eyebrow: "Planned",
    title: "Responsive controls are planned.",
    description: "The creation brief can include responsive requirements. Device-specific visual editing and previews are not yet available.",
    state: "Responsive concept",
  },
  export: {
    eyebrow: "Planned",
    title: "Export-ready projects are a future step.",
    description: "The project foundation is in place; exporting an independent Next.js project is not yet implemented.",
    state: "Export concept",
  },
};

function ConceptPage({ mode }: { mode: ShowcaseMode }) {
  const content = modeCopy[mode];

  if (mode === "responsive") {
    return (
      <div className="relative min-h-[330px] overflow-hidden rounded-lg bg-[#eeede9] p-4 sm:min-h-[415px] sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[8px] font-medium uppercase tracking-[.18em] text-zinc-500">Responsive concept</span>
            <p className="mt-1 font-serif text-lg leading-tight sm:text-2xl">One idea, considered at every size.</p>
          </div>
          <span className="rounded-full border border-zinc-400/40 bg-white/50 px-2.5 py-1 text-[8px] text-zinc-600">Planned</span>
        </div>
        <div className="mt-5 flex min-h-[225px] items-end justify-center gap-2 sm:gap-4">
          <div className="w-[58%] max-w-[270px] rounded-t-lg border border-zinc-300 bg-white p-2 shadow-md">
            <div className="flex h-3 items-center gap-1 border-b border-zinc-100"><i className="h-1 w-1 rounded-full bg-zinc-300" /><i className="h-1 w-1 rounded-full bg-zinc-300" /><span className="ml-auto h-1 w-8 rounded bg-zinc-100" /></div>
            <div className="mt-2 grid h-[130px] grid-cols-2 gap-2 rounded bg-[#e5e3de] p-3">
              <div><span className="text-[6px] uppercase tracking-widest text-zinc-500">Independent studio</span><p className="mt-3 text-[15px] font-medium leading-none">Make room<br />for ideas.</p><span className="mt-3 inline-block h-3 w-10 rounded-sm bg-zinc-900" /></div>
              <div className="rounded-t-[50%] bg-zinc-400" />
            </div>
          </div>
          <div className="hidden w-[22%] max-w-[96px] rounded-t-xl border border-zinc-400 bg-white p-1.5 shadow-md sm:block">
            <div className="mx-auto mb-2 h-1 w-5 rounded-full bg-zinc-200" />
            <div className="h-[120px] rounded bg-[#e5e3de] p-2"><p className="mt-3 text-[10px] font-medium leading-none">Make room<br />for ideas.</p><div className="mt-3 h-12 rounded-t-[50%] bg-zinc-400" /></div>
          </div>
        </div>
        <span className="absolute bottom-3 right-3 rounded-full border border-white/60 bg-white/70 px-2.5 py-1 text-[8px] text-zinc-600">Device preview is not implemented</span>
      </div>
    );
  }

  if (mode === "export") {
    return (
      <div className="relative min-h-[330px] overflow-hidden rounded-lg bg-[#111113] p-5 text-white sm:min-h-[415px] sm:p-7">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <span className="inline-flex items-center gap-2 text-[9px] text-white/65"><Code2 className="h-3.5 w-3.5" /> design-output.json</span>
          <span className="rounded-full border border-white/15 px-2.5 py-1 text-[8px] text-white/50">Export planned</span>
        </div>
        <pre className="mt-5 overflow-hidden rounded-lg border border-white/10 bg-black/20 p-4 font-mono text-[9px] leading-6 text-white/65 sm:p-5"><code>{`{
  "type": "page",
  "theme": {
    "fontFamily": "Inter",
    "colors": {
      "background": "#FFFFFF"
    }
  },
  "sections": [
    { "type": "hero", "id": "..." }
  ]
}`}</code></pre>
        <div className="mt-4 flex items-center gap-2 text-[9px] text-white/45"><Layers3 className="h-3.5 w-3.5" /> Structured design data is not a code download</div>
      </div>
    );
  }

  return (
    <div className="relative min-h-[330px] overflow-hidden rounded-lg bg-[#eeede9] p-5 sm:min-h-[415px] sm:p-8">
      <div className="absolute right-0 top-0 h-full w-[45%] bg-[linear-gradient(145deg,#d9d7d1,#b7b5af_50%,#e9e8e4)]" />
      <div className="absolute right-[8%] top-[15%] h-[72%] w-[32%] rotate-[7deg] rounded-t-[48%] bg-zinc-800 shadow-[0_18px_32px_rgba(0,0,0,.12)]" />
      <div className="absolute right-[14%] top-[25%] h-[60%] w-[21%] rotate-[7deg] rounded-t-[48%] bg-zinc-500" />
      {mode === "edit" && (
        <div aria-hidden="true" className="absolute inset-x-3 bottom-10 top-12 z-10 rounded-md border-2 border-dashed border-zinc-700/70 sm:inset-x-5 sm:bottom-12 sm:top-14">
          <span className="absolute -left-px -top-6 rounded-t bg-zinc-800 px-2 py-1 text-[7px] text-white">Hero section · selected</span>
          <i className="absolute -left-1 -top-1 h-2 w-2 rounded-sm border border-white bg-zinc-900" />
          <i className="absolute -right-1 -top-1 h-2 w-2 rounded-sm border border-white bg-zinc-900" />
          <i className="absolute -bottom-1 -left-1 h-2 w-2 rounded-sm border border-white bg-zinc-900" />
          <i className="absolute -bottom-1 -right-1 h-2 w-2 rounded-sm border border-white bg-zinc-900" />
        </div>
      )}
      <div className="relative z-10 flex min-h-[290px] max-w-[58%] flex-col sm:min-h-[355px]">
        <span className="text-[7px] font-medium uppercase tracking-[.2em] text-zinc-500">Independent design studio</span>
        <h3 className="mt-6 text-[clamp(1.35rem,3vw,2.7rem)] font-medium leading-[1.02] tracking-[-.06em]">
          {mode === "edit" ? <>A little more<br />room to think.</> : <>Form follows<br />feeling.</>}
        </h3>
        <p className="mt-3 max-w-[180px] text-[8px] leading-4 text-zinc-500 sm:text-[10px]">
          Brand and digital experiences for a more considered world.
        </p>
        <span className="mt-5 inline-flex w-fit items-center gap-1.5 rounded bg-zinc-900 px-2.5 py-1.5 text-[7px] text-white">
          Explore our work <ArrowUpRight className="h-2.5 w-2.5" />
        </span>
        <div className="mt-auto flex items-center justify-between border-t border-zinc-400/30 pt-2 text-[7px] text-zinc-500">
          <span>Independent by nature</span><span>Concept preview</span>
        </div>
      </div>
      <span className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1 rounded-full border border-white/60 bg-white/70 px-2.5 py-1 text-[8px] font-medium text-zinc-600 backdrop-blur">
      <span className="h-1.5 w-1.5 rounded-full bg-zinc-800" /> {content.eyebrow === "Available now" ? "Illustrative preview" : "Planned concept"}
      </span>
    </div>
  );
}

function ModePreview({ mode }: { mode: ShowcaseMode }) {
  const status = modeCopy[mode];

  return (
    <div className="overflow-hidden rounded-[18px] border border-zinc-300 bg-white shadow-[0_25px_80px_rgba(9,9,11,.10)]">
      <div className="flex h-11 items-center justify-between border-b border-border px-3 sm:px-4">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <i className="h-2 w-2 rounded-full bg-zinc-200" />
          <i className="h-2 w-2 rounded-full bg-zinc-200" />
          <i className="h-2 w-2 rounded-full bg-zinc-200" />
        </div>
        <span className="rounded-md bg-secondary-background px-2.5 py-1 text-[8px] text-secondary-text sm:text-[9px]">
          northline.studio / draft
        </span>
        <div className="flex items-center gap-2 text-zinc-400">
          <Smartphone className="h-3.5 w-3.5" />
          <Tablet className="hidden h-3.5 w-3.5 sm:block" />
          <Monitor className="h-3.5 w-3.5" />
        </div>
      </div>

      <div className="grid min-h-[370px] grid-cols-[92px_minmax(0,1fr)] sm:grid-cols-[145px_minmax(0,1fr)_138px]">
        <aside className="border-r border-border bg-zinc-50/80 p-2.5 sm:p-4">
          <div className="mb-5 flex items-center gap-2">
            <span className="h-5 w-5 rounded-md bg-zinc-900" />
            <span className="hidden h-1.5 w-12 rounded bg-zinc-300 sm:block" />
          </div>
          <p className="mb-2 text-[7px] font-semibold uppercase tracking-widest text-zinc-400 sm:text-[8px]">Structure</p>
          {["Navigation", "Hero", "Services", "Selected work", "Contact"].map((item, index) => (
            <div key={item} className={`mb-1.5 flex items-center gap-1.5 rounded-md px-1.5 py-2 text-[7px] sm:gap-2 sm:px-2 sm:text-[8px] ${index === 1 ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>
              <span className={`h-1.5 w-1.5 shrink-0 rounded-sm ${index === 1 ? "bg-white/70" : "bg-zinc-300"}`} />
              <span className="truncate">{item}</span>
            </div>
          ))}
          <div className="mt-6 rounded-lg border border-dashed border-zinc-300 p-2 text-[7px] text-zinc-400 sm:text-[8px]">+ Add a section</div>
        </aside>

        <div className="min-w-0 p-2.5 sm:p-4">
          <div className="mb-2 flex items-center justify-between border-b border-zinc-100 pb-2">
            <span className="text-[7px] text-zinc-400">northline.studio</span>
            <div className="flex items-center gap-2"><span className="h-1 w-5 rounded bg-zinc-200" /><span className="h-1 w-5 rounded bg-zinc-200" /><span className="h-3 w-9 rounded bg-zinc-900" /></div>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 7 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.18 }}
            >
              <ConceptPage mode={mode} />
            </motion.div>
          </AnimatePresence>
          {mode === "generate" ? (
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2.5 py-2">
              <Sparkles className="h-3.5 w-3.5 text-zinc-500" />
              <span className="flex-1 truncate text-[8px] text-zinc-400">Describe a page you want to make…</span>
              <span className="grid h-5 w-5 place-items-center rounded-md bg-zinc-900 text-white"><ArrowUpRight className="h-3 w-3" /></span>
            </div>
          ) : (
            <div className="mt-2 rounded-lg border border-dashed border-zinc-200 px-2.5 py-2 text-center text-[8px] text-zinc-500">
              {status.state} · concept only
            </div>
          )}
        </div>

        <aside className="hidden border-l border-border bg-zinc-50/70 p-3 sm:block">
          <div className="flex items-center gap-1.5 border-b border-zinc-200 pb-2">
            <PanelLeft className="h-3 w-3 text-zinc-500" />
            <span className="text-[8px] font-semibold">Properties</span>
          </div>
          <p className="mt-3 text-[7px] font-medium uppercase tracking-widest text-zinc-400">Selected section</p>
          <div className="mt-2 rounded-md border border-zinc-200 bg-white p-2">
            <div className="h-1.5 w-12 rounded bg-zinc-300" />
            <div className="mt-2 h-2 w-16 rounded bg-zinc-700" />
          </div>
          <p className="mt-4 text-[7px] font-medium uppercase tracking-widest text-zinc-400">Design tokens</p>
          <div className="mt-2 flex gap-1">
            {["bg-zinc-950", "bg-zinc-300", "bg-zinc-100", "bg-white"].map((color) => (
              <span key={color} className={`h-5 w-5 rounded border border-zinc-200 ${color}`} />
            ))}
          </div>
          <div className="mt-4 space-y-2">
            <div className="h-1.5 w-full rounded bg-zinc-200" />
            <div className="h-1.5 w-3/4 rounded bg-zinc-200" />
            <div className="h-1.5 w-5/6 rounded bg-zinc-200" />
          </div>
        </aside>
      </div>
      <div className="flex items-center justify-between border-t border-border px-3 py-2.5 text-[8px] text-secondary-text sm:px-4">
        <span className="inline-flex items-center gap-1.5"><Layers3 className="h-3 w-3" /> {status.state}</span>
        <span className="inline-flex items-center gap-1.5"><Check className="h-3 w-3" /> Illustrative product concept</span>
      </div>
    </div>
  );
}

export function ProductShowcase() {
  const [active, setActive] = useState<ShowcaseMode>("generate");

  return (
    <section id="showcase" className="border-y border-border bg-[#F6F6F5] px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[1320px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-secondary-text">Inside the studio</p>
          <h2 className="mt-4 text-3xl font-medium leading-tight tracking-[-.05em] sm:text-[44px]">
            A workspace designed around your next idea.
          </h2>
          <p className="mt-4 text-[15px] leading-7 text-secondary-text">
            Explore the current generation foundation and a visual concept for the tools planned around it.
          </p>
        </div>

        <div className="mx-auto mt-8 flex w-fit max-w-full flex-wrap justify-center gap-1 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-sm" role="tablist" aria-label="Product preview modes">
          {modes.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              id={`showcase-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={active === id}
              aria-controls="showcase-panel"
              tabIndex={active === id ? 0 : -1}
              onClick={() => setActive(id)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                event.preventDefault();
                const index = modes.findIndex((mode) => mode.id === active);
                const direction = event.key === "ArrowRight" ? 1 : -1;
                const next = modes[(index + direction + modes.length) % modes.length];
                setActive(next.id);
                document.getElementById(`showcase-tab-${next.id}`)?.focus();
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-[11px] font-medium transition-colors sm:px-4 ${active === id ? "bg-primary text-primary-foreground" : "text-secondary-text hover:bg-secondary-background hover:text-foreground"}`}
            >
              <Icon className="h-3.5 w-3.5" /> {label}
            </button>
          ))}
        </div>

        <div id="showcase-panel" role="tabpanel" aria-labelledby={`showcase-tab-${active}`} className="mt-7 grid items-center gap-7 lg:grid-cols-[minmax(0,1fr)_310px]">
          <ModePreview mode={active} />
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -5 }} transition={{ duration: 0.16 }} className="lg:px-2">
              <span className={`inline-flex rounded-full border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wide ${active === "generate" ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 bg-white text-zinc-600"}`}>
                {modeCopy[active].eyebrow}
              </span>
              <h3 className="mt-4 text-2xl font-medium leading-tight tracking-[-.04em]">{modeCopy[active].title}</h3>
              <p className="mt-3 text-[14px] leading-7 text-secondary-text">{modeCopy[active].description}</p>
              {active === "generate" ? (
                <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-border bg-white p-3.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0" />
                  <p className="text-[13px] leading-6 text-secondary-text">Your response is validated with the shared Design schema before it is saved to a project.</p>
                </div>
              ) : (
                <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-dashed border-zinc-300 bg-white/70 p-3.5">
                  <Layers3 className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" />
                  <p className="text-[13px] leading-6 text-secondary-text">This screen is a visual concept—not an active editor, device preview, or export workflow.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
