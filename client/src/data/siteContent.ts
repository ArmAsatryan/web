import { type LucideIcon } from "lucide-react";
import type { MarketingPartner, MarketingSocialNetwork } from "@shared/marketing-site-types";
import calypsoLogoLight from "@assets/partner-calypso-instruments.png";
import calypsoLogoDark from "@assets/partner-calypso-instruments-dark.png";
import kestrelLogoLight from "@assets/partner-kestrel-instruments.png";
import kestrelLogoDark from "@assets/partner-kestrel-instruments-dark.png";

/** Google Drive direct download for the BALLISTiQ user manual (PDF). */
export const USER_MANUAL_DOWNLOAD_URL =
  "https://drive.google.com/uc?export=download&id=1vfUtcI7Angr2WvJgG6oJtmSgend1ZPCi";

export const features = [
  {
    title: "Ballistic Calculator",
    description: "Advanced trajectory computation engine with atmospheric corrections, Coriolis effect, spin drift, and more. Get precise firing solutions in real time.",
    icon: "Crosshair" as const,
  },
  {
    title: "Ammo Database",
    description: "Comprehensive ammunition library with detailed ballistic data for thousands of cartridges. Search, compare, and select with confidence.",
    icon: "Database" as const,
  },
  {
    title: "Reticle Database",
    description: "Extensive collection of reticle patterns with overlay visualization. Match your optic to your ammunition for perfect subtensions.",
    icon: "Focus" as const,
  },
  {
    title: "BALLISTiQ Premium Mini-Apps",
    description: "Specialized tools including unit converters, wind calculators, range estimation, and target log. Everything a precision shooter needs.",
    icon: "LayoutGrid" as const,
  },
  {
    title: "Kestrel Integration",
    description: "Seamless integration with Kestrel weather meters for live atmospheric data. Automatic environmental updates for maximum accuracy.",
    icon: "Wind" as const,
  },
  {
    title: "Offline Ready",
    description: "Full functionality without internet connection. All calculations run locally on your device, ensuring reliability in the field.",
    icon: "WifiOff" as const,
  },
];

export const pricingTiers = [
  {
    nameKey: "pricing.tier.monthly",
    price: "$3.99",
    periodKey: "pricing.period.month",
    perMonthKey: "pricing.permonth.monthly",
    highlighted: true,
  },
  {
    nameKey: "pricing.tier.yearly",
    price: "$34.99",
    periodKey: "pricing.period.year",
    perMonthKey: "pricing.permonth.yearly",
    highlighted: false,
  },
];

export const pricingFeatures = [
  { nameKey: "pricing.feature.ballisticcalc", free: true, premium: true },
  { nameKey: "pricing.feature.customtable", free: true, premium: true },
  { nameKey: "pricing.feature.trajectory", free: true, premium: true },
  { nameKey: "pricing.feature.shottimer", free: false, premium: true },
  { nameKey: "pricing.feature.scorecalc", free: false, premium: true },
  { nameKey: "pricing.feature.weathermeter", free: false, premium: true },
  { nameKey: "pricing.feature.wez", free: false, premium: true },
  { nameKey: "pricing.feature.watchapp", free: false, premium: true },
  { nameKey: "pricing.feature.unitconvertor", free: false, premium: true },
];

export const b2bSolutions = [
  {
    title: "C++ Engine for Thermal Scopes",
    description: "Embed our ballistic engine directly into thermal imaging scopes. Provides real-time firing solutions overlay on thermal imagery.",
    image: "ThermalScope",
  },
  {
    title: "C++ Engine for Ground Drones (UGV)",
    description: "Integrate precision ballistics into unmanned ground vehicles. Automated targeting solutions for autonomous and remotely operated systems.",
    image: "UGV",
  },
  {
    title: "C++ Engine for Smart Turrets",
    description: "Power remote weapon stations with advanced ballistic computation. Full trajectory calculation suite for automated turret systems.",
    image: "SmartTurret",
  },
];

