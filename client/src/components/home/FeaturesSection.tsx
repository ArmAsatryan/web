import * as LucideIcons from "lucide-react";
import type { ComponentType } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { useMarketingSitePayload } from "@/context/MarketingSiteContext";
import { pickLocalized } from "@/lib/localized-text";
import { SectionHeader } from "@/components/site/SectionHeader";
import { Reveal } from "@/components/site/Reveal";

const DEFAULT_ICONS = ["Crosshair", "Database", "Focus", "LayoutGrid", "Wind", "WifiOff"];

function resolveIcon(name: string) {
  const Cmp = (LucideIcons as unknown as Record<string, ComponentType<{ className?: string; strokeWidth?: number }>>)[name];
  return Cmp ?? LucideIcons.Crosshair;
}

export function FeaturesSection({ index }: { index?: string }) {
  const { t, locale } = useI18n();
  const cms = useMarketingSitePayload();
  const items = cms?.featureCards?.length
    ? cms.featureCards.map((c) => ({ icon: c.icon, title: pickLocalized(c.title, locale), desc: pickLocalized(c.description, locale) }))
    : DEFAULT_ICONS.map((icon, i) => ({ icon, title: t(`features.${i}.title`), desc: t(`features.${i}.desc`) }));

  return (
    <section id="features" aria-labelledby="features-title" className="py-24 sm:py-32" data-testid="section-features">
      <div className="site-container">
        <SectionHeader
          id="features-title"
          index={index}
          eyebrow={t("nav.features")}
          title={t("features.title1")}
          accent={t("features.title2")}
          subtitle={t("features.subtitle")}
        />
        <ul className="hairline-grid mt-14 sm:mt-16 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((f, i) => {
            const Icon = resolveIcon(f.icon);
            return (
              <li key={i} className="group relative p-7 transition-colors duration-300 hover:bg-surface-2 sm:p-9" data-testid={`card-feature-${i}`}>
                <Reveal delay={(i % 3) * 70}>
                  <div className="flex items-start justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border text-brand transition-colors group-hover:border-brand/50">
                      <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden />
                    </span>
                    <span className="font-display text-xs font-semibold tracking-[0.2em] text-muted-foreground/70">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-8 text-xl font-semibold text-foreground">{f.title}</h3>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">{f.desc}</p>
                </Reveal>
                <span aria-hidden className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-brand transition-transform duration-500 group-hover:scale-x-100" />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
