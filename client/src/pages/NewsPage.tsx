import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { NewsCard } from "@/components/NewsCard";
import { Button } from "@/components/ui/button";
import {
  buildNewsBreadcrumbJsonLd,
  buildNewsListJsonLd,
  NEWS_PAGE_META,
} from "@shared/news-seo";
import { usePageMeta } from "@/hooks/use-page-meta";
import { SITE_URL } from "@/lib/seo";
import { useI18n } from "@/hooks/use-i18n";
import { fetchPublishedNews } from "@/lib/news-api";
import { sortNewsByDateDesc, type NewsItem } from "@shared/news-types";

export function NewsPage() {
  const { t } = useI18n();
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const jsonLd = useMemo(() => {
    const breadcrumb = buildNewsBreadcrumbJsonLd(null, null, SITE_URL);
    if (!items.length) return [breadcrumb];
    return [buildNewsListJsonLd(items, SITE_URL), breadcrumb];
  }, [items]);

  usePageMeta({ ...NEWS_PAGE_META, jsonLd });

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchPublishedNews(1, 50)
      .then((data) => {
        if (!cancelled) setItems(sortNewsByDateDesc(data.items));
      })
      .catch(() => {
        if (!cancelled) setError(t("news.loadError"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [t]);

  return (
    <PageShell>
      <div className="pb-28 pt-[calc(var(--header-h)+3rem)] sm:pt-[calc(var(--header-h)+4.5rem)]">
          <div className="site-container">
            <Link
              href="/"
              className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              {t("news.backHome")}
            </Link>

            <header className="mb-14 max-w-3xl sm:mb-16">
              <p className="eyebrow mb-5">{t("nav.news")}</p>
              <h1 className="display-lg text-foreground">
                {t("news.title1")} <span className="text-brand">{t("news.title2")}</span>
              </h1>
              <p className="lede mt-5">{t("news.subtitle")}</p>
            </header>

            {loading && (
              <p className="text-muted-foreground" role="status">{t("news.loading")}</p>
            )}

            {error && (
              <div className="panel max-w-lg p-8">
                <p className="mb-4 text-muted-foreground">{error}</p>
                <Button variant="outline" onClick={() => window.location.reload()}>
                  {t("news.retry")}
                </Button>
              </div>
            )}

            {!loading && !error && items.length === 0 && (
              <p className="text-muted-foreground">{t("news.empty")}</p>
            )}

            {!loading && !error && items.length > 0 && (
              <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <li key={item.id}>
                    <NewsCard item={item} />
                  </li>
                ))}
              </ul>
            )}
          </div>
      </div>
    </PageShell>
  );
}
