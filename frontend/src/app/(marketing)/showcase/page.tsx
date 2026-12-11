import type { Metadata } from "next";
import { PageIntro } from "@/components/marketing/page-primitives";
import { MarketingArtwork } from "@/components/marketing/marketing-artwork";
import { ShowcaseGallery } from "./showcase-gallery";

export const metadata: Metadata = {
  title: "Showcase",
  description: "Explore clearly labeled illustrative website concepts and filter the UI Studio showcase by project type.",
  alternates: { canonical: "/showcase" },
  openGraph: {
    title: "Showcase | UI Studio",
    description: "An interactive gallery of illustrative website concepts, not customer work.",
    url: "/showcase",
  },
};

export default function ShowcasePage() {
  return (
    <main>
      <PageIntro
        eyebrow="Showcase"
        title="A gallery of directions, not promises."
        description="Browse a small collection of illustrative concepts made to show visual range. These are not customer websites, live project previews, or verified AI outputs."
        secondaryAction={{ label: "See how generation works", href: "/how-it-works" }}
        visual={<MarketingArtwork variant="gallery" />}
      />
      <section className="mx-auto max-w-[1320px] px-5 pb-16 sm:px-8 sm:pb-24">
        <ShowcaseGallery />
        <p className="mt-6 max-w-3xl text-[13px] leading-6 text-secondary-text">The gallery is a visual reference only. The current product stores schema-validated design data; live rendering and website publishing are not implemented.</p>
      </section>
    </main>
  );
}
