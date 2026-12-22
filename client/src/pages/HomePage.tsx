import { useEffect, type ComponentType } from "react";
import type { MarketingSectionId } from "@shared/marketing-site-types";
import { HOME_PAGE_DESCRIPTION, HOME_PAGE_KEYWORDS, HOME_PAGE_TITLE } from "@/data/home-seo";
import { usePageMeta } from "@/hooks/use-page-meta";
import { useSiteConfig } from "@/lib/site-config";
import { PageShell } from "@/components/site/PageShell";
import { HeroSection } from "@/components/home/HeroSection";
import { MetricsSection } from "@/components/home/MetricsSection";
import { FilmSection } from "@/components/home/FilmSection";
import { FeaturesSection } from "@/components/home/FeaturesSection";
import { ShowcaseSection } from "@/components/home/ShowcaseSection";
import { PricingSection } from "@/components/home/PricingSection";
import { BusinessSection } from "@/components/home/BusinessSection";
import { PartnersSection } from "@/components/home/PartnersSection";
import { ReviewsSection } from "@/components/home/ReviewsSection";
import { NewsSection } from "@/components/home/NewsSection";
import { TeamSection } from "@/components/home/TeamSection";
import { ContactSection } from "@/components/home/ContactSection";

/** Sections that carry a running "01, 02…" index in their label. */
const NUMBERED: Record<Exclude<MarketingSectionId, "hero" | "metrics">, ComponentType<{ index?: string }>> = {
  film: FilmSection,
  features: FeaturesSection,
  showcase: ShowcaseSection,
  pricing: PricingSection,
  b2b: BusinessSection,
  partners: PartnersSection,
  reviews: ReviewsSection,
  news: NewsSection,
  team: TeamSection,
  contact: ContactSection,
};

/** Scroll to `/#section` after the page has rendered (links from other pages). */
function useInitialHashScroll() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 60);
    return () => window.clearTimeout(timer);
  }, []);
}

export function HomePage() {
  const site = useSiteConfig();

  usePageMeta({
    title: site.seo.title ?? HOME_PAGE_TITLE,
    description: site.seo.description ?? HOME_PAGE_DESCRIPTION,
    keywords: site.seo.keywords ?? HOME_PAGE_KEYWORDS,
    image: site.seo.ogImageUrl,
    imageAlt: "BALLISTiQ ballistic calculator and ballistics app for precision shooting, bullet drop, and long-range trajectory",
    path: "/",
  });
  useInitialHashScroll();

  let n = 0;
  const heroFirst = site.sections[0] === "hero";

  return (
    <PageShell overHero={heroFirst}>
      {site.sections.map((id) => {
        if (id === "hero") return <HeroSection key={id} showFilmLink={site.sections.includes("film")} />;
        if (id === "metrics") return <MetricsSection key={id} />;
        const Section = NUMBERED[id];
        n += 1;
        return <Section key={id} index={String(n).padStart(2, "0")} />;
      })}
    </PageShell>
  );
}
