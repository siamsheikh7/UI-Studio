"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, Check, X } from "lucide-react";
import { CapabilityStatus } from "@/components/marketing/page-primitives";

type Category = "Agency" | "Portfolio" | "Commerce";

type Concept = {
  name: string;
  category: Category;
  description: string;
  theme: string;
  accent: string;
  headline: string;
};

const concepts: Concept[] = [
  { name: "Northline Studio", category: "Agency", description: "An editorial concept for a small creative studio, using a restrained palette and large type.", theme: "bg-[#ecebe7]", accent: "bg-[#b8b5ae]", headline: "Form follows feeling." },
  { name: "Field Notes", category: "Portfolio", description: "A quiet personal portfolio concept with a simple introduction and project index.", theme: "bg-[#e6ebe3]", accent: "bg-[#71806e]", headline: "Make room for ideas." },
  { name: "Objects & Form", category: "Commerce", description: "A product-led storefront concept with product storytelling and a neutral visual system.", theme: "bg-[#eee6df]", accent: "bg-[#b58c6d]", headline: "Everyday, considered." },
  { name: "Common Ground", category: "Agency", description: "A community-centered organization concept focused on clear navigation and purpose.", theme: "bg-[#e8e8ed]", accent: "bg-[#78778b]", headline: "A place to begin." },
  { name: "Mara Ellis", category: "Portfolio", description: "An independent maker portfolio concept with a concise, image-forward project introduction.", theme: "bg-[#eee9e2]", accent: "bg-[#a78e74]", headline: "Made with intention." },
  { name: "Sunday Supply", category: "Commerce", description: "A lifestyle shop concept centered on one product story and understated typography.", theme: "bg-[#ece8dd]", accent: "bg-[#aaa078]", headline: "The useful things." },
];

const categories = ["All", "Agency", "Portfolio", "Commerce"] as const;
type Filter = (typeof categories)[number];

function ConceptArt({ concept, large = false }: { concept: Concept; large?: boolean }) {
  return (
    <div className={`relative overflow-hidden ${concept.theme} ${large ? "min-h-[320px] p-6 sm:min-h-[420px] sm:p-10" : "min-h-[230px] p-5"}`}>
      <div className={`absolute -right-[6%] top-[12%] h-[82%] w-[42%] rounded-t-[48%] ${concept.accent} opacity-90`} />
      <div className="relative z-10 flex min-h-[190px] max-w-[60%] flex-col sm:min-h-[250px]">
        <span className="text-[7px] font-medium uppercase tracking-[.2em] text-zinc-500">{concept.name}</span>
        <h3 className={`mt-5 font-medium leading-[.98] tracking-[-.06em] ${large ? "text-3xl sm:text-5xl" : "text-2xl"}`}>{concept.headline}</h3>
        <span className="mt-4 inline-flex w-fit items-center gap-1 rounded bg-zinc-900 px-2.5 py-1.5 text-[7px] text-white">Discover <ArrowUpRight className="h-2.5 w-2.5" /></span>
        <span className="mt-auto border-t border-zinc-500/20 pt-2 text-[7px] text-zinc-500">Concept illustration</span>
      </div>
      <span className="absolute bottom-3 right-3 rounded-full border border-white/70 bg-white/70 px-2.5 py-1 text-[8px] text-zinc-600">Illustrative only</span>
    </div>
  );
}

export function ShowcaseGallery() {
  const [filter, setFilter] = useState<Filter>("All");
  const [selected, setSelected] = useState<Concept | null>(null);
  const visibleConcepts = filter === "All" ? concepts : concepts.filter((concept) => concept.category === filter);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-secondary-text">Concept gallery</p>
          <p className="mt-1 text-[13px] leading-5 text-secondary-text">Demonstration concepts—not customer projects or generated results.</p>
        </div>
        <div className="flex flex-wrap gap-1 rounded-xl border border-border bg-white p-1" role="group" aria-label="Filter showcase concepts">
          {categories.map((category) => (
            <button key={category} type="button" aria-pressed={filter === category} onClick={() => setFilter(category)} className={`rounded-lg px-3 py-2 text-[9px] font-medium transition-colors ${filter === category ? "bg-zinc-900 text-white" : "text-secondary-text hover:bg-secondary-background hover:text-foreground"}`}>
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visibleConcepts.map((concept, index) => (
          <article key={concept.name} className="overflow-hidden rounded-2xl border border-border bg-white transition-transform duration-200 hover:-translate-y-1 motion-reduce:transform-none">
            <ConceptArt concept={concept} />
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div><h2 className="text-[14px] font-semibold">{concept.name}</h2><p className="mt-1 text-[11px] text-secondary-text">{concept.category} · Concept {String(index + 1).padStart(2, "0")}</p></div>
                <CapabilityStatus tone="neutral">Demo</CapabilityStatus>
              </div>
              <p className="mt-3 text-[13px] leading-6 text-secondary-text">{concept.description}</p>
              <button type="button" onClick={() => setSelected(concept)} className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-border px-3 text-[12px] font-medium transition-colors hover:bg-secondary-background">
                Preview concept <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>

      <Dialog.Root open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-zinc-950/45 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-[61] max-h-[90vh] w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-white p-3 shadow-2xl focus:outline-none sm:p-5">
            {selected && (
              <>
                <div className="flex items-start justify-between gap-4 px-1 pb-3">
                  <div><Dialog.Title className="text-[16px] font-semibold">{selected.name}</Dialog.Title><Dialog.Description className="mt-1 text-[13px] leading-5 text-secondary-text">{selected.description}</Dialog.Description></div>
                  <Dialog.Close asChild><button type="button" aria-label="Close preview" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-border hover:bg-secondary-background"><X className="h-4 w-4" /></button></Dialog.Close>
                </div>
                <ConceptArt concept={selected} large />
                <p className="flex items-center gap-2 px-1 pt-3 text-[12px] text-secondary-text"><Check className="h-3.5 w-3.5" /> Illustrative preview; this is not a live generated website.</p>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
