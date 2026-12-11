import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CircleHelp, FileText, Shield } from "lucide-react";
import { DarkCallout, PageIntro, SectionHeading } from "@/components/marketing/page-primitives";
import { MarketingArtwork } from "@/components/marketing/marketing-artwork";

const pricingNotes = [
  {
    icon: FileText,
    title: "Product access",
    description: "Accounts can be created today; the available product scope is described on the Features page.",
  },
  {
    icon: Shield,
    title: "Provider costs",
    description: "AI generation requires server-side provider configuration. Provider billing depends on the configured service; UI Studio is not stating that generation is free.",
  },
];

export const metadata: Metadata = {
  title: "Pricing",
  description: "UI Studio has not announced subscription plans or usage limits. Review the current product status and create an account to explore the workspace.",
  alternates: { canonical: "/pricing" },
  openGraph: {
    title: "Pricing | UI Studio",
    description: "Pricing plans have not been announced. See what is available today.",
    url: "/pricing",
  },
};

export default function PricingPage() {
  return (
    <main>
      <PageIntro
        eyebrow="Pricing"
        title="Plans haven’t been announced."
        description="We are building the core product before publishing subscriptions or usage limits. There are no prices, tiers, or checkout flows to present today."
        action={{ label: "Create an account", href: "/register" }}
        secondaryAction={{ label: "Explore the product", href: "/product" }}
        visual={<MarketingArtwork variant="plans" />}
      />

      <section className="mx-auto max-w-[1080px] px-5 pb-14 sm:px-8 sm:pb-20">
        <div className="overflow-hidden rounded-2xl border border-border bg-white">
          <div className="grid md:grid-cols-[.85fr_1.15fr]">
            <div className="bg-[#09090B] p-6 text-white sm:p-9">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10"><CircleHelp className="h-4 w-4" /></span>
              <p className="mt-8 text-[9px] font-semibold uppercase tracking-[.18em] text-white/50">Current status</p>
              <h2 className="mt-3 text-2xl font-medium leading-tight tracking-[-.04em]">No published plans yet.</h2>
              <p className="mt-3 text-[14px] leading-6 text-white/60">UI Studio is focused on a reliable project and generation foundation.</p>
            </div>
            <div className="p-6 sm:p-9">
              <SectionHeading eyebrow="What we can say" title="No hidden price assumptions." description="We will publish plan details when pricing and included usage are defined. Until then, this page intentionally avoids invented prices, trials, usage quotas, or checkout buttons." />
              <div className="mt-7 space-y-3">
                {pricingNotes.map(({ icon: Icon, title, description }) => (
                  <div key={title} className="flex gap-3 rounded-xl border border-border bg-[#FAFAFA] p-3.5">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white"><Icon className="h-3.5 w-3.5" /></span>
                    <div><h3 className="text-[13px] font-semibold">{title}</h3><p className="mt-1 text-[13px] leading-6 text-secondary-text">{description}</p></div>
                  </div>
                ))}
              </div>
              <Link href="/features" className="mt-6 inline-flex items-center gap-2 text-[10px] font-medium">See the feature status <ArrowRight className="h-3.5 w-3.5" /></Link>
            </div>
          </div>
        </div>
      </section>
      <DarkCallout title="Explore the product while it takes shape." description="Create an account to access the current project workspace. No paid plan or pricing claim is implied." actionLabel="Create an account" />
    </main>
  );
}
