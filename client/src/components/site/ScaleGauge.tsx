import { useEffect, useRef, useState } from "react";

interface ScaleGaugeProps {
  /** Section ids on the page, top to bottom, with the label to show when that section is in view. */
  stops: { id: string; label: string }[];
}

/**
 * A vertical elevation scale fixed in the left gutter on wide screens. Its pointer follows the
 * scroll position and names the section in view. Decorative: the main navigation does the same job.
 */
export function ScaleGauge({ stops }: ScaleGaugeProps) {
  const pointer = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const key = stops.map((s) => s.id).join("|");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (pointer.current) pointer.current.style.transform = `translateY(calc(${p} * (var(--gauge-h) - 1px)))`;
      const probe = window.innerHeight * 0.4;
      let current = "";
      for (const s of stops) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= probe) current = s.label;
      }
      setLabel(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed left-6 top-[calc(var(--header-h)+2rem)] z-40 hidden w-12 [--gauge-h:calc(100vh-var(--header-h)-4rem)] xl:block"
      style={{ height: "var(--gauge-h)" }}
    >
      {/* Minor ticks every 8px, major every 40px. Difference blending keeps them visible on light and dark bands. */}
      <div className="absolute inset-0 mix-blend-difference">
        <div className="absolute inset-y-0 left-0 w-2 bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.35)_0_1px,transparent_1px_8px)]" />
        <div className="absolute inset-y-0 left-0 w-3.5 bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.6)_0_1px,transparent_1px_40px)]" />
        <div className="absolute inset-y-0 left-0 w-px bg-white/40" />
      </div>
      <div ref={pointer} className="absolute left-0 top-0 flex items-center will-change-transform">
        <span className="h-[2px] w-5 bg-signal" />
        {label && <span className="ml-2 hidden whitespace-nowrap 2xl:inline rounded-sm bg-background/90 px-1 font-display text-[0.7rem] font-bold text-foreground">{label}</span>}
      </div>
    </div>
  );
}
