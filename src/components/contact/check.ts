// Browser logic for the contact page card: path choice, the 7-question automation check,
// the result with its estimates, and the two forms (plan request, direct message).
// Answers stay in the browser until the visitor sends a form.
import type { CheckCopy, model as Model } from './check-data';

type Step = 'start' | 'industry' | 'size' | 'tasks' | 'hours' | 'data' | 'flow' | 'goal' | 'analysing' | 'result' | 'message' | 'sent';
type Kind = 'lead' | 'message';

interface Data {
  lang: 'en' | 'de' | 'bg';
  htmlLang: string;
  email: string;
  formId: string;
  pageUrl: string;
  shareUrl: string;
  questions: Step[];
  model: typeof Model;
  copy: Pick<CheckCopy, 'nav' | 'tasks' | 'result' | 'lead' | 'sent'> & {
    q: { industry: Record<string, string>; size: Record<string, string>; hours: Record<string, string> };
  };
  en: Record<'industry' | 'size' | 'tasks' | 'hours' | 'data' | 'flow' | 'goal' | 'timing' | 'archetypes', Record<string, string>>;
  cases: Record<string, { title: string; path: string; value: string; label: string }>;
  pages: Record<string, { title: string; path: string }>;
  casesHub: string;
}

interface Answers {
  industry: string;
  size: string;
  tasks: string[];
  other: string;
  hours: string;
  data: string[];
  flow: string;
  goal: string;
}

