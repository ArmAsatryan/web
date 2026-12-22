import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/hooks/use-i18n";
import { fetchPublishedNews } from "@/lib/news-api";
import { formatNewsDate, newsDisplayDateValue, newsExcerpt, parseNewsDate, sortNewsByDateDesc, type NewsItem } from "@shared/news-types";
import { SectionHeader } from "@/components/site/SectionHeader";
import { actionClass } from "@/components/site/Action";

const HOME_NEWS_COUNT = 6;
const AUTOPLAY_MS = 6000;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return reduced;
}

function Slide({ item, locale, readMore }: { item: NewsItem; locale: string; readMore: string }) {
  const value = newsDisplayDateValue(item);
  const label = formatNewsDate(value, locale);
  const iso = parseNewsDate(value)?.toISOString();
  return (
    <article className="group relative grid gap-6 md:grid-cols-12 md:items-center md:gap-10" data-testid={`news-card-${item.slug}`}>
      {item.imageUrl && (
        // Whole image at its own proportions: news images are often banners with text in them.
        <img
          src={item.imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className="block max-h-[34rem] w-full rounded-sm border border-border bg-muted object-contain md:col-span-6"
        />
      )}
      <div className={item.imageUrl ? "md:col-span-6" : "md:col-span-12"}>
        <p className="font-display text-sm font-bold text-muted-foreground">{iso ? <time dateTime={iso}>{label}</time> : label}</p>
        <h3 className="display-lg mt-3 text-foreground">
          <Link href={`/news/${item.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-[6px]">
            {item.title}
          </Link>
        </h3>
        <p className="lede mt-4">{newsExcerpt(item.content, 220)}</p>
        <span className="mt-6 inline-flex font-display text-[0.95rem] font-bold text-foreground underline decoration-1 underline-offset-4">{readMore}</span>
      </div>
    </article>
  );
}

/** Latest news as a carousel that moves on by itself, with pause, previous and next controls. */
export function NewsSection(_props: { index?: string }) {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<NewsItem[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const reduced = usePrefersReducedMotion();
  const [emblaRef, embla] = useEmblaCarousel({ loop: true, align: "start", duration: 28 });
  const [selected, setSelected] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setState("loading");
    try {
      const res = await fetchPublishedNews(1, 12);
      setItems(sortNewsByDateDesc(res.items ?? []).slice(0, HOME_NEWS_COUNT));
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setSelected(embla.selectedScrollSnap());
    onSelect();
    embla.on("select", onSelect).on("reInit", onSelect);
    return () => {
      embla.off("select", onSelect).off("reInit", onSelect);
    };
  }, [embla]);

  useEffect(() => {
    const on = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  const many = items.length > 1;
  const running = many && !reduced && !userPaused && !hovered && !focused && !hidden;

  const go = (dir: -1 | 1) => (dir < 0 ? embla?.scrollPrev() : embla?.scrollNext());

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    }
  };

  const ctrl = "inline-flex h-10 w-10 items-center justify-center rounded-md border border-foreground/30 bg-card text-foreground transition-colors hover:border-foreground/70";

  return (
    <section id="news" aria-labelledby="news-title" className="pb-24 sm:pb-32" data-testid="section-news">
      <div className="site-container">
        <SectionHeader
          id="news-title"
          title={t("news.title1")}
          accent={t("news.title2")}
          subtitle={t("news.subtitle")}
          action={
            <Link href="/news" className={actionClass("outline")} data-testid="link-news-all">
              {t("news.viewAll")}
            </Link>
          }
        />

        <div className="mt-10 border-y border-border py-8 sm:mt-12 sm:py-10" aria-busy={state === "loading"}>
          {state === "loading" && (
            <div className="grid gap-6 md:grid-cols-12 md:gap-10">
              <div className="aspect-square w-full animate-pulse rounded-sm bg-muted md:col-span-6" />
              <div className="space-y-4 md:col-span-6 md:pt-10">
                <div className="h-4 w-32 animate-pulse rounded-sm bg-muted" />
                <div className="h-10 w-4/5 animate-pulse rounded-sm bg-muted" />
                <div className="h-4 w-full animate-pulse rounded-sm bg-muted" />
              </div>
            </div>
          )}
          {state === "error" && (
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-muted-foreground">{t("news.loadError")}</p>
              <button type="button" onClick={() => void load()} className={actionClass("outline")}>
                {t("news.retry")}
              </button>
            </div>
          )}
          {state === "ready" && items.length === 0 && <p className="text-muted-foreground">{t("news.empty")}</p>}
          {state === "ready" && items.length > 0 && (
            <div
              ref={regionRef}
              role="region"
              aria-roledescription="carousel"
              aria-label={`${t("news.title1")} ${t("news.title2")}`}
              onMouseEnter={() => setHovered(true)}
              onMouseLeave={() => setHovered(false)}
              onFocus={() => setFocused(true)}
              onBlur={(e) => {
                if (!regionRef.current?.contains(e.relatedTarget as Node)) setFocused(false);
              }}
              onKeyDown={onKeyDown}
            >
              <div ref={emblaRef} className="overflow-hidden">
                <div className="flex touch-pan-y" aria-live={running ? "off" : "polite"}>
                  {items.map((item, i) => (
                    <div
                      key={item.slug}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`${i + 1} ${t("news.of")} ${items.length}`}
                      aria-hidden={i !== selected}
                      className="min-w-0 shrink-0 grow-0 basis-full pr-px"
                      {...(i !== selected ? { inert: "" } : {})}
                    >
                      <Slide item={item} locale={locale} readMore={t("news.readMore2")} />
                    </div>
                  ))}
                </div>
              </div>

              {many && (
                <div className="mt-8 flex items-center gap-4">
                  <button type="button" onClick={() => go(-1)} className={ctrl} aria-label={t("news.prev")} data-testid="news-prev">
                    <ChevronLeft className="h-4 w-4" aria-hidden />
                  </button>
                  <button type="button" onClick={() => go(1)} className={ctrl} aria-label={t("news.next")} data-testid="news-next">
                    <ChevronRight className="h-4 w-4" aria-hidden />
                  </button>
                  {!reduced && (
                    <button
                      type="button"
                      onClick={() => setUserPaused((v) => !v)}
                      className={ctrl}
                      aria-label={userPaused ? t("news.play") : t("news.pause")}
                      aria-pressed={userPaused}
                      data-testid="news-pause"
                    >
                      {userPaused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
                    </button>
                  )}
                  <p className="readout ml-1 text-sm text-foreground" aria-hidden>
                    {String(selected + 1).padStart(2, "0")} <span className="text-muted-foreground">/ {String(items.length).padStart(2, "0")}</span>
                  </p>
                  {/* One segment per story. The current one fills over AUTOPLAY_MS while autoplay runs (it pauses with it),
                      and the carousel moves on when it is full, so the bar and the slide change always agree. */}
                  <div className="ml-2 flex flex-1 gap-1.5" aria-hidden>
                    {items.map((item, i) => (
                      <button
                        key={item.slug}
                        type="button"
                        tabIndex={-1}
                        onClick={() => embla?.scrollTo(i)}
                        className="group/seg relative h-5 flex-1"
                      >
                        <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-foreground/15 group-hover/seg:bg-foreground/30" />
                        <span
                          key={`${selected}-${i}`}
                          className={cn(
                            "absolute left-0 top-1/2 h-[2px] -translate-y-1/2 bg-foreground",
                            i < selected && "w-full",
                            i > selected && "w-0",
                            i === selected && (reduced ? "w-full" : "news-progress"),
                          )}
                          style={i === selected && !reduced ? { animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: running ? "running" : "paused" } : undefined}
                          onAnimationEnd={i === selected ? () => embla?.scrollNext() : undefined}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
