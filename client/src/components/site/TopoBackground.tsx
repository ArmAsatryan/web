import { useEffect, useRef } from "react";

export type BackgroundVariant = "bore" | "lens" | "shock";
export const BACKGROUND_VARIANTS: BackgroundVariant[] = ["bore", "lens", "shock"];
export const DEFAULT_BACKGROUND: BackgroundVariant = "bore";

/** Variant from ?bg=… (remembered for this browser), else the default. */
export function pickBackgroundVariant(): BackgroundVariant {
  if (typeof window === "undefined") return DEFAULT_BACKGROUND;
  const fromUrl = new URLSearchParams(window.location.search).get("bg") as BackgroundVariant | null;
  try {
    if (fromUrl && BACKGROUND_VARIANTS.includes(fromUrl)) {
      localStorage.setItem("ballistiq-bg", fromUrl);
      return fromUrl;
    }
    const saved = localStorage.getItem("ballistiq-bg") as BackgroundVariant | null;
    if (saved && BACKGROUND_VARIANTS.includes(saved)) return saved;
  } catch {
    /* storage unavailable */
  }
  return DEFAULT_BACKGROUND;
}

interface Env {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  rgb: string; // foreground colour "r,g,b"
  line: string; // brand line blue "r,g,b"
  dark: boolean;
}

/** Draws one frame at time t (seconds). t = 0 is also the still frame for reduced motion. */
type Painter = (env: Env, t: number) => void;

const TAU = Math.PI * 2;

/* ------------------------------------------------------------------ */
/* Bore: looking down a rifled barrel. Six soft spiral grooves that turn  */
/* slowly on their own and faster as you scroll, like a round spinning up. */
/* ------------------------------------------------------------------ */
const borePainter: Painter = (env, t) => {
  const { ctx, w, h } = env;
  ctx.clearRect(0, 0, w, h);
  const cx = w * 0.5;
  const cy = h * 0.44;
  const R = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) * 1.04;
  const r0 = Math.min(w, h) * 0.07;
  const rot = t * 0.06 + window.scrollY * 0.0016;
  const GROOVES = 6;
  const TWIST = 1.35; // how hard the grooves curl
  const WIDTH = (TAU / GROOVES) * 0.5;
  const STEPS = 34;
  const radius = (k: number) => r0 * Math.pow(R / r0, k);
  const angle = (k: number) => rot + TWIST * Math.log(radius(k) / r0);

  const shade = (rgb: string, a: number) => {
    const g = ctx.createRadialGradient(cx, cy, r0, cx, cy, R);
    g.addColorStop(0, `rgba(${rgb},0)`);
    g.addColorStop(0.35, `rgba(${rgb},${a * 0.55})`);
    g.addColorStop(1, `rgba(${rgb},${a})`);
    return g;
  };
  const groove = shade(env.rgb, env.dark ? 0.085 : 0.095);
  const sheen = shade(env.line, env.dark ? 0.55 : 0.4);

  for (let n = 0; n < GROOVES; n++) {
    const base = (n / GROOVES) * TAU;
    const edge = (offset: number, i: number): [number, number] => {
      const k = i / STEPS;
      const a = base + offset + angle(k);
      return [cx + Math.cos(a) * radius(k), cy + Math.sin(a) * radius(k)];
    };
    ctx.beginPath();
    for (let i = 0; i <= STEPS; i++) ctx.lineTo(...edge(0, i));
    for (let i = STEPS; i >= 0; i--) ctx.lineTo(...edge(WIDTH, i));
    ctx.closePath();
    ctx.fillStyle = groove;
    ctx.fill();
    // One edge of each groove catches the light.
    ctx.beginPath();
    for (let i = 0; i <= STEPS; i++) ctx.lineTo(...edge(WIDTH, i));
    ctx.strokeStyle = sheen;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
};

