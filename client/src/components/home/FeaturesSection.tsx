import * as LucideIcons from "lucide-react";
import type { ComponentType } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { useMarketingSitePayload } from "@/context/MarketingSiteContext";
import { pickLocalized } from "@/lib/localized-text";
import { SectionHeader } from "@/components/site/SectionHeader";

const DEFAULT_ICONS = ["Crosshair", "Database", "Focus", "LayoutGrid", "Wind", "WifiOff"];

function resolveIcon(name: string) {
  const Cmp = (LucideIcons as unknown as Record<string, ComponentType<{ className?: string; strokeWidth?: number }>>)[name];
  return Cmp ?? LucideIcons.Crosshair;
}

/** Features as a specification list: name on the left, what it does on the right. */
export function FeaturesSection(_props: { index?: string }) {
  const { t, locale } = useI18n();
  const cms = useMarketingSitePayload();
  const items = cms?.featureCards?.length
    ? cms.featureCards.map((c) => ({ icon: c.icon, title: pickLocalized(c.title, locale), desc: pickLocalized(c.description, locale) }))
    : DEFAULT_ICONS.map((icon, i) => ({ icon, title: t(`features.${i}.title`), desc: t(`features.${i}.desc`) }));

  return (
    <section id="features" aria-labelledby="features-title" className="pb-24 sm:pb-32" data-testid="section-features">
      <div className="site-container">
        <SectionHeader id="features-title" title={t("features.title1")} accent={t("features.title2")} subtitle={t("features.subtitle")} />
        <ul className="sheet mt-10 border-b border-border sm:mt-14">
          {items.map((f, i) => {
            const Icon = resolveIcon(f.icon);
            return (
              <li key={i} className="grid gap-3 py-7 sm:grid-cols-12 sm:gap-8 sm:py-8" data-testid={`card-feature-${i}`}>
                <div className="flex items-center gap-4 sm:col-span-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-foreground/25 text-foreground">
                    <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
                  </span>
                  <h3 className="display-md text-foreground">{f.title}</h3>
                </div>
                <p className="max-w-[58ch] text-muted-foreground sm:col-span-6 sm:col-start-7 sm:pt-1.5">{f.desc}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
