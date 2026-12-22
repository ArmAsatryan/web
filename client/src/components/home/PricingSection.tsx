import { Check, Minus } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/hooks/use-i18n";
import { useMarketingSitePayload } from "@/context/MarketingSiteContext";
import { pickLocalized } from "@/lib/localized-text";
import { useSiteConfig } from "@/lib/site-config";
import { detectMobilePlatformFromNavigator } from "@/lib/storeLinks";
import { pricingFeatures, pricingTiers } from "@/data/siteContent";
import { SectionHeader } from "@/components/site/SectionHeader";
import { ActionLink } from "@/components/site/Action";

/** Premium plans as a selector with one price readout, beside a Free / Premium comparison sheet. */
export function PricingSection(_props: { index?: string }) {
  const { t, locale } = useI18n();
  const cms = useMarketingSitePayload();
  const site = useSiteConfig();
  const cmsPricing = cms?.pricing?.tiers?.length && cms?.pricing?.featureRows?.length ? cms.pricing : null;

  const tiers = cmsPricing
    ? cmsPricing.tiers.map((tier) => ({ name: pickLocalized(tier.name, locale), price: tier.price, perMonth: pickLocalized(tier.perMonthLabel, locale), highlighted: tier.highlighted }))
    : pricingTiers.map((tier) => ({ name: t(tier.nameKey), price: tier.price, perMonth: t(tier.perMonthKey), highlighted: tier.highlighted }));
  const rows = cmsPricing
    ? cmsPricing.featureRows.map((r) => ({ label: pickLocalized(r.label, locale), free: r.free, premium: r.premium }))
    : pricingFeatures.map((r) => ({ label: t(r.nameKey), free: r.free, premium: r.premium }));

  const [selected, setSelected] = useState(() => Math.max(0, tiers.findIndex((x) => x.highlighted)));
  const tier = tiers[Math.min(selected, tiers.length - 1)];

  const appHref = useMemo(() => {
    if (typeof navigator === "undefined") return site.store.appStore;
    return detectMobilePlatformFromNavigator(navigator) === "android" ? site.store.googlePlay : site.store.appStore;
  }, [site.store]);

  const Mark = ({ on }: { on: boolean }) =>
    on ? (
      <>
        <Check className="mx-auto h-[1.1rem] w-[1.1rem] text-foreground" strokeWidth={2.4} aria-hidden />
        <span className="sr-only">{t("pricing.included")}</span>
      </>
    ) : (
      <>
        <Minus className="mx-auto h-[1.1rem] w-[1.1rem] text-muted-foreground/50" aria-hidden />
        <span className="sr-only">{t("pricing.notIncluded")}</span>
      </>
    );

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="py-24 sm:py-32" data-testid="section-pricing">
      <div className="site-container">
        <SectionHeader id="pricing-title" title={t("pricing.title1")} accent={t("pricing.title2")} subtitle={t("pricing.subtitle")} />

        <div className="mt-12 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            {tier && (
              <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
                {tiers.length > 1 && (
                  <div role="radiogroup" aria-label={t("pricing.plans")} className="inline-flex rounded-md border border-border p-1">
                    {tiers.map((x, i) => (
                      <button
                        key={i}
                        type="button"
                        role="radio"
                        aria-checked={i === selected}
                        onClick={() => setSelected(i)}
                        className={cn(
                          "rounded-[3px] px-4 py-2 font-display text-sm font-bold transition-colors",
                          i === selected ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                        )}
                        data-testid={`card-pricing-tier-${i}`}
                      >
                        {x.name}
                        {x.highlighted && <span className={cn("ml-2 text-xs font-semibold", i === selected ? "text-background/70" : "text-brand")}>{t("pricing.popular")}</span>}
                      </button>
                    ))}
                  </div>
                )}
                <p key={selected} className="readout mt-8 text-6xl leading-none text-foreground motion-safe:animate-readout" aria-live="polite">
                  {tier.price}
                </p>
                <p className="mt-3 text-muted-foreground">{tier.perMonth}</p>
                <ActionLink href={appHref} external size="lg" className="mt-8 w-full" data-testid="button-pricing-cta">
                  {t("pricing.cta")}
                </ActionLink>
                <p className="mt-4 text-sm text-muted-foreground">{t("pricing.desc")}</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <table className="w-full border-y border-foreground/70 text-left" data-testid="card-pricing-feature-legend">
              <caption className="sr-only">{t("pricing.compare")}</caption>
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="py-4 pr-4 font-display text-sm font-bold text-foreground">
                    {t("pricing.options")}
                  </th>
                  <th scope="col" className="w-24 py-4 text-center font-display text-sm font-bold text-muted-foreground sm:w-32">
                    {t("pricing.free")}
                  </th>
                  <th scope="col" className="w-24 bg-foreground/[0.04] py-4 text-center font-display text-sm font-bold text-foreground sm:w-32">
                    {t("pricing.premium")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i} className="border-b border-border last:border-b-0" data-testid={`row-pricing-feature-${i}`}>
                    <th scope="row" className="py-3.5 pr-4 font-normal text-foreground">
                      {r.label}
                    </th>
                    <td className="py-3.5 text-center">
                      <Mark on={r.free} />
                    </td>
                    <td className="bg-foreground/[0.04] py-3.5 text-center">
                      <Mark on={r.premium} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
