import { useEffect, useRef } from "react";

export type BackgroundVariant = "wind" | "tracers" | "topo";
export const BACKGROUND_VARIANTS: BackgroundVariant[] = ["wind", "tracers", "topo"];
export const DEFAULT_BACKGROUND: BackgroundVariant = "wind";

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
  dpr: number;
  rgb: string; // foreground colour "r,g,b"
  line: string; // brand line blue "r,g,b"
  signal: string; // reticle red "r,g,b"
  dark: boolean;
  mouse: { x: number; y: number; k: number };
  coarse: boolean;
}

type Painter = { frame: (env: Env, t: number, dt: number) => void; still: (env: Env) => void; reset?: (env: Env) => void };

/* ------------------------------------------------------------------ */
/* Wind: streaks advected by a slowly changing flow field.              */
/* ------------------------------------------------------------------ */
function windPainter(): Painter {
  const TAIL = 9; // positions kept per streak
  type P = { xs: Float32Array; ys: Float32Array; n: number; age: number; life: number };
  let ps: P[] = [];
  const spawn = (env: Env, p: P | null, anywhere: boolean): P => {
    const q = p ?? { xs: new Float32Array(TAIL), ys: new Float32Array(TAIL), n: 0, age: 0, life: 0 };
    q.xs[0] = anywhere ? Math.random() * env.w : -10 - Math.random() * 60;
    q.ys[0] = Math.random() * env.h;
    q.n = 1;
    q.age = 0;
    q.life = 120 + Math.random() * 220;
    return q;
  };
  const flow = (env: Env, x: number, y: number, t: number) => {
    // Mostly left-to-right, with gusts and eddies that drift over time.
    const X = x * 0.0028;
    const Y = y * 0.0028;
    let a = 0.18 * Math.sin(Y * 2.1 + t * 0.21) + 0.55 * Math.sin(X * 1.3 + Y * 1.7 - t * 0.13) * Math.cos(Y * 0.9 + t * 0.07);
    let s = 1.1 + 0.55 * Math.sin(X * 0.8 - t * 0.3 + Y);
    if (env.mouse.k > 0.01) {
      const dx = x - env.mouse.x;
      const dy = y - env.mouse.y;
      const f = env.mouse.k * Math.exp(-(dx * dx + dy * dy) / (2 * 120 * 120));
      a += f * 1.6 * Math.sign(dy || 1); // air parts and swirls around the cursor
      s += f * 1.5;
    }
    return { vx: Math.cos(a) * s, vy: Math.sin(a) * s };
  };
  const count = (env: Env) => Math.round((env.w * env.h) / (env.coarse ? 4200 : 2600));
  return {
    reset(env) {
      ps = Array.from({ length: count(env) }, () => spawn(env, null, true));
    },
    frame(env, t, dt) {
      const { ctx } = env;
      const k = Math.min(2, dt / 16.7) * 1.7;
      for (const p of ps) {
        const last = (p.n - 1) % TAIL;
        const x = p.xs[last];
        const y = p.ys[last];
        const v = flow(env, x, y, t);
        const i = p.n % TAIL;
        p.xs[i] = x + v.vx * k;
        p.ys[i] = y + v.vy * k;
        p.n++;
        p.age++;
        if (p.age > p.life || x > env.w + 20 || y < -20 || y > env.h + 20) spawn(env, p, Math.random() < 0.3);
      }
      ctx.clearRect(0, 0, env.w, env.h);
      ctx.lineWidth = 1;
      const base = env.dark ? 0.3 : 0.26;
      // Draw tails in bands from old (faint) to new (strong).
      for (let seg = 1; seg < TAIL; seg++) {
        ctx.strokeStyle = `rgba(${env.rgb},${(base * seg) / (TAIL - 1)})`;
        ctx.beginPath();
        for (const p of ps) {
          const len = Math.min(p.n, TAIL);
          if (seg >= len) continue;
          const from = (p.n - len + seg - 1) % TAIL;
          const to = (p.n - len + seg) % TAIL;
          ctx.moveTo(p.xs[from], p.ys[from]);
          ctx.lineTo(p.xs[to], p.ys[to]);
        }
        ctx.stroke();
      }
    },
    still(env) {
      // Reduced motion: short static streaks showing the field.
      env.ctx.clearRect(0, 0, env.w, env.h);
      env.ctx.strokeStyle = `rgba(${env.rgb},0.16)`;
      env.ctx.beginPath();
      for (let y = 20; y < env.h; y += 26) {
        for (let x = 20; x < env.w; x += 34) {
          const v = flow(env, x, y, 0);
          env.ctx.moveTo(x, y);
          env.ctx.lineTo(x + v.vx * 9, y + v.vy * 9);
        }
      }
      env.ctx.stroke();
    },
  };
}

