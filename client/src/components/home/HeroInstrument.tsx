import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/hooks/use-i18n";
import { TRAJECTORY, type TrajectoryRow } from "@/data/trajectory";

type Units = "mil" | "moa";

const MIN = TRAJECTORY[0][0];
const MAX = TRAJECTORY[TRAJECTORY.length - 1][0];
const START = 600;

function rowAt(yd: number): TrajectoryRow {
  return TRAJECTORY.reduce((best, r) => (Math.abs(r[0] - yd) < Math.abs(best[0] - yd) ? r : best), TRAJECTORY[0]);
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return reduced;
}

/* ---------- Plot geometry (SVG user units) ---------- */
const PW = 560;
const PH = 230;
const PAD = { l: 44, r: 14, t: 20, b: 30 };
const Y_MIN = -450; // inches
const x = (yd: number) => PAD.l + ((yd - MIN) / (MAX - MIN)) * (PW - PAD.l - PAD.r);
const y = (inch: number) => PAD.t + (inch / Y_MIN) * (PH - PAD.t - PAD.b);
const CURVE = TRAJECTORY.map((r, i) => `${i ? "L" : "M"}${x(r[0]).toFixed(1)} ${y(r[1]).toFixed(1)}`).join(" ");

/* ---------- Reticle geometry: 1 MIL = 14 units ---------- */
const U = 14;
const RX = 6; // mils each side
const RTOP = 2; // mils above centre
const RBOT = 13; // mils below centre

function Reticle({ hold, label }: { hold: { w: number; e: number }; label: string }) {
  const rows = Array.from({ length: RBOT }, (_, i) => i + 1);
  return (
    <svg
      viewBox={`${-RX * U} ${-RTOP * U} ${RX * 2 * U} ${(RTOP + RBOT) * U}`}
      className="h-full w-full"
      role="img"
      aria-label={label}
    >
      <rect x={-RX * U} y={-RTOP * U} width={RX * 2 * U} height={(RTOP + RBOT) * U} className="fill-graphite" />
      <g className="stroke-white/80" strokeWidth={1} vectorEffect="non-scaling-stroke">
        <line x1={-RX * U} x2={RX * U} y1={0} y2={0} />
        <line x1={0} x2={0} y1={-RTOP * U} y2={RBOT * U} />
        {Array.from({ length: RX * 2 - 1 }, (_, i) => i - RX + 1)
          .filter((m) => m !== 0)
          .map((m) => (
            <line key={`h${m}`} x1={m * U} x2={m * U} y1={-4} y2={4} />
          ))}
        {rows.map((m) => (
          <line key={`v${m}`} x1={m % 2 ? -3 : -6} x2={m % 2 ? 3 : 6} y1={m * U} y2={m * U} />
        ))}
      </g>
      {/* Wind dots on each mil row, wider further down (a "tree" reticle). */}
      <g className="fill-white/55">
        {rows.map((m) =>
          Array.from({ length: Math.min(5, 1 + Math.floor(m / 2)) }, (_, k) => k + 1).flatMap((k) => [
            <circle key={`${m}r${k}`} cx={k * U} cy={m * U} r={1.3} />,
            <circle key={`${m}l${k}`} cx={-k * U} cy={m * U} r={1.3} />,
          ]),
        )}
      </g>
      <g className="fill-white/60 font-display" fontSize={9}>
        {rows
          .filter((m) => m % 2 === 0)
          .map((m) => (
            <text key={`t${m}`} x={-12} y={m * U + 3} textAnchor="end">
              {m}
            </text>
          ))}
      </g>
      {/* Where the target sits on the reticle: below centre by the elevation hold, and left of centre for a
          wind from the right, so that the crosshair centre is held upwind of the target. */}
      <g style={{ transform: `translate(${-hold.w * U}px, ${hold.e * U}px)`, transition: "transform 220ms cubic-bezier(.2,.7,.2,1)" }}>
        <circle r={9} className="fill-none stroke-signal" strokeWidth={1.5} />
        <circle r={2.6} className="fill-signal" />
      </g>
    </svg>
  );
}