const STORE = 'elev8x-check';
const ENDPOINT = 'https://formspree.io/f/';
const LANG_NAME = { en: 'English', de: 'German', bg: 'Bulgarian' };

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function initCheck(root: HTMLElement) {
  const dataEl = root.querySelector<HTMLScriptElement>('[data-ck-data]');
  if (!dataEl) return;
  const D: Data = JSON.parse(dataEl.textContent || '{}');
  const C = D.copy;
  const M = D.model;
  const Q = D.questions;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = root) => scope.querySelector<T>(sel)!;
  const $$ = <T extends Element = HTMLElement>(sel: string, scope: ParentNode = root) => [...scope.querySelectorAll<T>(sel)];
  const steps = new Map<Step, HTMLElement>($$<HTMLElement>('[data-step]').map((s) => [s.dataset.step as Step, s]));

  const state = {
    step: 'start' as Step,
    answers: { industry: '', size: '', tasks: [], other: '', hours: '', data: [], flow: '', goal: '' } as Answers,
    rate: M.defaultRate[D.lang],
  };
  let historyIndex = 0;
  let timers: number[] = [];
  let advanceTimer = 0;
  let lastArrowKey = 0;

  // ---------- Storage (session only: survives a reload, gone when the tab closes) ----------
  const save = () => {
    try {
      const step = state.step === 'analysing' ? 'goal' : state.step;
      sessionStorage.setItem(STORE, JSON.stringify({ step, answers: state.answers, rate: state.rate }));
    } catch {
      /* storage blocked: the check still works, it just won't survive a reload */
    }
  };
  const load = (): { step: Step; answers: Answers; rate: number } | null => {
    try {
      return JSON.parse(sessionStorage.getItem(STORE) || 'null');
    } catch {
      return null;
    }
  };

  // Where the visitor came from: campaign parameters of the shared link and the referring site.
  const source: Record<string, string> = {};
  try {
    const params = new URLSearchParams(location.search);
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'ref']) {
      const v = params.get(k);
      if (v) source[k] = v.slice(0, 100);
    }
    if (document.referrer) {
      const host = new URL(document.referrer).hostname;
      if (host && host !== location.hostname) source.referrer = host;
    }
    const kept = JSON.parse(sessionStorage.getItem(`${STORE}-source`) || '{}');
    if (Object.keys(source).length) sessionStorage.setItem(`${STORE}-source`, JSON.stringify(source));
    else Object.assign(source, kept);
  } catch {
    /* ignore */
  }

  // ---------- Navigation ----------
  const bar = $('[data-ck-bar]');
  const count = $('[data-ck-count]');
  const track = $('[data-ck-track]');
  const fillBar = $('[data-ck-fill]');

  const updateBar = () => {
    const s = state.step;
    const qi = Q.indexOf(s);
    bar.hidden = s === 'start' || s === 'sent';
    track.hidden = s === 'message';
    let pct = 0;
    if (qi >= 0) {
      // The bar starts part-filled: choosing to start already counts as a step.
      pct = Math.round(((qi + 1) / (Q.length + 1)) * 100);
      count.textContent = qi === Q.length - 1 ? C.nav.last : fill(C.nav.stepOf, { n: qi + 1, total: Q.length });
    } else {
      pct = s === 'analysing' || s === 'result' ? 100 : 0;
      count.textContent = '';
    }
    fillBar.style.width = `${pct}%`;
    track.setAttribute('aria-valuenow', String(pct));
  };

  const previous = (s: Step): Step => {
    const qi = Q.indexOf(s);
    if (qi > 0) return Q[qi - 1];
    if (s === 'result' || s === 'analysing') return 'goal';
    return 'start';
  };

  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
    clearTimeout(advanceTimer);
  };

  function show(to: Step, { push = true, replace = false, focus = true } = {}) {
    if (!steps.has(to)) return;
    clearTimers();
    if (to === 'tasks') renderTasks();
    if (to === 'result') renderResult();
    if (Q.includes(to)) syncNext(to);
    const from = steps.get(state.step)!;
    const target = steps.get(to)!;
    from.hidden = true;
    target.hidden = false;
    if (!reduce) {
      target.classList.remove('is-in');
      void target.offsetWidth;
      target.classList.add('is-in');
    }
    state.step = to;
    updateBar();
    updateSticky();
    if (push) {
      historyIndex += 1;
      history.pushState({ ...(history.state || {}), ck: { step: to, i: historyIndex } }, '');
    } else if (replace) {
      history.replaceState({ ...(history.state || {}), ck: { step: to, i: historyIndex } }, '');
    }
    if (to !== 'sent') save();
    if (focus) focusStep(target);
  }

  function focusStep(target: HTMLElement) {
    const heading = target.querySelector<HTMLElement>('.ck-q, .ck-res__name');
    heading?.focus({ preventScroll: true });
    const top = root.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.6) {
      root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  }

  $('[data-ck-back]').addEventListener('click', () => {
    if (historyIndex > 0 && history.state?.ck) history.back();
    else show(previous(state.step), { push: false, replace: true });
  });

  window.addEventListener('popstate', (e) => {
    const ck = e.state?.ck as { step: Step; i: number } | undefined;
    historyIndex = ck?.i ?? 0;
    const to = ck?.step ?? 'start';
    // Never land on the spinner or resend from history.
    show(to === 'analysing' ? 'goal' : to === 'sent' ? 'start' : to, { push: false });
  });

  root.addEventListener('click', (e) => {
    const go = (e.target as HTMLElement).closest<HTMLElement>('[data-go]');
    if (go) {
      e.preventDefault();
      show(go.dataset.go as Step);
    }
  });

  // ---------- Answers ----------
  const qOf = (el: Element) => el.closest<HTMLElement>('[data-q]')?.dataset.q as keyof Answers | undefined;
  const setAnswer = (q: keyof Answers, v: string | string[]) => {
    (state.answers as unknown as Record<string, string | string[]>)[q] = v;
  };

  root.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    const q = qOf(input);
    if (!q) return;
    if (input.type === 'checkbox') {
      const values = $$<HTMLInputElement>(`[data-q="${q}"] input[type="checkbox"]:checked`).map((i) => i.value);
      setAnswer(q, values);
      if (q === 'tasks') toggleOther();
      if (values.length) $(`[data-q="${q}"] [data-ck-pick]`).hidden = true;
    } else if (input.type === 'radio') {
      setAnswer(q, input.value);
      syncNext(q as Step);
    }
    save();
  });

  // Picking a single-choice answer moves on by itself, but not while browsing options with the arrow keys.
  root.addEventListener('keydown', (e) => {
    const input = e.target as HTMLInputElement;
    if (e.key.startsWith('Arrow')) lastArrowKey = performance.now();
    if (e.key === 'Enter' && input.type === 'radio' && qOf(input)) {
      e.preventDefault();
      input.checked = true;
      setAnswer(qOf(input)!, input.value);
      advance();
    }
  });
  root.addEventListener('click', (e) => {
    const input = e.target as HTMLInputElement;
    if (input.tagName !== 'INPUT' || input.type !== 'radio') return;
    const q = qOf(input);
    if (!q || performance.now() - lastArrowKey < 250) return;
    setAnswer(q, input.value);
    save();
    clearTimeout(advanceTimer);
    advanceTimer = window.setTimeout(advance, reduce ? 60 : 260);
  });

  $$<HTMLButtonElement>('[data-ck-next]').forEach((b) => b.addEventListener('click', () => advance()));

  function answered(q: Step): boolean {
    const v = state.answers[q as keyof Answers];
    return Array.isArray(v) ? v.length > 0 : Boolean(v);
  }

  function syncNext(q: Step) {
    const step = steps.get(q);
    if (!step?.hasAttribute('data-single')) return;
    $('[data-ck-next]', step).hidden = !answered(q);
  }

  function advance() {
    const qi = Q.indexOf(state.step);
    if (qi < 0) return;
    if (!answered(state.step)) {
      const pick = steps.get(state.step)!.querySelector<HTMLElement>('[data-ck-pick]');
      if (pick) pick.hidden = false;
      return;
    }
    if (qi === Q.length - 1) analyse();
    else show(Q[qi + 1]);
  }

  // ---------- Tasks: the list depends on the industry ----------
  const taskBox = $('[data-ck-tasks]');
  const otherOpt = $('[data-ck-other-opt]');
  const otherField = $('[data-ck-other]');
  const otherText = $<HTMLInputElement>('[data-ck-other-text]');

  function renderTasks() {
    const industry = state.answers.industry || 'other';
    const list = M.industryTasks[industry as keyof typeof M.industryTasks];
    $$('[data-task]', taskBox).forEach((n) => n.remove());
    state.answers.tasks = state.answers.tasks.filter((t) => t === 'other' || (list as string[]).includes(t));
    for (const id of list) {
      const label = document.createElement('label');
      label.className = 'ck-opt';
      label.dataset.task = id;
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.name = 'ck-tasks';
      input.value = id;
      input.checked = state.answers.tasks.includes(id);
      const mark = document.createElement('span');
      mark.className = 'ck-opt__mark';
      mark.setAttribute('aria-hidden', 'true');
      const text = document.createElement('span');
      text.className = 'ck-opt__label';
      text.textContent = C.tasks[id].label;
      label.append(input, mark, text);
      taskBox.insertBefore(label, otherOpt);
    }
    $<HTMLInputElement>('input', otherOpt).checked = state.answers.tasks.includes('other');
    $('[data-ck-tailored]').textContent = C.q.industry[industry];
    toggleOther();
  }

  function toggleOther() {
    otherField.hidden = !state.answers.tasks.includes('other');
  }
  otherText.addEventListener('input', () => {
    state.answers.other = otherText.value.trim();
    save();
  });

  // ---------- Scoring ----------
  function compute() {
    const a = state.answers;
    const tasks = a.tasks.filter((t) => t !== 'other') as (keyof typeof M.taskWeight)[];
    const auto = tasks.length ? avg(tasks.map((t) => M.taskWeight[t])) : 0.6;
    const breadth = Math.min(1, a.tasks.length / 4);
    const volume = M.hoursVolume[a.hours] ?? 0.5;
    const potential = 100 * (0.45 * auto + 0.3 * volume + 0.25 * breadth);
    const sources = a.data.length ? avg(a.data.map((d) => M.dataWeight[d] ?? 0.5)) : 0.5;
    const readiness = 100 * (0.55 * sources + 0.45 * (M.flowWeight[a.flow] ?? 0.5));
    const score = Math.round(0.7 * potential + 0.3 * readiness);
    const P = Math.round(potential);
    const R = Math.round(readiness);
    const arch = P >= 65 ? (R >= 60 ? 'ready' : 'goldmine') : R >= 60 ? 'lean' : 'starter';
    const band = score >= 75 ? 'high' : score >= 55 ? 'good' : 'moderate';
    // Hours the team spends × the share software can take over × what we typically capture.
    const hoursWeek = (M.hoursMid[a.hours] ?? 10) * auto * 0.7;
    return { score, P, R, arch, band, hoursWeek } as const;
  }

  const nf = (digits = 0) => new Intl.NumberFormat(D.htmlLang, { maximumFractionDigits: digits });
  const eur = new Intl.NumberFormat(D.htmlLang, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const hoursText = (h: number) => nf(h < 3 ? 1 : 0).format(h < 3 ? Math.round(h * 2) / 2 : Math.round(h));
  const yearValue = (h: number) => Math.round((h * 46 * state.rate) / 100) * 100;

  // ---------- Result ----------
  const ring = $<SVGCircleElement>('[data-ck-ring]');
  const scoreEl = $('[data-ck-score]');
  const rate = $<HTMLInputElement>('[data-ck-rate]');
  const RING = 2 * Math.PI * 52;
  ring.style.strokeDasharray = `${RING}`;
  ring.style.strokeDashoffset = `${RING}`;

  function renderResult() {
    const a = state.answers;
    const r = compute();
    const R = C.result;
    const arch = R.archetypes[r.arch];
    $('[data-ck-arch]').textContent = arch.name;
    $('[data-ck-arch-text]').textContent = arch.text;
    $('[data-ck-band]').textContent = R.bands[r.band];
    $('[data-ck-p]').textContent = String(r.P);
    $('[data-ck-r]').textContent = String(r.R);
    const pBar = $('[data-ck-pbar]');
    const rBar = $('[data-ck-rbar]');
    pBar.style.width = rBar.style.width = '0%';
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        pBar.style.width = `${r.P}%`;
        rBar.style.width = `${r.R}%`;
      }),
    );
    animateScore(r.score);

    $('[data-ck-hours]').textContent = `≈ ${hoursText(r.hoursWeek)}`;
    $('[data-ck-days]').textContent = `≈ ${nf().format(Math.round((r.hoursWeek * 46) / 8))}`;
    rate.value = String(state.rate);
    updateMoney();
    $('[data-ck-goal]').textContent = R.goals[a.goal] ?? '';

    renderOpportunities();
    renderProof();

    const chips = $('[data-ck-chips]');
    chips.replaceChildren(
      ...[C.q.industry[a.industry], C.q.size[a.size], C.q.hours[a.hours]].filter(Boolean).map((t) => {
        const s = document.createElement('span');
        s.textContent = t;
        return s;
      }),
    );
  }

  function updateMoney() {
    const h = compute().hoursWeek;
    $('[data-ck-money]').textContent = `≈ ${eur.format(yearValue(h))}`;
    $('[data-ck-ratenote]').textContent = fill(C.result.rateNote, { rate: eur.format(state.rate) });
    const pct = ((state.rate - Number(rate.min)) / (Number(rate.max) - Number(rate.min))) * 100;
    rate.style.setProperty('--ck-range', `${pct}%`);
  }
  rate.addEventListener('input', () => {
    state.rate = Number(rate.value);
    updateMoney();
    save();
  });

  function animateScore(score: number) {
    const set = (v: number) => {
      scoreEl.textContent = String(Math.round(v));
      ring.style.strokeDashoffset = `${RING * (1 - v / 100)}`;
    };
    if (reduce) return set(score);
    set(0);
    const t0 = performance.now();
    const dur = 1300;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      set(score * (1 - Math.pow(1 - p, 3)));
      if (p < 1 && state.step === 'result') requestAnimationFrame(tick);
      else set(score);
    };
    requestAnimationFrame(tick);
  }

  function renderOpportunities() {
    const a = state.answers;
    const industryList = M.industryTasks[(a.industry || 'other') as keyof typeof M.industryTasks] as string[];
    const weight = (t: string) => M.taskWeight[t as keyof typeof M.taskWeight] ?? 0;
    const chosen = a.tasks.filter((t) => t !== 'other').sort((x, y) => weight(y) - weight(x));
    const items: { id: string; suggested?: boolean }[] = chosen.slice(0, 3).map((id) => ({ id }));
    if (items.length < 3 && a.tasks.includes('other')) items.push({ id: 'other' });
    for (const id of [...industryList].sort((x, y) => weight(y) - weight(x))) {
      if (items.length >= 3) break;
      if (!a.tasks.includes(id)) items.push({ id, suggested: true });
    }

    const list = $('[data-ck-opps]');
    list.replaceChildren(
      ...items.map(({ id, suggested }, n) => {
        const li = document.createElement('li');
        li.className = 'ck-opp';
        const num = document.createElement('span');
        num.className = 'ck-opp__n';
        num.textContent = String(n + 1);
        const body = document.createElement('div');
        const title = document.createElement('p');
        title.className = 'ck-opp__title';
        const tags = document.createElement('p');
        tags.className = 'ck-opp__tags';
        const how = document.createElement('p');
        how.className = 'ck-opp__how';
        const tag = (text: string, cls: string) => {
          const s = document.createElement('span');
          s.className = `ck-tag ${cls}`;
          s.textContent = text;
          tags.append(s);
        };
        if (id === 'other') {
          title.textContent = a.other || C.result.oppOwn;
          tag(C.result.oppOwn, 'ck-tag--muted');
          how.textContent = C.result.oppOwnHow;
          body.append(title, tags, how);
        } else {
          title.textContent = C.tasks[id as keyof typeof C.tasks].label;
          const w = weight(id);
          tag(w >= 0.85 ? C.result.oppAuto : C.result.oppAssist, w >= 0.85 ? 'ck-tag--auto' : 'ck-tag--assist');
          if (suggested) tag(C.result.suggested, 'ck-tag--muted');
          how.textContent = C.tasks[id as keyof typeof C.tasks].how;
          body.append(title, tags, how);
          const pageKey = M.taskPage[id as keyof typeof M.taskPage];
          const page = pageKey ? D.pages[pageKey] : undefined;
          if (page) {
            const more = document.createElement('a');
            more.className = 'ck-opp__more';
            more.href = page.path;
            more.textContent = `${C.result.oppMore}: ${page.title}`;
            body.append(more);
          }
        }
        li.append(num, body);
        return li;
      }),
    );
  }

  function renderProof() {
    const key = M.industryCase[state.answers.industry as keyof typeof M.industryCase];
    const cs = key ? D.cases[key] : undefined;
    const proof = $<HTMLAnchorElement>('[data-ck-proof]');
    const stat = $('[data-ck-proof-stat]');
    if (cs) {
      proof.href = cs.path;
      $('[data-ck-proof-eyebrow]').textContent = C.result.proofTitle;
      $('[data-ck-proof-title]').textContent = cs.title;
      stat.textContent = cs.value ? `${cs.value} ${cs.label}` : cs.label;
      stat.hidden = !stat.textContent;
      $('[data-ck-proof-link]').textContent = C.result.proofLink;
    } else {
      proof.href = D.casesHub;
      $('[data-ck-proof-eyebrow]').textContent = C.result.casesTitle;
      $('[data-ck-proof-title]').textContent = C.result.casesText;
      stat.hidden = true;
      $('[data-ck-proof-link]').textContent = C.result.casesLink;
    }
  }

  // Sticky "Get my free plan" button on phones: shown on the result once the score has
  // scrolled away, hidden again while the form itself is on screen.
  const sticky = $('[data-ck-sticky]');
  const resultHead = $('.ck-res__head');
  const leadForm = $<HTMLFormElement>('[data-ck-form="lead"]');
  let headInView = true;
  let formInView = false;
  function updateSticky() {
    sticky.hidden = !(state.step === 'result' && !headInView && !formInView);
  }
  if ('IntersectionObserver' in window) {
    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === resultHead) headInView = e.isIntersecting;
        else formInView = e.isIntersecting;
      }
      updateSticky();
    });
    watch.observe(resultHead);
    watch.observe(leadForm);
  }
  $('[data-ck-jump]').addEventListener('click', () => {
    leadForm.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    window.setTimeout(() => $<HTMLInputElement>('#ck-lead-name').focus({ preventScroll: true }), reduce ? 0 : 500);
  });

  function analyse() {
    show('analysing');
    const lines = $$('li', steps.get('analysing')!);
    lines.forEach((l) => l.classList.remove('is-done'));
    const per = reduce ? 120 : 560;
    lines.forEach((l, i) => timers.push(window.setTimeout(() => l.classList.add('is-done'), per * (i + 1))));
    timers.push(window.setTimeout(() => show('result', { push: false, replace: true }), per * lines.length + (reduce ? 80 : 380)));
  }

  // ---------- Forms ----------
  const L = C.lead;
  const fieldError = (input: HTMLInputElement | HTMLTextAreaElement, msg: string) => {
    const err = document.getElementById(input.getAttribute('aria-describedby') || '');
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) {
      err.textContent = msg;
      err.hidden = !msg;
    }
  };
  const check = (input: HTMLInputElement | HTMLTextAreaElement) => {
    const v = input.value.trim();
    if (input.type === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : L.errEmail;
    if (input.tagName === 'TEXTAREA') return v.length >= 3 ? '' : L.errMsg;
    return v ? '' : L.errName;
  };

  function validate(form: HTMLFormElement) {
    let first: HTMLElement | null = null;
    for (const input of $$<HTMLInputElement>('[data-req]', form)) {
      const msg = check(input);
      fieldError(input, msg);
      if (msg && !first) first = input;
    }
    first?.focus();
    return !first;
  }

  // After the first attempt, errors clear as soon as the field is fixed.
  root.addEventListener('input', (e) => {
    const input = e.target as HTMLInputElement;
    if (input.matches('[data-req][aria-invalid="true"]') && !check(input)) fieldError(input, '');
  });
  root.addEventListener(
    'blur',
    (e) => {
      const input = e.target as HTMLInputElement;
      if (input.matches?.('[data-req]') && input.value.trim()) fieldError(input, check(input));
    },
    true,
  );

  const value = (form: HTMLFormElement, name: string) =>
    ((form.elements.namedItem(name) as HTMLInputElement | null)?.value || '').trim();
  const checkedValue = (form: HTMLFormElement, name: string) =>
    form.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value || '';

  function payload(kind: Kind, form: HTMLFormElement) {
    const E = D.en;
    const a = state.answers;
    const name = value(form, 'name');
    const company = value(form, 'company');
    const email = value(form, 'email');
    const meta = {
      'Reply in': LANG_NAME[D.lang],
      Page: D.pageUrl,
      Source: [source.utm_source, source.utm_medium, source.utm_campaign, source.utm_content, source.ref].filter(Boolean).join(' / ') || '—',
      Referrer: source.referrer || '—',
    };
    if (kind === 'message') {
      return {
        subject: `Message from ${name}${company ? ` (${company})` : ''}`,
        from_name: 'elev8x.eu',
        name,
        email,
        replyto: email,
        Company: company || '—',
        Message: value(form, 'message'),
        ...meta,
      };
    }
    const r = compute();
    const timing = checkedValue(form, 'timing');
    const sizeRank = M.sizes.indexOf(a.size);
    const points = (timing === 'asap' ? 2 : timing === 'soon' ? 1 : 0) + (sizeRank >= 2 ? 2 : sizeRank === 1 ? 1 : 0) + (r.score >= 75 ? 1 : 0);
    const priority = points >= 4 ? 'Hot' : points >= 2 ? 'Warm' : 'Cold';
    const value_ = yearValue(r.hoursWeek);
    return {
      subject: `${priority === 'Hot' ? '🔥 ' : ''}Automation check: ${company || name} · ${E.industry[a.industry]} · ${r.score}/100`,
      from_name: 'elev8x.eu',
      name,
      email,
      replyto: email,
      Company: company || '—',
      Phone: value(form, 'phone') || '—',
      'Wants to start': E.timing[timing] || '—',
      Note: value(form, 'note') || '—',
      Priority: priority,
      Industry: E.industry[a.industry],
      'Team size': E.size[a.size],
      Tasks: a.tasks.filter((t) => t !== 'other').map((t) => E.tasks[t]).join('; ') || '—',
      'Other task': a.tasks.includes('other') ? a.other || '(not specified)' : '—',
      'Hours per week': E.hours[a.hours],
      'Information in': a.data.map((d) => E.data[d]).join('; '),
      'Systems connected': E.flow[a.flow],
      Goal: E.goal[a.goal],
      Score: `${r.score}/100 (${E.archetypes[r.arch]})`,
      'Repetitive work': `${r.P}/100`,
      'System readiness': `${r.R}/100`,
      'Estimate shown': `≈ ${Math.round(r.hoursWeek * 10) / 10} h per week, ≈ €${value_.toLocaleString('en')} a year at €${state.rate}/h`,
      ...meta,
    };
  }

  const asText = (p: Record<string, string>) =>
    Object.entries(p)
      // The visitor sends this text themselves: leave out our internal lead priority.
      .filter(([k]) => !['subject', 'from_name', 'replyto', 'Priority'].includes(k))
      .map(([k, v]) => `${k[0].toUpperCase()}${k.slice(1)}: ${v}`)
      .join('\n');

  $$<HTMLFormElement>('[data-ck-form]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const kind = form.dataset.ckForm as Kind;
      const err = $('[data-ck-send-err]', form);
      err.hidden = true;
      if (!validate(form)) return;
      const name = value(form, 'name');
      // Bots tick the hidden box; they get the same thank-you, nothing is sent.
      if ((form.elements.namedItem('botcheck') as HTMLInputElement).checked) return sent(kind, name);

      const p = payload(kind, form);
      const btn = $<HTMLButtonElement>('.ck-submit', form);
      const label = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = L.sending;
      try {
        if (D.formId) {
          // Formspree reads _subject for the email subject and _replyto for the reply address.
          const { subject, replyto, from_name: _from, ...fields } = p;
          const res = await fetch(ENDPOINT + D.formId, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ _subject: subject, _replyto: replyto, ...fields }),
          });
          const body = await res.json().catch(() => ({}));
          if (!res.ok || body.ok === false) throw new Error(body.errors?.[0]?.message || String(res.status));
          sent(kind, name);
        } else {
          // No form service configured: open the visitor's email app with everything filled in.
          const text = asText(p);
          window.location.href = `mailto:${D.email}?subject=${encodeURIComponent(p.subject)}&body=${encodeURIComponent(text)}`;
          sent(kind, name, text);
        }
      } catch {
        err.textContent = fill(L.errSend, { email: D.email });
        err.hidden = false;
      } finally {
        btn.disabled = false;
        btn.innerHTML = label;
      }
    });
  });

  function sent(kind: Kind, name: string, mailText?: string) {
    // Analytics event (sent only if the visitor accepted analytics cookies).
    (window as unknown as { elxTrack?: (n: string, p?: Record<string, unknown>) => void }).elxTrack?.(
      'generate_lead',
      { form_type: kind, method: mailText ? 'email_app' : 'form', page_path: location.pathname },
    );
    const first = name.split(/\s+/)[0] || name;
    $('[data-ck-sent-title]').textContent = fill(mailText ? C.sent.mailTitle : C.sent.leadTitle, { name: first });
    $('[data-ck-sent-text]').textContent = mailText ? C.sent.mailText : kind === 'lead' ? C.sent.leadText : C.sent.msgText;
    $('[data-ck-mailbox]').hidden = !mailText;
    if (mailText) {
      $('[data-ck-mail-fallback]').textContent = fill(C.sent.mailFallback, { email: D.email });
      $('[data-ck-mail-text]').textContent = mailText;
    }
    $('[data-ck-share-title]').hidden = $('[data-ck-share]').hidden = kind !== 'lead';
    $('[data-ck-sent-check]').hidden = kind !== 'message';
    show('sent', { push: false, replace: true });
    try {
      sessionStorage.removeItem(STORE);
    } catch {
      /* ignore */
    }
  }

  $('[data-ck-copy]').addEventListener('click', async (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    try {
      await navigator.clipboard.writeText(`${D.email}\n\n${$('[data-ck-mail-text]').textContent}`);
      $('span', btn).textContent = C.sent.copied;
    } catch {
      /* the text stays selectable */
    }
  });

  $('[data-ck-share]').addEventListener('click', async (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    const shareData = { title: document.title, text: C.sent.shareText, url: D.shareUrl };
    try {
      if (navigator.share) await navigator.share(shareData);
      else {
        await navigator.clipboard.writeText(D.shareUrl);
        $('span', btn).textContent = C.sent.copied;
      }
    } catch {
      /* cancelled */
    }
  });

  // ---------- Start ----------
  function restoreInputs() {
    const a = state.answers;
    for (const q of ['industry', 'size', 'hours', 'flow', 'goal'] as const) {
      const input = a[q] ? root.querySelector<HTMLInputElement>(`[data-q="${q}"] input[value="${a[q]}"]`) : null;
      if (input) input.checked = true;
    }
    $$<HTMLInputElement>('[data-q="data"] input').forEach((i) => (i.checked = a.data.includes(i.value)));
    otherText.value = a.other;
  }

  const saved = load();
  if (saved?.answers) {
    Object.assign(state.answers, saved.answers);
    if (saved.rate) state.rate = saved.rate;
    restoreInputs();
  }
  const firstOpen = Q.find((q) => !answered(q));
  const resumable = (s?: Step): s is Step => Boolean(s && s !== 'start' && s !== 'sent' && steps.has(s));
  const hash = location.hash.slice(1);
  let initial: Step = 'start';
  if (hash === 'message') initial = 'message';
  else if (resumable(saved?.step)) initial = saved!.step === 'result' && firstOpen ? firstOpen : saved!.step;
  else if (hash === 'check') initial = 'industry';

  history.replaceState({ ...(history.state || {}), ck: { step: initial, i: 0 } }, '');
  root.classList.add('is-ready');
  show(initial, { push: false, focus: false });
  if (hash === 'check' || hash === 'message') {
    requestAnimationFrame(() => {
      root.scrollIntoView({ block: 'start' });
      steps.get(initial)?.querySelector<HTMLElement>('.ck-q, .ck-res__name')?.focus({ preventScroll: true });
    });
  }
}