/* ------------------------------------------------------------------ */
/* Lens: the coloured reflections of multi-coated scope glass, drifting   */
/* along one optical axis. They slide as you scroll.                      */
/* ------------------------------------------------------------------ */
const lensPainter: Painter = (env, t) => {
  const { ctx, w, h } = env;
  ctx.clearRect(0, 0, w, h);
  const unit = Math.max(w, Math.min(h, w * 1.6));
  const sy = window.scrollY;
  // The axis swings slowly around the middle of the screen.
  const swing = 0.95 + 0.28 * Math.sin(t * 0.11 + sy * 0.0011);
  const ax = Math.cos(swing);
  const ay = Math.sin(swing);
  const span = Math.hypot(w, h);
  const GHOSTS = [
    // position on axis, size, colour, strength, shape
    { p: -0.36, r: 0.36, c: "20,184,166", a: 0.2, shape: "disc" },
    { p: -0.17, r: 0.1, c: "139,92,246", a: 0.24, shape: "hex" },
    { p: -0.04, r: 0.2, c: "139,92,246", a: 0.16, shape: "ring" },
    { p: 0.09, r: 0.055, c: "245,158,11", a: 0.34, shape: "hex" },
    { p: 0.22, r: 0.29, c: "6,143,255", a: 0.18, shape: "disc" },
    { p: 0.37, r: 0.14, c: "245,158,11", a: 0.2, shape: "ring" },
    { p: 0.48, r: 0.42, c: "139,92,246", a: 0.14, shape: "ring" },
  ] as const;
  const boost = env.dark ? 0.55 : 0.72;
  GHOSTS.forEach((g, i) => {
    const slide = 0.07 * Math.sin(t * 0.17 + i * 1.7) + 0.16 * Math.sin(sy * 0.0016 + i * 0.4);
    const d = (g.p + slide) * span;
    const x = w / 2 + ax * d;
    const y = h / 2 + ay * d;
    const r = g.r * unit;
    const a = g.a * boost;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    if (g.shape === "ring") {
      grad.addColorStop(0.6, `rgba(${g.c},0)`);
      grad.addColorStop(0.92, `rgba(${g.c},${a})`);
      grad.addColorStop(1, `rgba(${g.c},0)`);
    } else {
      grad.addColorStop(0, `rgba(${g.c},${a * 0.25})`);
      grad.addColorStop(0.82, `rgba(${g.c},${a})`);
      grad.addColorStop(1, `rgba(${g.c},0)`);
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    if (g.shape === "hex") {
      // Aperture-shaped reflection.
      for (let k = 0; k < 6; k++) {
        const th = (k / 6) * TAU + swing * 0.5;
        ctx.lineTo(x + Math.cos(th) * r * 0.86, y + Math.sin(th) * r * 0.86);
      }
      ctx.closePath();
    } else ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  });
};

/* ------------------------------------------------------------------ */
/* Shock: schlieren photography of a supersonic bullet. A round crosses   */
/* the page dragging its Mach cone (about 25 degrees at Mach 2.35) and a  */
/* turbulent wake, which fade behind it.                                  */
/* ------------------------------------------------------------------ */
const shockPainter: Painter = (env, t) => {
  const { ctx, w, h } = env;
  ctx.clearRect(0, 0, w, h);
  const PERIOD = 6.5; // seconds between rounds
  const FLIGHT = 4.2; // seconds on screen
  const still = t === 0;
  const pass = Math.floor((t + 1.2) / PERIOD);
  const local = still ? FLIGHT * 0.5 : t + 1.2 - pass * PERIOD;
  if (local > FLIGHT + 2) return;
  const dir = pass % 2 === 0 ? 1 : -1; // alternate left-to-right and back
  const lane = h * [0.3, 0.68, 0.46, 0.8, 0.2][pass % 5];
  const len = w < 640 ? 54 : 76;
  const travel = w + len * 2 + w * 0.5;
  const nose = -len + (local / FLIGHT) * travel;
  const fade = still ? 1 : Math.max(0, 1 - Math.max(0, local - FLIGHT) / 2);
  const slope = Math.tan((25 * Math.PI) / 180);
  const tail = Math.max(w * 0.95, 520);
  const ink = env.rgb;
  const k = (env.dark ? 0.9 : 1) * fade;

  ctx.save();
  if (dir < 0) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.translate(nose, lane);

  // A wave front: a soft shaded band with a sharp leading edge, as in schlieren photos.
  const wave = (x0: number, strength: number, side: 1 | -1) => {
    const X = x0 - tail;
    const Y = side * tail * slope;
    const g = ctx.createLinearGradient(x0, 0, X, Y);
    g.addColorStop(0, `rgba(${ink},${0.34 * strength * k})`);
    g.addColorStop(1, `rgba(${ink},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(X, Y);
    ctx.lineTo(X - 30, Y);
    ctx.closePath();
    ctx.fill();
    const e = ctx.createLinearGradient(x0, 0, X, Y);
    e.addColorStop(0, `rgba(${env.line},${0.75 * strength * k})`);
    e.addColorStop(1, `rgba(${env.line},0)`);
    ctx.strokeStyle = e;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x0 + 3, 0);
    ctx.lineTo(X + 3, Y);
    ctx.stroke();
  };
  for (const side of [1, -1] as const) {
    wave(6, 1, side); // bow wave
    wave(-len, 0.6, side); // wave off the base
  }

  // Wake: small overlapping eddies that spread out with distance.
  for (let i = 0; i < 150; i++) {
    const d = i * 3.6;
    const spread = 2 + d * 0.035;
    const x = -len - d;
    const y = Math.sin(i * 2.39 + t * 9) * spread * (0.35 + 0.65 * Math.abs(Math.sin(i * 0.71)));
    ctx.fillStyle = `rgba(${ink},${0.07 * (1 - i / 150) * k})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.6 + d * 0.012 + (i % 3), 0, TAU);
    ctx.fill();
  }

  // The bullet: boat-tail, bearing surface, ogive nose.
  const r = len * 0.14;
  ctx.fillStyle = `rgba(${ink},${0.55 * fade})`;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-len * 0.2, -r, -len * 0.5, -r);
  ctx.lineTo(-len * 0.82, -r);
  ctx.lineTo(-len, -r * 0.72);
  ctx.lineTo(-len, r * 0.72);
  ctx.lineTo(-len * 0.82, r);
  ctx.lineTo(-len * 0.5, r);
  ctx.quadraticCurveTo(-len * 0.2, r, 0, 0);
  ctx.fill();
  ctx.restore();
};

