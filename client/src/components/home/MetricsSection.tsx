import { useSiteConfig } from "@/lib/site-config";

/** Key figures as one row of a specification sheet. */
export function MetricsSection() {
  const { metrics } = useSiteConfig();
  if (!metrics.length) return null;
  return (
    <section aria-label="BALLISTiQ in numbers" className="pb-20 sm:pb-24" data-testid="metrics-strip">
      <div className="site-container">
        <dl className="grid border-y border-foreground/70 sm:grid-cols-3">
          {metrics.map((m, i) => (
            <div key={i} className="flex flex-row-reverse items-baseline justify-between gap-6 border-border py-5 max-sm:border-t max-sm:first:border-t-0 sm:flex-col-reverse sm:items-start sm:justify-end sm:gap-2 sm:border-l sm:px-6 sm:py-7 sm:first:border-l-0 sm:first:pl-0">
              <dt className="text-[0.95rem] text-muted-foreground">{m.label}</dt>
              <dd className="readout text-4xl leading-none text-foreground sm:text-5xl">{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