export const reviews = [
  {
    name: "Mike R.",
    date: "Dec 3, 2025",
    rating: 5,
    title: "Best ballistic calculator out there",
    text: "BALLISTiQ is hands down the best ballistic calculator I've used. The accuracy of the trajectory predictions is remarkable, and the Kestrel integration is a game-changer.",
  },
  {
    name: "David K.",
    date: "Nov 28, 2025",
    rating: 5,
    title: "Works perfectly offline",
    text: "Finally a ballistic app that works offline in the field. The ammo database is comprehensive, and the reticle overlay feature saved me hours of manual calculation.",
  },
  {
    name: "Sarah T.",
    date: "Nov 22, 2025",
    rating: 5,
    title: "Perfect for competitions",
    text: "The premium features are incredible. The mini-apps suite covers everything I need during competitions. Clean interface and reliable calculations every time.",
  },
  {
    name: "James L.",
    date: "Nov 15, 2025",
    rating: 5,
    title: "Impressive performance",
    text: "Great tool for professionals. The C++ engine performance is impressive - calculations are instant. Looking forward to seeing more ammo added to the database.",
  },
  {
    name: "Alex P.",
    date: "Nov 8, 2025",
    rating: 4,
    title: "Replaced all my other apps",
    text: "Switched from three different apps to just BALLISTiQ. Everything I need in one place. The wind calculator alone is worth it.",
  },
  {
    name: "Mikita_ch",
    date: "Nov 16, 2025",
    rating: 5,
    title: "Excellent support & interface",
    text: "Interface simple d'utilisation qui a l'air très complet pour mon usage TLD et surtout j'aime la réactivité et l'efficacité du service d'aide en ligne qui malgré le week-end et l'heure tardive m'a offert une réponse détaillée et en français en moins d'une minute.",
  },
];

export const ratingDistribution = [
  { stars: 5, count: 48 },
  { stars: 4, count: 7 },
  { stars: 3, count: 2 },
  { stars: 2, count: 1 },
  { stars: 1, count: 0 },
];

export const ratingSummary = {
  average: 4.8,
  total: 214,
};

export const teamMembers = [
  {
    name: "Armen Asatryan",
    role: "Co-Founder & CEO",
    image: "Armen_Asatryan",
  },
  {
    name: "Gerasim Israyelyan",
    role: "Co-Founder & CTO",
    image: "Gerasim_Israyelyan",
  },
  {
    name: "Spartak Kyureghyan",
    role: "Co-Founder & CFO",
    image: "Spartak_Kyureghyan",
  },
  {
    name: "Ishkhan Gevorgyan",
    role: "Co-Founder & CPO",
    image: "Ishkhan_Gevorgyan",
  },
  {
    name: "Andranik Yeghoyan",
    role: "Android Magician",
    image: "Andranik_Eghoyan",
  },
  {
    name: "Arame Avetisyan",
    role: "Software Test Engineer",
    image: "Arame_Avetisyan",
  },
];

/** Official channels. Telegram was removed from the public site; Instagram moved to @ballistiq.xyz. */
export const DEFAULT_SOCIAL_LINKS: { network: MarketingSocialNetwork; url: string }[] = [
  { network: "instagram", url: "https://www.instagram.com/ballistiq.xyz/" },
  { network: "facebook", url: "https://www.facebook.com/profile.php?id=61575991441085" },
  { network: "linkedin", url: "https://www.linkedin.com/company/103644170" },
  { network: "whatsapp", url: "https://wa.me/353899602753" },
];

export const DEFAULT_STORE_LINKS = {
  appStore: "https://apps.apple.com/us/app/ballistiq-shooters-assistant/id6476917854",
  googlePlay: "https://play.google.com/store/apps/details?id=com.zeniq.ballistiq.mobile",
  garmin: "https://apps.garmin.com/apps/718c49c2-19cf-4ac7-9d7e-65084e038f36?tid=2",
  userManual: USER_MANUAL_DOWNLOAD_URL,
};

/** BALLISTiQ product film on YouTube. */
export const DEFAULT_YOUTUBE_ID = "J4DlqiyZ69U";

export const CONTACT_EMAIL = "support@ballistiq.xyz";

export const DEFAULT_PARTNERS: MarketingPartner[] = [
  {
    name: "Kestrel Instruments",
    href: "https://kestrelballistics.com/kestrel-ballistics-3rd-party-software-and-applications",
    logoUrl: kestrelLogoLight,
    logoDarkUrl: kestrelLogoDark,
  },
  {
    name: "Calypso Instruments",
    href: "https://www.calypsoinstruments.com/",
    logoUrl: calypsoLogoLight,
    logoDarkUrl: calypsoLogoDark,
  },
];
