// The results board on the home page: the rows are tabs, the case shows beside them.
// Showing a case runs its steps once: a dot travels along them and the last one turns green.

export function mountResults() {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll<HTMLElement>('[data-results]').forEach((root) => {
    if (root.dataset.mounted) return;
    root.dataset.mounted = '1';
    const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls') ?? ''));
    let timers: number[] = [];

    const run = (panel: HTMLElement | null) => {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
      const track = panel?.querySelector<HTMLElement>('[data-track]');
      if (!track) return;
      const steps = [...track.querySelectorAll('li')];
      track.classList.remove('is-running', 'is-done');
      steps.forEach((li) => li.classList.remove('is-passed'));
      if (still) {
        steps.forEach((li) => li.classList.add('is-passed'));
        track.classList.add('is-done');
        return;
      }
      void track.offsetWidth; // restart the dot's animation
      track.classList.add('is-running');
      const span = 1800;
      steps.forEach((li, i) =>
        timers.push(window.setTimeout(() => li.classList.add('is-passed'), 80 + (span * 0.82 * i) / Math.max(1, steps.length - 1))),
      );
      timers.push(window.setTimeout(() => track.classList.add('is-done'), span * 0.88));
    };

    const select = (i: number, focus = false) => {
      tabs.forEach((tab, j) => {
        tab.setAttribute('aria-selected', String(i === j));
        tab.tabIndex = i === j ? 0 : -1;
      });
      panels.forEach((panel, j) => {
        if (!panel) return;
        panel.hidden = i !== j;
        panel.classList.toggle('is-in', i === j);
      });
      if (focus) tabs[i].focus();
      tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
      run(panels[i]);
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', (e) => {
        const n = tabs.length;
        const next = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1 + n, ArrowLeft: i - 1 + n, Home: 0, End: n - 1 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        select(next % n, true);
      });
    });

    panels.forEach((panel, j) => {
      if (panel) panel.hidden = j !== 0;
    });
    root.classList.add('is-ready');

    // The first case runs once, when the board comes into view.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        run(panels[Math.max(0, tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'))]);
      },
      { threshold: 0.35 },
    );
    io.observe(root);
  });
}
