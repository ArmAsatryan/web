import { useCallback, useEffect, useState } from "react";
import { Link } from "wouter";
import { useI18n } from "@/hooks/use-i18n";
import { fetchPublishedNews } from "@/lib/news-api";
import { formatNewsDate, newsDisplayDateValue, newsExcerpt, parseNewsDate, sortNewsByDateDesc, type NewsItem } from "@shared/news-types";
import { SectionHeader } from "@/components/site/SectionHeader";
import { actionClass } from "@/components/site/Action";

const HOME_NEWS_COUNT = 3;

/** Latest news as a dated log. */
export function NewsSection(_props: { index?: string }) {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<NewsItem[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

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
        <div className="mt-10 sm:mt-12" aria-live="polite" aria-busy={state === "loading"}>
          {state === "loading" && (
            <ul className="sheet border-b border-border">
              {Array.from({ length: HOME_NEWS_COUNT }).map((_, i) => (
                <li key={i} className="py-7">
                  <div className="h-5 w-2/3 animate-pulse rounded-sm bg-muted" />
                  <div className="mt-3 h-4 w-1/2 animate-pulse rounded-sm bg-muted" />
                </li>
              ))}
            </ul>
          )}
          {state === "error" && (
            <div className="flex flex-col items-start gap-4 border-y border-border py-7 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-muted-foreground">{t("news.loadError")}</p>
              <button type="button" onClick={() => void load()} className={actionClass("outline")}>
                {t("news.retry")}
              </button>
            </div>
          )}
          {state === "ready" && items.length === 0 && <p className="border-y border-border py-7 text-muted-foreground">{t("news.empty")}</p>}
          {state === "ready" && items.length > 0 && (
            <ul className="sheet border-b border-border">
              {items.map((item) => {
                const value = newsDisplayDateValue(item);
                const label = formatNewsDate(value, locale);
                const iso = parseNewsDate(value)?.toISOString();
                return (
                  <li key={item.slug} className="group relative grid gap-4 py-8 md:grid-cols-12 md:gap-8" data-testid={`news-card-${item.slug}`}>
                    {item.imageUrl && (
                      // Whole image at its own proportions: these are often banners with text in them.
                      <img
                        src={item.imageUrl}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="block h-auto w-full rounded-sm border border-border bg-muted md:order-2 md:col-span-6"
                      />
                    )}
                    <div className={item.imageUrl ? "md:order-1 md:col-span-6" : "md:col-span-12"}>
                      <p className="font-display text-sm font-bold text-muted-foreground">{iso ? <time dateTime={iso}>{label}</time> : label}</p>
                      <h3 className="display-md mt-2 text-foreground">
                        <Link href={`/news/${item.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4">
                          {item.title}
                        </Link>
                      </h3>
                      <p className="mt-2 max-w-[62ch] text-muted-foreground">{newsExcerpt(item.content, 160)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
