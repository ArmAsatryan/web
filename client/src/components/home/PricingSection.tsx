import { Check, Minus } from "lucide-react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/hooks/use-i18n";
import { useMarketingSitePayload } from "@/context/MarketingSiteContext";
import { pickLocalized } from "@/lib/localized-text";
import { useSiteConfig } from "@/lib/site-config";
import { detectMobilePlatformFromNavigator } from "@/lib/storeLinks";
import { pricingFeatures, pricingTiers } from "@/data/siteContent";
import { SectionHeader } from "@/components/site/SectionHeader";
import { Reveal } from "@/components/site/Reveal";
import { ActionLink } from "@/components/site/Action";

export function PricingSection({ index }: { index?: string }) {
  const { t, locale } = useI18n();
  const cms = useMarketingSitePayload();
  const site = useSiteConfig();
  const cmsPricing = cms?.pricing?.tiers?.length && cms?.pricing?.featureRows?.length ? cms.pricing : null;

  const tiers = cmsPricing
    ? cmsPricing.tiers.map((tier) => ({
        name: pickLocalized(tier.name, locale),
        price: tier.price,
        perMonth: pickLocalized(tier.perMonthLabel, locale),
        highlighted: tier.highlighted,
      }))
    : pricingTiers.map((tier) => ({ name: t(tier.nameKey), price: tier.price, perMonth: t(tier.perMonthKey), highlighted: tier.highlighted }));

  const rows = cmsPricing
    ? cmsPricing.featureRows.map((r) => ({ label: pickLocalized(r.label, locale), free: r.free, premium: r.premium }))
    : pricingFeatures.map((r) => ({ label: t(r.nameKey), free: r.free, premium: r.premium }));

  const appHref = useMemo(() => {
    if (typeof navigator === "undefined") return site.store.appStore;
    return detectMobilePlatformFromNavigator(navigator) === "android" ? site.store.googlePlay : site.store.appStore;
  }, [site.store]);

  const Mark = ({ on }: { on: boolean }) =>
    on ? (
      <>
        <Check className="mx-auto h-[1.1rem] w-[1.1rem] text-brand" strokeWidth={2.2} aria-hidden />
        <span className="sr-only">{t("pricing.included")}</span>
      </>
    ) : (
      <>
        <Minus className="mx-auto h-[1.1rem] w-[1.1rem] text-muted-foreground/40" aria-hidden />
        <span className="sr-only">{t("pricing.notIncluded")}</span>
      </>
    );

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="border-t border-border bg-surface-2/40 py-24 sm:py-32" data-testid="section-pricing">
      <div className="site-container">
        <SectionHeader
          id="pricing-title"
          index={index}
          eyebrow={t("nav.pricing")}
          title={t("pricing.title1")}
          accent={t("pricing.title2")}
          subtitle={t("pricing.subtitle")}
        />

        <div className="mt-14 grid gap-6 lg:mt-16 lg:grid-cols-12">
          <Reveal className="flex flex-col gap-4 lg:col-span-5">
            <p className="eyebrow">{t("pricing.plans")}</p>
            <div className={cn("grid gap-4", tiers.length > 1 && "sm:grid-cols-2 lg:grid-cols-1")}>
              {tiers.map((tier, i) => (
                <div
                  key={i}
                  className={cn(
                    "relative rounded-2xl border bg-card p-7 transition-colors",
                    tier.highlighted ? "border-brand/60 shadow-[0_0_0_1px_hsl(var(--brand)/0.25)]" : "border-border",
                  )}
                  data-testid={`card-pricing-tier-${i}`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">{tier.name}</p>
                    {tier.highlighted && (
                      <span className="rounded-full bg-brand/12 px-2.5 py-1 font-display text-[0.7rem] font-bold uppercase tracking-[0.14em] text-brand ring-1 ring-brand/30">
                        {t("pricing.popular")}
                      </span>
                    )}
                  </div>
                  <p className="mt-5 font-display text-5xl font-bold tracking-[-0.02em] text-foreground">{tier.price}</p>
                  <p className="mt-2 text-sm text-muted-foreground">{tier.perMonth}</p>
                </div>
              ))}
            </div>
            <ActionLink href={appHref} external size="lg" className="mt-2 w-full" data-testid="button-pricing-cta">
              {t("pricing.cta")}
            </ActionLink>
            <p className="text-center text-sm text-muted-foreground">{t("pricing.desc")}</p>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={100}>
            <div className="overflow-hidden rounded-2xl border border-border bg-card" data-testid="card-pricing-feature-legend">
              <table className="w-full text-left">
                <caption className="sr-only">{t("pricing.compare")}</caption>
                <thead>
                  <tr className="border-b border-border">
                    <th scope="col" className="px-6 py-5 font-display text-sm font-semibold text-foreground sm:px-8">
                      {t("pricing.options")}
                    </th>
                    <th scope="col" className="w-24 px-2 py-5 text-center font-display text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground sm:w-32">
                      {t("pricing.free")}
                    </th>
                    <th scope="col" className="w-24 px-2 py-5 text-center font-display text-xs font-semibold uppercase tracking-[0.14em] text-brand sm:w-32">
                      {t("pricing.premium")}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i} className="border-b border-border/70 last:border-b-0" data-testid={`row-pricing-feature-${i}`}>
                      <th scope="row" className="px-6 py-4 text-[0.95rem] font-normal text-foreground sm:px-8">
                        {r.label}
                      </th>
                      <td className="px-2 py-4 text-center">
                        <Mark on={r.free} />
                      </td>
                      <td className="bg-brand/[0.04] px-2 py-4 text-center">
                        <Mark on={r.premium} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
