// Process timelines: the rail runs from the first number to the last and fills with amber as the
// page scrolls; a step lights up once the fill passes its number. The fill follows the scroll
// with a little easing, and the loop only runs while the timeline is on screen.

export function mountTimelines() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-timeline]').forEach((timeline) => {
    if (timeline.dataset.mounted) return;
    timeline.dataset.mounted = '1';
    const rail = timeline.querySelector<HTMLElement>('.timeline__rail');
    const fill = timeline.querySelector<HTMLElement>('.timeline__fill');
    const steps = [...timeline.querySelectorAll<HTMLElement>('[data-step]')];
    const nums = steps.map((step) => step.querySelector<HTMLElement>('.timeline__num'));
    if (!rail || !fill || nums.some((n) => !n) || !steps.length) return;

    const centre = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return r.top + r.height / 2;
    };
    // The rail spans from the middle of the first number to the middle of the last.
    const place = () => {
      const top = timeline.getBoundingClientRect().top;
      const a = centre(nums[0]!) - top;
      const b = centre(nums[nums.length - 1]!) - top;
      rail.style.top = `${a}px`;
      rail.style.bottom = 'auto';
      rail.style.height = `${Math.max(0, b - a)}px`;
    };

    let target = 0;
    let shown = 0;
    let raf = 0;
    let onScreen = false;
    const anchor = () => window.innerHeight * 0.6;
    const measure = () => {
      const r = rail.getBoundingClientRect();
      const line = anchor();
      target = r.height > 0 ? Math.min(1, Math.max(0, (line - r.top) / r.height)) : 1;
      steps.forEach((step, i) => step.classList.toggle('is-on', centre(nums[i]!) <= line + 1));
    };
    const draw = () => {
      shown += (target - shown) * 0.16;
      if (Math.abs(target - shown) < 0.0005) shown = target;
      fill.style.setProperty('--fill', shown.toFixed(4));
      raf = shown === target ? 0 : requestAnimationFrame(draw);
    };
    const kick = () => {
      measure();
      if (!raf) raf = requestAnimationFrame(draw);
    };

    place();
    measure();
    shown = target;
    fill.style.setProperty('--fill', String(shown));
    timeline.classList.add('is-ready');

    new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) kick();
      },
      { rootMargin: '25% 0px' },
    ).observe(timeline);
    window.addEventListener('scroll', () => onScreen && kick(), { passive: true });
    new ResizeObserver(() => {
      place();
      kick();
    }).observe(timeline);
  });
}
