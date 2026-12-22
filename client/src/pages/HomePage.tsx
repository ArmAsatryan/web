import { useEffect, type ComponentType } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { ScaleGauge } from "@/components/site/ScaleGauge";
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

const SECTIONS: Record<Exclude<MarketingSectionId, "hero" | "metrics">, ComponentType<{ index?: string }>> = {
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

/** i18n key for the scale gauge's label of each section. */
const GAUGE_LABEL: Partial<Record<MarketingSectionId, string>> = {
  film: "film.eyebrow",
  features: "nav.features",
  showcase: "showcase.eyebrow",
  pricing: "nav.pricing",
  b2b: "nav.business",
  partners: "nav.partners",
  reviews: "nav.reviews",
  news: "nav.news",
  team: "nav.team",
  contact: "nav.contact",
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
  const { t } = useI18n();

  usePageMeta({
    title: site.seo.title ?? HOME_PAGE_TITLE,
    description: site.seo.description ?? HOME_PAGE_DESCRIPTION,
    keywords: site.seo.keywords ?? HOME_PAGE_KEYWORDS,
    image: site.seo.ogImageUrl,
    imageAlt: "BALLISTiQ ballistic calculator and ballistics app for precision shooting, bullet drop, and long-range trajectory",
    path: "/",
  });
  useInitialHashScroll();

  const stops = site.sections.filter((id) => GAUGE_LABEL[id]).map((id) => ({ id, label: t(GAUGE_LABEL[id]!) }));

  return (
    <PageShell>
      <ScaleGauge stops={stops} />
      {site.sections.map((id) => {
        if (id === "hero") return <HeroSection key={id} showFilmLink={site.sections.includes("film")} />;
        if (id === "metrics") return <MetricsSection key={id} />;
        const Section = SECTIONS[id];
        return <Section key={id} />;
      })}
    </PageShell>
  );
}
