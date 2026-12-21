/* Pomodoro: plovoucí, přesouvatelný časovač na učení. Zapíná/vypíná se v Nastavení (S.settings.pomodoro přes window.Pomodoro.enable).
   Samostatný modul: vloží si vlastní CSS a DOM, stav drží v localStorage 'pravo-pomodoro'.
   Čas se počítá z koncového okamžiku (endAt), takže běží dál i v pozadí a po obnovení stránky. */
(function () {
  'use strict';
  if (window.__pomo) return;
  window.__pomo = true;

  const KEY = 'pravo-pomodoro';
  const NAMES = { work: 'Učení', short: 'Krátká pauza', long: 'Dlouhá pauza' };
  const DEF = { work: 25, short: 5, long: 15, every: 4, auto: false, sound: true };
  const LIM = { work: [1, 90], short: [1, 30], long: [1, 60], every: [2, 8] };
  const C = 2 * Math.PI * 88; // obvod velkého kruhu
  const c = 2 * Math.PI * 30; // obvod kroužku v bublině

  const day = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  let S = { mode: 'work', running: false, endAt: 0, left: null, round: 0, day: '', done: 0, open: false, x: null, y: null, set: Object.assign({}, DEF) };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s === 'object') S = Object.assign(S, s, { set: Object.assign({}, DEF, s.set) });
  } catch (e) { /* ignore */ }
  if (!NAMES[S.mode]) S.mode = 'work';
  if (S.day !== day()) { S.day = day(); S.done = 0; }
  const full = (m) => S.set[m] * 60;
  if (S.left == null || S.left > full(S.mode)) S.left = full(S.mode);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };

  /* ---------- vzhled ---------- */
  const css = `
/* barvy z motivu aplikace (--accent, --surface, --ink…), takže se přizpůsobí zvolenému pozadí i tmavému vzhledu */
.pomo { --pm: var(--accent, #ad5872); --pm-on: var(--accent-ink, #fff);
  --pm-body: color-mix(in srgb, var(--pm) 62%, #fff); --pm-soft: color-mix(in srgb, var(--pm) 13%, transparent); --pm-track: color-mix(in srgb, var(--pm) 24%, transparent);
  --pm-ink: var(--ink, #3a2128); --pm-ink2: var(--ink-2, #7a5560); --pm-chip: var(--surface, #fff); --pm-edge: var(--glass-edge, #fff);
  --pm-card: linear-gradient(165deg, var(--surface, #fff) 0%, color-mix(in srgb, var(--surface, #fff) 86%, var(--pm)) 100%);
  --pm-shadow: var(--glass-shadow, 0 14px 40px rgba(0, 0, 0, .2));
  position: fixed; left: 0; top: 0; z-index: 55; font-family: var(--f-display, ui-rounded, system-ui, sans-serif); color: var(--pm-ink);
  -webkit-tap-highlight-color: transparent; }
.pomo[data-mode="short"] { --pm: color-mix(in oklch, var(--accent, #ad5872) 68%, var(--ok, #3c8a66)); }
.pomo[data-mode="long"] { --pm: var(--deep, #6b3446); }
html:not(.ready) .pomo, .auth-open .pomo, .pomo.is-off { display: none; }
.pomo button { font: inherit; color: inherit; cursor: pointer; }
.pomo :focus-visible { outline: 3px solid var(--pm); outline-offset: 2px; }

/* bublina (sbaleno) */
.pomo-bubble { position: relative; width: 72px; height: 84px; padding: 0; border: 0; background: none; display: block; touch-action: none; user-select: none; -webkit-user-select: none; }
.pomo-bubble .pb-disc { position: absolute; left: 0; top: 0; width: 72px; height: 72px; border-radius: 50%; background: var(--pm-card); border: 2px solid var(--pm-edge); box-shadow: var(--pm-shadow); transition: transform .18s cubic-bezier(.23, 1, .32, 1); }
.pomo-bubble:hover .pb-disc { transform: scale(1.05) rotate(-3deg); }
.pomo-bubble:active .pb-disc { transform: scale(.96); }
.pomo-bubble .pb-ring { position: absolute; left: -2px; top: -2px; width: 72px; height: 72px; transform: rotate(-90deg); } /* -2px = rámeček disku, ať je kroužek soustředný */
.pomo-bubble .pb-face { position: absolute; left: calc(50% - 24px); top: calc(50% - 24px); width: 48px; height: 48px; }
.pomo-bubble .pb-time { position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); padding: 2px 9px; border-radius: 999px; background: var(--pm); color: var(--pm-on); font-size: 12.5px; font-weight: 750; font-variant-numeric: tabular-nums; letter-spacing: .02em; box-shadow: 0 3px 8px color-mix(in srgb, var(--pm) 35%, transparent); white-space: nowrap; }
.pomo.is-ding .pomo-bubble .pb-disc { animation: pomoDing .9s ease-in-out infinite; }
@keyframes pomoDing { 0%, 100% { transform: rotate(0); } 20% { transform: rotate(-12deg) scale(1.06); } 40% { transform: rotate(10deg) scale(1.06); } 60% { transform: rotate(-6deg); } 80% { transform: rotate(4deg); } }

/* karta (rozbaleno) */
.pomo-card { display: none; width: min(292px, calc(100vw - 16px)); max-height: calc(100vh - 16px); max-height: calc(100dvh - 16px); overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; border-radius: 26px; background: var(--pm-card); border: 2px solid var(--pm-edge); box-shadow: var(--pm-shadow); overflow: hidden; }
.pomo.is-open .pomo-card { display: block; animation: pomoPop .22s cubic-bezier(.23, 1, .32, 1); }
.pomo.is-open .pomo-bubble { display: none; }
@keyframes pomoPop { from { opacity: 0; transform: scale(.92); } }
.pomo-head { display: flex; align-items: center; gap: 6px; padding: 10px 10px 6px 12px; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none; }
.pomo.is-drag .pomo-head, .pomo.is-drag .pomo-bubble { cursor: grabbing; }
.pomo.is-drag .pomo-card, .pomo.is-drag .pb-disc { box-shadow: 0 22px 50px color-mix(in srgb, var(--pm) 34%, transparent), 0 4px 12px color-mix(in srgb, var(--pm) 18%, transparent); }
.pomo-grip { width: 10px; height: 16px; flex: none; opacity: .45; background: radial-gradient(circle, currentColor 1.3px, transparent 1.6px) 0 0 / 5px 5px; }
.pomo-title { flex: 1; min-width: 0; display: flex; align-items: center; gap: 5px; font-weight: 750; font-size: 15px; }
.pomo-title svg { width: 14px; height: 14px; color: var(--pm); flex: none; }
.pomo-today { font-size: 12px; font-weight: 650; color: var(--pm-ink2); white-space: nowrap; }
.pomo-ib { width: 32px; height: 32px; flex: none; border: 0; border-radius: 50%; background: transparent; display: grid; place-items: center; color: var(--pm-ink2); transition: background-color .15s; }
.pomo-ib:hover, .pomo-ib[aria-expanded="true"] { background: var(--pm-soft); color: var(--pm-ink); }
.pomo-ib svg { width: 18px; height: 18px; }

.pomo-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; margin: 2px 12px 0; padding: 4px; border-radius: 999px; background: var(--pm-soft); }
.pomo-tabs button { border: 0; border-radius: 999px; padding: 6px 4px; background: transparent; font-size: 12px; font-weight: 700; color: var(--pm-ink2); white-space: nowrap; transition: background-color .2s, color .2s; }
.pomo-tabs button[aria-selected="true"] { background: var(--pm-chip); color: var(--pm); box-shadow: 0 2px 6px color-mix(in srgb, var(--pm) 18%, transparent); }

.pomo-dial { position: relative; width: 176px; height: 176px; margin: 12px auto 4px; }
.pomo-dial > svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.pomo-dial .pd-mid { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 0; }
.pomo-dial .pd-face { width: 54px; height: 54px; }
.pomo-dial .pd-time { font-size: 38px; line-height: 1.05; font-weight: 800; font-variant-numeric: tabular-nums; letter-spacing: -.01em; }
.pomo-dial .pd-lab { font-size: 12px; font-weight: 650; color: var(--pm-ink2); }
.pomo-arc { transition: stroke-dashoffset .3s linear, stroke .3s; }
.pomo.is-running .pd-face, .pomo.is-running .pb-face { animation: pomoBob 2.4s ease-in-out infinite; }
@keyframes pomoBob { 0%, 100% { transform: translateY(0) rotate(0); } 50% { transform: translateY(-3px) rotate(-3deg); } }

.pomo-dots { display: flex; justify-content: center; gap: 6px; min-height: 12px; }
.pomo-dots i { width: 10px; height: 10px; border-radius: 50%; background: var(--pm-track); transition: background-color .2s, transform .2s; }
.pomo-dots i.on { background: var(--pm); transform: scale(1.1); }

.pomo-ctrl { display: flex; align-items: center; justify-content: center; gap: 14px; padding: 12px 12px 6px; }
.pomo-go { min-width: 120px; height: 46px; padding: 0 20px; border: 0; border-radius: 999px; background: var(--pm); color: var(--pm-on) !important; font-weight: 800; font-size: 16px; display: inline-flex; align-items: center; justify-content: center; gap: 7px; box-shadow: 0 6px 16px color-mix(in srgb, var(--pm) 45%, transparent), inset 0 -3px 0 rgba(0, 0, 0, .1); transition: transform .12s, background-color .3s; }
.pomo-go:active { transform: scale(.96); }
.pomo-go svg { width: 16px; height: 16px; }
.pomo-ctrl .pomo-ib { width: 40px; height: 40px; background: var(--pm-soft); color: var(--pm); }
.pomo-ctrl .pomo-ib:hover { background: var(--pm-track); }

.pomo-msg { margin: 0; min-height: 18px; padding: 0 14px 10px; text-align: center; font-size: 12.5px; font-weight: 650; color: var(--pm-ink2); }

.pomo-set { margin: 0 10px 12px; padding: 10px 12px; border-radius: 18px; background: var(--pm-soft); display: grid; gap: 8px; }
.pomo-set[hidden] { display: none; }
.pomo-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 13px; font-weight: 650; }
.pomo-step { display: flex; align-items: center; gap: 2px; }
.pomo-step button { width: 28px; height: 28px; border: 0; border-radius: 50%; background: var(--pm-chip); color: var(--pm); font-weight: 800; font-size: 16px; line-height: 1; display: grid; place-items: center; }
.pomo-step input { width: 38px; height: 28px; border: 0; background: transparent; color: inherit; font: inherit; font-weight: 800; text-align: center; font-variant-numeric: tabular-nums; -moz-appearance: textfield; appearance: textfield; padding: 0; }
.pomo-step input::-webkit-outer-spin-button, .pomo-step input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.pomo-step small { width: 22px; font-size: 11px; color: var(--pm-ink2); }
.pomo-sw { position: relative; width: 40px; height: 24px; flex: none; }
.pomo-sw input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; }
.pomo-sw span { position: absolute; inset: 0; border-radius: 999px; background: var(--pm-track); transition: background-color .2s; pointer-events: none; }
.pomo-sw span::after { content: ""; position: absolute; left: 3px; top: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, .2); transition: transform .2s cubic-bezier(.23, 1, .32, 1); }
.pomo-sw input:checked + span { background: var(--pm); }
.pomo-sw input:checked + span::after { transform: translateX(16px); }
.pomo-sw input:focus-visible + span { outline: 3px solid var(--pm); outline-offset: 2px; }
.pomo-link { justify-self: center; border: 0; background: none; padding: 2px 6px; font-size: 12px; font-weight: 650; color: var(--pm-ink2); text-decoration: underline; text-underline-offset: 2px; }

/* obličej rajčátka podle fáze */
.pf-eyes { display: none; }
.pomo[data-mode="work"] .pf-work, .pomo[data-mode="short"] .pf-short, .pomo[data-mode="long"] .pf-long { display: inline; }
@media (prefers-reduced-motion: reduce) { .pomo *, .pomo { animation: none !important; transition: none !important; } }
`;

  const face = (cls) => `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true">
    <path d="M32 15c-3-5-8-6-12-4 3 1 5 3 6 5-4 0-7 2-8 5 4-1 8-1 11 0l3 1 3-1c3-1 7-1 11 0-1-3-4-5-8-5 1-2 3-4 6-5-4-2-9-1-12 4z" fill="#7fd1a4"/>
    <path d="M32 14v-5" stroke="#5fb98a" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="32" cy="38" rx="23" ry="21" fill="var(--pm-body)"/>
    <ellipse cx="22" cy="28" rx="6" ry="3.6" fill="#fff" opacity=".55" transform="rotate(-25 22 28)"/>
    <ellipse cx="19" cy="44" rx="4.2" ry="2.6" fill="var(--pm)" opacity=".4"/><ellipse cx="45" cy="44" rx="4.2" ry="2.6" fill="var(--pm)" opacity=".4"/>
    <g class="pf-eyes pf-work" fill="#4a1a2c"><circle cx="24.5" cy="39" r="3"/><circle cx="39.5" cy="39" r="3"/><circle cx="25.6" cy="37.8" r="1" fill="#fff"/><circle cx="40.6" cy="37.8" r="1" fill="#fff"/></g>
    <g class="pf-eyes pf-short" fill="none" stroke="#4a1a2c" stroke-width="2.4" stroke-linecap="round"><path d="M21 40q3.5-4 7 0M36 40q3.5-4 7 0"/></g>
    <g class="pf-eyes pf-long" fill="none" stroke="#4a1a2c" stroke-width="2.4" stroke-linecap="round"><path d="M21 39.5h7M36 39.5h7"/><path d="M50 20h5l-5 5h5" stroke-width="1.8" opacity=".7"/></g>
    <path d="M29 45q3 3 6 0" fill="none" stroke="#4a1a2c" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`;
  const I = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l12-7.2a1 1 0 0 0 0-1.72l-12-7.2A1 1 0 0 0 7 4.8z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5.5" y="4" width="4.5" height="16" rx="1.6"/><rect x="14" y="4" width="4.5" height="16" rx="1.6"/></svg>',
    reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v5h5"/></svg>',
    skip: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 5.6v12.8a1 1 0 0 0 1.55.83L15 13v5a1 1 0 0 0 2 0V6a1 1 0 0 0-2 0v5L5.55 4.77A1 1 0 0 0 4 5.6z"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    min: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.1 1.7-1.9 3.2-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>'
  };
  const stepRow = (k, label, unit) => `<label class="pomo-row"><span>${label}</span><span class="pomo-step">
      <button type="button" data-step="${k}" data-d="-1" aria-label="${label}: méně">−</button>
      <input type="number" inputmode="numeric" data-set="${k}" min="${LIM[k][0]}" max="${LIM[k][1]}" aria-label="${label}">
      <button type="button" data-step="${k}" data-d="1" aria-label="${label}: více">+</button><small>${unit}</small></span></label>`;
  const swRow = (k, label) => `<label class="pomo-row"><span>${label}</span><span class="pomo-sw"><input type="checkbox" data-sw="${k}"><span></span></span></label>`;

  const root = document.createElement('div');
  root.className = 'pomo';
  root.innerHTML = `
  <button type="button" class="pomo-bubble">
    <span class="pb-disc"><svg class="pb-ring" viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="30" fill="none" stroke="var(--pm-track)" stroke-width="4"/><circle class="pomo-arc pb-arc" cx="36" cy="36" r="30" fill="none" stroke="var(--pm)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${c}"/></svg>${face('pb-face')}</span>
    <span class="pb-time"></span>
  </button>
  <section class="pomo-card" role="dialog" aria-label="Pomodoro časovač">
    <header class="pomo-head" title="Přetáhni mě, kam chceš">
      <span class="pomo-grip" aria-hidden="true"></span>
      <span class="pomo-title">${I.heart}Pomodoro</span>
      <span class="pomo-today"></span>
      <button type="button" class="pomo-ib" data-act="set" aria-label="Nastavení" aria-expanded="false">${I.gear}</button>
      <button type="button" class="pomo-ib" data-act="min" aria-label="Sbalit do bubliny">${I.min}</button>
    </header>
    <div class="pomo-tabs" role="tablist" aria-label="Režim">
      <button type="button" role="tab" data-mode="work">Učení</button>
      <button type="button" role="tab" data-mode="short">Pauza</button>
      <button type="button" role="tab" data-mode="long">Dlouhá</button>
    </div>
    <div class="pomo-dial">
      <svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88" fill="none" stroke="var(--pm-track)" stroke-width="12"/><circle class="pomo-arc pd-arc" cx="100" cy="100" r="88" fill="none" stroke="var(--pm)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C}"/></svg>
      <div class="pd-mid">${face('pd-face')}<span class="pd-time" role="timer"></span><span class="pd-lab"></span></div>
    </div>
    <div class="pomo-dots" aria-hidden="true"></div>
    <div class="pomo-ctrl">
      <button type="button" class="pomo-ib" data-act="reset" aria-label="Začít fázi znovu">${I.reset}</button>
      <button type="button" class="pomo-go" data-act="go"></button>
      <button type="button" class="pomo-ib" data-act="skip" aria-label="Přeskočit na další fázi">${I.skip}</button>
    </div>
    <p class="pomo-msg" aria-live="polite"></p>
    <div class="pomo-set" hidden>
      ${stepRow('work', 'Učení', 'min')}
      ${stepRow('short', 'Krátká pauza', 'min')}
      ${stepRow('long', 'Dlouhá pauza', 'min')}
      ${stepRow('every', 'Dlouhá pauza po', 'kol')}
      ${swRow('auto', 'Další fáze začne sama')}
      ${swRow('sound', 'Zvonek na konci')}
      <button type="button" class="pomo-link" data-act="home">Vrátit do rohu</button>
    </div>
  </section>`;

  const style = document.createElement('style');
  style.id = 'pomo-css';
  style.textContent = css;
  document.head.appendChild(style);
  document.body.appendChild(root);

  const $ = (s) => root.querySelector(s);
  const bubble = $('.pomo-bubble'), card = $('.pomo-card'), head = $('.pomo-head'), setBox = $('.pomo-set'), msg = $('.pomo-msg');
  const mmss = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');

  /* ---------- vykreslení ---------- */
  function render() {
    const f = full(S.mode), frac = f ? S.left / f : 0, t = mmss(S.left);
    root.dataset.mode = S.mode;
    root.classList.toggle('is-open', !!S.open);
    root.classList.toggle('is-running', !!S.running);
    $('.pd-time').textContent = t;
    $('.pb-time').textContent = t;
    $('.pd-lab').textContent = S.running ? NAMES[S.mode] : (S.left < f ? 'Pozastaveno' : NAMES[S.mode]);
    $('.pd-arc').style.strokeDashoffset = C * (1 - frac);
    $('.pb-arc').style.strokeDashoffset = c * (1 - frac);
    bubble.setAttribute('aria-label', 'Pomodoro: ' + NAMES[S.mode] + ', zbývá ' + t + (S.running ? '' : ', stojí') + '. Otevřít');
    root.querySelectorAll('.pomo-tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.mode === S.mode)));
    const go = $('.pomo-go');
    go.innerHTML = S.running ? I.pause + 'Pauza' : I.play + (S.left < f ? 'Dál' : 'Start');
    go.setAttribute('aria-label', S.running ? 'Pozastavit' : 'Spustit');
    $('.pomo-today').textContent = S.done ? S.done + '× dnes' : '';
    const ev = S.set.every, on = Math.min(S.round, ev);
    $('.pomo-dots').innerHTML = Array.from({ length: ev }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('');
    root.querySelectorAll('[data-set]').forEach((inp) => { if (document.activeElement !== inp) inp.value = S.set[inp.dataset.set]; });
    root.querySelectorAll('[data-sw]').forEach((inp) => { inp.checked = !!S.set[inp.dataset.sw]; });
  }

  /* ---------- zvonek (WebAudio, bez souborů) ---------- */
  let ac = null;
  const unlock = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { /* ignore */ } };
  function chime() {
    if (!S.set.sound || !ac) return;
    const t0 = ac.currentTime + 0.02;
    [[880, 0], [1175, 0.16], [1568, 0.32], [1175, 0.75], [1568, 0.91]].forEach(([fq, d]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = fq;
      g.gain.setValueAtTime(0, t0 + d);
      g.gain.linearRampToValueAtTime(0.18, t0 + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + d + 0.6);
      o.connect(g); g.connect(ac.destination); o.start(t0 + d); o.stop(t0 + d + 0.65);
    });
  }

  /* ---------- logika časovače ---------- */
  let loop = null;
  const runLoop = (on) => { if (on && !loop) loop = setInterval(tick, 250); if (!on && loop) { clearInterval(loop); loop = null; } };
  function tick() {
    if (!S.running) return;
    const l = Math.max(0, Math.ceil((S.endAt - Date.now()) / 1000));
    if (l !== S.left) { S.left = l; render(); }
    if (l <= 0) finish(false);
  }
  // stav pro ostatní části stránky (např. Sheryl v assets/sheryl.js): ended = právě skončená fáze
  const emit = (ended) => { try { window.dispatchEvent(new CustomEvent('pomodoro:state', { detail: { mode: S.mode, running: S.running, ended: ended || null } })); } catch (e) { /* ignore */ } };
  function start() { unlock(); if (S.left <= 0) S.left = full(S.mode); S.running = true; S.endAt = Date.now() + S.left * 1000; msg.textContent = ''; save(); runLoop(true); render(); emit(); }
  function pause() { tick(); S.running = false; runLoop(false); save(); render(); emit(); }
  function setMode(m, autostart) { S.mode = m; S.left = full(m); S.running = false; runLoop(false); if (autostart) start(); else { save(); render(); } }
  function finish(skipped) {
    const was = S.mode;
    let next;
    if (was === 'work') {
      if (!skipped) { S.round++; S.done++; }
      next = S.round > 0 && S.round >= S.set.every ? 'long' : 'short';
    } else {
      next = 'work';
      if (was === 'long') S.round = 0;
    }
    if (!skipped) {
      chime();
      try { navigator.vibrate && navigator.vibrate([120, 80, 120]); } catch (e) { /* ignore */ }
      msg.textContent = was === 'work'
        ? (next === 'long' ? 'Super, celé kolo hotové! Dlouhá pauza 🌸' : `Hotovo, ${S.done}. pomodoro dnes! Dej si pauzu 🌸`)
        : 'Pauza skončila, jdeme na to 💗';
      if (!S.open) root.classList.add('is-ding');
    } else msg.textContent = '';
    setMode(next, !skipped && S.set.auto);
    if (!skipped) emit(was); else emit();
  }

  /* ---------- poloha a přetahování ---------- */
  function bounds() {
    const m = 8;
    let bottom = window.innerHeight;
    const tb = document.getElementById('tabbar');
    if (tb) { const r = tb.getBoundingClientRect(); if (r.height && r.top > 0 && r.top < bottom) bottom = r.top; } // spodní lišta na mobilu (fixed → offsetParent nepomůže)
    card.style.maxHeight = Math.max(200, bottom - 2 * m) + 'px'; // karta se vejde nad spodní lištu, zbytek se posouvá
    const w = root.offsetWidth, h = root.offsetHeight;
    return { x0: m, y0: m, x1: Math.max(m, window.innerWidth - w - m), y1: Math.max(m, bottom - h - m) };
  }
  function place(x, y) {
    if (!root.offsetWidth) return; // skrytý: poloha zůstane uložená
    const b = bounds();
    if (x == null || y == null) { x = b.x1 - 8; y = b.y1 - 8; }
    S.x = Math.round(Math.min(Math.max(x, b.x0), b.x1));
    S.y = Math.round(Math.min(Math.max(y, b.y0), b.y1));
    root.style.left = S.x + 'px';
    root.style.top = S.y + 'px';
  }
  // rozbalení: karta se otevře u bubliny (pravý horní roh na místě); sbalení: bublina se vrátí přesně tam, kde byla před otevřením
  function toggleOpen(open) {
    const r = root.getBoundingClientRect();
    if (open) { S.bx = S.x; S.by = S.y; }
    S.open = open;
    if (open) root.classList.remove('is-ding');
    render();
    if (open) place(r.right - root.offsetWidth, r.top);
    else if (S.bx != null && S.by != null) place(S.bx, S.by);
    else place(null, null);
    save();
    if (open) $('.pomo-go').focus({ preventScroll: true }); else bubble.focus({ preventScroll: true });
  }
  let dragged = false;
  function dragify(handle) {
    handle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      const btn = e.target.closest('button');
      if (btn && btn !== handle) return; // tlačítka v hlavičce se netahají
      const r = root.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
      let moved = false;
      dragged = false;
      try { handle.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
      const mv = (ev) => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        moved = true; root.classList.add('is-drag');
        place(r.left + dx, r.top + dy);
      };
      const up = () => {
        handle.removeEventListener('pointermove', mv);
        handle.removeEventListener('pointerup', up);
        handle.removeEventListener('pointercancel', up);
        root.classList.remove('is-drag');
        if (moved) { dragged = true; save(); }
      };
      handle.addEventListener('pointermove', mv);
      handle.addEventListener('pointerup', up);
      handle.addEventListener('pointercancel', up);
    });
  }
  dragify(bubble);
  dragify(head);

  /* ---------- ovládání ---------- */
  bubble.addEventListener('click', () => { if (dragged) { dragged = false; return; } toggleOpen(true); });
  root.addEventListener('click', (e) => {
    const tab = e.target.closest('.pomo-tabs button');
    if (tab) { if (tab.dataset.mode !== S.mode) { msg.textContent = ''; setMode(tab.dataset.mode, false); } return; }
    const st = e.target.closest('[data-step]');
    if (st) { setVal(st.dataset.step, S.set[st.dataset.step] + Number(st.dataset.d)); return; }
    const a = e.target.closest('[data-act]');
    if (!a) return;
    const act = a.dataset.act;
    if (act === 'go') S.running ? pause() : start();
    else if (act === 'reset') { msg.textContent = ''; setMode(S.mode, false); }
    else if (act === 'skip') finish(true);
    else if (act === 'min') toggleOpen(false);
    else if (act === 'set') { setBox.hidden = !setBox.hidden; a.setAttribute('aria-expanded', String(!setBox.hidden)); place(S.x, S.y); }
    else if (act === 'home') { S.bx = S.by = null; place(null, null); save(); }
  });
  function setVal(k, v) {
    v = Math.round(Number(v));
    if (!isFinite(v)) v = S.set[k];
    v = Math.min(Math.max(v, LIM[k][0]), LIM[k][1]);
    const old = S.set[k];
    S.set[k] = v;
    // nastavení délky se hned projeví, pokud aktuální fáze ještě nezačala
    if (k === S.mode && !S.running && S.left === old * 60) S.left = v * 60;
    save(); render();
  }
  root.querySelectorAll('[data-set]').forEach((inp) => {
    inp.addEventListener('change', () => setVal(inp.dataset.set, inp.value));
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') inp.blur(); });
  });
  root.querySelectorAll('[data-sw]').forEach((inp) => inp.addEventListener('change', () => { S.set[inp.dataset.sw] = inp.checked; if (inp.checked) unlock(); save(); }));
  card.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); toggleOpen(false); } });
  window.addEventListener('resize', () => place(S.x, S.y));
  document.addEventListener('visibilitychange', tick);
  // skrytý widget (načítání, přihlášení, vypnuto) má nulovou velikost: umístit ho až ve chvíli, kdy se objeví
  if (window.ResizeObserver) new ResizeObserver(() => place(S.x, S.y)).observe(root);
  // jistota i bez vykreslování (skrytá záložka): aplikace se odkryje přidáním třídy na <html> (ready, auth-open)
  new MutationObserver(() => place(S.x, S.y)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  /* ---------- rozhraní pro aplikaci: vypínač v Nastavení, tlačítko v novinkách ---------- */
  let enabled = true;
  window.Pomodoro = {
    enable(on) {
      on = on !== false;
      if (on === enabled) return;
      enabled = on;
      root.classList.toggle('is-off', !on);
      if (!on && S.running) pause();
      if (on) place(S.x, S.y);
    },
    open() { if (enabled && !S.open) toggleOpen(true); },
  };

  render();
  place(S.x, S.y);
  if (S.running) { runLoop(true); tick(); setTimeout(emit, 1500); }
})();