/* ------------------------------------------------------------------ */
/* Tracers: rounds on ballistic arcs, with fading trails and impacts.   */
/* ------------------------------------------------------------------ */
function tracerPainter(): Painter {
  type T = { x0: number; y0: number; x: number; y: number; v: number; drop: number; end: number; trail: { x: number; y: number }[]; done: boolean };
  type I = { x: number; y: number; age: number };
  let ts: T[] = [];
  let hits: I[] = [];
  let nextAt = 0;
  const launch = (env: Env): T => {
    const y0 = env.h * (0.1 + Math.random() * 0.7);
    const end = env.w * (0.55 + Math.random() * 0.45);
    return { x0: -20, y0, x: -20, y: y0, v: 9 + Math.random() * 4, drop: (0.12 + Math.random() * 0.2) * env.h, end, trail: [], done: false };
  };
  return {
    reset() {
      ts = [];
      hits = [];
      nextAt = 0;
    },
    frame(env, t, dt) {
      const { ctx } = env;
      ctx.clearRect(0, 0, env.w, env.h);
      const k = Math.min(2, dt / 16.7);
      if (t * 1000 > nextAt && ts.length < 7) {
        ts.push(launch(env));
        nextAt = t * 1000 + 450 + Math.random() * 750;
      }
      for (const r of ts) {
        if (r.done) continue;
        const span = r.end - r.x0;
        const p = Math.min(1, (r.x - r.x0) / span);
        r.v *= 1 - 0.004 * k; // slows down downrange
        r.x += r.v * k;
        r.y = r.y0 + r.drop * p * p; // drop grows with the square of the distance
        if (env.mouse.k > 0.01) {
          // The cursor acts like a gust: rounds passing near it are pushed a little.
          const dx = r.x - env.mouse.x;
          const dy = r.y - env.mouse.y;
          r.y0 += env.mouse.k * 18 * Math.exp(-(dx * dx + dy * dy) / (2 * 90 * 90)) * Math.sign(dy || 1) * 0.2;
        }
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 90) r.trail.shift();
        if (r.x >= r.end) {
          r.done = true;
          hits.push({ x: r.x, y: r.y, age: 0 });
        }
      }
      // Trails
      for (const r of ts) {
        const n = r.trail.length;
        for (let i = 1; i < n; i++) {
          const a = i / n;
          ctx.strokeStyle = `rgba(${env.line},${(r.done ? 0.3 : 0.7) * a * a})`;
          ctx.lineWidth = 1 + a * 1.6;
          ctx.beginPath();
          ctx.moveTo(r.trail[i - 1].x, r.trail[i - 1].y);
          ctx.lineTo(r.trail[i].x, r.trail[i].y);
          ctx.stroke();
        }
        if (!r.done && n) {
          const h = r.trail[n - 1];
          ctx.fillStyle = `rgba(${env.signal},0.22)`;
          ctx.beginPath();
          ctx.arc(h.x, h.y, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(${env.signal},0.95)`;
          ctx.beginPath();
          ctx.arc(h.x, h.y, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        if (r.done && r.trail.length) r.trail.splice(0, 3); // trail retracts after impact
      }
      ts = ts.filter((r) => !(r.done && r.trail.length === 0));
      // Impacts: expanding rings
      for (const hit of hits) {
        hit.age += k;
        const p = hit.age / 50;
        ctx.strokeStyle = `rgba(${env.signal},${0.6 * (1 - p)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(hit.x, hit.y, 4 + p * 26, 0, Math.PI * 2);
        ctx.stroke();
      }
      hits = hits.filter((hit) => hit.age < 50);
    },
    still(env) {
      const { ctx } = env;
      ctx.clearRect(0, 0, env.w, env.h);
      for (let i = 0; i < 3; i++) {
        const y0 = env.h * (0.2 + i * 0.25);
        const end = env.w * (0.6 + i * 0.15);
        const drop = env.h * (0.15 + i * 0.05);
        ctx.strokeStyle = `rgba(${env.line},0.3)`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let x = 0; x <= end; x += 8) {
          const p = x / end;
          if (x === 0) ctx.moveTo(x, y0);
          else ctx.lineTo(x, y0 + drop * p * p);
        }
        ctx.stroke();
      }
    },
  };
}

/* ------------------------------------------------------------------ */
/* Topo: drifting contour map (marching squares).                        */
/* ------------------------------------------------------------------ */
function topoPainter(): Painter {
  let field = new Float32Array(0);
  let cols = 0;
  let rows = 0;
  let cell = 15;
  const LEVELS = 14;
  const sample = (env: Env, x: number, y: number, t: number, sy: number) => {
    const X = x * 0.0042;
    const Y = (y + sy * 0.35) * 0.0042;
    let v =
      Math.sin(X * 1.7 + t * 0.07) * Math.cos(Y * 1.3 - t * 0.05) +
      0.6 * Math.sin((X + Y) * 2.3 - t * 0.04) +
      0.45 * Math.cos(X * 3.1 - Y * 2.2 + t * 0.06) +
      0.25 * Math.sin(X * 5.3 + Y * 4.1 + t * 0.09);
    if (env.mouse.k > 0.001) {
      const dx = x - env.mouse.x;
      const dy = y - env.mouse.y;
      v += 1.15 * env.mouse.k * Math.exp(-(dx * dx + dy * dy) / (2 * 150 * 150));
    }
    return v;
  };
  const draw = (env: Env, t: number) => {
    const { ctx } = env;
    const sy = window.scrollY;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) field[j * cols + i] = sample(env, i * cell, j * cell, t, sy);
    ctx.clearRect(0, 0, env.w, env.h);
    const min = -2.3;
    const step = 4.6 / LEVELS;
    const alpha = env.dark ? 0.09 : 0.11;
    for (let L = 1; L < LEVELS; L++) {
      const iso = min + L * step;
      const index = L % 5 === 0;
      ctx.beginPath();
      for (let j = 0; j < rows - 1; j++) {
        for (let i = 0; i < cols - 1; i++) {
          const a = field[j * cols + i];
          const b = field[j * cols + i + 1];
          const c = field[(j + 1) * cols + i + 1];
          const d = field[(j + 1) * cols + i];
          const code = (a > iso ? 8 : 0) | (b > iso ? 4 : 0) | (c > iso ? 2 : 0) | (d > iso ? 1 : 0);
          if (code === 0 || code === 15) continue;
          const x0 = i * cell;
          const y0 = j * cell;
          const top = (): [number, number] => [x0 + cell * ((iso - a) / (b - a)), y0];
          const right = (): [number, number] => [x0 + cell, y0 + cell * ((iso - b) / (c - b))];
          const bottom = (): [number, number] => [x0 + cell * ((iso - d) / (c - d)), y0 + cell];
          const left = (): [number, number] => [x0, y0 + cell * ((iso - a) / (d - a))];
          const seg = (p: [number, number], q: [number, number]) => {
            ctx.moveTo(p[0], p[1]);
            ctx.lineTo(q[0], q[1]);
          };
          switch (code) {
            case 1: case 14: seg(left(), bottom()); break;
            case 2: case 13: seg(bottom(), right()); break;
            case 3: case 12: seg(left(), right()); break;
            case 4: case 11: seg(top(), right()); break;
            case 6: case 9: seg(top(), bottom()); break;
            case 7: case 8: seg(left(), top()); break;
            case 5: seg(left(), top()); seg(bottom(), right()); break;
            case 10: seg(top(), right()); seg(left(), bottom()); break;
          }
        }
      }
      ctx.strokeStyle = `rgba(${env.rgb},${index ? alpha * 2.1 : alpha})`;
      ctx.lineWidth = index ? 1.25 : 0.9;
      ctx.stroke();
    }
  };
  return {
    reset(env) {
      cell = env.coarse ? 20 : 15;
      cols = Math.ceil(env.w / cell) + 1;
      rows = Math.ceil(env.h / cell) + 1;
      field = new Float32Array(cols * rows);
    },
    frame: (env, t) => draw(env, t),
    still: (env) => draw(env, 0),
  };
}

function cssRgb(value: string): string {
  const probe = document.createElement("span");
  probe.style.color = value;
  document.body.appendChild(probe);
  const rgb = getComputedStyle(probe).color.match(/\d+/g) ?? ["0", "0", "0"];
  probe.remove();
  return `${rgb[0]},${rgb[1]},${rgb[2]}`;
}

/**
 * Animated page background on a canvas fixed behind the content. Three variants (wind, tracers, topo);
 * all react to the cursor, run at about 30 fps (tracers 60), pause while the tab is hidden, and show a
 * still frame for reduced motion.
 */
export function TopoBackground({ variant = pickBackgroundVariant() }: { variant?: BackgroundVariant }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const painter = variant === "wind" ? windPainter() : variant === "tracers" ? tracerPainter() : topoPainter();
    const env: Env = {
      ctx,
      w: 0,
      h: 0,
      dpr: 1,
      rgb: "0,0,0",
      line: "6,143,255",
      signal: "217,52,43",
      dark: false,
      mouse: { x: -9999, y: -9999, k: 0 },
      coarse: window.matchMedia?.("(pointer: coarse)").matches ?? false,
    };
    const target = { x: -9999, y: -9999, k: 0 };

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      const hsl = (name: string) => `hsl(${cs.getPropertyValue(name).trim().replace(/ /g, ", ")})`;
      env.dark = document.documentElement.classList.contains("dark");
      env.rgb = cssRgb(hsl("--foreground"));
      env.line = cssRgb(hsl("--line"));
      env.signal = cssRgb(hsl("--signal"));
    };
    const resize = () => {
      env.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      env.w = window.innerWidth;
      env.h = window.innerHeight;
      canvas.width = Math.round(env.w * env.dpr);
      canvas.height = Math.round(env.h * env.dpr);
      ctx.setTransform(env.dpr, 0, 0, env.dpr, 0, 0);
      painter.reset?.(env);
    };

    readColors();
    resize();
    const themeObserver = new MutationObserver(() => {
      readColors();
      if (reduced) painter.still(env);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const interval = variant === "tracers" ? 16 : 33;
    let raf = 0;
    let last = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = now - last;
      if (dt < interval) return;
      last = now;
      env.mouse.x += (target.x - env.mouse.x) * 0.15;
      env.mouse.y += (target.y - env.mouse.y) * 0.15;
      env.mouse.k += (target.k - env.mouse.k) * 0.08;
      painter.frame(env, (now - t0) / 1000, Math.min(dt, 66));
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      target.k = 1;
    };
    const onLeave = () => (target.k = 0);
    const onResize = () => {
      resize();
      if (reduced) painter.still(env);
    };
    const onVisibility = () => {
      if (reduced) return;
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(loop);
    };

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (reduced) {
      painter.still(env);
    } else {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      themeObserver.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [variant]);

  return <canvas ref={canvasRef} aria-hidden data-bg={variant} className="pointer-events-none fixed inset-0 -z-10 h-full w-full print:hidden" />;
}
