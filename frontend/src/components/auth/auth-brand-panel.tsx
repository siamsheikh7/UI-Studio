import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  FileStack,
  Layers3,
  Sparkles,
} from "lucide-react";

export function AuthBrandPanel({ mode }: { mode: "login" | "register" }) {
  const isLogin = mode === "login";

  return (
    <div className="relative flex h-full min-h-[720px] w-full flex-col overflow-hidden bg-[#09090B] p-8 text-white sm:p-10 lg:p-12 xl:p-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[.14]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(255,255,255,.55) 1px, transparent 0)",
          backgroundSize: "24px 24px",
          maskImage: "linear-gradient(180deg, black, transparent 90%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 top-28 h-[520px] w-[520px] rounded-full border border-white/[.08]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-44 h-[340px] w-[340px] rounded-full border border-white/[.08]"
      />

      <Link href="/" className="relative z-10 inline-flex w-fit items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-zinc-950">
          <FileStack className="h-[19px] w-[19px]" />
        </span>
        <span className="text-[16px] font-semibold tracking-tight">UI Studio</span>
      </Link>

      <div className="relative z-10 my-auto w-full max-w-[590px] py-12">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.06] px-3 py-1.5 text-[11px] font-medium text-white/65">
          <Sparkles className="h-3.5 w-3.5" />
          A thoughtful place to begin
        </p>
        <h1 className="mt-7 max-w-[570px] font-medium text-[clamp(2.6rem,4.7vw,4.8rem)] leading-[.98] tracking-[-.065em]">
          {isLogin ? (
            <>
              Your next idea,
              <br />
              <span className="font-serif italic font-normal text-white/60">ready to take shape.</span>
            </>
          ) : (
            <>
              Make space for
              <br />
              <span className="font-serif italic font-normal text-white/60">better beginnings.</span>
            </>
          )}
        </h1>
        <p className="mt-5 max-w-md text-[15px] leading-7 text-white/55">
          {isLogin
            ? "Return to your projects, shape a clear brief, and keep each validated design close to the thinking behind it."
            : "Create a private workspace for your website ideas, creative direction, and structured first drafts."}
        </p>

        <div className="mt-9 overflow-hidden rounded-2xl border border-white/10 bg-white/[.04] p-3 shadow-[0_24px_70px_rgba(0,0,0,.24)] sm:p-4">
          <div className="flex items-center justify-between border-b border-white/10 px-1 pb-3">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/10"><Layers3 className="h-3.5 w-3.5" /></span>
              <span>
                <span className="block text-[11px] font-medium">Your project workspace</span>
                <span className="mt-0.5 block text-[9px] text-white/40">Illustrative interface</span>
              </span>
            </div>
            <span className="rounded-full border border-white/10 px-2.5 py-1 text-[9px] text-white/50">Concept</span>
          </div>
          <div className="grid gap-3 pt-3 sm:grid-cols-[.8fr_1.2fr]">
            <div className="rounded-xl border border-white/10 bg-black/20 p-3">
              <p className="text-[9px] font-medium uppercase tracking-[.14em] text-white/40">A clear brief</p>
              <p className="mt-3 font-serif text-[21px] leading-[1.05] tracking-tight text-white/85">Form follows feeling.</p>
              <p className="mt-2 text-[10px] leading-4 text-white/45">A considered direction for an independent design studio.</p>
            </div>
            <div className="rounded-xl bg-[#F0EFEC] p-3 text-zinc-950">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-medium uppercase tracking-[.13em] text-zinc-500">Saved project</span>
                <span className="grid h-6 w-6 place-items-center rounded-md bg-white"><ArrowUpRight className="h-3 w-3" /></span>
              </div>
              <div className="mt-4 flex items-end justify-between gap-3">
                <div><p className="text-[13px] font-semibold">Northline Studio</p><p className="mt-1 text-[10px] text-zinc-500">Design data · validated</p></div>
                <div aria-hidden="true" className="h-14 w-14 rounded-t-full bg-zinc-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          {[
            "Private projects tied to your account",
            "Structured data validated before saving",
          ].map((item) => (
            <p key={item} className="flex items-start gap-2 text-[11px] leading-5 text-white/55">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/80" />
              {item}
            </p>
          ))}
        </div>
      </div>

      <p className="relative z-10 text-[10px] text-white/35">
        Clear briefs. Careful foundations. Your work, in one place.
      </p>
    </div>
  );
}
