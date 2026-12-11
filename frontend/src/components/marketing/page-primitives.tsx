import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Check, Sparkles } from "lucide-react";

export function PageIntro({
  eyebrow,
  title,
  description,
  action,
  secondaryAction,
  visual,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: { label: string; href: string };
  secondaryAction?: { label: string; href: string };
  visual?: ReactNode;
}) {
  return (
    <header className={`mx-auto grid max-w-[1440px] items-center gap-9 px-5 pb-10 pt-12 sm:px-8 sm:pb-14 sm:pt-16 lg:gap-12 lg:pt-20 ${visual ? "lg:grid-cols-[.86fr_1.14fr]" : ""}`}>
      <div className={`animate-in ${visual ? "max-w-2xl" : "max-w-3xl"}`}>
        <p className="text-[11px] font-semibold uppercase tracking-[.2em] text-secondary-text">{eyebrow}</p>
        <h1 className="mt-5 text-[clamp(2.6rem,6vw,5.25rem)] font-medium leading-[.99] tracking-[-.07em]">{title}</h1>
        <p className="mt-6 max-w-2xl text-[16px] leading-7 text-secondary-text sm:text-[17px] sm:leading-8">{description}</p>
        {(action || secondaryAction) && (
          <div className="mt-7 flex flex-wrap gap-3">
            {action && (
              <Link href={action.href} className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-primary-hover">
                {action.label}<ArrowRight className="h-4 w-4" />
              </Link>
            )}
            {secondaryAction && (
              <Link href={secondaryAction.href} className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-white px-4 text-[13px] font-medium transition-colors hover:bg-secondary-background">
                {secondaryAction.label}<ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        )}
      </div>
      {visual && <div className="animate-in-delayed min-w-0">{visual}</div>}
    </header>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-secondary-text">{eyebrow}</p>
      <h2 className="mt-4 text-3xl font-medium leading-tight tracking-[-.05em] sm:text-[42px]">{title}</h2>
      {description && <p className="mt-4 text-[15px] leading-7 text-secondary-text">{description}</p>}
    </div>
  );
}

export function CapabilityStatus({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "available" | "limited" | "planned" | "neutral";
}) {
  const styles = {
    available: "border-zinc-900 bg-zinc-900 text-white",
    limited: "border-zinc-300 bg-zinc-100 text-zinc-700",
    planned: "border-zinc-300 border-dashed bg-white text-zinc-500",
    neutral: "border-border bg-white text-secondary-text",
  };

  return <span className={`inline-flex w-fit items-center rounded-full border px-2.5 py-1 text-[9px] font-medium ${styles[tone]}`}>{children}</span>;
}

export function ProductWindow() {
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-300 bg-white shadow-[0_28px_90px_rgba(9,9,11,.10)]">
      <div className="flex h-11 items-center justify-between border-b border-border px-4">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-zinc-200" />
          <span className="h-2 w-2 rounded-full bg-zinc-200" />
          <span className="h-2 w-2 rounded-full bg-zinc-200" />
        </div>
        <span className="rounded-md bg-secondary-background px-2.5 py-1 text-[8px] text-secondary-text">Project workspace · concept</span>
        <span className="w-6" />
      </div>
      <div className="grid min-h-[350px] grid-cols-[92px_minmax(0,1fr)] sm:grid-cols-[145px_minmax(0,1fr)]">
        <aside className="border-r border-border bg-zinc-50 p-2.5 sm:p-4">
          <p className="mb-3 text-[7px] font-semibold uppercase tracking-widest text-zinc-400 sm:text-[8px]">Workspace</p>
          {["Projects", "Brief", "Generation", "History"].map((item, index) => (
            <div key={item} className={`mb-1.5 rounded-md px-2 py-2 text-[7px] sm:text-[9px] ${index === 0 ? "bg-zinc-900 text-white" : "text-zinc-500"}`}>{item}</div>
          ))}
          <div className="mt-7 rounded-lg border border-dashed border-zinc-300 p-2 text-[7px] text-zinc-400 sm:text-[8px]">+ New project</div>
        </aside>
        <div className="min-w-0 p-3 sm:p-5">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div><p className="text-[7px] text-zinc-400 sm:text-[8px]">YOUR WORKSPACE / PROJECT</p><p className="mt-1 text-[11px] font-semibold sm:text-[13px]">Northline Studio</p></div>
            <CapabilityStatus tone="available">Design ready</CapabilityStatus>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-[1.15fr_.85fr]">
            <div className="rounded-xl border border-border bg-[#F6F6F5] p-3 sm:p-4">
              <div className="flex items-center gap-2"><Sparkles className="h-3.5 w-3.5" /><span className="text-[8px] font-semibold sm:text-[9px]">Generation request</span></div>
              <div className="mt-3 rounded-lg border border-zinc-200 bg-white p-3 text-[8px] leading-4 text-zinc-500 sm:text-[9px]">A refined portfolio for an independent design studio. Warm neutrals, expressive typography, and a concise project-led story.</div>
              <div className="mt-3 flex items-center justify-between text-[7px] text-zinc-400 sm:text-[8px]"><span>Provider response validated</span><Check className="h-3.5 w-3.5 text-zinc-900" /></div>
            </div>
            <div className="rounded-xl border border-border p-3 sm:p-4">
              <p className="text-[8px] font-semibold sm:text-[9px]">Saved design data</p>
              <div className="mt-3 space-y-2">
                {["Page root", "Sections", "Design tokens", "Responsive fields"].map((item, index) => (
                  <div key={item} className="flex items-center justify-between rounded-md bg-zinc-50 px-2.5 py-2 text-[7px] text-zinc-600 sm:text-[8px]"><span>{item}</span><span className={`h-1.5 w-1.5 rounded-full ${index === 3 ? "bg-zinc-300" : "bg-zinc-900"}`} /></div>
                ))}
              </div>
              <p className="mt-3 text-[7px] leading-4 text-zinc-400 sm:text-[8px]">Structured output, not a rendered or editable website preview.</p>
            </div>
          </div>
          <div className="mt-3 rounded-lg border border-dashed border-zinc-200 px-3 py-2 text-center text-[7px] text-zinc-500 sm:text-[8px]">Illustrative interface · current controls vary by project state</div>
        </div>
      </div>
    </div>
  );
}

export function DarkCallout({
  title,
  description,
  actionLabel = "Start Building",
  actionHref = "/register",
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <section className="px-5 py-12 sm:px-8 sm:py-16">
      <div className="relative mx-auto max-w-[1320px] overflow-hidden rounded-2xl bg-[#09090B] px-6 py-10 text-white sm:px-12 sm:py-14">
        <div aria-hidden="true" className="absolute inset-0 opacity-[.12]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,.55) 1px, transparent 0)", backgroundSize: "22px 22px" }} />
        <div className="relative grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[.18em] text-white/50">A considered first step</p>
            <h2 className="mt-3 text-2xl font-medium leading-tight tracking-[-.04em] sm:text-3xl">{title}</h2>
            <p className="mt-3 text-[14px] leading-6 text-white/60">{description}</p>
          </div>
          <Link href={actionHref} className="inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-white px-4 text-[11px] font-medium text-zinc-950 transition-colors hover:bg-zinc-200">
            {actionLabel}<ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
