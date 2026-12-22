import { useCallback, useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { fetchPublishedNews } from "@/lib/news-api";
import { sortNewsByDateDesc, type NewsItem } from "@shared/news-types";
import { NewsCard } from "@/components/NewsCard";
import { SectionHeader } from "@/components/site/SectionHeader";
import { Reveal } from "@/components/site/Reveal";
import { actionClass } from "@/components/site/Action";

const HOME_NEWS_COUNT = 3;

export function NewsSection({ index }: { index?: string }) {
  const { t } = useI18n();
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
    <section id="news" aria-labelledby="news-title" className="border-t border-border py-24 sm:py-32" data-testid="section-news">
      <div className="site-container">
        <SectionHeader
          id="news-title"
          index={index}
          eyebrow={t("nav.news")}
          title={t("news.title1")}
          accent={t("news.title2")}
          subtitle={t("news.subtitle")}
          action={
            <Link href="/news" className={actionClass("outline")} data-testid="link-news-all">
              {t("news.viewAll")}
              <ArrowRight aria-hidden />
            </Link>
          }
        />
        <div className="mt-14" aria-live="polite" aria-busy={state === "loading"}>
          {state === "loading" && (
            <div className="grid gap-5 md:grid-cols-3">
              {Array.from({ length: HOME_NEWS_COUNT }).map((_, i) => (
                <div key={i} className="h-80 animate-pulse rounded-2xl border border-border bg-muted/60" />
              ))}
            </div>
          )}
          {state === "error" && (
            <div className="panel flex flex-col items-start gap-4 p-8 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-muted-foreground">{t("news.loadError")}</p>
              <button type="button" onClick={() => void load()} className={actionClass("outline")}>
                {t("news.retry")}
              </button>
            </div>
          )}
          {state === "ready" && items.length === 0 && <p className="text-muted-foreground">{t("news.empty")}</p>}
          {state === "ready" && items.length > 0 && (
            <ul className="grid gap-5 md:grid-cols-3">
              {items.map((item, i) => (
                <li key={item.slug}>
                  <Reveal delay={i * 70} className="h-full">
                    <NewsCard item={item} compact />
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
