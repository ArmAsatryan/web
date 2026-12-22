import { memo } from "react";
import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import {
  formatNewsDate,
  newsDisplayDateValue,
  newsExcerpt,
  NEWS_CAROUSEL_EXCERPT_LENGTH,
  NEWS_EXCERPT_LENGTH,
  parseNewsDate,
  type NewsItem,
} from "@shared/news-types";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

interface NewsCardProps {
  item: NewsItem;
  /** When true, show full content (detail page). */
  full?: boolean;
  /** Shorter excerpt for the homepage. */
  compact?: boolean;
  /** When false, skip loading the cover image. */
  loadImage?: boolean;
}

function NewsDate({ item, locale }: { item: NewsItem; locale?: string }) {
  const displayDate = newsDisplayDateValue(item);
  const label = formatNewsDate(displayDate, locale);
  const iso = parseNewsDate(displayDate)?.toISOString();
  if (!label) return null;
  return (
    <p className="eyebrow">
      {iso ? <time dateTime={iso}>{label}</time> : <span>{label}</span>}
    </p>
  );
}

export const NewsCard = memo(function NewsCard({ item, full = false, compact = false, loadImage = true }: NewsCardProps) {
  const { t, locale } = useI18n();
  const excerptLength = compact ? NEWS_CAROUSEL_EXCERPT_LENGTH : NEWS_EXCERPT_LENGTH;
  const body = full ? item.content : newsExcerpt(item.content, excerptLength);
  const href = `/news/${item.slug}`;

  if (full) {
    return (
      <article data-testid={`news-card-${item.slug}`}>
        <NewsDate item={item} locale={locale} />
        <h1 className="display-lg mt-4 text-foreground">{item.title}</h1>
        {item.imageUrl && (
          <img src={item.imageUrl} alt="" decoding="async" className="mt-10 w-full rounded-2xl border border-border bg-muted object-contain" />
        )}
        <div className="prose-ballistiq mt-10">
          <p className="whitespace-pre-wrap text-lg">{body}</p>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-foreground/25" data-testid={`news-card-${item.slug}`}>
      {item.imageUrl && (
        <div className="aspect-[16/10] overflow-hidden border-b border-border bg-muted">
          {loadImage && (
            <img
              src={item.imageUrl}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          )}
        </div>
      )}
      <div className={cn("flex flex-1 flex-col", compact ? "p-6" : "p-7")}>
        <NewsDate item={item} locale={locale} />
        <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-foreground">
          <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
            {item.title}
          </Link>
        </h3>
        <p className="mt-3 line-clamp-4 flex-1 whitespace-pre-wrap text-[0.95rem] leading-relaxed text-muted-foreground">{body}</p>
        <span className="mt-6 inline-flex items-center gap-1.5 font-display text-sm font-semibold text-foreground">
          {t("news.readMore")}
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl ring-brand/60 group-focus-within:ring-2" />
    </article>
  );
});