/** Background motion runs at this share of real time, so it never competes with the text. */
const SPEED = 0.6;

const PAINTERS: Record<BackgroundVariant, Painter> = { bore: borePainter, lens: lensPainter, shock: shockPainter };

function cssRgb(value: string): string {
  const probe = document.createElement("span");
  probe.style.color = value;
  document.body.appendChild(probe);
  const rgb = getComputedStyle(probe).color.match(/\d+/g) ?? ["0", "0", "0"];
  probe.remove();
  return `${rgb[0]},${rgb[1]},${rgb[2]}`;
}

/**
 * Animated page background on a canvas fixed behind the content. Nothing reacts to the pointer, so
 * it behaves the same on phones; bore and lens also move with scrolling. Runs at 30 fps, pauses
 * while the tab is hidden, and shows a still frame for reduced motion.
 */
export function TopoBackground({ variant = pickBackgroundVariant() }: { variant?: BackgroundVariant }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const paint = PAINTERS[variant];
    const env: Env = { ctx, w: 0, h: 0, rgb: "0,0,0", line: "6,143,255", dark: false };

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      const hsl = (name: string) => `hsl(${cs.getPropertyValue(name).trim().replace(/ /g, ", ")})`;
      env.dark = document.documentElement.classList.contains("dark");
      env.rgb = cssRgb(hsl("--foreground"));
      env.line = cssRgb(hsl("--line"));
    };
    const resize = () => {
      const dpr = 0.5; // blurred anyway, so half resolution is enough
      env.w = window.innerWidth;
      env.h = window.innerHeight;
      canvas.width = Math.round(env.w * dpr);
      canvas.height = Math.round(env.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    readColors();
    resize();

    let raf = 0;
    let last = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 32) return;
      last = now;
      paint(env, Math.max(0.001, ((now - t0) / 1000) * SPEED));
    };
    const redrawStill = () => {
      if (reduced) paint(env, 0);
    };
    const onResize = () => {
      resize();
      redrawStill();
    };
    const onVisibility = () => {
      if (reduced) return;
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(loop);
    };

    const themeObserver = new MutationObserver(() => {
      readColors();
      redrawStill();
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (reduced) paint(env, 0);
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      themeObserver.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [variant]);

  return <canvas ref={canvasRef} aria-hidden data-bg={variant} className="pointer-events-none fixed inset-0 -z-10 h-full w-full scale-[1.04] opacity-75 blur-[6px] print:hidden" />;
}
