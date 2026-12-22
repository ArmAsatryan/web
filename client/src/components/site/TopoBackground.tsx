import { useEffect, useRef } from "react";

/**
 * Page background: a slowly drifting topographic contour map, drawn on a canvas fixed behind the
 * content. Contours bend around the mouse. Every fifth level is an index contour, drawn stronger.
 * About 30 fps, paused while the tab is hidden; one still frame for reduced motion.
 */
export function TopoBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    const CELL = coarse ? 20 : 15; // css px per grid cell
    const LEVELS = 14;
    let w = 0;
    let h = 0;
    let cols = 0;
    let rows = 0;
    let dpr = 1;
    let field = new Float32Array(0);
    let color = "0,0,0";
    let alpha = 0.1;

    const readColor = () => {
      const dark = document.documentElement.classList.contains("dark");
      const fg = getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim();
      // --foreground is "H S% L%"; draw lines in that hue.
      const probe = document.createElement("span");
      probe.style.color = `hsl(${fg.replace(/ /g, ", ")})`;
      document.body.appendChild(probe);
      const rgb = getComputedStyle(probe).color.match(/\d+/g) ?? ["0", "0", "0"];
      probe.remove();
      color = `${rgb[0]},${rgb[1]},${rgb[2]}`;
      alpha = dark ? 0.09 : 0.11;
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      cols = Math.ceil(w / CELL) + 1;
      rows = Math.ceil(h / CELL) + 1;
      field = new Float32Array(cols * rows);
    };

    // Mouse influence (smoothed), in css px.
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, k: 0, tk: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
      mouse.tk = 1;
    };
    const onLeave = () => (mouse.tk = 0);

    const sample = (x: number, y: number, t: number, sy: number) => {
      // Smooth pseudo-terrain: a few rotated sine waves, scrolled with the page so the map feels fixed to it.
      const X = x * 0.0042;
      const Y = (y + sy * 0.35) * 0.0042;
      let v =
        Math.sin(X * 1.7 + t * 0.07) * Math.cos(Y * 1.3 - t * 0.05) +
        0.6 * Math.sin((X + Y) * 2.3 - t * 0.04) +
        0.45 * Math.cos(X * 3.1 - Y * 2.2 + t * 0.06) +
        0.25 * Math.sin(X * 5.3 + Y * 4.1 + t * 0.09);
      if (mouse.k > 0.001) {
        const dx = x - mouse.x;
        const dy = y - mouse.y;
        v += 1.15 * mouse.k * Math.exp(-(dx * dx + dy * dy) / (2 * 150 * 150));
      }
      return v;
    };

    const draw = (t: number) => {
      const sy = window.scrollY;
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;
      mouse.k += (mouse.tk - mouse.k) * 0.06;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) field[j * cols + i] = sample(i * CELL, j * CELL, t, sy);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const min = -2.3;
      const step = 4.6 / LEVELS;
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
            const x0 = i * CELL;
            const y0 = j * CELL;
            // Edge crossing points by linear interpolation.
            const top = () => [x0 + CELL * ((iso - a) / (b - a)), y0] as const;
            const right = () => [x0 + CELL, y0 + CELL * ((iso - b) / (c - b))] as const;
            const bottom = () => [x0 + CELL * ((iso - d) / (c - d)), y0 + CELL] as const;
            const left = () => [x0, y0 + CELL * ((iso - a) / (d - a))] as const;
            const seg = (p: readonly [number, number], q: readonly [number, number]) => {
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
        ctx.strokeStyle = `rgba(${color},${index ? alpha * 2.1 : alpha})`;
        ctx.lineWidth = index ? 1.25 : 0.9;
        ctx.stroke();
      }
    };

    readColor();
    resize();
    const themeObserver = new MutationObserver(readColor);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    let raf = 0;
    let last = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 33) return; // ~30 fps
      last = now;
      draw((now - t0) / 1000);
    };

    const onResize = () => {
      resize();
      if (reduced) draw(0);
    };
    const onVisibility = () => {
      if (reduced) return;
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(loop);
    };
    const onScroll = () => reduced && draw(0);

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (reduced) {
      draw(0);
      window.addEventListener("scroll", onScroll, { passive: true });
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
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-full w-full print:hidden" />;
}
