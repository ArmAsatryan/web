import { useSiteConfig } from "@/lib/site-config";
import { Reveal } from "@/components/site/Reveal";

/** Key figures, as a spec strip that continues the dark hero. */
export function MetricsSection() {
  const { metrics } = useSiteConfig();
  if (!metrics.length) return null;
  return (
    <section aria-label="BALLISTiQ in numbers" className="dark bg-neutral-950 text-white" data-testid="metrics-strip">
      <div className="site-container">
        <Reveal className="grid grid-cols-1 border-t border-white/10 sm:grid-cols-3">
          {metrics.map((m, i) => (
            <div
              key={i}
              className="flex items-baseline justify-between gap-6 border-b border-white/10 py-7 sm:block sm:border-b-0 sm:border-l sm:px-8 sm:py-10 sm:first:border-l-0 sm:first:pl-0"
            >
              <p className="font-display text-4xl font-bold tracking-[-0.01em] sm:text-5xl">{m.value}</p>
              <p className="mt-2 text-sm uppercase tracking-[0.18em] text-white/60">{m.label}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
