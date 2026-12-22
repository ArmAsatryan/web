/**
 * Page background: one still duplex reticle in hairlines, fixed behind the content. Nothing moves,
 * so it never competes with the text, and it costs phones nothing. The centre sits low and to the
 * right, away from headlines.
 */
export function TopoBackground() {
  // Centre of the reticle, in % of the viewport.
  const x = 80;
  const y = 62;
  const ticks = [1, 2, 3, 4, 5].flatMap((n) => [-n, n]);
  return (
    <svg aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-full w-full text-foreground print:hidden">
      {/* Fine crosshair */}
      <g stroke="currentColor" strokeWidth="1" opacity="0.09" shapeRendering="crispEdges">
        <line x1="0" x2="100%" y1={`${y}%`} y2={`${y}%`} />
        <line x1={`${x}%`} x2={`${x}%`} y1="0" y2="100%" />
      </g>
      {/* Hold marks, evenly spaced out from the centre */}
      <svg x={`${x}%`} y={`${y}%`} overflow="visible">
        <g stroke="currentColor" strokeWidth="1" opacity="0.16" shapeRendering="crispEdges">
          {ticks.map((n) => (
            <g key={n}>
              <line x1={n * 24} x2={n * 24} y1="-4" y2="4" />
              <line x1="-4" x2="4" y1={n * 24} y2={n * 24} />
            </g>
          ))}
        </g>
        <circle r="2.5" fill="hsl(var(--signal))" opacity="0.7" />
      </svg>
      {/* Heavier posts at the screen edges, as on a duplex reticle */}
      <g stroke="currentColor" strokeWidth="4" opacity="0.1">
        <line x1="0" x2="8%" y1={`${y}%`} y2={`${y}%`} />
        <line x1="96%" x2="100%" y1={`${y}%`} y2={`${y}%`} />
        <line x1={`${x}%`} x2={`${x}%`} y1="94%" y2="100%" />
      </g>
    </svg>
  );
}
