import { useState } from "react";
import { ChevronDown, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/hooks/use-i18n";
import { useMarketingSitePayload } from "@/context/MarketingSiteContext";
import { pickLocalized } from "@/lib/localized-text";
import { ratingDistribution, ratingSummary, reviews } from "@/data/siteContent";
import { SectionHeader } from "@/components/site/SectionHeader";
import { actionClass } from "@/components/site/Action";
import { useInView } from "@/hooks/use-in-view";

const MOBILE_VISIBLE = 3;

function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5", className)} aria-label={`${rating} / 5`} role="img">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} aria-hidden className={cn("h-3.5 w-3.5", i < Math.round(rating) ? "fill-foreground text-foreground" : "fill-transparent text-muted-foreground/40")} />
      ))}
    </span>
  );
}

export function ReviewsSection(_props: { index?: string }) {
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
  const bars = useInView<HTMLTableElement>();

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="pb-24 sm:pb-32" data-testid="section-reviews">
      <div className="site-container">
        <SectionHeader id="reviews-title" title={t("reviews.title1")} accent={t("reviews.title2")} subtitle={t("reviews.subtitle")} />
        <div className="mt-12 grid gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4" data-testid="rating-summary">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <p className="flex items-baseline gap-3">
                <span className="readout text-7xl leading-none text-foreground">{summary.average}</span>
                <span className="text-muted-foreground">{t("reviews.outOf")}</span>
              </p>
              <Stars rating={summary.average} className="mt-4 [&_svg]:h-5 [&_svg]:w-5" />
              <p className="mt-2 text-sm text-muted-foreground">
                {summary.total} {t("reviews.ratings")}
              </p>
              <table ref={bars.ref} className={cn("mt-8 w-full max-w-sm text-sm", bars.inView && "in")}>
                <caption className="sr-only">{t("reviews.ratings")}</caption>
                <tbody>
                  {distribution.map((row, i) => (
                    <tr key={row.stars}>
                      <th scope="row" className="w-6 py-1.5 pr-3 text-left font-display font-bold text-foreground">
                        {row.stars}
                      </th>
                      <td className="py-1.5">
                        <span className="block h-2 bg-foreground/10">
                          <span className="m-grow block h-full bg-foreground/75" style={{ width: `${(row.count / max) * 100}%`, "--m-delay": `${i * 90}ms` } as React.CSSProperties} />
                        </span>
                      </td>
                      <td className="w-12 py-1.5 pl-3 text-right tabular-nums text-muted-foreground">{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="lg:col-span-8">
            <ul id="reviews-list" className="grid gap-x-10 sm:grid-cols-2">
              {items.map((r, i) => (
                <li key={i} className={cn("border-t border-border py-7", !expanded && i >= MOBILE_VISIBLE && "max-sm:hidden")} data-testid={`card-review-${i}`}>
                  <figure>
                    <Stars rating={r.rating} />
                    <blockquote className="mt-3">
                      <p className="font-display text-lg font-bold text-foreground">{r.title}</p>
                      <p className="mt-2 text-muted-foreground">{r.text}</p>
                    </blockquote>
                    <figcaption className="mt-4 text-sm text-muted-foreground">
                      <span className="font-semibold text-foreground">{r.name}</span>, {r.date}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
            {!expanded && items.length > MOBILE_VISIBLE && (
              <button type="button" onClick={() => setExpanded(true)} aria-controls="reviews-list" aria-expanded={expanded} className={actionClass("outline", "md", "w-full sm:hidden")}>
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
