import { cn } from "@/lib/utils";

/** Hairline scope reticle drawn once on load: rings, mil hash marks and a signal-orange centre. */
export function ReticleMark({ className }: { className?: string }) {
  const ticks = Array.from({ length: 9 }, (_, i) => i - 4).filter((i) => i !== 0);
  return (
    <svg viewBox="0 0 400 400" className={cn("text-white", className)} aria-hidden focusable="false">
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        <circle cx="200" cy="200" r="190" strokeOpacity="0.28" strokeWidth="1" pathLength={1} className="reticle-draw" />
        <circle cx="200" cy="200" r="120" strokeOpacity="0.12" strokeWidth="1" pathLength={1} className="reticle-draw" style={{ ["--draw-delay" as string]: "200ms" }} />
        <path d="M10 200H170M230 200H390M200 10V170M200 230V390" strokeOpacity="0.5" strokeWidth="1" pathLength={1} className="reticle-draw" style={{ ["--draw-delay" as string]: "350ms" }} />
        <path d="M10 200H70M330 200H390M200 330V390" strokeOpacity="0.85" strokeWidth="4" pathLength={1} className="reticle-draw" style={{ ["--draw-delay" as string]: "600ms" }} />
        {ticks.map((i) => (
          <g key={i} strokeOpacity="0.6" strokeWidth="1">
            <path d={`M${200 + i * 20} ${i % 2 ? 195 : 191}V${i % 2 ? 205 : 209}`} />
            <path d={`M${i % 2 ? 195 : 191} ${200 + i * 20}H${i % 2 ? 205 : 209}`} />
          </g>
        ))}
      </g>
      <circle cx="200" cy="200" r="3.5" className="fill-signal" />
    </svg>
  );
}
