import { useMemo } from "react";
import { useMarketingSitePayload } from "@/context/MarketingSiteContext";
import { useI18n } from "@/hooks/use-i18n";
import { pickLocalized } from "@/lib/localized-text";
import { RETICLE_NAMES } from "@/lib/reticle-search";
import {
  MARKETING_SECTION_IDS,
  type MarketingPartner,
  type MarketingSectionId,
  type MarketingSocialNetwork,
} from "@shared/marketing-site-types";
import {
  DEFAULT_PARTNERS,
  DEFAULT_SOCIAL_LINKS,
  DEFAULT_STORE_LINKS,
  DEFAULT_YOUTUBE_ID,
  ratingSummary,
} from "@/data/siteContent";

export interface ResolvedNavItem {
  label: string;
  href: string;
}

export interface ResolvedMetric {
  value: string;
  label: string;
}

const DEFAULT_NAV: { key: string; href: string }[] = [
  { key: "nav.features", href: "#features" },
  { key: "nav.pricing", href: "#pricing" },
  { key: "nav.business", href: "#b2b" },
  { key: "nav.reviews", href: "#reviews" },
  { key: "nav.news", href: "#news" },
  { key: "nav.team", href: "#team" },
  { key: "nav.contact", href: "#contact" },
];

/** Built-in key figures. The reticle count and the rating come from the same data the page shows elsewhere. */
function defaultMetrics(t: (k: string) => string, rating: { average: number; total: number }): ResolvedMetric[] {
  return [
    { value: "99%", label: t("metrics.accuracy") },
    { value: RETICLE_NAMES.length.toLocaleString("en-US"), label: t("metrics.reticles") },
    { value: String(rating.average), label: t("metrics.rating").replace("{count}", String(rating.total)) },
  ];
}

function cleanUrl(url: string | undefined, fallback: string): string {
  const v = url?.trim();
  return v ? v : fallback;
}

/** One place that merges the CMS payload with built-in defaults for the redesigned site. */
export function useSiteConfig() {
  const cms = useMarketingSitePayload();
  const { t, locale } = useI18n();

  return useMemo(() => {
    const ids = new Set<string>(MARKETING_SECTION_IDS);
    const configured = (cms?.sections ?? []).filter((s) => ids.has(s.id));
    const seen = new Set(configured.map((s) => s.id));
    const order: { id: MarketingSectionId; visible: boolean }[] = [
      ...configured,
      // Sections added after the CMS order was saved still show, at their default position's end.
      ...MARKETING_SECTION_IDS.filter((id) => !seen.has(id)).map((id) => ({ id, visible: true })),
    ];
    const sections = order.filter((s) => s.visible).map((s) => s.id);

    const store = {
      appStore: cleanUrl(cms?.storeLinks?.appStore, DEFAULT_STORE_LINKS.appStore),
      googlePlay: cleanUrl(cms?.storeLinks?.googlePlay, DEFAULT_STORE_LINKS.googlePlay),
      garmin: cleanUrl(cms?.storeLinks?.garmin, DEFAULT_STORE_LINKS.garmin),
      userManual: cleanUrl(cms?.storeLinks?.userManual, DEFAULT_STORE_LINKS.userManual),
    };

    const cmsSocial = (cms?.socialLinks ?? []).filter((l) => l.url?.trim());
    const social: { network: MarketingSocialNetwork; url: string }[] = cmsSocial.length
      ? cmsSocial
      : DEFAULT_SOCIAL_LINKS;

    const cmsNav = (cms?.navItems ?? []).filter((n) => n.href?.trim());
    const nav: ResolvedNavItem[] = cmsNav.length
      ? cmsNav.map((n) => ({ label: pickLocalized(n.label, locale, n.href), href: n.href.trim() }))
      : DEFAULT_NAV.map((n) => ({ label: t(n.key), href: n.href }));

    const cmsMetrics = (cms?.metrics ?? []).filter((m) => m.value?.trim());
    const metrics: ResolvedMetric[] = cmsMetrics.length
      ? cmsMetrics.map((m) => ({ value: m.value, label: pickLocalized(m.label, locale) }))
      : defaultMetrics(t, cms?.reviews?.items?.length ? { average: cms.reviews.average, total: cms.reviews.total } : ratingSummary);

    const cmsPartners = (cms?.partners ?? []).filter((p) => p.name?.trim() && p.logoUrl?.trim());
    const partners: MarketingPartner[] = cmsPartners.length ? cmsPartners : DEFAULT_PARTNERS;

    const video = {
      youtubeId: cleanUrl(cms?.heroVideo?.youtubeId, DEFAULT_YOUTUBE_ID),
      posterImageUrl: cms?.heroVideo?.posterImageUrl?.trim() || undefined,
    };

    const seo = {
      title: pickLocalized(cms?.seo?.title, locale) || undefined,
      description: pickLocalized(cms?.seo?.description, locale) || undefined,
      keywords: cms?.seo?.keywords?.trim() || undefined,
      ogImageUrl: cms?.seo?.ogImageUrl?.trim() || undefined,
    };

    return {
      sections,
      store,
      social,
      nav,
      metrics,
      partners,
      video,
      seo,
      heroImageUrl: cms?.heroBackgroundImageUrl?.trim() || undefined,
      showcaseImageUrl: cms?.showcaseImageUrl?.trim() || undefined,
      b2bImageUrl: cms?.b2bSectionBackgroundImageUrl?.trim() || undefined,
    };
  }, [cms, t, locale]);
}

export type SiteConfig = ReturnType<typeof useSiteConfig>;
