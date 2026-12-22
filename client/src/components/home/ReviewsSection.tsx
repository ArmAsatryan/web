import { useState } from "react";
import { ChevronDown, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/hooks/use-i18n";
import { useMarketingSitePayload } from "@/context/MarketingSiteContext";
import { pickLocalized } from "@/lib/localized-text";
import { ratingDistribution, ratingSummary, reviews } from "@/data/siteContent";
import { SectionHeader } from "@/components/site/SectionHeader";
import { Reveal } from "@/components/site/Reveal";
import { actionClass } from "@/components/site/Action";

const MOBILE_VISIBLE = 3;

function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5", className)} aria-label={`${rating} / 5`} role="img">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          aria-hidden
          className={cn("h-3.5 w-3.5", i < Math.round(rating) ? "fill-signal text-signal" : "fill-transparent text-muted-foreground/30")}
        />
      ))}
    </span>
  );
}

export function ReviewsSection({ index }: { index?: string }) {
  const { t, locale } = useI18n();
  const cms = useMarketingSitePayload();
  const cmsReviews = cms?.reviews?.items?.length ? cms.reviews : null;
  const items = cmsReviews
    ? cmsReviews.items.map((r) => ({ name: r.name, date: r.date, rating: r.rating, title: pickLocalized(r.title, locale), text: pickLocalized(r.text, locale) }))
    : reviews;
  const distribution = cmsReviews?.distribution ?? ratingDistribution;
  const summary = cmsReviews ? { average: cmsReviews.average, total: cmsReviews.total } : ratingSummary;
  const max = Math.max(...distribution.map((d) => d.count), 1);
  const [expanded, setExpanded] = useState(false);

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="py-24 sm:py-32" data-testid="section-reviews">
      <div className="site-container">
        <SectionHeader
          id="reviews-title"
          index={index}
          eyebrow={t("nav.reviews")}
          title={t("reviews.title1")}
          accent={t("reviews.title2")}
          subtitle={t("reviews.subtitle")}
        />
        <div className="mt-14 grid gap-10 lg:mt-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <div className="panel p-8 lg:sticky lg:top-[calc(var(--header-h)+2rem)]" data-testid="rating-summary">
              <p className="eyebrow">{t("reviews.readAll")}</p>
              <p className="mt-6 font-display text-7xl font-bold leading-none tracking-[-0.03em] text-foreground">{summary.average}</p>
              <p className="mt-2 text-sm text-muted-foreground">{t("reviews.outOf")}</p>
              <Stars rating={summary.average} className="mt-4 [&_svg]:h-5 [&_svg]:w-5" />
              <p className="mt-3 text-sm text-muted-foreground">
                {summary.total} {t("reviews.ratings")}
              </p>
              <ul className="mt-8 space-y-2.5">
                {distribution.map((row) => (
                  <li key={row.stars} className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="w-3 text-right font-display font-semibold">{row.stars}</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <span className="block h-full rounded-full bg-foreground/60" style={{ width: `${(row.count / max) * 100}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <div className="lg:col-span-8">
          <div id="reviews-list" className="gap-5 sm:columns-2 [&>*]:mb-5">
            {items.map((r, i) => (
              <Reveal key={i} delay={(i % 2) * 80} className={cn("break-inside-avoid", !expanded && i >= MOBILE_VISIBLE && "max-sm:hidden")}>
                <figure className="panel p-7" data-testid={`card-review-${i}`}>
                  <Stars rating={r.rating} />
                  <blockquote className="mt-4">
                    <p className="font-display text-lg font-semibold text-foreground">{r.title}</p>
                    <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">{r.text}</p>
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">{r.name}</span>
                    <span aria-hidden>·</span>
                    <span>{r.date}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
          {!expanded && items.length > MOBILE_VISIBLE && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              aria-controls="reviews-list"
              aria-expanded={expanded}
              className={actionClass("outline", "md", "w-full sm:hidden")}
            >
              {t("reviews.readAll")} ({items.length})
              <ChevronDown aria-hidden />
            </button>
          )}
          </div>
        </div>
      </div>
    </section>
  );
}
