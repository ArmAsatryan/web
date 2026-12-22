import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/hooks/use-i18n";
import { useSiteConfig } from "@/lib/site-config";
import { SectionHeader } from "@/components/site/SectionHeader";
import { actionClass } from "@/components/site/Action";
import { ReticleFinderDialog } from "@/components/ReticleFinderDialog";
import devicesImg from "@assets/showcase-devices.webp";

/* Image is 2400x1105; the drawing adds 240 units above it for the callout labels. */
const W = 2400;
const TOP = 240;
const H = 1105 + TOP;
const CALLOUTS = [
  { key: "watch", x: 220, y: 560 },
  { key: "table", x: 1180, y: 620 },
  { key: "calc", x: 1620, y: 470 },
  { key: "apps", x: 2100, y: 330 },
] as const;

function useDrawOnView<T extends Element>() {
  const ref = useRef<T | null>(null);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setDrawn(true);
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, drawn };
}

/** Phone and watch on the graphite instrument band, annotated like an engineering drawing. */
/** Moves the element a few pixels against the scroll while it is on screen (none for reduced motion). */
function useDrift<T extends HTMLElement>(range = 36) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      const p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2); // -1..1
      el.style.transform = `translate3d(0, ${(p * range).toFixed(1)}px, 0)`;
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(frame);
    };
  }, [range]);
  return ref;
}

export function ShowcaseSection(_props: { index?: string }) {
  const { t } = useI18n();
  const site = useSiteConfig();
  const custom = Boolean(site.showcaseImageUrl);
  const { ref, drawn } = useDrawOnView<HTMLDivElement>();
  const drift = useDrift<HTMLDivElement>(28);

  return (
    <section id="showcase" aria-labelledby="showcase-title" className="dark bg-graphite py-24 text-foreground sm:py-28" data-testid="between-features-pricing-art">
      <div className="site-container">
        <SectionHeader id="showcase-title" title={t("showcase.title")} subtitle={t("showcase.subtitle")} onDark />
        <div ref={ref} className={cn("relative mx-auto mt-12 w-full max-w-[1120px]", drawn && "is-drawn")}>
          {custom ? (
            <img src={site.showcaseImageUrl!} alt="BALLISTiQ on phone and watch" loading="lazy" decoding="async" className="h-auto w-full" />
          ) : (
            <div ref={drift} className="relative w-full will-change-transform" style={{ aspectRatio: `${W} / ${H}` }}>
              <img
                src={devicesImg}
                alt="BALLISTiQ on two Garmin watches and three iPhones"
                width={2400}
                height={1105}
                loading="lazy"
                decoding="async"
                className="absolute bottom-0 left-0 h-auto w-full"
              />
              <svg viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 hidden h-full w-full sm:block" aria-hidden>
                {CALLOUTS.map((c, i) => (
                  <g key={c.key} style={{ "--draw-delay": `${i * 180}ms` } as CSSProperties}>
                    <path
                      d={`M${c.x} ${c.y + TOP} V 150 h 36`}
                      pathLength={1}
                      className={cn("draw fill-none stroke-white/70", drawn && "is-drawn")}
                      strokeWidth={3}
                    />
                    <circle cx={c.x} cy={c.y + TOP} r={11} className={cn("callout-label fill-signal", drawn && "is-drawn")} />
                  </g>
                ))}
              </svg>
              <ul className="absolute inset-x-0 top-0 hidden sm:block">
                {CALLOUTS.map((c, i) => (
                  <li
                    key={c.key}
                    className={cn("callout-label absolute whitespace-nowrap font-display text-[clamp(0.7rem,1.1vw,0.95rem)] font-bold text-white", drawn && "is-drawn")}
                    style={{ left: `${((c.x + 46) / W) * 100}%`, top: `${(150 / H) * 100}%`, transform: "translateY(-50%)", "--draw-delay": `${i * 180 + 600}ms` } as CSSProperties}
                  >
                    {t(`showcase.callout.${c.key}`)}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        {!custom && (
          <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-2 text-sm text-white/75 sm:hidden">
            {CALLOUTS.map((c) => (
              <li key={c.key} className="flex items-center gap-2">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-signal" />
                {t(`showcase.callout.${c.key}`)}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-12 flex flex-col items-stretch gap-3 border-t border-white/15 pt-8 sm:flex-row sm:items-center">
          <a href={site.store.userManual} target="_blank" rel="noopener noreferrer" className={actionClass("light", "lg")} data-testid="link-features-pricing-manual">
            <BookOpen aria-hidden />
            {t("hero.manual")}
          </a>
          <ReticleFinderDialog triggerClassName={actionClass("outline", "lg", "border-white/40 bg-transparent text-white hover:border-white")} />
        </div>
      </div>
    </section>
  );
}