export function HeroInstrument() {
  const { t } = useI18n();
  const reduced = usePrefersReducedMotion();
  const [range, setRange] = useState(reduced ? START : MIN);
  const [units, setUnits] = useState<Units>("mil");
  const [drawn, setDrawn] = useState(false);
  const touched = useRef(false);
  const pathRef = useRef<SVGPathElement>(null);
  const tracerRef = useRef<SVGGElement>(null);
  const impactRef = useRef<SVGCircleElement>(null);
  const sliderId = useId();
  const row = useMemo(() => rowAt(range), [range]);
  const [yd, pathIn, eMil, eMoa, wMil, wMoa, fps, tof] = row;

  // Once on load: draw the curve and run the readout out to 600 yd, unless the person moves it first.
  useEffect(() => {
    if (reduced) {
      setRange(START);
      setDrawn(true);
      return;
    }
    const raf = requestAnimationFrame(() => setDrawn(true));
    const t0 = performance.now() + 250;
    let id = 0;
    const step = (now: number) => {
      if (touched.current) return;
      const p = Math.min(1, Math.max(0, (now - t0) / 1400));
      const eased = 1 - Math.pow(1 - p, 3);
      setRange(Math.round((MIN + (START - MIN) * eased) / 25) * 25);
      if (p < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(id);
    };
  }, [reduced]);

  // Tracer: a round flies along the curve to the selected range (1.5x its real time of flight), then the
  // impact marker pulses. Repeats every few seconds; off for reduced motion.
  useEffect(() => {
    const path = pathRef.current;
    const tracer = tracerRef.current;
    if (!path || !tracer || reduced || !drawn) return;
    const total = path.getTotalLength();
    const targetX = x(yd);
    let lo = 0;
    let hi = total;
    for (let k = 0; k < 24; k++) {
      const mid = (lo + hi) / 2;
      if (path.getPointAtLength(mid).x < targetX) lo = mid;
      else hi = mid;
    }
    const end = lo;
    const flight = Math.max(500, tof * 1500);
    const cycle = flight + 2600;
    let t0 = performance.now() + 900;
    let id = 0;
    let impacted = false;
    const step = (now: number) => {
      const e = now - t0;
      if (e < 0) {
        tracer.style.opacity = "0";
      } else if (e <= flight) {
        const p = e / flight;
        const pt = path.getPointAtLength(end * p);
        tracer.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
        tracer.style.opacity = "1";
        impacted = false;
      } else {
        tracer.style.opacity = "0";
        if (!impacted) {
          impacted = true;
          const ring = impactRef.current;
          if (ring) {
            ring.classList.remove("impact-pulse");
            void ring.getBoundingClientRect();
            ring.classList.add("impact-pulse");
          }
        }
        if (e > cycle) t0 = now;
      }
      id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(id);
      tracer.style.opacity = "0";
    };
  }, [yd, tof, reduced, drawn]);

  const elev = units === "mil" ? eMil.toFixed(1) : eMoa.toFixed(1);
  const wind = units === "mil" ? wMil.toFixed(1) : wMoa.toFixed(1);
  const unitLabel = units === "mil" ? "MIL" : "MOA";

  return (
    <figure className="overflow-hidden rounded-lg border border-border bg-card shadow-sm" aria-labelledby={`${sliderId}-title`} data-testid="hero-instrument">
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
        <figcaption id={`${sliderId}-title`} className="font-display text-sm font-semibold text-foreground">
          {t("hero.instr.title")}
        </figcaption>
        <div role="radiogroup" aria-label={t("hero.instr.units")} className="flex rounded-md border border-border p-0.5">
          {(["mil", "moa"] as Units[]).map((u) => (
            <button
              key={u}
              type="button"
              role="radio"
              aria-checked={units === u}
              onClick={() => setUnits(u)}
              className={cn(
                "rounded-[3px] px-2.5 py-1 font-display text-xs font-bold transition-colors",
                units === u ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {u.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-[minmax(0,9fr)_minmax(0,4fr)]">
        {/* Trajectory plot */}
        <div className="border-b border-border p-3 sm:border-b-0 sm:border-r">
          <svg viewBox={`0 0 ${PW} ${PH}`} className="h-auto w-full" role="img" aria-label={t("hero.instr.chart")}>
            <g className="stroke-border" strokeWidth={1}>
              {[200, 300, 400, 500, 600, 700, 800, 900].map((v) => (
                <line key={v} x1={x(v)} x2={x(v)} y1={PAD.t} y2={PH - PAD.b} />
              ))}
              {[-100, -200, -300, -400].map((v) => (
                <line key={v} x1={PAD.l} x2={PW - PAD.r} y1={y(v)} y2={y(v)} />
              ))}
            </g>
            <line x1={PAD.l} x2={PW - PAD.r} y1={y(0)} y2={y(0)} className="stroke-foreground/50" strokeDasharray="4 4" />
            <g className="fill-muted-foreground font-display" fontSize={11}>
              {[100, 300, 500, 700, 900].map((v) => (
                <text key={v} x={x(v)} y={PH - 10} textAnchor="middle">
                  {v}
                </text>
              ))}
              <text x={PW - PAD.r} y={PH - 10} textAnchor="end">
                yd
              </text>
              <text x={PAD.l - 8} y={PAD.t - 2} textAnchor="end">
                in
              </text>
              {[-100, -200, -300, -400].map((v) => (
                <text key={v} x={PAD.l - 8} y={y(v) + 4} textAnchor="end">
                  {v}
                </text>
              ))}
            </g>
            <path d={CURVE} pathLength={1} className={cn("draw fill-none stroke-line", drawn && "is-drawn")} strokeWidth={2.25} />
            <path ref={pathRef} d={CURVE} className="fill-none stroke-none" aria-hidden />
            <g ref={tracerRef} style={{ opacity: 0 }} aria-hidden>
              <circle r={7} className="fill-signal/20" />
              <circle r={3} className="fill-signal" />
            </g>
            <g style={{ transform: `translateX(${x(yd)}px)`, transition: "transform 220ms cubic-bezier(.2,.7,.2,1)" }}>
              <line x1={0} x2={0} y1={PAD.t} y2={PH - PAD.b} className="stroke-foreground/35" />
            </g>
            <circle
              ref={impactRef}
              cx={x(yd)}
              cy={y(pathIn)}
              r={5}
              className="fill-none stroke-signal"
              strokeWidth={1.5}
              style={{ opacity: 0, transformBox: "fill-box", transformOrigin: "center" }}
              aria-hidden
            />
            <circle
              cx={x(yd)}
              cy={y(pathIn)}
              r={5}
              className="fill-card stroke-signal"
              strokeWidth={2}
              style={{ transition: "cx 220ms cubic-bezier(.2,.7,.2,1), cy 220ms cubic-bezier(.2,.7,.2,1)" }}
            />
          </svg>
        </div>
        {/* Reticle hold */}
        <div className="flex items-center justify-center bg-graphite p-3">
          <div className="aspect-[12/15] w-full max-w-[200px]">
            <Reticle hold={{ w: wMil, e: eMil }} label={`${t("hero.instr.hold")}: ${eMil.toFixed(1)} MIL, ${wMil.toFixed(1)} MIL`} />
          </div>
        </div>
      </div>

      {/* Readouts */}
      <dl className="grid grid-cols-2 border-t border-border sm:grid-cols-4" aria-live="polite">
        {[
          { k: t("hero.instr.elev"), v: elev, u: unitLabel },
          { k: t("hero.instr.wind"), v: wind, u: unitLabel },
          { k: t("hero.instr.velocity"), v: String(fps), u: "fps" },
          { k: t("hero.instr.tof"), v: tof.toFixed(2), u: "s" },
        ].map((r, i) => (
          <div key={i} className={cn("px-5 py-4", i % 2 && "border-l border-border", i > 1 && "max-sm:border-t sm:border-l")}>
            <dt className="field-label">{r.k}</dt>
            <dd className="mt-1 flex items-baseline gap-1.5">
              <span className="readout text-[1.75rem] leading-none text-foreground">{r.v}</span>
              <span className="font-display text-xs font-semibold text-muted-foreground">{r.u}</span>
            </dd>
          </div>
        ))}
      </dl>

      {/* Range control */}
      <div className="border-t border-border px-5 pb-4 pt-4">
        <div className="flex items-baseline justify-between">
          <label htmlFor={sliderId} className="field-label">
            {t("hero.instr.range")}
          </label>
          <p className="readout text-lg text-foreground">
            {yd} <span className="font-display text-xs font-semibold text-muted-foreground">yd</span>
          </p>
        </div>
        <input
          id={sliderId}
          type="range"
          min={MIN}
          max={MAX}
          step={25}
          value={range}
          aria-label={t("hero.instr.slider")}
          aria-valuetext={`${yd} yards`}
          onPointerDown={() => (touched.current = true)}
          onKeyDown={() => (touched.current = true)}
          onChange={(e) => {
            touched.current = true;
            setRange(Number(e.target.value));
          }}
          className="range-input mt-3 w-full"
          data-testid="hero-range"
        />
        <div aria-hidden className="mt-1 flex justify-between font-display text-[0.7rem] text-muted-foreground">
          {[100, 400, 700, 1000].map((v) => (
            <span key={v}>{v}</span>
          ))}
        </div>
      </div>
      <p className="border-t border-border px-5 py-3 text-[0.8125rem] leading-snug text-muted-foreground">{t("hero.instr.note")}</p>
    </figure>
  );
}
