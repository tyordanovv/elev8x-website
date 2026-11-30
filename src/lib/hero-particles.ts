// The home hero: the Elev8x mark drawn with particles on a canvas.
//
// What it shows: grey points (the daily routine work) drift around the 8. One at a
// time they are pulled into the 8, run through it as a bright pulse and leave on
// the right as a green point (the work done). On load the 8 assembles out of the
// scattered points along its own stroke. Scrolling turns the 8 into ∞ (it keeps
// running), the cursor tilts it in 3D and pushes points away, a click scatters it.
//
// Plain Canvas 2D, no libraries. Stops when the hero is off screen or the tab is
// hidden, and draws one still frame when the visitor prefers reduced motion.

// The mark from public/assets/elev8x-mark.svg. Translating by MARK_SHIFT puts it
// in a 0..MARK_W × 0..MARK_H box.
const MARK_D =
  'M500.85,366.53a52.22,52.22,0,0,1-52.16-52.15c0-10.89,5.22-22.19,15.91-34.35q3.09-3.51,6.78-7.12c.74-.72,1.47-1.42,2.2-2.1a175.46,175.46,0,0,1,17.5-14.4l9.77-6.85c1.71-1.48,3.52-3.12,5.33-4.87q2.31-2.24,4.12-4.22c6.81-7.43,8.59-12,8.66-13.23a18.11,18.11,0,0,0-36.22,0c.06,1.26,1.83,5.81,8.66,13.25l-7.7,5.4a188.72,188.72,0,0,0-19.1,15.72c-10.69-12.16-15.91-23.46-15.91-34.35a52.16,52.16,0,0,1,104.31,0c0,10.89-5.22,22.19-15.91,34.35-2.05,2.34-4.32,4.71-6.78,7.12-.73.71-1.47,1.42-2.2,2.1a174.18,174.18,0,0,1-17.5,14.4l-9.76,6.85c-1.81,1.56-3.72,3.29-5.62,5.15-1.42,1.39-2.7,2.71-3.83,3.94-6.83,7.44-8.6,12-8.66,13.25a18.11,18.11,0,0,0,36.22,0c-.07-1.25-1.85-5.8-8.66-13.23l7.7-5.4A190.88,190.88,0,0,0,537.09,280C547.78,292.19,553,303.49,553,314.38A52.21,52.21,0,0,1,500.85,366.53Z';
const MARK_SHIFT = { x: -448.69, y: -175.09 };
const MARK_W = 104.31;
const MARK_H = 191.44;

// Centre line of the stroke, in the same box: from the open end of the top loop,
// round the top loop, down the diagonal, round the bottom loop to its open end.
function centreLine(): { x: number; y: number }[] {
  const r = 35.1;
  const top = { x: 52.155, y: 52.16 };
  const bottom = { x: 52.155, y: 139.29 };
  const pts: { x: number; y: number }[] = [];
  const arc = (c: { x: number; y: number }, from: number, to: number) => {
    const steps = Math.ceil((((Math.abs(to - from) * Math.PI) / 180) * r) / 1.5);
    for (let i = 0; i <= steps; i++) {
      const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
      pts.push({ x: c.x + r * Math.cos(a), y: c.y + r * Math.sin(a) });
    }
  };
  arc(top, 140, 405);
  const a = pts[pts.length - 1];
  const b = { x: bottom.x + r * Math.cos((-135 * Math.PI) / 180), y: bottom.y + r * Math.sin((-135 * Math.PI) / 180) };
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 1.5);
  for (let i = 1; i < n; i++) pts.push({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n });
  arc(bottom, -135, -400);
  return pts;
}

