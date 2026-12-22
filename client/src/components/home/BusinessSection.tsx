import { useState } from "react";
import { ArrowRight, Check, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/hooks/use-i18n";
import { useMarketingSitePayload } from "@/context/MarketingSiteContext";
import { pickLocalized } from "@/lib/localized-text";
import { useSiteConfig } from "@/lib/site-config";
import { Reveal } from "@/components/site/Reveal";
import { ActionLink } from "@/components/site/Action";
import thermalImg from "@assets/b2b-thermal-scope.webp";
import ugvImg from "@assets/b2b-ugv.webp";
import turretImg from "@assets/b2b-smart-turret.webp";

const DEFAULT_IMAGES = [thermalImg, ugvImg, turretImg];

/** Enterprise section: always on a dark stage, with the three engine integrations as a selector. */
export function BusinessSection({ index }: { index?: string }) {
  const { t, locale } = useI18n();
  const cms = useMarketingSitePayload();
  const site = useSiteConfig();
  const cmsCards = cms?.b2bCards?.filter((c) => c.imageUrl?.trim());
  const items = cmsCards?.length
    ? cmsCards.map((c) => ({ image: c.imageUrl, title: pickLocalized(c.title, locale), desc: pickLocalized(c.description, locale) }))
    : DEFAULT_IMAGES.map((image, i) => ({ image, title: t(`b2b.${i}.title`), desc: t(`b2b.${i}.desc`) }));
  const [active, setActive] = useState(0);
  const current = items[Math.min(active, items.length - 1)];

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
    <section
      id="b2b"
      aria-labelledby="b2b-title"
      className="dark relative isolate overflow-hidden bg-neutral-950 py-24 text-white sm:py-32"
      data-testid="section-b2b"
    >
      {site.b2bImageUrl && (
        <div aria-hidden className="absolute inset-0 -z-10 bg-cover bg-center opacity-[0.12]" style={{ backgroundImage: `url(${site.b2bImageUrl})` }} />
      )}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(70%_60%_at_70%_40%,black,transparent)]"
      />
      <div className="site-container">
        <Reveal className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="eyebrow mb-5 flex items-center gap-3 text-white/60">
              {index && <span className="text-brand">{index}</span>}
              {index && <span aria-hidden className="h-px w-8 bg-white/20" />}
              <Shield className="h-3.5 w-3.5" aria-hidden />
              <span>{t("b2b.badge")}</span>
            </p>
            <h2 id="b2b-title" className="display-lg">
              {t("b2b.title1")} <span className="text-brand">{t("b2b.title2")}</span>
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/70">{t("b2b.subtitle")}</p>
          </div>
          <div className="flex flex-col gap-5 lg:col-span-5 lg:items-end">
            <p className="inline-flex items-center gap-2 text-sm text-white/70">
              <Check className="h-4 w-4 text-brand" aria-hidden />
              {t("b2b.offline")}
            </p>
            <ActionLink href="#contact" variant="light" size="lg" data-testid="button-b2b-contact">
              {t("b2b.cta")}
              <ArrowRight aria-hidden />
            </ActionLink>
          </div>
        </Reveal>

        {/* Desktop: selector + large image */}
        <Reveal className="mt-16 hidden gap-8 lg:grid lg:grid-cols-12" delay={100}>
          <div role="tablist" aria-orientation="vertical" aria-label={t("b2b.title2")} className="flex flex-col lg:col-span-5">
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
                  className={cn(
                    "group relative border-t border-white/10 py-7 pl-10 pr-4 text-left transition-colors last:border-b",
                    selected ? "text-white" : "text-white/55 hover:text-white/85",
                  )}
                  data-testid={`card-b2b-${i}`}
                >
                  <span aria-hidden className={cn("absolute left-0 top-0 h-full w-px transition-colors", selected ? "bg-brand" : "bg-transparent")} />
                  <span className="absolute left-3 top-8 font-display text-xs font-semibold tracking-[0.2em] text-white/40">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="block font-display text-xl font-semibold">{item.title}</span>
                  <span
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-500",
                      selected ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                    )}
                  >
                    <span className="overflow-hidden text-[0.95rem] leading-relaxed text-white/65">{item.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div
            id="b2b-panel"
            role="tabpanel"
            aria-labelledby={`b2b-tab-${active}`}
            className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[1.75rem] border border-white/10 bg-black lg:col-span-7"
          >
            {items.map((item, i) => (
              <img
                key={i}
                src={item.image}
                alt={item.title}
                loading="lazy"
                decoding="async"
                className={cn(
                  "absolute inset-0 h-full w-full object-contain p-8 transition-[opacity,transform] duration-700",
                  i === active ? "scale-100 opacity-100" : "scale-[1.03] opacity-0",
                )}
                aria-hidden={i !== active}
              />
            ))}
            <p className="absolute bottom-5 left-6 font-display text-xs font-semibold uppercase tracking-[0.2em] text-white/50">
              {current?.title}
            </p>
          </div>
        </Reveal>

        {/* Mobile and tablet: stacked */}
        <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:hidden">
          {items.map((item, i) => (
            <li key={i}>
              <Reveal className="overflow-hidden rounded-2xl border border-white/10 bg-black" delay={i * 60}>
                <img src={item.image} alt={item.title} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-contain p-5" />
                <div className="border-t border-white/10 p-6">
                  <p className="font-display text-xs font-semibold tracking-[0.2em] text-white/40">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-2 text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-white/65">{item.desc}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
