import { useEffect, useRef } from "react";

export type BackgroundVariant = "arcs" | "mirage" | "grid" | "wind" | "tracers" | "topo" | "radar";
export const BACKGROUND_VARIANTS: BackgroundVariant[] = ["arcs", "mirage", "grid", "wind", "tracers", "topo", "radar"];
export const DEFAULT_BACKGROUND: BackgroundVariant = "arcs";
/** Variants that never react to the pointer. */
const CALM: BackgroundVariant[] = ["arcs", "mirage", "grid"];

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
/* Mirage: heat-shimmer lines boiling slowly left to right, stronger in   */
/* some bands than others, like mirage seen through a scope.              */
/* ------------------------------------------------------------------ */
function miragePainter(): Painter {
  let gap = 34;
  const draw = (env: Env, t: number) => {
    const { ctx } = env;
    ctx.clearRect(0, 0, env.w, env.h);
    const sy = window.scrollY;
    const off = -(sy % gap);
    const step = env.w < 640 ? 12 : 10;
    ctx.lineWidth = 1;
    for (let y = off - gap; y < env.h + gap; y += gap) {
      const py = y + sy; // page position, so the bands stay put as you scroll
      const band = 0.5 + 0.5 * Math.sin(py * 0.0042 + t * 0.12); // where the shimmer is strong
      const amp = 1.2 + 3.6 * band * band;
      const alpha = (env.dark ? 0.045 : 0.05) + (env.dark ? 0.09 : 0.1) * band;
      ctx.strokeStyle = `rgba(${env.rgb},${alpha})`;
      ctx.beginPath();
      for (let x = -step; x <= env.w + step; x += step) {
        const yy = y + amp * Math.sin(x * 0.016 - t * 0.9 + py * 0.05) + amp * 0.45 * Math.sin(x * 0.043 - t * 1.55 + py * 0.13);
        if (x === -step) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  };
  return {
    reset(env) {
      gap = env.w < 640 ? 30 : 34;
    },
    frame: (env, t) => draw(env, t),
    still: (env) => draw(env, 0),
  };
}

/* ------------------------------------------------------------------ */
/* Arcs: faint ballistic chart paper. A family of trajectory curves with  */
/* fine dots flowing along them; now and then a red tracer glides down    */
/* one arc. The chart is anchored to the page and repeats as you scroll.  */
/* ------------------------------------------------------------------ */
function arcsPainter(): Painter {
  const N = 7; // curves per repeat
  let H = 1000; // repeat height in px
  type Tr = { curve: number; rep: number; p: number; speed: number };
  let tracer: Tr | null = null;
  let nextTracer = 2.5;
  const curveY = (env: Env, i: number, x: number) => {
    const y0 = (i + 0.3) * (H / N);
    const drop = H * (0.16 + 0.07 * (i % 3)); // longer drop for some curves
    const p = x / env.w;
    return y0 + drop * p * p; // drop grows with the square of the distance
  };
  const path = (env: Env, i: number, base: number) => {
    const { ctx } = env;
    ctx.beginPath();
    const step = env.w < 640 ? 14 : 12;
    for (let x = -20; x <= env.w + 20; x += step) {
      const y = base + curveY(env, i, x);
      if (x === -20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  };
  const draw = (env: Env, t: number, dt: number, still: boolean) => {
    const { ctx } = env;
    ctx.clearRect(0, 0, env.w, env.h);
    const sy = window.scrollY;
    const first = Math.floor((sy - H * 0.5) / H);
    const last = Math.floor((sy + env.h) / H);
    ctx.lineCap = "round";
    for (let rep = first; rep <= last; rep++) {
      const base = rep * H - sy;
      for (let i = 0; i < N; i++) {
        // Hairline curve
        ctx.setLineDash([]);
        ctx.strokeStyle = `rgba(${env.rgb},${env.dark ? 0.06 : 0.07})`;
        ctx.lineWidth = 1;
        path(env, i, base);
        ctx.stroke();
        // Flowing dots
        ctx.setLineDash([1.2, 20]);
        ctx.lineDashOffset = still ? 0 : -(t * (26 + (i % 3) * 8)) - i * 9;
        ctx.strokeStyle = `rgba(${env.line},${env.dark ? 0.4 : 0.36})`;
        ctx.lineWidth = 1.8;
        path(env, i, base);
        ctx.stroke();
      }
      // Range ticks along the top of each repeat, like the x-axis of a drop chart.
      ctx.setLineDash([]);
      ctx.strokeStyle = `rgba(${env.rgb},0.08)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = 1; k < 10; k++) {
        const x = (env.w * k) / 10;
        ctx.moveTo(x, base + 6);
        ctx.lineTo(x, base + (k % 5 === 0 ? 18 : 12));
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
    if (still) return;
    // Occasional red tracer down one visible arc.
    if (!tracer && t > nextTracer) {
      const rep = Math.floor((sy + env.h * 0.3) / H);
      tracer = { curve: Math.floor(Math.random() * N), rep, p: 0, speed: 0.22 + Math.random() * 0.08 };
    }
    if (tracer) {
      tracer.p += (dt / 1000) * tracer.speed;
      const base = tracer.rep * H - sy;
      const head = tracer.p * env.w;
      for (let k = 0; k < 26; k++) {
        const x = head - k * 7;
        if (x < -20) break;
        const a = 1 - k / 26;
        ctx.fillStyle = `rgba(${env.signal},${(k === 0 ? 0.95 : 0.5) * a})`;
        ctx.beginPath();
        ctx.arc(x, base + curveY(env, tracer.curve, x), k === 0 ? 2.6 : 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (tracer.p > 1.05) {
        tracer = null;
        nextTracer = t + 3 + Math.random() * 3;
      }
    }
  };
  return {
    reset(env) {
      H = env.w < 640 ? 760 : 1000;
    },
    frame: (env, t, dt) => draw(env, t, dt, false),
    still: (env) => draw(env, 0, 0, true),
  };
}

/* ------------------------------------------------------------------ */
/* Grid: a fine survey grid of small crosshair marks. A soft band of      */
/* light drifts diagonally across it. No pointer interaction, so it looks */
/* the same on phones. The grid scrolls with the page.                    */
/* ------------------------------------------------------------------ */
function gridPainter(): Painter {
  let gap = 28;
  const draw = (env: Env, t: number) => {
    const { ctx } = env;
    ctx.clearRect(0, 0, env.w, env.h);
    const sy = window.scrollY;
    const off = -(sy % gap);
    const base = env.dark ? 0.05 : 0.055;
    const peak = env.dark ? 0.26 : 0.3;
    const arm = 2.5;
    // Two slow waves at different angles; their product makes a soft band that wanders.
    const k1 = (2 * Math.PI) / 900;
    const k2 = (2 * Math.PI) / 1400;
    // Bucket marks by brightness so each bucket is one path (cheap on phones).
    const BUCKETS = 6;
    const paths: Path2D[] = Array.from({ length: BUCKETS }, () => new Path2D());
    for (let y = off; y < env.h + gap; y += gap) {
      const py = y + sy;
      for (let x = gap / 2; x < env.w + gap; x += gap) {
        const w1 = 0.5 + 0.5 * Math.cos((x * 0.8 + py * 0.6) * k1 - t * 0.35);
        const w2 = 0.5 + 0.5 * Math.cos((x * -0.5 + py * 0.85) * k2 + t * 0.22);
        const v = Math.pow(w1, 4) * (0.55 + 0.45 * w2);
        const b = Math.min(BUCKETS - 1, Math.floor(v * BUCKETS));
        const path = paths[b];
        path.moveTo(x - arm, y);
        path.lineTo(x + arm, y);
        path.moveTo(x, y - arm);
        path.lineTo(x, y + arm);
      }
    }
    ctx.lineWidth = 1;
    for (let b = 0; b < BUCKETS; b++) {
      ctx.strokeStyle = `rgba(${env.rgb},${base + ((peak - base) * b) / (BUCKETS - 1)})`;
      ctx.stroke(paths[b]);
    }
  };
  return {
    reset(env) {
      gap = env.coarse || env.w < 640 ? 24 : 28;
    },
    frame: (env, t) => draw(env, t),
    still: (env) => draw(env, 0),
  };
}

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

/* ------------------------------------------------------------------ */
/* Radar: a rangefinder sweep from the bottom-left corner, with range     */
/* rings and targets that light up with their distance as it passes.      */
/* ------------------------------------------------------------------ */
function radarPainter(): Painter {
  type C = { r: number; a: number; lit: number; yd: number };
  let cx = 0;
  let cy = 0;
  let ring = 120; // px per 100 yd
  let maxR = 0;
  let contacts: C[] = [];
  let prevAngle = -Math.PI / 2;
  const A0 = -Math.PI / 2 + 0.02; // straight up
  const A1 = -0.02; // straight right
  const PERIOD = 7.5; // seconds per pass
  const angleAt = (t: number) => {
    const p = (t / PERIOD) % 2;
    const e = p < 1 ? p : 2 - p; // back and forth
    const s = e * e * (3 - 2 * e); // ease at the ends
    return A0 + (A1 - A0) * s;
  };
  const toYd = (r: number) => Math.round(((r / ring) * 100) / 5) * 5;
  const seed = () => {
    contacts = Array.from({ length: 16 }, () => {
      const r = ring * (1.2 + Math.random() * (maxR / ring - 1.6));
      return { r, a: A0 + Math.random() * (A1 - A0), lit: 0, yd: toYd(r) };
    });
  };
  const drawGrid = (env: Env) => {
    const { ctx } = env;
    ctx.lineWidth = 1;
    for (let r = ring, n = 1; r < maxR; r += ring, n++) {
      ctx.strokeStyle = `rgba(${env.line},${n % 5 === 0 ? 0.22 : 0.12})`;
      ctx.beginPath();
      ctx.arc(cx, cy, r, A0 - 0.05, A1 + 0.05);
      ctx.stroke();
      if (n % 2 === 0) {
        ctx.fillStyle = `rgba(${env.rgb},0.32)`;
        ctx.font = "600 11px Jura, sans-serif";
        ctx.fillText(`${n * 100} yd`, cx + Math.cos(-0.09) * r + 4, cy + Math.sin(-0.09) * r - 4);
      }
    }
    ctx.strokeStyle = `rgba(${env.line},0.08)`;
    ctx.beginPath();
    for (let k = 0; k <= 6; k++) {
      const a = A0 + ((A1 - A0) * k) / 6;
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
    }
    ctx.stroke();
  };
  const drawBeam = (env: Env, a: number, dir: number) => {
    const { ctx } = env;
    // Fading wedge trailing behind the beam.
    for (let i = 0; i < 14; i++) {
      const a2 = a - dir * i * 0.012;
      const a3 = a - dir * (i + 1) * 0.012;
      ctx.fillStyle = `rgba(${env.line},${0.075 * (1 - i / 14)})`;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, maxR, Math.min(a2, a3), Math.max(a2, a3));
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = `rgba(${env.line},0.55)`;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
    ctx.stroke();
  };
  const drawContact = (env: Env, x: number, y: number, lit: number, label: string) => {
    const { ctx } = env;
    ctx.fillStyle = `rgba(${env.signal},${0.25 * lit})`;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(${env.signal},${0.95 * lit})`;
    ctx.beginPath();
    ctx.arc(x, y, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(${env.rgb},${0.75 * lit})`;
    ctx.font = "700 11px Jura, sans-serif";
    ctx.fillText(label, x + 12, y + 4);
  };
  let mouseLit = 0;
  return {
    reset(env) {
      cx = env.w * 0.04;
      cy = env.h * 1.02;
      ring = Math.max(90, Math.min(140, env.w / 11));
      maxR = Math.hypot(env.w - cx, cy) + 20;
      seed();
    },
    frame(env, t, dt) {
      const { ctx } = env;
      ctx.clearRect(0, 0, env.w, env.h);
      const a = angleAt(t);
      const dir = Math.sign(a - prevAngle) || 1;
      drawGrid(env);
      drawBeam(env, a, dir);
      const lo = Math.min(prevAngle, a) - 0.004;
      const hi = Math.max(prevAngle, a) + 0.004;
      for (const c of contacts) {
        if (c.a >= lo && c.a <= hi) c.lit = 1;
        c.lit = Math.max(0, c.lit - dt / 3200);
        if (c.lit > 0) drawContact(env, cx + Math.cos(c.a) * c.r, cy + Math.sin(c.a) * c.r, c.lit, `${c.yd} yd`);
      }
      // The cursor is a target too: lit when the beam crosses it, labelled with its range.
      if (env.mouse.k > 0.2) {
        const ma = Math.atan2(env.mouse.y - cy, env.mouse.x - cx);
        if (ma >= lo && ma <= hi) mouseLit = 1;
        mouseLit = Math.max(0, mouseLit - dt / 3200);
        if (mouseLit > 0) drawContact(env, env.mouse.x, env.mouse.y, mouseLit, `${toYd(Math.hypot(env.mouse.x - cx, env.mouse.y - cy))} yd`);
      }
      // Occasionally move a faded target somewhere new.
      if (Math.random() < 0.01) {
        const c = contacts[Math.floor(Math.random() * contacts.length)];
        if (c.lit === 0) {
          c.r = ring * (1.2 + Math.random() * (maxR / ring - 1.6));
          c.a = A0 + Math.random() * (A1 - A0);
          c.yd = toYd(c.r);
        }
      }
      prevAngle = a;
    },
    still(env) {
      env.ctx.clearRect(0, 0, env.w, env.h);
      drawGrid(env);
      drawBeam(env, A0 + (A1 - A0) * 0.35, 1);
    },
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
 * Animated page background on a canvas fixed behind the content. Variants: grid (default, no pointer
 * interaction, 20 fps), wind, tracers, topo and radar (these react to the cursor; 30 fps, tracers and radar 60); pause while the tab is hidden, and show a
 * still frame for reduced motion.
 */
export function TopoBackground({ variant = pickBackgroundVariant() }: { variant?: BackgroundVariant }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const painter =
      variant === "arcs"
        ? arcsPainter()
        : variant === "mirage"
          ? miragePainter()
          : variant === "grid"
        ? gridPainter()
        : variant === "wind"
          ? windPainter()
          : variant === "tracers"
            ? tracerPainter()
            : variant === "radar"
              ? radarPainter()
              : topoPainter();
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

    const interval = variant === "tracers" || variant === "radar" ? 16 : variant === "grid" ? 50 : 33;
    const calm = CALM.includes(variant);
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
    const onScrollStill = () => painter.still(env);
    if (reduced) {
      painter.still(env);
      if (calm) window.addEventListener("scroll", onScrollStill, { passive: true });
    } else {
      if (!calm) {
        window.addEventListener("pointermove", onMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);
      }
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      themeObserver.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScrollStill);
    };
  }, [variant]);

  return <canvas ref={canvasRef} aria-hidden data-bg={variant} className="pointer-events-none fixed inset-0 -z-10 h-full w-full print:hidden" />;
}
