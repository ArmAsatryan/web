export type MarketingLocale = "en" | "fr" | "it" | "es" | "hy";

export type LocalizedText = Partial<Record<MarketingLocale, string>>;

export interface MarketingHeroLines {
  title1?: string;
  title2?: string;
  subtitle?: string;
}

export interface MarketingFeatureCard {
  icon: string;
  title: LocalizedText;
  description: LocalizedText;
}

export interface MarketingPricingTier {
  highlighted: boolean;
  price: string;
  name: LocalizedText;
  perMonthLabel: LocalizedText;
}

export interface MarketingPricingFeatureRow {
  free: boolean;
  premium: boolean;
  label: LocalizedText;
}

export interface MarketingPricingBlock {
  tiers: MarketingPricingTier[];
  featureRows: MarketingPricingFeatureRow[];
}

export interface MarketingB2BCard {
  imageUrl: string;
  title: LocalizedText;
  description: LocalizedText;
}

export interface MarketingReviewItem {
  name: string;
  date: string;
  rating: number;
  title: LocalizedText;
  text: LocalizedText;
}

export interface MarketingReviewsBlock {
  average: number;
  total: number;
  distribution: { stars: number; count: number }[];
  items: MarketingReviewItem[];
}

export interface MarketingTeamMember {
  name: string;
  role: LocalizedText;
  imageUrl: string;
}

export interface MarketingSitePayload extends MarketingSitePayloadV2 {
  version?: number;
  heroBackgroundImageUrl?: string | null;
  hero?: Partial<Record<MarketingLocale, MarketingHeroLines>>;
  featureCards?: MarketingFeatureCard[];
  pricing?: MarketingPricingBlock;
  b2bSectionBackgroundImageUrl?: string | null;
  b2bCards?: MarketingB2BCard[];
  reviews?: MarketingReviewsBlock;
  teamMembers?: MarketingTeamMember[];
}

/* ------------------------------------------------------------------ */
/* Redesigned site (v2). Every field below is optional: a payload saved */
/* by the old editor still renders with the built-in defaults.          */
/* ------------------------------------------------------------------ */

/** Homepage sections, in their default order. */
export const MARKETING_SECTION_IDS = [
  "hero",
  "metrics",
  "film",
  "features",
  "showcase",
  "pricing",
  "b2b",
  "partners",
  "reviews",
  "news",
  "team",
  "contact",
] as const;

export type MarketingSectionId = (typeof MARKETING_SECTION_IDS)[number];

export interface MarketingSectionSetting {
  id: MarketingSectionId;
  visible: boolean;
}

export const MARKETING_SOCIAL_NETWORKS = [
  "facebook",
  "instagram",
  "linkedin",
  "whatsapp",
  "youtube",
  "x",
  "tiktok",
] as const;

export type MarketingSocialNetwork = (typeof MARKETING_SOCIAL_NETWORKS)[number];

export interface MarketingSocialLink {
  network: MarketingSocialNetwork;
  url: string;
}

export interface MarketingNavItem {
  label: LocalizedText;
  /** `#section` anchor on the homepage, or a path such as `/news`. */
  href: string;
}

export interface MarketingStoreLinks {
  appStore?: string;
  googlePlay?: string;
  garmin?: string;
  userManual?: string;
}

export interface MarketingHeroVideo {
  youtubeId?: string;
  posterImageUrl?: string;
}

export interface MarketingMetric {
  value: string;
  label: LocalizedText;
}

export interface MarketingPartner {
  name: string;
  href: string;
  logoUrl: string;
  /** Optional logo variant for dark surfaces. */
  logoDarkUrl?: string;
}

export interface MarketingSeo {
  title?: LocalizedText;
  description?: LocalizedText;
  keywords?: string;
  ogImageUrl?: string;
}

/**
 * Editable copy keyed by the site's translation keys (for example `features.title1`).
 * Values override the built-in translations per locale.
 */
export type MarketingCopy = Record<string, LocalizedText>;

/** Copy keys the admin editor exposes, grouped by section. Labels are for the editor only. */
export const MARKETING_COPY_FIELDS: { section: string; key: string; label: string; multiline?: boolean }[] = [
  { section: "Hero", key: "hero.badge", label: "Badge above the headline" },
  { section: "Film", key: "film.title", label: "Title" },
  { section: "Film", key: "film.subtitle", label: "Subtitle", multiline: true },
  { section: "Features", key: "features.title1", label: "Title" },
  { section: "Features", key: "features.title2", label: "Title accent" },
  { section: "Features", key: "features.subtitle", label: "Subtitle", multiline: true },
  { section: "Showcase", key: "showcase.title", label: "Title" },
  { section: "Showcase", key: "showcase.subtitle", label: "Subtitle", multiline: true },
  { section: "Pricing", key: "pricing.title1", label: "Title" },
  { section: "Pricing", key: "pricing.title2", label: "Title accent" },
  { section: "Pricing", key: "pricing.subtitle", label: "Subtitle", multiline: true },
  { section: "Pricing", key: "pricing.cta", label: "Button" },
  { section: "B2B", key: "b2b.badge", label: "Badge" },
  { section: "B2B", key: "b2b.title1", label: "Title" },
  { section: "B2B", key: "b2b.title2", label: "Title accent" },
  { section: "B2B", key: "b2b.subtitle", label: "Subtitle", multiline: true },
  { section: "B2B", key: "b2b.offline", label: "Note under the subtitle" },
  { section: "B2B", key: "b2b.cta", label: "Button" },
  { section: "Partners", key: "partners.title1", label: "Title" },
  { section: "Partners", key: "partners.title2", label: "Title accent" },
  { section: "Partners", key: "partners.subtitle", label: "Subtitle", multiline: true },
  { section: "Reviews", key: "reviews.title1", label: "Title" },
  { section: "Reviews", key: "reviews.title2", label: "Title accent" },
  { section: "Reviews", key: "reviews.subtitle", label: "Subtitle", multiline: true },
  { section: "News", key: "news.title1", label: "Title" },
  { section: "News", key: "news.title2", label: "Title accent" },
  { section: "News", key: "news.subtitle", label: "Subtitle", multiline: true },
  { section: "Team", key: "team.title1", label: "Title" },
  { section: "Team", key: "team.title2", label: "Title accent" },
  { section: "Team", key: "team.subtitle", label: "Subtitle", multiline: true },
  { section: "Contact", key: "contact.title1", label: "Title" },
  { section: "Contact", key: "contact.title2", label: "Title accent" },
  { section: "Contact", key: "contact.subtitle", label: "Subtitle", multiline: true },
  { section: "Footer", key: "footer.tagline", label: "Tagline under the logo", multiline: true },
];

export interface MarketingSitePayloadV2 {
  sections?: MarketingSectionSetting[];
  copy?: MarketingCopy;
  heroVideo?: MarketingHeroVideo;
  storeLinks?: MarketingStoreLinks;
  socialLinks?: MarketingSocialLink[];
  navItems?: MarketingNavItem[];
  metrics?: MarketingMetric[];
  partners?: MarketingPartner[];
  seo?: MarketingSeo;
  /** Large product image in the showcase section (phones and watch). */
  showcaseImageUrl?: string;
}

