import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/hooks/use-i18n";
import { useMarketingSitePayload } from "@/context/MarketingSiteContext";
import { pickLocalized } from "@/lib/localized-text";
import { SectionHeader } from "@/components/site/SectionHeader";
import { ActionLink } from "@/components/site/Action";
import thermalImg from "@assets/b2b-thermal-scope.webp";
import ugvImg from "@assets/b2b-ugv.webp";
import turretImg from "@assets/b2b-smart-turret.webp";

const DEFAULT_IMAGES = [thermalImg, ugvImg, turretImg];

/** Enterprise: the three engine integrations as a selector beside a framed product plate. */
export function BusinessSection(_props: { index?: string }) {
  const { t, locale } = useI18n();
  const cms = useMarketingSitePayload();
  const cmsCards = cms?.b2bCards?.filter((c) => c.imageUrl?.trim());
  const items = cmsCards?.length
    ? cmsCards.map((c) => ({ image: c.imageUrl, title: pickLocalized(c.title, locale), desc: pickLocalized(c.description, locale) }))
    : DEFAULT_IMAGES.map((image, i) => ({ image, title: t(`b2b.${i}.title`), desc: t(`b2b.${i}.desc`) }));
  const [active, setActive] = useState(0);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = items.length;
    let next = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % n;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + n) % n;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = n - 1;
    if (next >= 0) {
      e.preventDefault();
      setActive(next);
      document.getElementById(`b2b-tab-${next}`)?.focus();
    }
  };

  return (
    <section id="b2b" aria-labelledby="b2b-title" className="pb-24 sm:pb-32" data-testid="section-b2b">
      <div className="site-container">
        <SectionHeader
          id="b2b-title"
          title={t("b2b.title1")}
          accent={t("b2b.title2")}
          subtitle={t("b2b.subtitle")}
          action={
            <div className="flex flex-col items-start gap-4">
              <p className="inline-flex items-center gap-2 text-sm text-foreground">
                <Check className="h-4 w-4" aria-hidden />
                {t("b2b.offline")}
              </p>
              <ActionLink href="#contact" variant="outline" data-testid="button-b2b-contact">
                {t("b2b.cta")}
              </ActionLink>
            </div>
          }
        />

        {/* Wide screens: selector and plate */}
        <div className="mt-12 hidden gap-8 lg:grid lg:grid-cols-12">
          <div role="tablist" aria-orientation="vertical" aria-label={t("b2b.title2")} className="sheet border-b border-border lg:col-span-5">
            {items.map((item, i) => {
              const selected = i === active;
              return (
                <button
                  key={i}
                  id={`b2b-tab-${i}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls="b2b-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={cn("relative block w-full py-6 pl-6 pr-2 text-left transition-colors", selected ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
                  data-testid={`card-b2b-${i}`}
                >
                  <span aria-hidden className={cn("absolute inset-y-4 left-0 w-[3px] transition-colors", selected ? "bg-line" : "bg-transparent")} />
                  <span className="display-md block">{item.title}</span>
                  <span className={cn("grid transition-[grid-template-rows,opacity] duration-300", selected ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                    <span className="overflow-hidden text-muted-foreground">{item.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div id="b2b-panel" role="tabpanel" aria-labelledby={`b2b-tab-${active}`} className="reg-marks lg:col-span-7">
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-graphite">
              {items.map((item, i) => (
                <img
                  key={i}
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  aria-hidden={i !== active}
                  className={cn("absolute inset-0 h-full w-full object-contain p-8 transition-opacity duration-300", i === active ? "opacity-100" : "opacity-0")}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Phones and tablets: stacked */}
        <ul className="sheet mt-10 border-b border-border lg:hidden">
          {items.map((item, i) => (
            <li key={i} className="grid gap-5 py-8 md:grid-cols-2 md:items-center md:gap-8">
              <img src={item.image} alt={item.title} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-sm bg-graphite object-contain p-5" />
              <div>
                <h3 className="display-md text-foreground">{item.title}</h3>
                <p className="mt-2 text-muted-foreground">{item.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
