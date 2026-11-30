// Draws the connector lines of the "How it works" diagrams.
// The boxes are ordinary HTML laid out by CSS grid; this script measures where they ended up
// and draws orthogonal SVG lines between them, with small dots moving along each line.
// Wide screens use the diagram's own grid; narrow screens stack the boxes, so each edge can say
// which sides it leaves and enters in either layout, or that it only exists in one of them.

type Side = 'l' | 'r' | 't' | 'b';
type Tone = 'flow' | 'done' | 'team' | 'info';

export interface Edge {
  from: string;
  to: string;
  /** Sides on the wide layout; default right → left. */
  ws?: [Side, Side];
  /** Sides on the narrow (stacked) layout; default bottom → top. */
  ns?: [Side, Side];
  tone?: Tone;
  /** Draw the edge only in this layout. */
  only?: 'wide' | 'narrow';
  /** Where along the main direction the line bends, 0–1 (default 0.5). */
  bend?: number;
  /** Moving dot on this edge (default true). */
  dot?: boolean;
}

const SVG = 'http://www.w3.org/2000/svg';
const TONES: Tone[] = ['flow', 'done', 'team', 'info'];
const GAP = 3; // keep the arrow tip just off the box border

function point(r: DOMRect, base: DOMRect, side: Side): [number, number] {
  const x = r.left - base.left;
  const y = r.top - base.top;
  if (side === 'l') return [x, y + r.height / 2];
  if (side === 'r') return [x + r.width, y + r.height / 2];
  if (side === 't') return [x + r.width / 2, y];
  return [x + r.width / 2, y + r.height];
}

/** Orthogonal route between two sides, as a list of points. */
function route(a: [number, number], b: [number, number], fs: Side, ts: Side, bend: number): [number, number][] {
  const horizontal = (s: Side) => s === 'l' || s === 'r';
  const [ax, ay] = a;
  let [bx, by] = b;
  // Pull the end point back so the arrow head sits outside the target's border.
  if (ts === 'l') bx -= GAP;
  if (ts === 'r') bx += GAP;
  if (ts === 't') by -= GAP;
  if (ts === 'b') by += GAP;

  if (horizontal(fs) && horizontal(ts)) {
    if (Math.abs(ay - by) < 1) return [[ax, ay], [bx, ay]];
    const mx = ax + (bx - ax) * bend;
    return [[ax, ay], [mx, ay], [mx, by], [bx, by]];
  }
  if (!horizontal(fs) && !horizontal(ts)) {
    if (Math.abs(ax - bx) < 1) return [[ax, ay], [ax, by]];
    const my = ay + (by - ay) * bend;
    return [[ax, ay], [ax, my], [bx, my], [bx, by]];
  }
  // One horizontal, one vertical side: a single corner.
  return horizontal(fs) ? [[ax, ay], [bx, ay], [bx, by]] : [[ax, ay], [ax, by], [bx, by]];
}

/** SVG path through the points, with rounded corners. */
function pathOf(pts: [number, number][], radius = 10): string {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [cx, cy] = pts[i];
    const [nx, ny] = pts[i + 1];
    const r = Math.min(radius, Math.hypot(cx - px, cy - py) / 2, Math.hypot(nx - cx, ny - cy) / 2);
    const inx = cx - Math.sign(cx - px) * r;
    const iny = cy - Math.sign(cy - py) * r;
    const outx = cx + Math.sign(nx - cx) * r;
    const outy = cy + Math.sign(ny - cy) * r;
    d += ` L${inx.toFixed(1)} ${iny.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${outx.toFixed(1)} ${outy.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  return d + ` L${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
}

function length(pts: [number, number][]): number {
  let n = 0;
  for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return n;
}

function el<K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string>): SVGElementTagNameMap[K] {
  const e = document.createElementNS(SVG, name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

function markers(svg: SVGSVGElement, uid: string) {
  const defs = el('defs', {});
  for (const tone of TONES) {
    const m = el('marker', {
      id: `${uid}-${tone}`,
      viewBox: '0 0 10 10',
      refX: '8',
      refY: '5',
      markerWidth: '7',
      markerHeight: '7',
      orient: 'auto-start-reverse',
    });
    m.appendChild(el('path', { d: 'M0 0 L10 5 L0 10 z', class: `dg__head dg__head--${tone}` }));
    defs.appendChild(m);
  }
  svg.appendChild(defs);
}

let counter = 0;

function mount(root: HTMLElement) {
  if (root.dataset.dgMounted) return;
  root.dataset.dgMounted = '1';
  const edges: Edge[] = JSON.parse(root.dataset.edges || '[]');
  const uid = `dg${++counter}`;
  const svg = el('svg', { class: 'dg__wires', 'aria-hidden': 'true', focusable: 'false' });
  root.prepend(svg);
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const draw = () => {
    const base = root.getBoundingClientRect();
    if (base.width === 0) return;
    const wide = getComputedStyle(root).getPropertyValue('--dg-mode').trim() === 'wide';
    svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 ${base.width.toFixed(0)} ${base.height.toFixed(0)}`);
    svg.setAttribute('width', base.width.toFixed(0));
    svg.setAttribute('height', base.height.toFixed(0));
    markers(svg, uid);
    let i = 0;
    for (const e of edges) {
      if (e.only === 'wide' && !wide) continue;
      if (e.only === 'narrow' && wide) continue;
      const a = root.querySelector<HTMLElement>(`[data-n="${e.from}"]`);
      const b = root.querySelector<HTMLElement>(`[data-n="${e.to}"]`);
      if (!a || !b) continue;
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      if (!ra.width || !rb.width) continue; // hidden in this layout
      const [fs, ts] = wide ? (e.ws ?? ['r', 'l']) : (e.ns ?? ['b', 't']);
      const pts = route(point(ra, base, fs), point(rb, base, ts), fs, ts, e.bend ?? 0.5);
      const tone = e.tone ?? 'flow';
      const d = pathOf(pts);
      svg.appendChild(el('path', { d, class: `dg__wire dg__wire--${tone}`, 'marker-end': `url(#${uid}-${tone})` }));
      if (e.dot !== false && !still.matches) {
        const len = length(pts);
        const dur = Math.max(1.4, len / 70);
        const begin = `-${((i * 0.73) % dur).toFixed(2)}s`;
        const dot = el('circle', { r: '3.5', class: `dg__dot dg__dot--${tone}` });
        dot.appendChild(el('animateMotion', { dur: `${dur.toFixed(2)}s`, repeatCount: 'indefinite', begin, path: d }));
        dot.appendChild(
          el('animate', {
            attributeName: 'opacity',
            values: '0;1;1;0',
            keyTimes: '0;0.12;0.85;1',
            dur: `${dur.toFixed(2)}s`,
            repeatCount: 'indefinite',
            begin,
          }),
        );
        svg.appendChild(dot);
      }
      i++;
    }
  };

  let frame = 0;
  const schedule = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  };
  new ResizeObserver(schedule).observe(root);
  document.fonts?.ready.then(schedule);
  still.addEventListener?.('change', schedule);

  // Dots only move while the diagram is on screen.
  new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) svg.unpauseAnimations();
      else svg.pauseAnimations();
    },
    { rootMargin: '120px' },
  ).observe(root);
  schedule();
}

export function mountDiagrams() {
  document.querySelectorAll<HTMLElement>('[data-dg]').forEach(mount);
}