type Rgb = [number, number, number];
const GREY: Rgb = [176, 167, 158];
const BLUE: Rgb = [111, 134, 214];
const LIGHT: Rgb = [253, 200, 112];
const DEEP: Rgb = [238, 134, 8];
const GREEN: Rgb = [46, 158, 91];
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: Rgb, alpha = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha})`;
const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

interface Dot {
  hx: number; // home, relative to the mark centre (px)
  hy: number;
  hz: number; // depth: the middle of the stroke stands out, the edges sit back
  depth: number; // 0..1, used for shading
  phase: number; // 0..1 along the stroke
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  delay: number; // seconds before it heads home on load
  settle: number; // 0 = scattered and grey, 1 = in place and amber
  k: number; // perspective scale of its home this frame
}

interface Drifter {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: Rgb;
  seed: number;
  alpha: number;
  pulled: boolean;
}

interface Leaver {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export function mountHeroParticles(host: HTMLElement) {
  const canvas = host.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  host.classList.add('is-live');

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = host.closest<HTMLElement>('.hero') ?? host;
  const line = centreLine();
  const lineLen = line.length - 1;

  let W = 0;
  let H = 0;
  let cx = 0;
  let cy = 0;
  let gap = 6;
  let dots: Dot[] = [];
  let drifters: Drifter[] = [];
  let leavers: Leaver[] = [];
  let pulses: number[] = [];
  let started = 0;
  let nextPull = 1.6;
  let loose = 0; // 1 right after a click: weak pull home, so the 8 flies apart

  // Pointer and scroll state, smoothed every frame.
  const pointer = { x: 0, y: 0, inside: false, nx: 0, ny: 0 };
  let tiltX = 0;
  let tiltY = 0;
  let turn = 0;

  // Find each point of the mark: draw it once off screen and read the pixels.
  function build() {
    const box = host.getBoundingClientRect();
    W = Math.max(1, Math.round(box.width));
    H = Math.max(1, Math.round(box.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas!.width = Math.round(W * dpr);
    canvas!.height = Math.round(H * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    cx = W / 2;
    cy = H / 2;
    const markH = H * 0.74;
    const scale = markH / MARK_H;
    const markW = MARK_W * scale;
    gap = clamp(H / 64, 4.4, 7.2);

    const off = document.createElement('canvas');
    off.width = Math.ceil(markW) + 2;
    off.height = Math.ceil(markH) + 2;
    const o = off.getContext('2d', { willReadFrequently: true })!;
    o.setTransform(scale, 0, 0, scale, 1, 1);
    o.translate(MARK_SHIFT.x, MARK_SHIFT.y);
    o.fill(new Path2D(MARK_D));
    const px = o.getImageData(0, 0, off.width, off.height).data;
    const inside = (x: number, y: number) => {
      const ix = Math.round(x);
      const iy = Math.round(y);
      if (ix < 0 || iy < 0 || ix >= off.width || iy >= off.height) return false;
      return px[(iy * off.width + ix) * 4 + 3] > 120;
    };

    const halfBand = 17 * scale;
    const lift = Math.min(28, halfBand * 0.9);
    const old = dots;
    dots = [];
    let row = 0;
    for (let y = gap / 2; y < off.height; y += gap * 0.866, row++) {
      for (let x = (row % 2 ? gap / 2 : 0) + gap / 4; x < off.width; x += gap) {
        const jx = x + (Math.random() - 0.5) * gap * 0.35;
        const jy = y + (Math.random() - 0.5) * gap * 0.35;
        if (!inside(jx, jy)) continue;
        // Nearest point on the centre line gives the position along the stroke and the depth.
        const mx = (jx - 1) / scale;
        const my = (jy - 1) / scale;
        let best = 0;
        let bestD = Infinity;
        for (let i = 0; i < line.length; i += 2) {
          const d = (line[i].x - mx) ** 2 + (line[i].y - my) ** 2;
          if (d < bestD) {
            bestD = d;
            best = i;
          }
        }
        const t = clamp((Math.sqrt(bestD) * scale) / halfBand, 0, 1);
        const depth = 1 - t * t;
        const phase = best / lineLen;
        dots.push({
          hx: jx - 1 - markW / 2,
          hy: jy - 1 - markH / 2,
          hz: lift * (depth - 0.45),
          depth,
          phase,
          ...cloud(),
          vx: (Math.random() - 0.5) * 0.6,
          vy: (Math.random() - 0.5) * 0.6,
          r: gap * (0.26 + depth * 0.16) * (0.85 + Math.random() * 0.3),
          delay: 0.2 + phase * 1.3 + Math.random() * 0.25,
          settle: 0,
          k: 1,
        });
      }
    }
    // On a resize keep the picture formed instead of replaying the intro.
    if (old.length || still) for (const d of dots) settleNow(d);

    const want = Math.round((W * H) / 3000);
    drifters = Array.from({ length: want }, () => newDrifter(true));
    leavers = [];
    pulses = [];
  }

  // A random spot in a soft round cloud around the centre, denser in the middle.
  function cloud() {
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * 0.5;
    return { x: cx + Math.cos(a) * r * W * 0.98, y: cy + Math.sin(a) * r * H * 0.98 };
  }

  function settleNow(d: Dot) {
    const p = project(d);
    d.x = p.x;
    d.y = p.y;
    d.vx = d.vy = 0;
    d.settle = 1;
    d.delay = 0;
  }

  function newDrifter(anywhere: boolean): Drifter {
    const blue = Math.random() < 0.3;
    const x = anywhere ? Math.random() * W * 0.62 : -10;
    const y = anywhere ? Math.random() * H : H * (0.1 + Math.random() * 0.8);
    return {
      x,
      y,
      vx: anywhere ? 0 : 0.4 + Math.random() * 0.4,
      vy: 0,
      r: gap * (0.2 + Math.random() * 0.22),
      color: blue ? BLUE : GREY,
      seed: Math.random() * 1000,
      alpha: anywhere ? 0.85 : 0,
      pulled: false,
    };
  }

  // Home of a point on screen: turned towards ∞ by scrolling, tilted by the cursor.
  const cache = { cosT: 1, sinT: 0, cosY: 1, sinY: 0, cosX: 1, sinX: 0 };
  function project(d: { hx: number; hy: number; hz: number }) {
    const rx = d.hx * cache.cosT - d.hy * cache.sinT;
    const ry = d.hx * cache.sinT + d.hy * cache.cosT;
    const x1 = rx * cache.cosY + d.hz * cache.sinY;
    const z1 = -rx * cache.sinY + d.hz * cache.cosY;
    const y2 = ry * cache.cosX - z1 * cache.sinX;
    const z2 = ry * cache.sinX + z1 * cache.cosX;
    const k = 640 / (640 - z2);
    return { x: cx + x1 * k, y: cy + y2 * k, k };
  }

  // A point on the centre line, on screen.
  function onLine(u: number) {
    const p = line[Math.round(clamp(u, 0, 1) * lineLen)];
    const markH = H * 0.74;
    const scale = markH / MARK_H;
    return project({ hx: p.x * scale - (MARK_W * scale) / 2, hy: p.y * scale - markH / 2, hz: 10 });
  }

  function step(dt: number, time: number) {
    // Scroll: 0 while the picture sits in the lower part of the screen, 1 once it has moved to the top.
    const box = host.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const byPlace = (vh * 0.55 - (box.top + box.height / 2)) / (vh * 0.4);
    const byScroll = (window.scrollY || 0) / (vh * 0.45);
    const progress = clamp(Math.min(byPlace, byScroll), 0, 1);
    turn += (ease(progress) - turn) * Math.min(1, dt * 5);
    const angle = -turn * (Math.PI / 2);

    // Cursor: tilt towards it, ease back to a slow sway when it leaves.
    const sway = time * 0.35;
    const aimY = pointer.inside ? pointer.nx * 0.36 : Math.sin(sway) * 0.16;
    const aimX = pointer.inside ? -pointer.ny * 0.26 : Math.cos(sway * 0.8) * 0.1;
    tiltY += (aimY - tiltY) * Math.min(1, dt * 4);
    tiltX += (aimX - tiltX) * Math.min(1, dt * 4);
    cache.cosT = Math.cos(angle);
    cache.sinT = Math.sin(angle);
    cache.cosY = Math.cos(tiltY);
    cache.sinY = Math.sin(tiltY);
    cache.cosX = Math.cos(tiltX);
    cache.sinX = Math.sin(tiltX);

    const age = (time - started) / 1000;
    loose = Math.max(0, loose - dt * 1.4);
    const f = dt * 60;
    const reach = gap * 15;
    const push = gap * 0.85;

    // Pulses: one per piece of work, running from the open end of the top loop to the other.
    for (let i = pulses.length - 1; i >= 0; i--) {
      pulses[i] += dt / 1.5;
      if (pulses[i] >= 1) {
        pulses.splice(i, 1);
        const end = onLine(1);
        leavers.push({ x: end.x, y: end.y, vx: 2.2, vy: -0.4, life: 1 });
      }
    }

    for (const d of dots) {
      const home = project(d);
      if (age > d.delay) {
        const pull = Math.min(1, (age - d.delay) * 1.4) * 0.065 * (1 - loose * 0.92);
        d.vx += (home.x - d.x) * pull * f;
        d.vy += (home.y - d.y) * pull * f;
      } else {
        d.vx += Math.sin(time * 0.001 + d.phase * 40) * 0.02 * f;
        d.vy += Math.cos(time * 0.0013 + d.phase * 30) * 0.02 * f;
      }
      if (pointer.inside) {
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < reach * reach && dist2 > 0.01) {
          const dist = Math.sqrt(dist2);
          const s = (1 - dist / reach) ** 2 * push * f;
          d.vx += (dx / dist) * s;
          d.vy += (dy / dist) * s;
        }
      }
      const damp = Math.pow(0.8 + loose * 0.13, f);
      d.vx *= damp;
      d.vy *= damp;
      d.x += d.vx * f;
      d.y += d.vy * f;
      const off = Math.hypot(home.x - d.x, home.y - d.y);
      const target = clamp(1 - off / (gap * 9), 0, 1);
      d.settle += (target - d.settle) * Math.min(1, dt * 6);
      d.k = home.k;
    }

    // Grey work drifting about; every so often one is pulled into the 8.
    const start = onLine(0);
    if (age > nextPull) {
      nextPull = age + 0.9 + Math.random() * 1.1;
      const free = drifters.filter((p) => !p.pulled && p.x < cx - gap * 6 && p.alpha > 0.6);
      if (free.length) free[(Math.random() * free.length) | 0].pulled = true;
    }
    for (let i = drifters.length - 1; i >= 0; i--) {
      const p = drifters[i];
      p.alpha = Math.min(0.85, p.alpha + dt * 0.8);
      if (p.pulled) {
        const dx = start.x - p.x;
        const dy = start.y - p.y;
        const dist = Math.hypot(dx, dy);
        p.vx = p.vx * Math.pow(0.9, f) + (dx / (dist + 1)) * 0.32 * f;
        p.vy = p.vy * Math.pow(0.9, f) + (dy / (dist + 1)) * 0.32 * f;
        if (dist < gap * 1.5) {
          pulses.push(0);
          drifters[i] = newDrifter(false);
          continue;
        }
      } else {
        p.vx += (Math.sin(time * 0.0004 + p.seed) * 0.006 - (p.x > W * 0.66 ? 0.01 : 0)) * f;
        p.vy += Math.cos(time * 0.00035 + p.seed * 1.3) * 0.006 * f;
        if (pointer.inside) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < reach && dist > 0.1) {
            const s = (1 - dist / reach) ** 2 * push * 0.8 * f;
            p.vx += (dx / dist) * s;
            p.vy += (dy / dist) * s;
          }
        }
        p.vx *= Math.pow(0.96, f);
        p.vy *= Math.pow(0.96, f);
        if (p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) {
          drifters[i] = newDrifter(false);
          continue;
        }
      }
      p.x += p.vx * f;
      p.y += p.vy * f;
    }

    // Finished work leaving to the right.
    for (let i = leavers.length - 1; i >= 0; i--) {
      const l = leavers[i];
      l.vx = Math.min(l.vx + 0.06 * f, 4.2);
      l.vy *= Math.pow(0.94, f);
      l.x += l.vx * f;
      l.y += l.vy * f;
      if (l.x > W - 40) l.life -= dt * 2.5;
      if (l.life <= 0 || l.x > W + 10) leavers.splice(i, 1);
    }
  }

  // Points fade out near the edges of the canvas instead of being cut off.
  const edge = (x: number, y: number) => clamp(Math.min(x, W - x, y, H - y) / (gap * 4), 0, 1);

  function draw() {
    ctx!.clearRect(0, 0, W, H);

    for (const p of drifters) {
      const a = p.alpha * (p.pulled ? 1 : 0.75) * edge(p.x, p.y);
      if (a < 0.02) continue;
      ctx!.fillStyle = css(p.color, a);
      ctx!.beginPath();
      ctx!.arc(p.x, p.y, p.pulled ? p.r * 1.25 : p.r, 0, Math.PI * 2);
      ctx!.fill();
    }

    for (const l of leavers) {
      for (let t = 4; t >= 0; t--) {
        ctx!.fillStyle = css(GREEN, l.life * edge(l.x, l.y) * (t === 0 ? 1 : 0.16 * (5 - t) * 0.5));
        ctx!.beginPath();
        ctx!.arc(l.x - l.vx * t * 2.4, l.y - l.vy * t * 2.4, gap * (t === 0 ? 0.75 : 0.6 - t * 0.08), 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    for (const d of dots) {
      let heat = 0;
      let at = 0;
      for (const u of pulses) {
        const along = (d.phase - u) * lineLen;
        if (along > -46 && along < 16) {
          const h = Math.exp(-((along / (along < 0 ? 18 : 6)) ** 2));
          if (h > heat) {
            heat = h;
            at = u;
          }
        }
      }
      const base = mix(LIGHT, DEEP, d.depth);
      const color = heat > 0.08 ? mix(base, mix(BLUE, GREEN, clamp(at * 1.2 - 0.1, 0, 1)), clamp((heat - 0.08) / 0.5, 0, 1)) : base;
      const shown = d.settle < 0.999 ? mix(GREY, color, d.settle) : color;
      const a = (0.55 + 0.45 * Math.max(d.settle, 0.4)) * edge(d.x, d.y);
      if (a < 0.02) continue;
      ctx!.fillStyle = css(shown, a);
      ctx!.beginPath();
      ctx!.arc(d.x, d.y, d.r * d.k * (1 + heat * 0.55), 0, Math.PI * 2);
      ctx!.fill();
    }
  }

  // Loop, only while the hero is on screen and the tab is visible.
  let raf = 0;
  let last = 0;
  let visible = true;
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    step(dt, now);
    draw();
    raf = requestAnimationFrame(frame);
  };
  const run = () => {
    if (raf || still || !visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const halt = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };

  build();
  started = performance.now();
  if (still) {
    step(0, started);
    draw();
  } else {
    run();
  }

  new ResizeObserver(() => {
    const box = host.getBoundingClientRect();
    if (Math.round(box.width) === W && Math.round(box.height) === H) return;
    build();
    if (still) {
      step(0, performance.now());
      draw();
    }
  }).observe(host);

  if (still) return;

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visible ? run() : halt();
  }).observe(host);
  document.addEventListener('visibilitychange', () => (document.hidden ? halt() : run()));

  // The cursor anywhere in the hero tilts the 8; close to it, it pushes points away.
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const track = (e: PointerEvent) => {
    const box = canvas!.getBoundingClientRect();
    pointer.x = e.clientX - box.left;
    pointer.y = e.clientY - box.top;
    pointer.nx = clamp((pointer.x - box.width / 2) / (box.width / 2), -1, 1);
    pointer.ny = clamp((pointer.y - box.height / 2) / (box.height / 2), -1, 1);
    pointer.inside = true;
    if (fine) {
      const h = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', `${e.clientX - h.left}px`);
      hero.style.setProperty('--my', `${e.clientY - h.top}px`);
      hero.classList.add('is-lit');
    }
  };
  hero.addEventListener('pointermove', track, { passive: true });
  hero.addEventListener('pointerdown', track, { passive: true });
  const leave = () => {
    pointer.inside = false;
    hero.classList.remove('is-lit');
  };
  hero.addEventListener('pointerleave', leave);
  hero.addEventListener('pointercancel', leave);

  // A click or tap on the picture scatters the 8; it pulls itself back together.
  host.addEventListener('click', (e) => {
    const box = canvas!.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    for (const d of dots) {
      const dx = d.x - x;
      const dy = d.y - y;
      const dist = Math.hypot(dx, dy) + 0.1;
      const s = 9 * Math.exp(-dist / (gap * 30)) * (0.5 + Math.random());
      d.vx += (dx / dist) * s;
      d.vy += (dy / dist) * s;
    }
    loose = 1;
    pulses.push(0);
  });
}
