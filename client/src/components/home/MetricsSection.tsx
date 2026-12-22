import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useSiteConfig } from "@/lib/site-config";
import { useInView, usePrefersReducedMotion } from "@/hooks/use-in-view";

/**
 * Counts the leading number of a figure up from zero: "99%", "3,203", "4.8". Keeps its decimals and
 * thousands separators; anything after the number stays as it is.
 */
function CountUp({ value, run }: { value: string; run: boolean }) {
  const m = value.match(/^(\d[\d,]*(?:\.\d+)?)(.*)$/);
  const reduced = usePrefersReducedMotion();
  const target = m ? Number(m[1].replace(/,/g, "")) : 0;
  const decimals = m && m[1].includes(".") ? m[1].split(".")[1].length : 0;
  const grouped = Boolean(m && m[1].includes(","));
  const [n, setN] = useState(m && !reduced ? 0 : target);
  useEffect(() => {
    if (!m || reduced) {
      setN(target);
      return;
    }
    if (!run) return;
    const t0 = performance.now();
    let id = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 1300);
      setN(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) id = requestAnimationFrame(step);
      else setN(target);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, reduced, target]);
  if (!m) return <>{value}</>;
  const shown = n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: grouped });
  return (
    <>
      <span aria-hidden>
        {shown}
        {m[2]}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}

/** Key figures as one row of a specification sheet. */
export function MetricsSection() {
  const { metrics } = useSiteConfig();
  const { ref, inView } = useInView<HTMLDListElement>();
  if (!metrics.length) return null;
  return (
    <section aria-label="BALLISTiQ in numbers" className="pb-20 sm:pb-24" data-testid="metrics-strip">
      <div className="site-container">
        <dl ref={ref} className={cn("relative grid sm:grid-cols-3", inView && "in")}>
          <span aria-hidden className="m-rule absolute inset-x-0 top-0 h-px bg-foreground/70" />
          <span aria-hidden className="m-rule absolute inset-x-0 bottom-0 h-px bg-foreground/70" style={{ "--m-delay": "150ms" } as React.CSSProperties} />
          {metrics.map((m, i) => (
            <div key={i} className="flex flex-row-reverse items-baseline justify-between gap-6 border-border py-5 max-sm:border-t max-sm:first:border-t-0 sm:flex-col-reverse sm:items-start sm:justify-end sm:gap-2 sm:border-l sm:px-6 sm:py-7 sm:first:border-l-0 sm:first:pl-0">
              <dt className="text-[0.95rem] text-muted-foreground">{m.label}</dt>
              <dd className="readout text-4xl leading-none text-foreground sm:text-5xl">
                <CountUp value={m.value} run={inView} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
