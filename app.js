/* Právo (2PR102) – výukový kurz, příprava na ústní zkoušku a průběžný test (vanilla JS, bez build kroku) */
(() => {
  'use strict';

  // ---------- helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat(Infinity)) {
      if (kid == null || kid === false) continue;
      el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function md(s) {
    if (!s) return '';
    return String(s).split(/\n{2,}/).map((p) => {
      let t = esc(p.trim());
      t = t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<i>$2</i>').replace(/\n/g, '<br>');
      return '<p>' + t + '</p>';
    }).join('');
  }
  const mdInline = (s) => md(s).replace(/^<p>|<\/p>$/g, '');
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9%]+/g, ' ').trim();
  const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const pct = (x) => Math.round(x * 100);
  const plural = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);
  const fmtNum = (v) => (typeof v === 'number' ? v.toLocaleString('cs-CZ', { maximumFractionDigits: 2 }) : v);

  const ICON = {
    home: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    cards: '<rect x="3" y="6" width="14" height="15" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v13"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    test: '<path d="M9 3h6l1 2h3v16H5V5h3z"/><path d="m9 13 2 2 4-4"/>',
    redo: '<path d="M4 4v6h6"/><path d="M4.5 15a8 8 0 1 0 1.9-8.4L4 10"/>',
    hash: '<path d="M5 9h14M5 15h14M10 3 8 21M16 3l-2 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    left: '<path d="m15 5-7 7 7 7"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    up: '<path d="m5 15 7-7 7 7"/>',
    down: '<path d="m5 9 7 7 7-7"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    flag: '<path d="M5 21V4h11l-1.5 4L16 12H5"/>',
    moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
    scales: '<path d="M12 4.5v15M8 19.5h8M5 7.5h14"/><path d="M5 7.5 2.4 13h5.2zM19 7.5 16.4 13h5.2z"/>',
  };
  const icon = (n) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '1.8'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICON[n] || ''; return s; };

  let toastT;
  function toast(msg) {
    $('.toast')?.remove(); clearTimeout(toastT);
    const t = h('div', { class: 'toast', role: 'status' }, msg); document.body.append(t);
    toastT = setTimeout(() => t.remove(), 2600);
  }

  // ---------- data ----------
  let C = null; // course
  const IDX = { lessons: {}, questions: {}, cards: {}, topicOf: {}, lessonOrder: [], oral: {}, oralList: [] };

  function indexCourse() {
    for (const t of C.topics) {
      t.lessons.forEach((l, i) => { l._topic = t.id; l._n = i + 1; IDX.lessons[l.id] = l; IDX.topicOf[l.id] = t.id; IDX.lessonOrder.push(l.id); });
      for (const q of t.questions) { q._topic = t.id; IDX.questions[q.id] = q; }
      for (const c of t.flashcards) { c._topic = t.id; IDX.cards[c.id] = c; }
      for (const o of t.oral || []) { o._topic = t.id; IDX.oral[o.n] = o; }
    }
    for (const q of C.bank || []) { q._topic = q._topic || q.topic; IDX.questions[q.id] = q; }
    IDX.oralList = Object.values(IDX.oral).sort((a, b) => a.n - b.n);
  }
  const topicById = (id) => (id === 'mapa' ? MAPTOPIC : C.topics.find((t) => t.id === id));
  const SHORT = { 'm1-pravo': 'Právo a prameny', 'm2-osoby': 'Osoby', 'm2-podnikani': 'Podnikání a rejstříky', 'm3-korporace': 'Korporace obecně', 'm3-spolecnosti': 'Obchodní společnosti', 'm4-veci': 'Věci a cenné papíry', 'm4-vecnaprava': 'Věcná práva', 'm5-jednani': 'Právní jednání', 'm6-zavazky': 'Závazky', 'm6-zajisteni': 'Zajištění a zánik', 'm6-smlouvy': 'Smlouvy', 'm7-odpovednost': 'Odpovědnost', 'm7-spory': 'Soudy a spory', 'm8-skutecny': 'Skutečný test', 'm8-master': 'Master 5–7' };
  const REAL_TOPIC = 'm8-skutecny'; // otázky ze skutečného testu; v testu nanečisto jsou v C.bank (real: true)
  const MODNAME = { 1: 'Základy práva', 2: 'Osoby a podnikání', 3: 'Obchodní korporace', 4: 'Věci a věcná práva', 5: 'Právní jednání', 6: 'Závazky a smlouvy', 7: 'Odpovědnost a spory', 8: 'Na test' };
  const modLabel = (m) => 'Modul ' + m + (MODNAME[m] ? ' · ' + MODNAME[m] : '');
  const short = (t) => SHORT[t.id] || t.title;

  // ---------- state & sync ----------
  const LS_KEY = 'pravo-kurz-v1';
  const blank = () => ({ v: 1, lessons: {}, cards: {}, q: {}, wrong: {}, tests: [], ot: {}, oral: {}, osim: [], log: [], map: {}, days: {}, prof: {}, pT: 0, seen: {}, settings: { testDate: '', newPerDay: 25, theme: 'system' }, sT: 0, resetAt: 0 });
  let S = blank();
  // signed in: every account keeps its own copy in this browser (pravo-kurz-v1:{uid}); without accounts the old key
  const Sync = { uid: null, email: '', created: 0, loaded: false, on: false, timer: null, pending: false, again: false };
  const lsKey = () => (Sync.uid ? LS_KEY + ':' + Sync.uid : LS_KEY);
  const readLocal = (key) => { try { const raw = localStorage.getItem(key); return raw ? Object.assign(blank(), JSON.parse(raw)) : null; } catch (e) { return null; } };
  function loadLocal() { S = readLocal(lsKey()) || blank(); }
  // merge two states entry-by-entry using per-entry timestamps; "Začít znovu" (resetAt) drops everything older
  function merge(a, b) {
    const out = blank();
    const tsOf = (e) => (typeof e === 'number' ? Math.abs(e) : e && e.t) || 0;
    const mapMerge = (x = {}, y = {}, ts = tsOf) => {
      const r = { ...x };
      for (const [k, v] of Object.entries(y)) if (!(k in r) || ts(v) > ts(r[k])) r[k] = v;
      return r;
    };
    out.resetAt = Math.max(a.resetAt || 0, b.resetAt || 0);
    const fresh = (o) => (out.resetAt ? Object.fromEntries(Object.entries(o).filter(([, v]) => tsOf(v) >= out.resetAt)) : o);
    out.lessons = fresh(mapMerge(a.lessons, b.lessons));
    out.cards = fresh(mapMerge(a.cards, b.cards));
    out.q = fresh(mapMerge(a.q, b.q));
    out.map = fresh(mapMerge(a.map, b.map));
    // cvičné testy SE_102: newer record wins, but the best score and number of tries never go down
    out.ot = fresh(mapMerge(a.ot, b.ot));
    for (const k of Object.keys(out.ot)) { const x = (a.ot || {})[k], y = (b.ot || {})[k]; if (x && y) out.ot[k] = { ...out.ot[k], best: Math.max(x.best || 0, y.best || 0), tries: Math.max(x.tries || 0, y.tries || 0) }; }
    // ústní otázky: newer record wins, the best score and number of tries never go down
    out.oral = fresh(mapMerge(a.oral, b.oral));
    for (const k of Object.keys(out.oral)) { const x = (a.oral || {})[k], y = (b.oral || {})[k]; if (x && y) out.oral[k] = { ...out.oral[k], best: Math.max(x.best || 0, y.best || 0), tries: Math.max(x.tries || 0, y.tries || 0) }; }
    const seenO = new Set(); out.osim = [...(a.osim || []), ...(b.osim || [])].filter((t) => t && t.ts >= out.resetAt && (seenO.has(t.ts) ? false : seenO.add(t.ts))).sort((x, y) => x.ts - y.ts).slice(-30);
    out.seen = fresh(mapMerge(a.seen, b.seen, (e) => e || 0));
    const seenL = new Set(); out.log = [...(a.log || []), ...(b.log || [])].filter((e) => e && e.ts >= out.resetAt && (seenL.has(e.ts + e.k + e.id) ? false : seenL.add(e.ts + e.k + e.id))).sort((x, y) => x.ts - y.ts).slice(-600);
    out.prof = (b.pT || 0) > (a.pT || 0) ? { ...(b.prof || {}) } : { ...(a.prof || {}) };
    out.pT = Math.max(a.pT || 0, b.pT || 0);
    out.days = mapMerge(a.days, b.days, (e) => e || 0);
    // wrong pool: keep entries whose latest record says wrong
    const w = fresh(mapMerge(a.wrong, b.wrong, (e) => Math.abs(e || 0)));
    out.wrong = Object.fromEntries(Object.entries(w).filter(([, v]) => v > 0));
    const seen = new Set(); out.tests = [...(a.tests || []), ...(b.tests || [])].filter((t) => t.ts >= out.resetAt && (seen.has(t.ts) ? false : seen.add(t.ts))).sort((x, y) => x.ts - y.ts).slice(-40);
    out.settings = (b.sT || 0) > (a.sT || 0) ? { ...out.settings, ...b.settings } : { ...out.settings, ...a.settings };
    out.sT = Math.max(a.sT || 0, b.sT || 0);
    return out;
  }
  const writeLocal = () => { try { localStorage.setItem(lsKey(), JSON.stringify(S)); } catch (e) { /* ignore */ } };
  function save() {
    writeLocal();
    if (Sync.uid) { setSync(false, 'Ukládám…'); clearTimeout(Sync.timer); Sync.timer = setTimeout(pushRemote, 1500); }
  }
  // read the account's copy, merge it with this device's, write the result back (another device may have saved meanwhile)
  async function pushRemote() {
    if (!Sync.uid || !window.KurzCloud) return;
    if (Sync.pending) { Sync.again = true; return; }
    Sync.pending = true;
    const uid = Sync.uid;
    try {
      const remote = await window.KurzCloud.load(uid);
      if (uid !== Sync.uid) return;
      if (remote && remote.state) S = merge(S, Object.assign(blank(), JSON.parse(remote.state)));
      await window.KurzCloud.save(uid, JSON.stringify(S), Sync.email);
      writeLocal();
      setSync(true);
    } catch (e) { setSync(false, navigator.onLine === false ? 'Offline, uloží se po připojení' : 'Neuloženo, zkusím to znovu'); clearTimeout(Sync.timer); Sync.timer = setTimeout(pushRemote, 15000); }
    finally { Sync.pending = false; if (Sync.again) { Sync.again = false; pushRemote(); } }
  }
  // back in the window: pick up what another device saved
  async function pullRemote() {
    if (!Sync.uid || !window.KurzCloud || Sync.pending) return;
    try {
      const remote = await window.KurzCloud.load(Sync.uid);
      if (!remote || !remote.state) return;
      const before = JSON.stringify(S);
      S = merge(S, Object.assign(blank(), JSON.parse(remote.state)));
      if (JSON.stringify(S) !== before) { writeLocal(); applyTheme(); if (!/^(kviz|test|karticky)/.test(location.hash.slice(1))) route(); }
      setSync(true);
    } catch (e) { /* stay with the local copy */ }
  }
  function setSync(on, text) {
    Sync.on = on;
    const label = text || (on ? 'Uloženo v účtu' : Sync.uid ? 'Ukládám…' : 'Pokrok v tomto zařízení');
    if (window.Sheryl && Sync.uid) window.Sheryl.sync(on ? 'ok' : /Neuloženo|Offline/.test(label) ? 'err' : 'busy', label);
    for (const id of ['sync-side']) { const el = document.getElementById(id); if (!el) continue; el.dataset.on = on ? '1' : '0'; el.dataset.state = on ? 'ok' : /Neuloženo|Offline/.test(label) ? 'err' : 'busy'; el.querySelector('span').textContent = id === 'sync-top' ? (on ? 'Uloženo' : '') : label; el.title = label; }
  }

  // ---------- account (Firebase) ----------
  function authScreen() {
    $('.auth-screen')?.remove();
    let mode = 'in';
    const email = h('input', { type: 'email', id: 'auth-email', autocomplete: 'email', inputmode: 'email', autocapitalize: 'off', spellcheck: 'false', required: true });
    const pass = h('input', { type: 'password', id: 'auth-pass', autocomplete: 'current-password', minlength: 6, required: true });
    const msg = h('p', { class: 'auth-msg', role: 'status' });
    const submit = h('button', { class: 'btn primary', type: 'submit' });
    const swap = h('button', { class: 'btn ghost', type: 'button' });
    const forgot = h('button', { class: 'linkish', type: 'button' }, 'Zapomenuté heslo');
    const title = h('h1');
    const sub = h('p', { class: 'muted' });
    const draw = () => {
      title.textContent = mode === 'in' ? 'Přihlášení' : 'Nový účet';
      sub.textContent = 'Účet slouží k synchronizaci pokroku.';
      submit.textContent = mode === 'in' ? 'Přihlásit' : 'Vytvořit účet';
      swap.textContent = mode === 'in' ? 'Vytvořit nový účet' : 'Už mám účet';
      pass.autocomplete = mode === 'in' ? 'current-password' : 'new-password';
      forgot.hidden = mode !== 'in';
      msg.textContent = ''; msg.className = 'auth-msg';
    };
    const say = (text, ok) => { msg.textContent = text; msg.className = 'auth-msg ' + (ok ? 'ok' : 'bad'); };
    const busy = (on) => { submit.disabled = on; swap.disabled = on; };
    const form = h('form', { class: 'card stack auth-card', novalidate: true },
      h('div', { class: 'brand' }, $('.brand-mark') ? $('.brand-mark').cloneNode(true) : null, h('span', { class: 'eyebrow' }, 'Právo · příprava na zkoušku')),
      title, sub,
      h('div', { class: 'field' }, h('label', { for: 'auth-email' }, 'E-mail'), email),
      h('div', { class: 'field' }, h('label', { for: 'auth-pass' }, 'Heslo'), pass),
      msg, submit, h('div', { class: 'row', style: 'justify-content:space-between' }, swap, forgot));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!email.value.trim()) return say('Zadej e-mail.');
      if (pass.value.length < 6) return say('Heslo musí mít aspoň 6 znaků.');
      busy(true); say(mode === 'in' ? 'Přihlašuji…' : 'Zakládám účet…', true);
      try { await (mode === 'in' ? window.KurzCloud.signIn(email.value, pass.value) : window.KurzCloud.signUp(email.value, pass.value)); }
      catch (err) { say(err.message); busy(false); }
    });
    swap.addEventListener('click', () => { mode = mode === 'in' ? 'up' : 'in'; draw(); });
    forgot.addEventListener('click', async () => {
      if (!email.value.trim()) { email.focus(); return say('Napiš nahoru e-mail účtu a klepni znovu.'); }
      try { await window.KurzCloud.resetPassword(email.value); say('Odkaz na nové heslo je na cestě do e-mailu (koukni i do spamu).', true); } catch (err) { say(err.message); }
    });
    draw();
    const screen = h('div', { class: 'auth-screen' }, form);
    document.body.append(screen);
    document.documentElement.classList.add('auth-open');
    setTimeout(() => email.focus({ preventScroll: true }), 60);
  }

  // ---------- "add to home screen" guide ----------
  let installEvt = null; // Android/Chrome/Edge offer a direct install prompt
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const platform = () => { const ua = navigator.userAgent; if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'; if (/Android/.test(ua)) return 'android'; return 'pc'; };
  // icons of the real browser buttons: Material Symbols by Google, Apache License 2.0 (fonts.google.com/icons)
  const UI_ICON = {"ios_share":"M220-80q-24 0-42-18t-18-42v-469q0-24 18-42t42-18h169v60H220v469h520v-469H569v-60h171q24 0 42 18t18 42v469q0 24-18 42t-42 18H220Zm229-267v-457l-88 88-43-43 161-161 161 161-43 43-88-88v457h-60Z","add_box":"M450-280h60v-170h170v-60H510v-170h-60v170H280v60h170v170ZM180-120q-24 0-42-18t-18-42v-600q0-24 18-42t42-18h600q24 0 42 18t18 42v600q0 24-18 42t-42 18H180Zm0-60h600v-600H180v600Zm0-600v600-600Z","more_vert":"M479.86-160Q460-160 446-174.14t-14-34Q432-228 446.14-242t34-14Q500-256 514-241.86t14 34Q528-188 513.86-174t-34 14Zm0-272Q460-432 446-446.14t-14-34Q432-500 446.14-514t34-14Q500-528 514-513.86t14 34Q528-460 513.86-446t-34 14Zm0-272Q460-704 446-718.14t-14-34Q432-772 446.14-786t34-14Q500-800 514-785.86t14 34Q528-732 513.86-718t-34 14Z","mobile_arrow_down":"M260-40q-24.75 0-42.37-17.63Q200-75.25 200-100v-760q0-24 18-42t42-18h438q24.75 0 42.38 17.62Q758-884.75 758-860v150q18 3 30 16.95 12 13.96 12 31.63V-587q0 19-12 33t-30 17v437q0 24.75-17.62 42.37Q722.75-40 698-40H260Zm0-60h438v-760H260v760Zm0 0v-760 760Zm220-218 155-155-43-43-82 82v-194h-60v194l-82-82-43 43 155 155Z","install_desktop":"M330-120v-80H140q-24 0-42-18t-18-42v-520q0-24 18-42t42-18h360v60H140v520h680v-140h60v140q0 24-18 42t-42 18H630v80H330Zm350-294L494-600l42-42 114 114v-312h60v312l114-114 42 42-186 186Z","more_horiz":"M207.86-432Q188-432 174-446.14t-14-34Q160-500 174.14-514t34-14Q228-528 242-513.86t14 34Q256-460 241.86-446t-34 14Zm272 0Q460-432 446-446.14t-14-34Q432-500 446.14-514t34-14Q500-528 514-513.86t14 34Q528-460 513.86-446t-34 14Zm272 0Q732-432 718-446.14t-14-34Q704-500 718.14-514t34-14Q772-528 786-513.86t14 34Q800-460 785.86-446t-34 14Z"};
  const uiIcon = (n) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 -960 960 960'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<path fill="currentColor" d="' + UI_ICON[n] + '"/>'; return s; };
  // a step is a list of parts: plain text, or [icon, label] drawn like the real button
  const key = (ic, label) => h('span', { class: 'ui-key' }, ic ? uiIcon(ic) : null, label || null);
  function installGuide() {
    const steps = {
      ios: ['iPhone a iPad', 'Safari', [
        ['Klepni na', ['ios_share', 'Sdílet'], 'dole na liště (na iPadu vpravo nahoře). V novém Safari je schované pod', ['more_horiz', null], '.'],
        ['Sjeď dolů a vyber', ['add_box', 'Přidat na plochu'], '.'],
        ['Vpravo nahoře potvrď', [null, 'Přidat'], '. Na ploše přibude ikonka se špendlíkem.'],
      ]],
      android: ['Android', 'Chrome', [
        ['Vpravo nahoře klepni na', ['more_vert', null], '.'],
        ['Vyber', ['mobile_arrow_down', 'Přidat na plochu'], 'nebo', ['mobile_arrow_down', 'Instalovat aplikaci'], '.'],
        ['Potvrď', [null, 'Instalovat'], '. Ikonka se objeví na ploše.'],
      ]],
      pc: ['Počítač', 'Chrome nebo Edge', [
        ['Vpravo v adresním řádku klikni na', ['install_desktop', null], '.'],
        ['Když tam není, otevři', ['more_vert', null], '(v Edgi', ['more_horiz', null], ') → „Uložit a sdílet“ → „Nainstalovat stránku jako aplikaci“ (v Edgi „Aplikace“ → „Nainstalovat tento web jako aplikaci“).'],
        ['Potvrď', [null, 'Nainstalovat'], '. Kurz se pak otevírá ve vlastním okně.'],
      ]],
    };
    const mine = platform();
    const part = (p) => (Array.isArray(p) ? key(p[0], p[1]) : (/^[.,)]/.test(p) ? '' : ' ') + p + (/[(]$/.test(p) ? '' : ' '));
    const block = (k) => h('div', { class: 'guide-block', 'data-os': k },
      h('div', { class: 'guide-head' }, h('b', null, steps[k][0]), h('span', { class: 'muted' }, steps[k][1])),
      h('ol', { class: 'guide-steps' }, steps[k][2].map((st, i) => h('li', null, h('span', { class: 'guide-n' }, i + 1), h('span', { class: 'guide-t' }, st.map(part))))));
    const others = Object.keys(steps).filter((k) => k !== mine);
    return h('div', { class: 'stack', style: 'gap:14px' },
      installEvt ? h('button', { class: 'btn primary', type: 'button', onclick: async () => { installEvt.prompt(); try { await installEvt.userChoice; } catch (e) { /* ignore */ } installEvt = null; } }, 'Nainstalovat na plochu') : null,
      block(mine),
      h('details', { class: 'old-import' }, h('summary', null, 'Jiné zařízení'), ...others.map(block)));
  }
  // ---------- "Co je nového": po otevření aplikace jednou ukáže nejnovější zveřejněnou novinku ----------
  // Nová položka jde na začátek. Ukáže se jen se zverejnit: true; o zveřejnění rozhoduje u každé verze uživatel.
  const NEWS = [
    { id: '2026-12-21-na-test', zverejnit: true, date: '21. 12. 2026', title: 'Nově: modul Na test', cta: { label: 'Otevřít skutečný test', href: '#tema-m8-skutecny' }, items: [
      ['🎯', 'Skutečný test 12/2026', '32 otázek, které studenti zapsali ze skutečného průběžného testu. Všechny termíny měly skoro stejných 25 otázek. U každé je správná odpověď, proč platí a na co si dát pozor.'],
      ['📝', 'Generálka ze skutečných otázek', 'V testu nanečisto vyber Otázky → „skutečný test 12/2026“ a spustíš všech 32 otázek najednou.'],
      ['🧠', 'Master opakování: moduly 5–7', 'Jednání, závazky, smlouvy, odpovědnost a soudy na jednom místě: rozdíly v tabulkách, hesla jedním slovem, lhůty a chytáky. Zvládneš to za hodinu až hodinu a půl.'],
      ['⚠️', 'Znění je podle studentů', 'Otázky jsou zapsané zpaměti, takže se od testu můžou mírně lišit. Kde se studenti neshodli, je to u otázky napsané.'],
    ] },
    { id: '2026-12-20-pomodoro', zverejnit: true, date: '20. 12. 2026', title: 'Nově: pomodoro časovač', items: [
      ['🍅', 'Pomodoro časovač', 'Vpravo dole je rajčátko. Klepni na něj a spusť 25 minut učení, pak přijde pauza. Délku učení i pauz si nastavíš pod ozubeným kolečkem.'],
      ['✋', 'Dej si ho, kam chceš', 'Rajčátko i otevřený časovač přetáhneš kamkoli na obrazovce. Barvy se řídí pozadím, které máš zvolené.'],
      ['⚙️', 'Nechceš ho? Vypni ho', 'V Nastavení přepni Pomodoro časovač na vypnutý.'],
      ['📱', 'iPad na šířku', 'Boční panel je teď přes celou výšku obrazovky a nic se v něm neposouvá.'],
    ] },
  ];
  const NEWS_KEY = 'pravo-novinky';
  function maybeNews() {
    const n = NEWS.find((x) => x.zverejnit);
    if (!n || $('.modal') || $('.auth-screen')) return false;
    let seen = ''; try { seen = localStorage.getItem(NEWS_KEY) || ''; } catch (e) { /* ignore */ }
    if (seen === n.id) return false;
    const close = () => { try { localStorage.setItem(NEWS_KEY, n.id); } catch (e) { /* ignore */ } modal.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const tryIt = n.id.includes('pomodoro') && window.Pomodoro && S.settings.pomodoro !== false;
    const modal = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'news-title' },
      h('div', { class: 'card stack modal-card news-card' },
        h('span', { class: 'eyebrow' }, 'Co je nového · ' + n.date),
        h('h2', { id: 'news-title' }, n.title),
        h('ul', { class: 'news-list' }, n.items.map(([ic, t, d]) => h('li', null, h('span', { class: 'news-ic', 'aria-hidden': 'true' }, ic), h('div', null, h('b', null, t), h('p', null, d))))),
        h('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px' },
          tryIt ? h('button', { class: 'btn primary', type: 'button', onclick: () => { close(); window.Pomodoro.open(); } }, 'Vyzkoušet pomodoro') : null,
          n.cta ? h('a', { class: 'btn primary', href: n.cta.href, onclick: () => close() }, n.cta.label) : null,
          h('button', { class: 'btn', type: 'button', onclick: close }, 'Rozumím'))));
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', onKey);
    document.body.append(modal);
    return true;
  }
  function maybeInstallTip() {
    let seen = false; try { seen = !!localStorage.getItem('pravo-install-tip'); } catch (e) { /* ignore */ }
    if (seen || isStandalone() || $('.modal')) return;
    const close = () => { try { localStorage.setItem('pravo-install-tip', '1'); } catch (e) { /* ignore */ } modal.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const modal = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'install-title' },
      h('div', { class: 'card stack modal-card' },
        h('span', { class: 'eyebrow' }, 'Tip'),
        h('h2', { id: 'install-title' }, 'Přidej si kurz na plochu'),
        h('p', { class: 'muted' }, 'Pak se otevře jedním klepnutím jako aplikace, bez adresního řádku. Návod najdeš i později v Nastavení.'),
        installGuide(),
        h('button', { class: 'btn', type: 'button', onclick: close }, 'Rozumím')));
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', onKey);
    document.body.append(modal);
  }
  // hide the start-up loader once fonts are in (or after 1.5 s at most), so the first frame is the finished page
  function appReady() {
    const root = document.documentElement;
    if (root.classList.contains('ready')) return;
    let done = false;
    const go = () => { if (done) return; done = true; root.classList.add('ready'); const b = $('#boot-screen'); if (b) { b.classList.add('out'); setTimeout(() => b.remove(), 400); } };
    Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1500))]).then(() => setTimeout(go, 30), go);
    setTimeout(go, 3000);
  }
  function closeAuth() { $('.auth-screen')?.remove(); document.documentElement.classList.remove('auth-open'); }
  async function onUser(user) {
    if (!user) {
      trackFlush(); clearTimeout(Sync.timer); Sync.uid = null; Sync.email = ''; Sync.loaded = false; Admin.ok = null; Gift.email = null; Gift.got = []; sherylSync();
      S = blank(); applyTheme(); setSync(false, 'Nepřihlášeno');
      $('#main')?.replaceChildren(); authScreen(); appReady();
      return;
    }
    if (user.uid === Sync.uid) return;
    trackFlush(); Admin.ok = null; Sync.loaded = false;
    Sync.uid = user.uid; Sync.email = user.email; Sync.created = user.created || 0;
    loadLocal();
    // progress from before accounts existed on this device goes into the first account that signs in here
    const legacy = readLocal(LS_KEY);
    if (legacy) { S = merge(S, legacy); try { localStorage.removeItem(LS_KEY); } catch (e) { /* ignore */ } }
    closeAuth(); applyTheme(); route(); appReady();
    setTimeout(() => { if (!maybeNews()) maybeInstallTip(); }, 900);
    trackFlush(true); // the account shows up in the overview (e-mail, since when) even before any time is counted
    setSync(false, 'Načítám z účtu…');
    await pushRemote();
    Sync.loaded = true;
    applyTheme(); if (!/^(kviz|test|karticky)/.test(location.hash.slice(1))) route();
    giftCheck();
  }
  function initSync() {
    if (!window.KurzCloud) { setSync(false); return; }
    window.KurzCloud.onUser(onUser);
    initTracking();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pullRemote(); else if (Sync.timer && Sync.uid) { clearTimeout(Sync.timer); pushRemote(); } });
    window.addEventListener('online', () => { if (Sync.uid) pushRemote(); });
  }

  // ---------- time spent in the course ----------
  // Counts only real use: the page is on screen and the person touched, scrolled or typed recently. Reading a lesson
  // or thinking over a test question may take a while without input, so those areas allow a longer pause.
  // Seconds per day and area go to stats/{uid} (only the account itself and the course admin can read them).
  const AREA_PAUSE = { lekce: 180, test: 180, kviz: 120, karticky: 90, ustni: 240, jine: 60 };
  const Track = { secs: {}, day: '', n: 0, input: Date.now(), last: 0 };
  const dayKey = (d = today()) => new Date(d * 86400000).toISOString().slice(0, 10);
  function area() {
    const hs = decodeURIComponent(location.hash.slice(1)) || 'domu', head = hs.split('-')[0];
    if (hs === 'sprava') return null;
    if (head === 'l' || head === 'tema' || hs === 'lekce') return 'lekce';
    if (head === 'kviz' || hs === 'chyby') return 'kviz';
    if (hs === 'test' || head === 'testtema' || head === 'testmodul' || head === 'otest') return 'test';
    if (head === 'karticky') return 'karticky';
    if (head === 'ustni') return 'ustni';
    return 'jine';
  }
  function trackFlush(force) {
    const uid = Sync.uid; if (!uid || !window.KurzCloud || !window.KurzCloud.track) return;
    if (!Track.n && !force) return;
    const secs = Track.secs, day = Track.day, n = Track.n;
    Track.secs = {}; Track.n = 0;
    window.KurzCloud.track(uid, { email: Sync.email, created: Sync.created }, n ? day : '', secs).catch(() => {
      // offline: keep the seconds for the next try (same account and day only)
      if (Sync.uid !== uid || Track.day !== day) return;
      for (const [k, v] of Object.entries(secs)) Track.secs[k] = (Track.secs[k] || 0) + v;
      Track.n += n;
    });
  }
  function trackTick() {
    const now = Date.now(), step = Math.min(15, Math.round((now - (Track.last || now)) / 1000)); Track.last = now;
    const a = area();
    if (!Sync.uid || !a || !step || document.visibilityState !== 'visible' || document.documentElement.classList.contains('auth-open')) return;
    const pause = document.hasFocus() ? AREA_PAUSE[a] : 30;
    if (now - Track.input > pause * 1000) return;
    const d = dayKey();
    if (Track.day && d !== Track.day && Track.n) trackFlush();
    Track.day = d;
    Track.secs[a] = (Track.secs[a] || 0) + step; Track.n += step;
    if (Track.n >= 90) trackFlush();
  }
  function initTracking() {
    const seen = () => { Track.input = Date.now(); };
    for (const ev of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll', 'input']) document.addEventListener(ev, seen, { passive: true, capture: true });
    window.addEventListener('hashchange', seen);
    setInterval(trackTick, 5000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { trackTick(); trackFlush(); } else { Track.last = Date.now(); seen(); } });
    window.addEventListener('pagehide', () => { trackTick(); trackFlush(); });
  }

  // the first activity of the day lights (or keeps) the streak flame
  function markActivity(n = 1) { const d = today(), first = !S.days[d]; S.days[d] = (S.days[d] || 0) + n; if (first && C) { renderStreaks(); setTimeout(flameToast, 400); } }
  function streak() { let d = today(), n = 0; if (!S.days[d]) d--; while (S.days[d]) { n++; d--; } return n; }

  // ---------- mastery ----------
  function qMastered(id) { const r = S.q[id]; return r && r.last === 1 && r.ok >= 1 ? (r.st >= 2 ? 1 : 0.7) : 0; }
  function cardScore(id) { const c = S.cards[id]; if (!c) return 0; return Math.min(1, c.b / 4); }
  function topicStats(t) {
    const L = t.lessons.length, done = t.lessons.filter((l) => S.lessons[l.id]).length;
    const qs = t.questions.length ? t.questions.reduce((s, q) => s + qMastered(q.id), 0) / t.questions.length : 0;
    const cs = t.flashcards.length ? t.flashcards.reduce((s, c) => s + cardScore(c.id), 0) / t.flashcards.length : 0;
    const T = progressOf(S).topic[t.id];
    return { L, done, qs, cs, score: T.frac, best: T.best, passed: T.passed };
  }
  function overall() { return progressOf(S).frac; }

  // ---------- flashcards (Leitner) ----------
  const INTERVAL = [0, 1, 2, 4, 7, 14];
  // New cards per day: the user's setting, raised automatically so every card is seen
  // before the test date (the last day before the test stays free for review).
  function newPerDay() {
    const base = S.settings.newPerDay || 25;
    if (!S.settings.testDate) return base;
    const days = Math.ceil((new Date(S.settings.testDate + 'T08:00') - Date.now()) / 86400000);
    if (days <= 0) return base;
    const d = today();
    const total = C.topics.reduce((s, t) => s + t.flashcards.length, 0);
    const seenBeforeToday = Object.entries(S.cards).filter(([id, c]) => IDX.cards[id] && c.f !== d).length;
    return Math.max(base, Math.ceil((total - seenBeforeToday) / Math.max(1, days - 1)));
  }
  function dueCards(topicId) {
    const d = today();
    const all = C.topics.filter((t) => !topicId || t.id === topicId).flatMap((t) => t.flashcards);
    const due = all.filter((c) => S.cards[c.id] && S.cards[c.id].d <= d);
    const newToday = Object.values(S.cards).filter((c) => c.f === d).length;
    const allowNew = Math.max(0, newPerDay() - newToday);
    const fresh = all.filter((c) => !S.cards[c.id] && (!topicId || true)).filter((c) => S.lessons[c.lesson] || topicId).slice(0, allowNew);
    return { due, fresh };
  }
  function dueCount() { const d = today(); return Object.values(S.cards).filter((c) => c.d <= d).length; }
  function rateCard(id, r) {
    const d = today(), now = Date.now();
    const c = S.cards[id] || { b: 0, d, f: d, n: 0 };
    if (r === 1) { c.b = 1; c.d = d; } else if (r === 2) { c.b = Math.max(1, c.b); c.d = d + 1; } else { c.b = Math.min(5, c.b + 1); c.d = d + INTERVAL[c.b]; }
    c.n = (c.n || 0) + 1; c.t = now; S.cards[id] = c; markActivity(); save();
  }

  // ---------- question grading record ----------
  function recordAnswer(qid, ok) {
    const r = S.q[qid] || { ok: 0, bad: 0, st: 0 };
    if (ok) { r.ok++; r.st = (r.st || 0) + 1; } else { r.bad++; r.st = 0; }
    r.last = ok ? 1 : 0; r.t = Date.now(); S.q[qid] = r;
    if (!ok) S.wrong[qid] = Date.now();
    else if (S.wrong[qid] && r.st >= 2) S.wrong[qid] = -Date.now();
    markActivity(); save();
  }
  const wrongList = () => Object.entries(S.wrong).filter(([id, v]) => v > 0 && IDX.questions[id]).map(([id]) => IDX.questions[id]);

  // ---------- progress: lessons with their check, topic tests, module tests ----------
  // The main progress counts only finished steps: a lesson (read + its short check), the test of each topic and the
  // test of each module. Flashcards and the map are practice and do not count (they still earn rewards).
  const ORAL_OK = 80; // an oral question counts as prepared from 80 % of its outline
  const PASS = 75; // a topic or module test counts from 75 % (grade "velmi dobře")
  const scoreOf = (e) => Math.round((e.ok / Math.max(1, e.n)) * 100);
  const modules = () => [...new Set(C.topics.map((t) => t.module))];
  const topicsOf = (m) => C.topics.filter((t) => t.module === m);
  const kOf = (ts) => dayKey(Math.floor((ts - new Date(ts).getTimezoneOffset() * 60000) / 86400000));
  // every check and test attempt: k = l (lesson check) | t (topic test) | m (module test)
  function logAttempt(k, id, ok, n) {
    S.log = (S.log || []).concat({ ts: Date.now(), k, id: String(id), ok, n }).slice(-600);
    markActivity(); save();
    setTimeout(checkRewards, 900);
  }
  // works on any saved state (the admin overview reads other accounts' states too)
  function progressOf(st) {
    const L = st.lessons || {}, best = {};
    for (const e of st.log || []) { const key = e.k + ':' + e.id, s = scoreOf(e); if (!(key in best) || s > best[key]) best[key] = s; }
    const topic = {}, mod = {};
    for (const t of C.topics) {
      const done = t.lessons.filter((l) => L[l.id]).length, b = best['t:' + t.id] ?? null, passed = b != null && b >= PASS;
      topic[t.id] = { done, L: t.lessons.length, best: b, passed, frac: (done / Math.max(1, t.lessons.length)) * (2 / 3) + (passed ? 1 / 3 : 0) };
    }
    for (const m of modules()) {
      const ts = topicsOf(m), b = best['m:' + m] ?? null, passed = b != null && b >= PASS;
      const Lm = ts.reduce((a, t) => a + topic[t.id].L, 0), dm = ts.reduce((a, t) => a + topic[t.id].done, 0), tp = ts.filter((t) => topic[t.id].passed).length;
      mod[m] = { L: Lm, done: dm, T: ts.length, tPassed: tp, best: b, passed, frac: (dm / Math.max(1, Lm)) * 0.5 + (tp / ts.length) * 0.25 + (passed ? 0.25 : 0) };
    }
    const Ls = IDX.lessonOrder.length, lessons = IDX.lessonOrder.filter((id) => L[id]).length, ms = modules();
    const tPassed = C.topics.filter((t) => topic[t.id].passed).length, mPassed = ms.filter((m) => mod[m].passed).length;
    const O = IDX.oralList.length, oReady = IDX.oralList.filter((o) => ((st.oral || {})[o.n] || {}).best >= ORAL_OK).length;
    const frac = O ? (lessons / Ls) * 0.4 + (tPassed / C.topics.length) * 0.2 + (mPassed / ms.length) * 0.15 + (oReady / O) * 0.25 : (lessons / Ls) * 0.5 + (tPassed / C.topics.length) * 0.25 + (mPassed / ms.length) * 0.25;
    return { lessons, Ls, tPassed, T: C.topics.length, mPassed, M: ms.length, oReady, O, frac, topic, mod, best };
  }

  // ---------- rewards: badges unlock profile pictures and backgrounds ----------
  const AV_NAME = { 'sova-soudkyne': 'Sova soudkyně', kachnicka: 'Kachnička s průkazem', 'liska-podnikatelka': 'Liška podnikatelka', vcelka: 'Včelka s kravatou', lev: 'Lvíček', veverka: 'Veverka s oříškem', bobr: 'Bobr stavitel', papousek: 'Papoušek s brkem', slon: 'Sloník se svitkem', 'pejsek-hlidac': 'Pejsek hlídač', mysicka: 'Myška notářka', jezevec: 'Jezevec detektiv', holubice: 'Holubice smíru', mikrofon: 'Mikrofonek', kladivko: 'Kladívko', vahy: 'Zlaté váhy', 'dracek-paragraf': 'Dráček s paragrafem', kocka: 'Kočička', zajic: 'Zajíček', medvidek: 'Medvídek', kuratko: 'Kuřátko', jezek: 'Ježek', panda: 'Panda', koala: 'Koala', sova: 'Sova', liska: 'Liška', vlastovka: 'Vlaštovka', tucnak: 'Tučňák', zirafa: 'Žirafa', zelva: 'Želvička', krystal: 'Krystal', glob: 'Zeměkoule', balon: 'Balón', dracek: 'Dráček', jednorozec: 'Jednorožec', motyl: 'Motýlek', delfin: 'Delfín', mesic: 'Měsíček', 'kocour-mesic': 'Kocourek s měsíčkem' };
  const AV_FREE = ['kocka', 'zajic', 'medvidek', 'kuratko'];
  // exclusive gifts for one account: only the SHA-256 of its e-mail is kept here, the address itself never goes on the public web
  const GIFTS = [
    { id: 'dar-kocour-mesic', av: 'kocour-mesic', h: '5e54c9ea6e3bb5977e3dc4ae3a1eaec31c61b5a9005f594bf1019620d642e975', name: 'Dárek jen pro tebe', how: 'Exkluzivní profilovka, kterou má jen tvůj účet.' },
    // Sheryl (assets/sheryl.js): animated cat that learns along, same account as the picture above
    { id: 'dar-sheryl', sheryl: true, h: '5e54c9ea6e3bb5977e3dc4ae3a1eaec31c61b5a9005f594bf1019620d642e975', name: 'Ahoj, já jsem Sheryl', how: 'Exkluzivní dárek jen pro tvůj účet: budu se s tebou učit na právo. Potkáš mě na přehledu, v kvízech, u ústní zkoušky, u výsledků i u rajčátka.' },
  ];
  // local preview only: ?sheryl=1 on localhost acts as that account's gifts (never on the public web)
  const GIFT_TEST = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]sheryl=1\b/.test(location.search);
  const hasSheryl = () => Gift.got.some((g) => g.sheryl);
  // how lively Sheryl is at the pomodoro tomato (the only Sheryl setting); older saved true/false = občas/off
  const SH_POMO = ['off', 'konec', 'obcas', 'stale'];
  const sherylPomo = () => { const v = S && S.settings && S.settings.sheryl && S.settings.sheryl.pomo; return v === false ? 'off' : SH_POMO.includes(v) ? v : 'obcas'; };
  const sherylSync = () => { if (!window.Sheryl) return; window.Sheryl.configure({ pomo: sherylPomo() }); window.Sheryl.enable(hasSheryl()); };
  const Gift = { email: null, got: [] };
  async function checkGifts() {
    const email = (Sync.email || '').trim().toLowerCase();
    if (GIFT_TEST) { Gift.email = email; Gift.got = GIFTS.slice(); sherylSync(); return Gift.got; }
    if (email === Gift.email) return Gift.got;
    Gift.email = email; Gift.got = [];
    if (!email || !window.crypto || !crypto.subtle) { sherylSync(); return Gift.got; }
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email));
      const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
      if (Gift.email === email) Gift.got = GIFTS.filter((g) => g.h === hex);
    } catch (e) { /* ignore */ }
    sherylSync();
    return Gift.got;
  }
  // after sign-in: unlock the gift and announce it once (when no other window is open)
  function giftCheck(tries) {
    checkGifts().then((got) => {
      if (!got.length || (!Sync.uid && !GIFT_TEST)) return;
      applyTheme(); if (location.hash === '#profil' || (got.some((g) => g.sheryl) && !/^#?(kviz|test|karticky|ustni|otest)/.test(location.hash))) route();
      S.seen = S.seen || {};
      const fresh = got.filter((g) => !S.seen[g.id]);
      if (!fresh.length) return;
      if ($('.modal') || $('.reward-modal') || $('.auth-screen')) { if ((tries || 0) < 40) setTimeout(() => giftCheck((tries || 0) + 1), 1500); return; }
      // Sheryl has a window of her own; any other gift comes after it is closed (giftCheck waits while a window is open)
      const now = fresh.some((g) => g.sheryl) ? fresh.filter((g) => g.sheryl) : fresh;
      for (const g of now) S.seen[g.id] = Date.now();
      save(); celebrate(now.map((g) => ({ ...g, gift: true })));
      if (now.length < fresh.length) setTimeout(() => giftCheck(0), 1500);
    });
  }
  const TOPIC_AV = { 'm1-pravo': 'sova-soudkyne', 'm2-osoby': 'kachnicka', 'm2-podnikani': 'liska-podnikatelka', 'm3-korporace': 'vcelka', 'm3-spolecnosti': 'lev', 'm4-veci': 'veverka', 'm4-vecnaprava': 'bobr', 'm5-jednani': 'papousek', 'm6-zavazky': 'slon', 'm6-zajisteni': 'pejsek-hlidac', 'm6-smlouvy': 'mysicka', 'm7-odpovednost': 'jezevec', 'm7-spory': 'holubice' };
  const MOD_BG = { 1: 'sloupy', 2: 'praha', 3: 'mramor', 4: 'pergamen', 5: 'kladivko', 6: 'olivy', 7: 'vahy' };
  // backgrounds are whole generated pictures (assets/bg/<id>.webp, thumbnail <id>-mini.webp); l/d = page tint in light/dark,
  // n = night colour: in dark mode the picture is multiplied with it (an evening version of the same picture)
  // h, c = hue and colourfulness of the whole colour theme that comes with the picture (accent, panels, text, lines)
  const BGS = [
    { id: '', name: 'Starorůžová', l: '#e9c6cb', d: '#2a1b21' },
    { id: 'levandule', name: 'Levandulové pole', l: '#cdbdd0', d: '#221c2d', n: '#685287', h: 268, c: 1 },
    { id: 'mata', name: 'Mátové lístky', l: '#e7f0df', d: '#1a2621', n: '#3f655d', h: 158, c: 0.85 },
    { id: 'trpytky', name: 'Třpytky', l: '#e8cdc6', d: '#2d1922', n: '#7e4e67', h: 14, c: 0.8 },
    { id: 'srdicka', name: 'Srdíčka v oblacích', l: '#efcdd1', d: '#2e1a20', n: '#7e4e67', h: 334, c: 1.15 },
    { id: 'sakura', name: 'Sakura', l: '#f1dad5', d: '#2b1c22', n: '#7e4e67', h: 350, c: 1 },
    { id: 'hvezdy', name: 'Polární záře', l: '#b4a9d3', d: '#161a2d', n: '#7a72a0', h: 238, c: 1 },
    { id: 'bubliny', name: 'Bublinky', l: '#c9dbe8', d: '#17212b', n: '#486380', h: 205, c: 1 },
    { id: 'sloupy', name: 'Sloupy soudu', l: '#ecd6df', d: '#291c25', n: '#7a5a72', h: 322, c: 0.9 },
    { id: 'praha', name: 'Praha za úsvitu', l: '#e6d2e0', d: '#251b27', n: '#735a78', h: 302, c: 0.9 },
    { id: 'mramor', name: 'Růžový mramor', l: '#f6e3e3', d: '#2b1d1f', n: '#7e5a5e', h: 352, c: 0.85 },
    { id: 'pergamen', name: 'Pergamen s pečetí', l: '#f1e2cb', d: '#29221a', n: '#6e5a44', h: 36, c: 0.8 },
    { id: 'kladivko', name: 'Soudcovské kladívko', l: '#d6cff0', d: '#1b1a2e', n: '#5d5a8c', h: 250, c: 1 },
    { id: 'olivy', name: 'Olivové ratolesti', l: '#e8ecdb', d: '#1d231b', n: '#56654d', h: 95, c: 0.7 },
    { id: 'vahy', name: 'Váhy spravedlnosti', l: '#f6e6d6', d: '#2a2119', n: '#7a6250', h: 30, c: 0.8 },
    { id: 'knihovna', name: 'Právnická knihovna', l: '#ecd3cf', d: '#2a1c1c', n: '#76504c', h: 6, c: 0.8 },
    { id: 'hodinky', name: 'Kapesní hodinky', l: '#ecdcc9', d: '#28201a', n: '#6c5847', h: 30, c: 0.75 },
    { id: 'zapad', name: 'Západ slunce', l: '#e2c2b4', d: '#2b1b1c', n: '#7c514e', h: 10, c: 1.1 },
    { id: 'ohnostroj', name: 'Ohňostroj', l: '#c8b9cf', d: '#1b1628', n: '#6c5c88', h: 282, c: 1.1 },
  ];
  const bgById = (id) => BGS.find((b) => b.id === id) || BGS[0];
  // what the badges look at, computed from a saved state
  function rewardCtx(st) {
    const P = progressOf(st), log = (st.log || []).slice().sort((a, b) => a.ts - b.ts);
    const checks = log.filter((e) => e.k === 'l');
    let run = 0, maxRun = 0;
    for (const e of checks) { run = scoreOf(e) === 100 ? run + 1 : 0; maxRun = Math.max(maxRun, run); }
    const days = Object.entries(st.days || {}).filter(([, c]) => c > 0).map(([d]) => +d).sort((a, b) => a - b);
    let dRun = 0, dMax = 0, prev = null;
    for (const d of days) { dRun = prev === d - 1 ? dRun + 1 : 1; dMax = Math.max(dMax, dRun); prev = d; }
    const night = [...log.map((e) => e.ts), ...Object.values(st.lessons || {})].some((ts) => { const hr = new Date(ts).getHours(); return hr >= 22 || hr < 4; });
    const map = st.map || {};
    return {
      P, maxRun, dMax, night,
      perfect: checks.filter((e) => scoreOf(e) === 100).length,
      topicTests: log.filter((e) => e.k === 't').length,
      topic100: log.some((e) => (e.k === 't' || e.k === 'm') && scoreOf(e) === 100) ? 1 : 0,
      bestExam: Math.max(0, ...(st.tests || []).filter((t) => t.n >= 20).map((t) => t.score || 0)),
      cards: Object.entries(st.cards || {}).filter(([id, c]) => IDX.cards[id] && c.b >= 3).length,
      mapKnown: Object.values(map).filter((m) => m && m.ok >= 1 && m.last === 1).length,
      oralTried: Object.keys(st.oral || {}).filter((n) => IDX.oral[n]).length,
      oralReady: P.oReady,
      oralSim: Math.max(0, ...(st.osim || []).map((t) => t.score || 0)),
    };
  }
  let BADGES = null;
  function badges() {
    if (BADGES) return BADGES;
    const one = (v) => [v ? 1 : 0, 1];
    BADGES = [
      { id: 'lekce-1', name: 'První lekce', how: 'Dokonči první lekci i s ověřením.', av: 'jezek', p: (x) => [x.P.lessons, 1] },
      { id: 'lekce-10', name: 'Rozjeto', how: 'Dokonči 10 lekcí.', av: 'panda', p: (x) => [x.P.lessons, 10] },
      { id: 'lekce-25', name: 'Za polovinou', how: 'Dokonči 25 lekcí.', av: 'koala', p: (x) => [x.P.lessons, 25] },
      { id: 'lekce-vse', name: 'Všechno přečteno', how: `Dokonči všech ${IDX.lessonOrder.length} lekcí.`, av: 'sova', p: (x) => [x.P.lessons, x.P.Ls] },
      { id: 'perfekt-1', name: 'Bez chybičky', how: 'Ověření lekce na 100 %.', av: 'liska', p: (x) => [x.perfect, 1] },
      { id: 'perfekt-3', name: 'Tři z tří', how: 'Tři ověření lekcí po sobě na 100 %.', bg: 'trpytky', p: (x) => [x.maxRun, 3] },
      { id: 'perfekt-5', name: 'Pět v řadě', how: 'Pět ověření lekcí po sobě na 100 %.', bg: 'srdicka', p: (x) => [x.maxRun, 5] },
      { id: 'perfekt-10', name: 'Deset perfektních', how: 'Deset ověření lekcí na 100 % (nemusí jít po sobě).', bg: 'hvezdy', p: (x) => [x.perfect, 10] },
      { id: 'test-1', name: 'První test', how: 'Udělej první test tématu.', bg: 'mata', p: (x) => [x.topicTests, 1] },
      ...C.topics.filter((t) => TOPIC_AV[t.id]).map((t) => ({ id: 'tema-' + t.id, name: short(t), how: `Test tématu ${short(t)} aspoň na ${PASS} %.`, av: TOPIC_AV[t.id], p: (x) => one(x.P.topic[t.id].passed) })),
      { id: 'tema-100', name: 'Plný počet', how: 'Test tématu nebo modulu na 100 %.', bg: 'sakura', p: (x) => [x.topic100, 1] },
      ...modules().filter((m) => MOD_BG[m]).map((m) => ({ id: 'modul-' + m, name: MODNAME[m] || `Modul ${m} celý`, how: `Celý modul ${m}: všechny lekce, testy témat i test modulu (testy aspoň na ${PASS} %).`, bg: MOD_BG[m], p: (x) => [pct(x.P.mod[m].frac), 100] })),
      { id: 'ustni-1', name: 'První odpověď', how: 'Vyzkoušej si první ústní otázku a odškrtej osnovu.', av: 'mikrofon', p: (x) => [x.oralTried, 1] },
      { id: 'ustni-10', name: 'Deset otázek v hlavě', how: `Připrav 10 ústních otázek (osnova aspoň na ${ORAL_OK} %).`, bg: 'knihovna', p: (x) => [x.oralReady, 10] },
      { id: 'ustni-20', name: 'Půlka otázek', how: `Připrav 20 ústních otázek (osnova aspoň na ${ORAL_OK} %).`, av: 'kladivko', p: (x) => [x.oralReady, 20] },
      { id: 'ustni-vse', name: 'Připraven/a k ústní', how: `Všechny ústní otázky aspoň na ${ORAL_OK} %.`, av: 'vahy', p: (x) => [x.oralReady, Math.max(1, IDX.oralList.length)] },
      { id: 'ustni-sim', name: 'Zkouška nanečisto', how: `Ústní zkouška nanečisto (2 vylosované otázky) s výsledkem aspoň ${ORAL_OK} %.`, bg: 'hodinky', p: (x) => one(x.oralSim >= ORAL_OK) },
      { id: 'kurz', name: 'Celý kurz', how: 'Pokrok celého kurzu na 100 %.', av: 'dracek-paragraf', p: (x) => [pct(x.P.frac), 100] },
      { id: 'serie-3', name: 'Tři dny v řadě', how: 'Uč se tři dny po sobě.', bg: 'levandule', p: (x) => [x.dMax, 3] },
      { id: 'serie-7', name: 'Celý týden', how: 'Uč se sedm dní po sobě.', av: 'motyl', p: (x) => [x.dMax, 7] },
      { id: 'serie-14', name: 'Dva týdny v ohni', how: 'Ohýnek hoří 14 dní po sobě.', bg: 'zapad', p: (x) => [x.dMax, 14] },
      { id: 'serie-30', name: 'Měsíc bez přestávky', how: 'Ohýnek hoří 30 dní po sobě.', bg: 'ohnostroj', p: (x) => [x.dMax, 30] },
      { id: 'generalka', name: 'Generálka na jedničku', how: 'Průběžný test nanečisto (aspoň 20 otázek) na 90 % a víc.', av: 'delfin', p: (x) => one(x.bestExam >= 90) },
      { id: 'karticky', name: 'Sto kartiček', how: 'Zapamatuj si 100 kartiček (aspoň 3. přihrádka).', bg: 'bubliny', p: (x) => [x.cards, 100] },
      { id: 'noc', name: 'Noční studium', how: 'Dokonči lekci nebo test mezi 22. a 4. hodinou.', av: 'mesic', secret: true, p: (x) => one(x.night) },
    ];
    return BADGES;
  }
  const isEarned = (b, x) => { const [v, max] = b.p(x); return v >= max; };
  const earnedOf = (x) => badges().filter((b) => isEarned(b, x));
  const rewardName = (b) => (b.av ? 'profilovka ' + AV_NAME[b.av] : 'pozadí ' + bgById(b.bg).name);
  function unlocked() {
    const got = earnedOf(rewardCtx(S));
    return { av: new Set([...AV_FREE, ...Gift.got.filter((g) => g.av).map((g) => g.av), ...got.filter((b) => b.av).map((b) => b.av)]), bg: new Set(['', ...got.filter((b) => b.bg).map((b) => b.bg)]) };
  }
  // the nearest locked badge (by how far along it is), for "next reward" hints
  function nextBadge(x) {
    return badges().filter((b) => !b.secret && !isEarned(b, x)).map((b) => { const [v, max] = b.p(x); return { b, v, max, f: Math.min(1, v / max) }; }).sort((a, b) => b.f - a.f)[0] || null;
  }
  function checkRewards() {
    if (!C || !Sync.loaded || $('.reward-modal')) return;
    S.seen = S.seen || {};
    const fresh = earnedOf(rewardCtx(S)).filter((b) => !S.seen[b.id]);
    if (!fresh.length) return;
    for (const b of fresh) S.seen[b.id] = Date.now();
    save(); celebrate(fresh);
  }
  function setProf(k, v) { S.prof = { ...(S.prof || {}), [k]: v }; S.pT = Date.now(); applyTheme(); save(); }

  function avatarEl(id, size, email) {
    const art = window.KURZ_ART && window.KURZ_ART.avatars[id];
    const el = h('span', { class: 'av av-' + (size || 'md'), 'aria-hidden': 'true' });
    // gradient ids get a per-copy suffix: the same picture can sit in a hidden top bar, where Chrome would not paint shared ids
    if (art) { const k = '-' + (++avatarEl.n); el.innerHTML = art.replace(/id="([^"]+)"/g, (m, x) => 'id="' + x + k + '"').replace(/url\(#([^)]+)\)/g, (m, x) => 'url(#' + x + k + ')').replace(/href="#([^"]+)"/g, (m, x) => 'href="#' + x + k + '"'); } else el.append(h('b', null, ((email || Sync.email || '?')[0] || '?').toUpperCase()));
    if (id === 'kocour-mesic' && window.Sheryl && window.Sheryl.on && /^(top|lg|xl)$/.test(size)) window.Sheryl.avatar(el, size); // live, slow
    return el;
  }
  avatarEl.n = 0;
  const bgImg = (id, mini) => `assets/bg/${id}${mini ? '-mini' : ''}.webp`;
  function bgSwatch(id, size) {
    const b = bgById(id);
    return h('span', { class: 'bg-sw bg-sw-' + (size || 'md'), 'aria-hidden': 'true', style: `--sw:${b.l};--sw-d:${b.d};${b.id ? `background-image:url("${bgImg(b.id, true)}")` : ''}` });
  }
  const rewardEl = (b, size) => (b.av ? avatarEl(b.av, size) : bgSwatch(b.bg, size));
  // the colour theme of a background: the same roles as the old-rose default, in the picture's hue
  function themeVars(H, C, dark) {
    const k = (x) => Math.round(x * C), hs = (sat, l, a) => (a == null ? `hsl(${H} ${sat}% ${l}%)` : `hsl(${H} ${sat}% ${l}% / ${a})`);
    const v = dark ? {
      accent: hs(k(63), 78), 'accent-ink': hs(40, 12), 'accent-soft': hs(k(63), 78, 0.18), deep: hs(k(60), 86), 'deep-ink': hs(40, 12),
      surface: hs(20, 19), 'surface-2': hs(18, 24), ink: hs(50, 95), 'ink-2': hs(28, 74), line: hs(100, 92, 0.14),
      glass: hs(23, 18, 0.68), 'glass-heavy': hs(23, 15, 0.8), 'glass-edge': hs(100, 91, 0.16), 'glass-hi': hs(100, 94, 0.22), 'glass-lo': hs(100, 94, 0.05),
      focus: hs(100, 85), sea: hs(18, 15), land: hs(15, 32), 'land-line': hs(18, 15), 'logo-tile': hs(13, 19), 'logo-pin': hs(k(70), 64),
    } : {
      accent: hs(k(38), 47), 'accent-ink': '#ffffff', 'accent-soft': hs(k(55), 68, 0.22), deep: hs(k(36), 30), 'deep-ink': hs(60, 97),
      surface: hs(70, 98.5), 'surface-2': hs(45, 93.5), ink: hs(28, 17), 'ink-2': hs(16, 40), line: hs(30, 37, 0.16),
      glass: hs(70, 98, 0.7), 'glass-heavy': hs(70, 97.5, 0.8), 'glass-edge': 'rgba(255, 255, 255, .72)',
      focus: hs(k(42), 42), sea: hs(45, 94), land: hs(25, 80), 'land-line': hs(50, 97), 'logo-tile': hs(55, 95), 'logo-pin': hs(k(50), 52),
    };
    return Object.entries(v).map(([n, x]) => `--${n}:${x};`).join('');
  }
  function bgStyles() {
    let css = '';
    for (const b of BGS) {
      if (!b.id) continue;
      const sel = `:root[data-bg="${b.id}"]`;
      css += `${sel}{--tint:${b.l};--bg-night:${b.n};${themeVars(b.h, b.c, false)}}${sel} .bg-pat{background-image:url("${bgImg(b.id)}");}@media (prefers-color-scheme: dark){${sel}:not([data-theme="light"]){--tint:${b.d};${themeVars(b.h, b.c, true)}}}:root[data-theme="dark"][data-bg="${b.id}"]{--tint:${b.d};${themeVars(b.h, b.c, true)}}`;
    }
    document.body.append(h('style', { id: 'bg-styles' }, css));
    const bd = $('.backdrop'); if (bd && !$('.bg-pat', bd)) bd.append(h('i', { class: 'bg-pat' }));
    const tp = document.getElementById('top-profile'); if (tp && !tp.dataset.icon) tp.dataset.icon = tp.innerHTML;
  }

  // ---------- streak flame: days in a row with some learning ----------
  const FLAME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="fl-o" d="M12 2.2c.7 3.2 3.4 4.8 5 7.5 1.9 3.1 1.5 7.2-1.2 9.5a6.7 6.7 0 0 1-10.7-6.3c.4-2.2 1.8-3.8 2.9-4.7-.1 1.6.4 3.1 1.6 3.9-.3-4.1.8-7.4 2.4-9.9z"/><path class="fl-i" d="M12.4 11.6c.4 1.6 1.9 2.5 2.2 4a3.1 3.1 0 0 1-2.6 3.7 3 3 0 0 1-3.4-2.8c-.1-1.4.6-2.4 1.4-3 .1.8.5 1.5 1.2 1.7.1-1.5.5-2.6 1.2-3.6z"/></svg>';
  function streakEl(cls, withText) {
    const n = streak(), lit = !!S.days[today()];
    const label = n ? `${n} ${plural(n, 'den', 'dny', 'dní')} v řadě` : 'Ohýnek zatím nehoří';
    const hint = !n ? 'Dokonči dnes lekci nebo kvíz a zapálíš ho.' : lit ? 'Dnes splněno, ohýnek hoří.' : 'Dnes se ještě uč, ať ohýnek nezhasne.';
    const el = h('a', { class: 'streak ' + (cls || '') + (lit ? ' lit' : '') + (n >= 30 ? ' magic' : n >= 7 ? ' hot' : ''), href: '#profil', title: label + '. ' + hint, 'aria-label': 'Ohýnek: ' + label + '. ' + hint });
    el.innerHTML = FLAME;
    // with text: just the flame and 'N dní v řadě' (the number is not repeated, the hint stays in the tooltip)
    if (withText) el.append(h('span', { class: 'streak-t' }, label)); else el.append(h('b', { class: 'num' }, n));
    return el;
  }
  const isDark = () => S.settings.theme === 'dark' || (S.settings.theme !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  function themeBtn(cls, withText) {
    const dark = isDark(), label = dark ? 'Přepnout na světlý vzhled' : 'Přepnout na tmavý vzhled';
    return h('button', { type: 'button', class: 'theme-btn ' + cls, 'aria-label': label, title: label, onclick: () => { S.settings.theme = isDark() ? 'light' : 'dark'; S.sT = Date.now(); applyTheme(); save(); } },
      icon(dark ? 'sun' : 'moon'), withText ? h('span', null, dark ? 'Světlý vzhled' : 'Tmavý vzhled') : null);
  }
  function renderStreaks() {
    const tb0 = $('.topbar'), tp0 = document.getElementById('top-profile');
    const tt = themeBtn('top-theme'); tt.id = 'top-theme';
    const ott = document.getElementById('top-theme'); if (ott) ott.replaceWith(tt); else if (tb0 && tp0) tb0.insertBefore(tt, tp0);
    const st = themeBtn('side-theme', true); st.id = 'side-theme';
    const ost = document.getElementById('side-theme'), sf0 = $('.side-foot'); if (ost) ost.replaceWith(st); else if (sf0) sf0.append(st);
    if (!C) return;
    const tb = $('.topbar'), tp = document.getElementById('top-profile');
    const top = streakEl('top-streak'); top.id = 'top-streak';
    const ot = document.getElementById('top-streak'); if (ot) ot.replaceWith(top); else if (tb && tp) tb.insertBefore(top, document.getElementById('top-theme') || tp);
    const side = streakEl('side-streak', true); side.id = 'side-streak';
    const os = document.getElementById('side-streak'), sf = $('.side-foot'); if (os) os.replaceWith(side); else if (sf) sf.prepend(side);
  }
  function flameToast() {
    const n = streak();
    $('.toast')?.remove(); clearTimeout(toastT);
    const t = h('div', { class: 'toast flame-toast', role: 'status' });
    t.innerHTML = FLAME;
    t.append(n > 1 ? `${n}. den v řadě! Ohýnek hoří dál.` : 'Ohýnek zapálen! Přijď zítra a série poroste.');
    document.body.append(t);
    toastT = setTimeout(() => t.remove(), 3600);
  }
  // Each account picks its own look (saved in its progress). This device also remembers the last signed-in account's
  // background and light/dark choice, so the sign-in screen (nobody signed in yet) looks the same for that person.
  const LOOK_KEY = 'pravo-look';
  const readLook = () => { try { return JSON.parse(localStorage.getItem(LOOK_KEY) || 'null'); } catch (e) { return null; } };
  const signedOut = () => !!window.KurzCloud && !Sync.uid;
  function applyProfile() {
    const u = C ? unlocked() : { av: new Set(AV_FREE), bg: new Set(['']) }, p = S.prof || {};
    const look = signedOut() ? readLook() : null;
    const bg = look ? (BGS.some((b) => b.id === look.bg) ? look.bg : '') : u.bg.has(p.bg) ? p.bg : '';
    if (!look && Sync.uid && Sync.loaded && C) { try { localStorage.setItem(LOOK_KEY, JSON.stringify({ bg, theme: S.settings.theme || 'system' })); } catch (e) { /* ignore */ } }
    if (bg) document.documentElement.setAttribute('data-bg', bg); else document.documentElement.removeAttribute('data-bg');
    const tp = document.getElementById('top-profile');
    if (tp) { tp.classList.toggle('has-av', !!(p.av && u.av.has(p.av))); if (p.av && u.av.has(p.av)) tp.replaceChildren(avatarEl(p.av, 'top')); else if (tp.dataset.icon) tp.innerHTML = tp.dataset.icon; }
    renderStreaks();
  }

  function confetti() {
    const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
    const cols = ['#f4a6c0', '#c9b6f2', '#9fd8c5', '#ffd59e', '#a8d4f5', '#f7c6d6'];
    for (let i = 0; i < 36; i++) box.append(h('i', { style: `left:${Math.random() * 100}%;background:${cols[i % cols.length]};animation-delay:${(Math.random() * 0.6).toFixed(2)}s;animation-duration:${(1.6 + Math.random() * 1.2).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg;--x:${Math.round(Math.random() * 80 - 40)}px` }));
    return box;
  }
  function celebrate(list) {
    $('.reward-modal')?.remove();
    const first = list[0], n = list.length;
    const close = () => { m.classList.add('out'); setTimeout(() => m.remove(), 200); };
    const sh = first.sheryl && window.Sheryl && window.Sheryl.on;
    if (first.sheryl && !sh) return;
    const hero = h('div', { class: 'reward-hero' }, sh ? window.Sheryl.giftHero() : rewardEl(first, 'xl'));
    if (!sh && window.Sheryl) window.Sheryl.reward(hero);
    const use = sh
      ? h('button', { class: 'btn accent', type: 'button', onclick: close }, 'Ahoj, Sheryl!')
      : first.av
      ? h('button', { class: 'btn accent', type: 'button', onclick: () => { setProf('av', first.av); close(); toast('Profilovka nastavena'); } }, 'Nastavit jako profilovku')
      : h('button', { class: 'btn accent', type: 'button', onclick: () => { setProf('bg', first.bg); close(); toast('Pozadí nastaveno'); } }, 'Použít pozadí');
    const m = h('div', { class: 'reward-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Nová odměna' },
      h('div', { class: 'reward-card' }, confetti(),
        h('span', { class: 'eyebrow' }, first.gift ? 'Exkluzivní dárek' : n > 1 ? `${n} ${plural(n, 'nová odměna', 'nové odměny', 'nových odměn')}` : 'Nová odměna'),
        hero,
        h('h2', null, first.name),
        h('p', null, first.how),
        sh ? null : h('p', { class: 'reward-got' }, 'Získáváš ' + rewardName(first).replace(/^profilovka/, 'profilovku')),
        n > 1 ? h('div', { class: 'reward-more' }, list.slice(1).map((b) => h('div', { class: 'reward-mini' }, rewardEl(b, 'sm'), h('span', null, h('b', null, b.name), h('small', null, rewardName(b)))))) : null,
        h('div', { class: 'row reward-actions' }, use, sh ? null : h('button', { class: 'btn', type: 'button', onclick: close }, 'Pokračovat')),
        sh ? null : h('a', { href: '#profil', onclick: () => close() }, 'Všechny odměny v profilu')));
    m.addEventListener('click', (e) => { if (e.target === m) close(); });
    document.body.append(m);
    use.focus({ preventScroll: true });
  }

  // ---------- topic and module tests (checkpoints of the main progress) ----------
  function viewCheckpointTest(main, kind, id) {
    const isTopic = kind === 't', t = isTopic ? topicById(id) : null;
    const pool = isTopic ? t.questions : topicsOf(id).flatMap((x) => x.questions);
    const n = isTopic ? 12 : 20;
    const title = isTopic ? 'Test tématu: ' + short(t) : 'Test modulu ' + id;
    const P = progressOf(S), best = isTopic ? P.topic[t.id].best : P.mod[id].best;
    const back = isTopic ? { href: 'tema-' + t.id, label: t.title } : { href: 'lekce', label: 'Lekce' };
    const lessonsLeft = isTopic ? P.topic[t.id].L - P.topic[t.id].done : P.mod[id].L - P.mod[id].done;
    main.append(h('div', { class: isTopic ? 'wrap checkpoint-wrap' : 'wrap' },
      h('a', { class: 'back', href: '#' + back.href }, icon('left'), back.label),
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, isTopic ? `Modul ${t.module} · test tématu` : 'Test modulu'), h('h1', null, isTopic ? short(t) : 'Modul ' + id + ' celý'),
        h('p', null, isTopic ? `${n} otázek z celého tématu. Výsledek uvidíš po odevzdání. Do pokroku se počítá od ${PASS} %.` : `${n} otázek ze všech témat modulu (${topicsOf(id).map(short).join(', ')}). Výsledek uvidíš po odevzdání. Do pokroku se počítá od ${PASS} %.`)),
      h('div', { class: 'card stack checkpoint-card' },
        h('div', { class: 'row' }, h('span', { style: 'flex:1' }, 'Nejlepší výsledek'), h('b', { class: 'num' }, best == null ? 'zatím žádný' : best + ' %'), best != null && best >= PASS ? h('span', { class: 'pill ok' }, 'splněno') : null),
        lessonsLeft > 0 ? h('p', { class: 'muted' }, `Ještě ti ${plural(lessonsLeft, 'zbývá', 'zbývají', 'zbývá')} ${lessonsLeft} ${plural(lessonsLeft, 'lekce', 'lekce', 'lekcí')}. Test můžeš zkusit hned, ale po lekcích půjde líp.`) : null,
        h('div', null, h('button', { class: 'btn accent', type: 'button', onclick: () => start() }, 'Spustit test', icon('right')))),
      isTopic ? lessonRail(t) : null));
    function start() {
      let qs;
      if (isTopic) qs = shuffle(pool).slice(0, n);
      else { const ts = topicsOf(id), per = Math.ceil(n / ts.length); qs = shuffle(ts.flatMap((x) => shuffle(x.questions).slice(0, per))).slice(0, n); }
      main.replaceChildren();
      runQuiz(main, { title, back, questions: qs, mode: 'exam', kind: { k: kind, id }, onDone: (res) => [h('a', { class: 'btn primary', href: '#profil' }, 'Můj pokrok', icon('right'))] });
    }
  }
  const testBtn = (kind, id, label, cls) => h('a', { class: 'btn small' + (cls ? ' ' + cls : ''), href: '#' + (kind === 't' ? 'testtema-' : 'testmodul-') + id }, label);

  // ---------- my profile: progress, activity, badges, collection ----------
  // long collections show one row first; "Zobrazit vše" opens the rest (always starts collapsed again)
  // on a phone the collapsed row scrolls sideways, with the next item peeking in
  function oneRow(grid) {
    let open = false, w = 0;
    const btn = h('button', { type: 'button', class: 'btn small ghost more-btn', hidden: true });
    const fit = () => {
      const items = [...grid.children];
      items.forEach((x) => x.classList.remove('more-hidden'));
      grid.classList.remove('more-row');
      if (!items.length || !grid.clientWidth) return;
      const top = items[0].offsetTop, extra = items.filter((x) => x.offsetTop > top + 2);
      btn.hidden = !extra.length;
      if (!extra.length) return;
      btn.textContent = open ? 'Zobrazit méně' : `Zobrazit vše (${items.length})`;
      if (open) return;
      if (grid.clientWidth < 600) { grid.classList.add('more-row'); grid.scrollLeft = 0; } else extra.forEach((x) => x.classList.add('more-hidden'));
    };
    btn.addEventListener('click', () => { open = !open; fit(); if (!open) grid.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
    if (window.ResizeObserver) new ResizeObserver(() => { const nw = grid.clientWidth; if (nw && Math.abs(nw - w) > 4) { w = nw; fit(); } }).observe(grid);
    // also once right after the view is on the page (a tab in the background gets no resize callback until shown)
    setTimeout(() => { if (!w && grid.isConnected && grid.clientWidth) { w = grid.clientWidth; fit(); } }, 60);
    return [grid, btn];
  }
  function viewProfile(main) {
    const P = progressOf(S), x = rewardCtx(S), B = badges(), earned = new Set(earnedOf(x).map((b) => b.id)), U = unlocked(), prof = S.prof || {};
    const st = streak(), activeDays = Object.values(S.days).filter((c) => c > 0).length;
    const checks = (S.log || []).filter((e) => e.k === 'l');
    const avgCheck = checks.length ? Math.round(checks.reduce((a, e) => a + scoreOf(e), 0) / checks.length) : null;
    const nb = nextBadge(x);
    let chart = null, lastW = 0;
    const timeBox = h('div', { class: 'stack' }, h('p', { class: 'muted' }, Sync.uid ? 'Načítám čas v kurzu…' : 'Čas v kurzu se měří jen u přihlášeného účtu.'));
    const row3 = (label, v, max) => h('div', { class: 'prog-row' }, h('span', null, label), h('div', { class: 'bar ok' }, h('i', { style: `width:${(v / max) * 100}%` })), h('b', { class: 'num' }, `${v}/${max}`));
    const modCard = (m) => {
      const M = P.mod[m];
      return h('div', { class: 'card stack mod-card' },
        h('div', { class: 'row' }, h('h3', { style: 'flex:1' }, modLabel(m)), h('b', { class: 'num pct-big' }, pct(M.frac) + ' %')),
        h('div', { class: 'bar ok' }, h('i', { style: `width:${pct(M.frac)}%` })),
        topicsOf(m).map((t) => { const T = P.topic[t.id]; return h('div', { class: 'mod-topic' },
          h('div', { style: 'min-width:0;flex:1' }, h('a', { href: '#tema-' + t.id, class: 't' }, short(t)), h('div', { class: 'muted s' }, `lekce ${T.done}/${T.L} · test ${T.best == null ? 'zatím ne' : T.best + ' %'}`)),
          T.passed ? h('span', { class: 'pill ok' }, icon('check'), 'test') : testBtn('t', t.id, 'Test tématu', T.done === T.L ? 'accent' : '')); }),
        h('div', { class: 'mod-topic' }, h('div', { style: 'min-width:0;flex:1' }, h('span', { class: 't' }, 'Test modulu ' + m), h('div', { class: 'muted s' }, M.best == null ? 'zatím nezkoušeno' : 'nejlépe ' + M.best + ' %')),
          M.passed ? h('span', { class: 'pill ok' }, icon('check'), 'splněno') : testBtn('m', m, 'Test modulu', M.tPassed === M.T ? 'accent' : '')));
    };
    const badgeCard = (b) => {
      const got = earned.has(b.id), [v, max] = b.p(x), hide = b.secret && !got;
      return h('div', { class: 'badge-card' + (got ? ' got' : '') },
        h('div', { class: 'badge-img' }, hide ? h('span', { class: 'av av-md av-secret' }, '?') : rewardEl(b, 'md'), got ? null : h('span', { class: 'lock' }, icon('lock'))),
        h('b', null, hide ? 'Tajná odměna' : b.name),
        h('span', { class: 'muted' }, hide ? 'Přijdeš na ni časem.' : b.how),
        got ? h('span', { class: 'got-l' }, icon('check'), 'získáno') : (max > 1 && !hide ? h('div', { class: 'bar' }, h('i', { style: `width:${Math.min(100, (v / max) * 100)}%` })) : null));
    };
    const avGrid = h('div', { class: 'pick-grid' }, [...Gift.got.filter((g) => g.av).map((g) => g.av), ...AV_FREE, ...B.filter((b) => b.av).map((b) => b.av)].map((id) => {
      const ok = U.av.has(id), b = B.find((y) => y.av === id), hide = b && b.secret && !ok;
      return h('button', { type: 'button', class: 'pick', 'aria-pressed': String(prof.av === id), disabled: !ok, title: ok ? AV_NAME[id] : hide ? 'Tajná odměna' : 'Odemkne se: ' + b.how,
        onclick: () => { setProf('av', prof.av === id ? '' : id); route(); } }, hide ? h('span', { class: 'av av-md av-secret' }, '?') : avatarEl(id, 'md'), h('span', null, hide ? '???' : AV_NAME[id]), ok ? null : h('span', { class: 'lock' }, icon('lock')));
    }));
    const bgGrid = h('div', { class: 'pick-grid' }, BGS.map((g) => {
      const ok = U.bg.has(g.id), b = B.find((y) => y.bg === g.id);
      return h('button', { type: 'button', class: 'pick', 'aria-pressed': String((prof.bg || '') === g.id), disabled: !ok, title: ok ? g.name : 'Odemkne se: ' + b.how,
        onclick: () => { setProf('bg', g.id); route(); } }, bgSwatch(g.id, 'md'), h('span', null, g.name), ok ? null : h('span', { class: 'lock' }, icon('lock')));
    }));
    const recent = (S.log || []).slice(-6).reverse();
    const nameOf = (e) => (e.k === 'l' ? (IDX.lessons[e.id] ? 'Ověření: ' + IDX.lessons[e.id].title : 'Ověření lekce') : e.k === 't' ? 'Test tématu: ' + (topicById(e.id) ? short(topicById(e.id)) : e.id) : 'Test modulu ' + e.id);
    // the admin account also gets the course statistics right here (on a phone Nastavení is one step further)
    const profAdmin = h('a', { class: 'btn small primary', href: '#sprava', hidden: true }, 'Statistiky kurzu');
    (async () => { for (let i = 0; i < 20; i++) { if (await checkAdmin()) { profAdmin.hidden = false; return; } if (Admin.ok === false) return; await new Promise((r) => setTimeout(r, 500)); } })();
    const wrap = h('div', { class: 'wrap' },
      h('div', { class: 'profile-head card' },
        h('button', { type: 'button', class: 'profile-av', 'aria-label': 'Změnit profilovku', onclick: () => $('#sbirka').scrollIntoView({ behavior: 'smooth' }) }, avatarEl(prof.av && U.av.has(prof.av) ? prof.av : '', 'lg')),
        h('div', { class: 'stack', style: 'gap:4px;min-width:0;flex:1 1 180px' }, h('span', { class: 'eyebrow' }, 'Můj profil'), h('h1', { class: 'ellipsis' }, Sync.email || 'Můj pokrok'),
          h('span', { class: 'muted' }, `${earned.size} z ${B.length} odznaků`), streakEl('streak-chip', true)),
        h('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px' }, h('a', { class: 'btn small ghost', href: '#nastaveni' }, icon('gear'), 'Nastavení'), profAdmin)),
      h('section', { class: 'card prog-hero' },
        ring(P.frac, pct(P.frac) + ' %', 'var(--accent)'),
        h('div', { class: 'stack', style: 'gap:10px;flex:1;min-width:0' },
          h('h3', null, 'Můj pokrok v kurzu'),
          row3('Lekce s ověřením', P.lessons, P.Ls), row3('Ústní otázky', P.oReady, P.O), row3('Testy témat', P.tPassed, P.T), row3('Testy modulů', P.mPassed, P.M),
          h('p', { class: 'muted s' }, `Pokrok: lekce 40 %, ústní otázky 25 % (otázka se počítá od ${ORAL_OK} % osnovy), testy témat 20 %, testy modulů 15 %. Test se počítá od ${PASS} %. Kartičky a průběžný test nanečisto jsou na procvičení.`))),
      nb ? h('a', { class: 'card next-reward', href: nb.b.id.startsWith('tema-') ? '#testtema-' + nb.b.id.slice(5) : nb.b.id.startsWith('modul-') ? '#testmodul-' + nb.b.id.slice(6) : '#' + nextStep().href },
        rewardEl(nb.b, 'md'), h('div', { class: 'stack', style: 'gap:4px;min-width:0;flex:1' }, h('span', { class: 'eyebrow' }, 'Nejbližší odměna'), h('b', null, `${nb.b.name}: ${rewardName(nb.b)}`), h('span', { class: 'muted s' }, nb.b.how + (nb.max > 1 ? ` Máš ${Math.min(nb.v, nb.max)} z ${nb.max}.` : '')), nb.max > 1 ? h('div', { class: 'bar' }, h('i', { style: `width:${nb.f * 100}%` })) : null)) : null,
      h('section', { class: 'stack' }, h('h2', null, 'Po modulech'), h('div', { class: 'grid mod-grid' }, modules().map(modCard))),
      h('section', { class: 'stack' }, h('h2', null, 'Aktivita'),
        h('div', { class: 'kpis' },
          h('div', { class: 'card kpi' }, h('span', { class: 'eyebrow' }, 'Ohýnek'), h('b', { class: 'num' }, st + ' ' + plural(st, 'den', 'dny', 'dní')), h('span', { class: 'muted' }, 'nejdelší série ' + x.dMax)),
          h('div', { class: 'card kpi' }, h('span', { class: 'eyebrow' }, 'Dní s učením'), h('b', { class: 'num' }, activeDays), h('span', { class: 'muted' }, 'celkem')),
          h('div', { class: 'card kpi' }, h('span', { class: 'eyebrow' }, 'Ověření lekcí'), h('b', { class: 'num' }, avgCheck == null ? '–' : avgCheck + ' %'), h('span', { class: 'muted' }, checks.length ? `průměr z ${checks.length} · ${x.perfect}× na 100 %` : 'zatím žádné')),
          h('div', { class: 'card kpi' }, h('span', { class: 'eyebrow' }, 'Test nanečisto'), h('b', { class: 'num' }, S.tests.length ? x.bestExam + ' %' : '–'), h('span', { class: 'muted' }, S.tests.length ? `nejlépe · ${S.tests.length}× zkoušeno` : 'zatím nezkoušeno'))),
        h('div', { class: 'card stack' }, h('h3', null, 'Čas v kurzu za 14 dní (minuty)'), timeBox),
        recent.length ? h('div', { class: 'card stack' }, h('h3', null, 'Poslední ověření a testy'), h('table', { class: 'num-table' }, h('tbody', null, recent.map((e) => h('tr', null, h('td', null, nameOf(e)), h('td', { class: 'muted', style: 'white-space:nowrap' }, new Date(e.ts).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' })), h('td', { class: 'v' }, scoreOf(e) + ' %')))))) : null),
      h('section', { class: 'stack' }, h('h2', null, 'Odznaky'), h('p', { class: 'muted' }, 'Za každý odznak dostaneš novou profilovku nebo pozadí.'), ...oneRow(h('div', { class: 'badge-grid' }, B.map(badgeCard)))),
      h('section', { class: 'stack', id: 'sbirka' }, h('h2', null, 'Profilovka'), ...oneRow(avGrid), h('h2', null, 'Pozadí'), ...oneRow(bgGrid)));
    main.append(wrap);
    const ro = new ResizeObserver(() => { const w = timeBox.clientWidth; if (chart && w && Math.abs(w - lastW) > 4) { lastW = w; chart._draw(); } });
    ro.observe(timeBox);
    let alive = true;
    if (Sync.uid && window.KurzCloud && window.KurzCloud.myStats) {
      window.KurzCloud.myStats(Sync.uid).then((d) => {
        if (!alive) return;
        const end = today(), days = d && d.days ? d.days : {};
        const rows = Array.from({ length: 14 }, (_, i) => { const k = dayKey(end - 13 + i); return { k, label: fmtDay(k), t: days[k] || {}, tt: sumOf(days[k]) }; }).map((r) => ({ ...r, v: Math.round(r.tt / 60) }));
        const week = rows.slice(-7).reduce((a, r) => a + r.tt, 0), total = Object.values(days).reduce((a, v) => a + sumOf(v), 0);
        chart = barChart(rows, 'Čas v kurzu po dnech v minutách', (v) => (Number.isInteger(v) ? String(v) : null),
          (r) => [h('b', null, fmtDay(r.k) + ': ' + fmtDur(r.tt)), ...(r.tt ? AREAS.filter(([a]) => r.t[a] >= 30).map(([a, l]) => h('div', null, l + ' · ' + fmtDur(r.t[a]))) : [h('div', null, 'nic')])]);
        timeBox.replaceChildren(h('p', { class: 'muted' }, `Posledních 7 dní ${fmtDur(week)}, celkem ${fmtDur(total)}. Počítá se jen čas, kdy je kurz na obrazovce a pracuješ s ním.`), chart);
        lastW = timeBox.clientWidth; chart._draw();
      }).catch(() => { if (alive) timeBox.replaceChildren(h('p', { class: 'muted' }, 'Čas se teď nepodařilo načíst.')); });
    }
    return () => { alive = false; ro.disconnect(); };
  }

  function moduleTestCard(m) {
    const M = progressOf(S).mod[m];
    return h('div', { class: 'card mod-test' }, icon('test'),
      h('div', { class: 'stack', style: 'gap:2px;flex:1;min-width:0' }, h('b', null, `Test modulu ${m}`),
        h('span', { class: 'muted s' }, M.best == null ? `20 otázek ze všech témat modulu. Do pokroku se počítá od ${PASS} %.` : `Nejlépe ${M.best} %` + (M.passed ? '' : ` · počítá se od ${PASS} %`))),
      M.passed ? h('span', { class: 'pill ok' }, icon('check'), 'splněno') : testBtn('m', m, 'Spustit', M.tPassed === M.T ? 'accent' : ''));
  }
  function checkpointList() {
    const P = progressOf(S);
    const row = (href, m, label, best, passed) => h('a', { class: 'cp-row', href }, h('span', { class: 'mono' }, 'M' + m), h('span', { class: 't' }, label), h('b', { class: 'num' }, best == null ? '–' : best + ' %'), passed ? h('span', { class: 'pill ok' }, icon('check')) : h('span', { class: 'pill' }, 'spustit'));
    return h('div', { class: 'cp-list' }, modules().map((m) => [
      ...topicsOf(m).map((t) => row('#testtema-' + t.id, m, 'Test tématu: ' + short(t), P.topic[t.id].best, P.topic[t.id].passed)),
      row('#testmodul-' + m, m, `Test modulu ${m}`, P.mod[m].best, P.mod[m].passed),
    ]));
  }

  // ---------- router ----------
  const NAV = [
    { id: 'domu', label: 'Přehled', icon: 'home', tab: true },
    { id: 'lekce', label: 'Lekce', icon: 'book', tab: true },
    { id: 'karticky', label: 'Kartičky', icon: 'cards', tab: true, badge: () => dueCount() },
    { id: 'ustni', label: 'Ústní zkouška', icon: 'mic', tab: true },
    { id: 'test', label: 'Test nanečisto', icon: 'test', tab: true },
    { id: 'chyby', label: 'Moje chyby', icon: 'redo', badge: () => wrongList().length },
    { id: 'pojmy', label: 'Slovníček pojmů', icon: 'search' },
    { id: 'profil', label: 'Můj profil', icon: 'star' },
    { id: 'nastaveni', label: 'Nastavení', icon: 'gear' },
  ];
  let cleanup = null;
  function renderNav(cur) {
    const tp = document.getElementById('top-profile'); if (tp) { if (cur === 'profil') tp.setAttribute('aria-current', 'page'); else tp.removeAttribute('aria-current'); }
    const ts = document.getElementById('top-set'); if (ts) { if (cur === 'nastaveni') ts.setAttribute('aria-current', 'page'); else ts.removeAttribute('aria-current'); }
    const side = $('#sidenav'), tab = $('#tabbar');
    side.replaceChildren(...NAV.map((n) => {
      const b = n.badge ? n.badge() : 0;
      return h('a', { class: 'nav-link', href: '#' + n.id, 'aria-current': cur === n.id ? 'page' : null }, icon(n.icon), n.label, b ? h('span', { class: 'badge' + (n.id === 'chyby' ? ' soft' : '') }, b) : null);
    }));
    tab.replaceChildren(...NAV.filter((n) => n.tab).map((n) => {
      const b = n.badge ? n.badge() : 0;
      return h('a', { href: '#' + n.id, 'aria-current': cur === n.id ? 'page' : null }, icon(n.icon), n.id === 'test' ? 'Test' : n.id === 'ustni' ? 'Ústní' : n.label, b ? h('span', { class: 'badge' }, b > 99 ? '99+' : b) : null);
    }));
  }
  function route() {
    if (!C || (window.KurzCloud && !Sync.uid)) return;
    if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } cleanup = null; }
    applyProfile();
    const hash = decodeURIComponent(location.hash.slice(1)) || 'domu';
    const main = $('#main');
    main.replaceChildren();
    let nav = hash;
    const [head, ...rest] = hash.split('-');
    const arg = rest.join('-');
    if (hash === 'domu') viewHome(main);
    else if (hash === 'lekce') viewLessons(main);
    else if (head === 'tema' && topicById(arg)) { nav = 'lekce'; viewTopic(main, topicById(arg)); }
    else if (head === 'l' && IDX.lessons[arg]) { nav = 'lekce'; viewLesson(main, IDX.lessons[arg]); }
    else if (head === 'kviz' && topicById(arg)) { nav = 'lekce'; viewTopicQuiz(main, topicById(arg)); }
    else if (head === 'karticky') { nav = 'karticky'; viewCards(main, arg && topicById(arg) ? arg : ''); }
    else if (head === 'testtema' && arg !== 'mapa' && topicById(arg)) { nav = 'lekce'; viewCheckpointTest(main, 't', arg); }
    else if (head === 'testmodul' && modules().map(String).includes(arg)) { nav = 'lekce'; viewCheckpointTest(main, 'm', +arg); }
    else if (hash === 'profil') { cleanup = viewProfile(main); }
    else if (hash === 'test') viewTestSetup(main);
    else if (head === 'otest' && openTestByN(+arg)) { nav = 'test'; viewOpenTest(main, openTestByN(+arg)); }
    else if (hash === 'chyby') viewWrong(main);
    else if (hash === 'ustni') viewOral(main);
    else if (hash === 'ustni-sim') { nav = 'ustni'; cleanup = viewOralSim(main); }
    else if (head === 'ustni' && IDX.oral[arg]) { nav = 'ustni'; cleanup = viewOralQuestion(main, IDX.oral[arg]); }
    else if (hash === 'cisla') viewNumbers(main);
    else if (hash === 'pojmy') viewGlossary(main);
    else if (hash === 'nastaveni') viewSettings(main);
    else if (hash === 'sprava') { nav = 'nastaveni'; cleanup = viewAdmin(main); }
    else { nav = 'domu'; viewHome(main); }
    renderNav(nav);
    window.scrollTo(0, 0);
    setTimeout(checkRewards, 600);
  }
  const go = (h) => { if (location.hash === '#' + h) route(); else location.hash = h; };

  // ---------- views: home ----------
  function nextStep() {
    const due = dueCount();
    if (due >= 15) return { e: 'Opakování', t: `Máš ${due} kartiček k zopakování`, p: 'Rozložené opakování je nejúčinnější způsob, jak si látku udržet. Začni jím.', href: 'karticky', b: 'Opakovat kartičky' };
    const P = progressOf(S);
    for (const m of modules()) {
      for (const t of topicsOf(m)) {
        const l = t.lessons.find((x) => !S.lessons[x.id]);
        if (l) return { e: `${t.title} · lekce ${l._n}`, t: l.title, p: 'Přečti si lekci a hned si ověř pár otázkami, co si z ní pamatuješ.', href: 'l-' + l.id, b: 'Otevřít lekci' };
        const o = (t.oral || []).find((x) => !(S.oral || {})[x.n]);
        if (o) return { e: `Ústní otázka ${o.n}`, t: o.q, p: 'Lekce k této otázce máš prošlé. Zkus ji odříkat nahlas jako u zkoušky a odškrtej si osnovu.', href: 'ustni-' + o.n, b: 'Zkusit odpověď' };
        if (!P.topic[t.id].passed) return { e: `Modul ${m} · test tématu`, t: short(t), p: `Lekce tohoto tématu máš prošlé. Dej si test z celého tématu, do pokroku se počítá od ${PASS} %.`, href: 'testtema-' + t.id, b: 'Spustit test tématu' };
      }
      if (!P.mod[m].passed) return { e: 'Test modulu', t: `Modul ${m} celý`, p: `Všechna témata modulu ${m} máš splněná. Poslední krok je test z celého modulu.`, href: 'testmodul-' + m, b: 'Spustit test modulu' };
    }
    const weakest = C.topics.map((t) => ({ t, s: topicStats(t).qs })).sort((a, b) => a.s - b.s)[0];
    if (weakest && weakest.s < 0.8) return { e: 'Procvičování', t: weakest.t.title, p: `Tady máš zatím zvládnuto ${pct(weakest.s)} % otázek. Projeď kvíz z tohoto tématu.`, href: 'kviz-' + weakest.t.id, b: 'Spustit kvíz' };
    const oNext = IDX.oralList.find((o) => ((S.oral || {})[o.n] || {}).best == null || S.oral[o.n].best < ORAL_OK);
    if (oNext) return { e: 'Ústní zkouška', t: `Otázka ${oNext.n}: ${oNext.q}`, p: `Tuhle ústní otázku ještě nemáš připravenou na ${ORAL_OK} %. Řekni odpověď nahlas a pak si ji odškrtej podle osnovy.`, href: 'ustni-' + oNext.n, b: 'Zkusit odpověď' };
    return { e: 'Generálka', t: 'Ústní zkouška nanečisto', p: 'Látku máš prošlou a otázky připravené. Vylosuj si dvě otázky jako u zkoušky.', href: 'ustni-sim', b: 'Vylosovat otázky' };
  }
  function viewHome(main) {
    const ns = nextStep();
    const days = S.settings.testDate ? Math.ceil((new Date(S.settings.testDate + 'T08:00') - Date.now()) / 86400000) : null;
    const ov = overall();
    const lessonsLeft = IDX.lessonOrder.filter((id) => !S.lessons[id]).length;
    const st = streak();
    const lastTest = S.tests[S.tests.length - 1];
    const nextCard = h('div', { class: 'card next-step' }, h('span', { class: 'eyebrow' }, 'Doporučený další krok'), h('h3', null, ns.t), h('p', null, ns.p), h('a', { class: 'btn', href: '#' + ns.href }, ns.b, icon('right')));
    if (window.Sheryl && window.Sheryl.on) { const due = dueCount(); window.Sheryl.home(nextCard, due ? `Ahoj! Na dnešek ${due} ${plural(due, 'kartička', 'kartičky', 'kartiček')} k opakování.` : lessonsLeft ? 'Ahoj! Jdeme na další lekci?' : 'Ahoj! Dnes zkusíme ústní otázky?', st); }
    const wrap = h('div', { class: 'wrap' },
      h('div', { class: 'page-head' }, h('h1', null, 'Příprava na zkoušku z práva')),
      h('section', { class: 'hero' },
        nextCard,
        h('div', { class: 'card countdown' },
          days != null && days >= 0
            ? [h('span', { class: 'eyebrow' }, 'Do zkoušky zbývá'), h('div', { class: 'big' }, days), h('span', { class: 'muted' }, plural(days, 'den', 'dny', 'dní') + ' · ' + new Date(S.settings.testDate).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long' }))]
            : [h('span', { class: 'eyebrow' }, 'Termín zkoušky'), h('p', null, 'Zadej datum testu nebo ústní zkoušky a kurz ti rozplánuje učení na každý den.'), h('a', { class: 'btn small', href: '#nastaveni' }, 'Nastavit datum')],
          h('div', { class: 'row', style: 'margin-top:8px' }, h('div', { class: 'bar ok', style: 'flex:1' }, h('i', { style: `width:${pct(ov)}%` })), h('b', { class: 'num' }, pct(ov) + ' %')),
          h('span', { class: 'muted', style: 'font-size:var(--t-xs)' }, 'pokrok v kurzu'),
          streakEl('streak-chip', true))),
    );
    const nb = nextBadge(rewardCtx(S));
    if (nb) wrap.append(h('a', { class: 'card next-reward', href: '#profil' }, rewardEl(nb.b, 'md'), h('div', { class: 'stack', style: 'gap:4px;min-width:0;flex:1' }, h('span', { class: 'eyebrow' }, 'Nejbližší odměna'), h('b', null, `${nb.b.name}: ${rewardName(nb.b)}`), h('span', { class: 'muted s' }, nb.b.how + (nb.max > 1 ? ` Máš ${Math.min(nb.v, nb.max)} z ${nb.max}.` : '')), nb.max > 1 ? h('div', { class: 'bar' }, h('i', { style: `width:${nb.f * 100}%` })) : null), icon('right')));
    if (days != null && days > 0) {
      const due = dueCount();
      const perDay = Math.ceil(lessonsLeft / Math.max(1, days - 1));
      const items = [];
      if (lessonsLeft) items.push(['Dnes', `${Math.min(perDay, lessonsLeft)} ${plural(Math.min(perDay, lessonsLeft), 'nová lekce', 'nové lekce', 'nových lekcí')} + krátký kvíz po každé`]);
      items.push(['Dnes', `${due} ${plural(due, 'kartička', 'kartičky', 'kartiček')} k opakování${due ? '' : ' – zatím nic, nové kartičky se otevřou s lekcemi'}`]);
      items.push(['Dnes', '2 ústní otázky nahlas (Ústní zkouška → Vylosovat)']);
      if (!lessonsLeft) items.push(['Dnes', 'kvíz z nejslabšího tématu']);
      if (days > 1) items.push(['Den před', 'ústní nanečisto, průběžný test nanečisto a „Moje chyby“']);
      wrap.append(h('section', { class: 'card stack' }, h('h3', null, 'Plán na dnešek'), h('ul', { class: 'plan-list' }, items.map(([a, b]) => h('li', null, h('span', { class: 'mono' }, a), h('span', null, b))))));
    }
    wrap.append(
      h('section', { class: 'stack' }, h('h2', null, 'Témata'),
        h('div', { class: 'grid' }, C.topics.map((t) => {
          const s = topicStats(t);
          return h('a', { class: 'card topic-card', href: '#tema-' + t.id },
            h('div', { class: 'row' }, h('span', { class: 'eyebrow' }, modLabel(t.module)), h('span', { class: 'pct' }, pct(s.score) + ' %')),
            h('h3', null, t.title), h('p', null, t.summary),
            h('div', { class: 'bar' }, h('i', { style: `width:${pct(s.score)}%` })),
            h('span', { class: 'mono muted' }, `${s.done}/${s.L} lekcí · ${s.best == null ? 'test zatím ne' : 'test ' + s.best + ' %' + (s.passed ? ' ✓' : '')}`));
        }),
        oralHomeCard())),
      h('section', { class: 'stack' }, h('h2', null, 'Procvičování'),
        h('div', { class: 'tiles' },
          topicById(REAL_TOPIC) ? tile('star', 'Skutečný test 12/2026', `${(C.bank || []).filter((q) => q.real).length} otázek, které padly v testu`, '#tema-' + REAL_TOPIC) : null,
          tile('cards', 'Kartičky', `${dueCount()} k opakování dnes`, '#karticky'),
          tile('mic', 'Ústní zkouška', `${progressOf(S).oReady} z ${IDX.oralList.length} otázek připraveno`, '#ustni'),
          tile('test', 'Průběžný test nanečisto', lastTest ? `poslední ${lastTest.score} %` : 'otázky a–e jako ve škole', '#test'),
          tile('redo', 'Moje chyby', `${wrongList().length} otázek k opravě`, '#chyby'),
          tile('search', 'Slovníček', 'všechny pojmy na jednom místě', '#pojmy'))),
    );
    main.append(wrap);
  }
  const tile = (ic, t, s, href) => h('a', { class: 'tile', href }, icon(ic), h('b', null, t), h('span', null, s));

  // ---------- views: lessons ----------
  function viewLessons(main) {
    main.append(h('div', { class: 'wrap lessons-wrap' },
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Obsah kurzu'), h('h1', null, 'Lekce'), h('p', null, 'Látka k průběžnému testu: moduly 1 a 2 celé a z modulu 3 těžba surovin a energetika. Každou lekci zakončuje krátké ověření, každé téma test tématu a každý modul test modulu.')),
      modules().map((m) => [topicsOf(m).map((t) => topicBlock(t)), moduleTestCard(m)])));
  }
  function topicBlock(t, open) {
    const s = topicStats(t);
    return h('section', { class: 'stack' },
      h('div', { class: 'row' }, h('div', { class: 'stack', style: 'gap:2px;flex:1;min-width:0' }, h('span', { class: 'eyebrow' }, modLabel(t.module) + ' · ' + pct(s.score) + ' % hotovo'), h('h2', null, h('a', { href: '#tema-' + t.id, style: 'color:inherit;text-decoration:none' }, t.title))),
        testBtn('t', t.id, s.passed ? 'Test ✓' : 'Test', s.done === s.L && !s.passed ? 'accent' : ''), h('a', { class: 'btn small', href: '#kviz-' + t.id }, 'Kvíz'), h('a', { class: 'btn small', href: '#karticky-' + t.id }, 'Kartičky')),
      h('div', { class: 'lesson-list' }, t.lessons.map((l) => h('a', { class: 'lesson-row', href: '#l-' + l.id },
        h('span', { class: 'idx' }, String(l._n).padStart(2, '0')),
        h('div', { style: 'min-width:0' }, h('div', { class: 't' }, l.title), h('div', { class: 's' }, l.source || '')),
        h('span', { class: 'check', 'data-done': S.lessons[l.id] ? '1' : '0', 'aria-label': S.lessons[l.id] ? 'hotovo' : 'nezačato' }, S.lessons[l.id] ? icon('check') : null)))));
  }
  function viewTopic(main, t) {
    const s = topicStats(t);
    main.append(h('div', { class: 'wrap topic-wrap' },
      h('a', { class: 'back', href: '#lekce' }, icon('left'), 'Všechny lekce'),
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, modLabel(t.module)), h('h1', null, t.title), h('p', null, t.summary)),
      h('div', { class: 'tiles' },
        h('div', { class: 'tile stat' }, h('span', null, 'Lekce'), h('b', { class: 'num' }, `${s.done} / ${s.L}`)),
        h('a', { class: 'tile stat', href: '#testtema-' + t.id }, h('span', null, s.passed ? 'Test tématu ✓' : 'Test tématu'), h('b', { class: 'num' }, s.best == null ? 'spustit' : s.best + ' %')),
        h('div', { class: 'tile stat' }, h('span', null, 'Otázky zvládnuté'), h('b', { class: 'num' }, pct(s.qs) + ' %')),
        h('div', { class: 'tile stat' }, h('span', null, 'Kartičky zapamatované'), h('b', { class: 'num' }, pct(s.cs) + ' %'))),
      topicBlock(t)));
  }

  function renderBlock(b) {
    switch (b.type) {
      case 'text': return h('div', { class: 'blk-text', html: md(b.md) });
      case 'keypoints': return h('div', { class: 'blk-key' }, h('h4', null, b.title || 'Zapamatuj si'), h('ul', null, (b.items || []).map((i) => h('li', { html: mdInline(i) }))));
      case 'definition': return h('dl', { class: 'blk-def' }, h('dt', null, b.term), h('dd', { html: mdInline(b.md) }));
      case 'table': return h('div', { class: 'blk-table' }, b.title ? h('h4', null, b.title) : null, h('div', { class: 'tbl' }, h('table', null, h('thead', null, h('tr', null, (b.headers || []).map((x) => h('th', { html: mdInline(x) })))), h('tbody', null, (b.rows || []).map((r) => h('tr', null, r.map((x) => h('td', { html: mdInline(x) }))))))));
      case 'steps': return h('div', { class: 'blk-steps' }, b.title ? h('h4', null, b.title) : null, h('ol', null, (b.items || []).map((i) => h('li', null, h('div', null, i.label ? h('b', null, i.label) : null, h('span', { html: mdInline(i.md || i.text || '') }))))));
      case 'compare': return h('div', { class: 'blk-compare' }, [b.left, b.right].filter(Boolean).map((s) => h('div', null, h('h4', null, s.title), h('ul', null, (s.items || []).map((i) => h('li', { html: mdInline(i) }))))));
      case 'tip': return h('div', { class: 'blk-tip' }, icon('bulb'), h('div', { html: mdInline(b.md || b.text || '') }));
      case 'map': return lessonMap(b);
      case 'graf': case 'kalkulacka': case 'matice': case 'retez': case 'schema': case 'kvadrant': case 'pyramida': case 'cyklus': case 'osa': return window.KurzGrafy ? window.KurzGrafy[b.type](b, h, md) : null;
      case 'priklad': return h('div', { class: 'blk-priklad' }, h('span', { class: 'eyebrow' }, b.eyebrow || 'Příklad ze života'), b.title ? h('h4', null, b.title) : null, h('div', { class: 'blk-text', html: md(b.md || '') }));
      case 'paragraf': return h('figure', { class: 'blk-par' }, h('figcaption', null, /^§/.test(b.ref || '') ? b.ref : '§ ' + (b.ref || '')), h('blockquote', { html: md(b.md || '') }));
      case 'bars': { const max = Math.max(1, ...(b.items || []).map((i) => i[1]));
        return h('div', { class: 'blk-bars' }, b.title ? h('h4', null, b.title) : null,
          h('div', { class: 'bars' }, (b.items || []).map(([l, v, c]) => [h('span', { html: mdInline(l) }), h('div', { class: 'bt' }, h('i', { style: `width:${(v / max) * 100}%` + (OWN_COL[c] ? `;background:${OWN_COL[c]}` : '') })), h('b', { class: 'num' }, v + (b.unit ? ' ' + b.unit : ''))])),
          b.note ? h('p', { class: 'muted s', html: mdInline(b.note) }) : null); }
      case 'tiles': return h('div', { class: 'blk-tiles' }, b.title ? h('h4', null, b.title) : null,
        h('div', { class: 'tiles-g' }, (b.items || []).map((it) => { const t = h('button', { type: 'button', class: 'tl' + (b.reveal ? ' closed' : ''), style: OWN_COL[it.c] ? `--tc:${OWN_COL[it.c]}` : null, onclick: () => b.reveal && t.classList.toggle('closed') }, it.tag ? h('span', { class: 'tl-tag' }, it.tag) : null, h('b', null, it.big), h('span', { class: 'tl-s' }, it.small)); return t; })),
        b.reveal ? h('p', { class: 'muted s' }, 'Nejdřív si odpověď řekni, pak klepni na kartičku.') : null);
      default: return b.md ? h('div', { class: 'blk-text', html: md(b.md) }) : null;
    }
  }
  // colour of each mother state, shared by lesson maps, bars and tiles so a state keeps one colour everywhere
  const OWN_COL = { GB: '#2f6db5', FR: '#d1493f', US: '#7b4fb5', NL: '#e2791a', DK: '#c2367a', NO: '#16958a', ES: '#b8860b', PT: '#3d8b3d', AU: '#9a6233', NZ: '#56606e', FI: '#3f9bd6', CN: '#b4232b', IL: '#6b7a8f' };
  // lesson map: a still map of one area with the dependent territories in it, numbered and coloured by mother state;
  // names can be hidden for self-testing. { type: 'map', title, focus: [west, south, east, north], only: [mother isos], caption }
  function lessonMap(b) {
    const box = h('div', { class: 'lm-box' }, h('div', { class: 'loading', style: 'min-height:140px' }, 'Načítám mapu…'));
    const owners = h('div', { class: 'lm-owners' });
    const legend = h('ol', { class: 'lm-legend' });
    const toggle = h('button', { class: 'btn ghost', type: 'button' }, 'Zakrýt názvy a zkoušet');
    const el = h('figure', { class: 'blk-map' }, b.title ? h('h4', null, b.title) : null, box, h('div', { class: 'lm-bar' }, owners, toggle), legend, b.caption ? h('figcaption', { class: 'muted s', html: mdInline(b.caption) }) : null);
    toggle.addEventListener('click', () => { const hid = el.classList.toggle('hid'); $$('.lm-n.shown', el).forEach((x) => x.classList.remove('shown')); toggle.textContent = hid ? 'Ukázat názvy' : 'Zakrýt názvy a zkoušet'; });
    if (!window.d3 || !window.topojson) { box.replaceChildren(h('p', { class: 'muted', style: 'padding:16px' }, 'Mapu se nepodařilo načíst.')); return el; }
    loadWorld().then((world) => {
      const d3 = window.d3;
      let [w, s, e, n] = b.focus || [-180, -60, 180, 85];
      if (e < w) e += 360;
      const mid = (w + e) / 2, W = Math.max(300, Math.min(760, Math.round(box.clientWidth) || 640)); // real pixels, so markers stay readable on phones
      const corners = { type: 'MultiPoint', coordinates: [[w, s], [e, s], [w, n], [e, n], [mid, s], [mid, n], [w, (s + n) / 2], [e, (s + n) / 2]] };
      const proj = d3.geoNaturalEarth1().rotate([-mid, 0]).fitWidth(W - 24, corners);
      proj.translate([proj.translate()[0] + 12, proj.translate()[1] + 12]);
      const path = d3.geoPath(proj), H = Math.round(path.bounds(corners)[1][1] + 12);
      const inside = (t) => { const lon = t.lon < w ? t.lon + 360 : t.lon; return lon >= w && lon <= e && t.lat >= s && t.lat <= n; };
      const its = DEP.filter((t) => inside(t) && (!b.only || b.only.includes(t.o)));
      const own = new Set(its.map((t) => t.o)), terIso = Object.fromEntries(its.filter((t) => t.iso).map((t) => [t.iso, t.o]));
      // markers closer than ~2 marker widths share one number
      const groups = [];
      its.map((t) => ({ t, p: proj([t.lon, t.lat]) })).sort((a, z) => a.p[0] - z.p[0]).forEach((m) => {
        const g0 = groups.find((g) => Math.hypot(g.p[0] - m.p[0], g.p[1] - m.p[1]) < 22);
        if (g0) g0.items.push(m.t); else groups.push({ p: m.p, items: [m.t] });
      });
      groups.sort((a, z) => (Math.floor(a.p[1] / 70) - Math.floor(z.p[1] / 70)) || a.p[0] - z.p[0]); // reading order: bands top to bottom, then left to right
      box.replaceChildren();
      const svg = d3.select(box).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', b.title || 'Mapa');
      svg.append('path').attr('class', 'graticule').attr('d', path(d3.geoGraticule10()));
      svg.append('g').selectAll('path').data(world.features).join('path').attr('d', path)
        .attr('class', (f) => 'lm-c' + (terIso[f.iso] ? ' ter' : own.has(f.iso) ? ' own' : ''))
        .style('fill', (f) => OWN_COL[terIso[f.iso] || (own.has(f.iso) ? f.iso : '')] || null);
      const lis = [];
      const flash = (k) => { lis.forEach((li, i) => li.classList.toggle('on', i === k)); pins.classed('on', (_, i) => i === k); $$('.lm-n', lis[k]).forEach((x) => x.classList.add('shown')); };
      const pins = svg.append('g').selectAll('g').data(groups).join('g').attr('class', 'lm-pin').attr('transform', (g) => `translate(${g.p[0]},${g.p[1]})`).on('click', (ev, g) => flash(groups.indexOf(g)));
      const colOf = (g) => (new Set(g.items.map((t) => t.o)).size === 1 ? OWN_COL[g.items[0].o] : '#4b5563');
      pins.append('circle').attr('r', 11).style('fill', colOf);
      pins.append('text').text((g, i) => i + 1);
      groups.forEach((g, k) => {
        const li = h('li', { onclick: () => flash(k) }, h('span', { class: 'lm-k', style: `background:${colOf(g)}` }, k + 1),
          h('div', null, g.items.map((t) => h('div', null, h('span', { class: 'lm-n' }, t.n), ' ', h('span', { class: 'lm-o' }, DEP_OWN.find((o) => o[0] === t.o)[2])))));
        lis.push(li); legend.append(li);
      });
      owners.replaceChildren(...[...own].map((o) => h('span', null, h('i', { class: 'sw', style: `background:${OWN_COL[o]}` }), DEP_OWN.find((x) => x[0] === o)[2])));
    }).catch(() => box.replaceChildren(h('p', { class: 'muted', style: 'padding:16px' }, 'Mapu se nepodařilo načíst.')));
    return el;
  }
  // desktop only (CSS hides it on narrower screens): the topic's lessons next to the open lesson
  function lessonRail(t, l) {
    const s = topicStats(t);
    return h('aside', { class: 'card lesson-rail', 'aria-label': 'Lekce v tématu' },
      h('span', { class: 'eyebrow' }, `V tématu · ${s.done} z ${s.L} hotovo`), h('b', null, t.title),
      h('div', { class: 'bar' }, h('i', { style: `width:${pct(s.L ? s.done / s.L : 0)}%` })),
      h('nav', { class: 'rail-list', 'aria-label': 'Lekce v tématu' }, t.lessons.map((x) => h('a', { class: 'rail-row', href: '#l-' + x.id, 'aria-current': x === l ? 'page' : null },
        h('span', { class: 'mono' }, String(x._n).padStart(2, '0')), h('span', null, x.title), S.lessons[x.id] ? icon('check') : null))),
      l ? h('a', { class: 'btn small', href: '#testtema-' + t.id }, 'Test tématu') : null);
  }
  // Sheryl runs across the screen after a lesson: how many lessons of the topic are still left
  function sherylLessonDone(t) {
    if (!window.Sheryl || !window.Sheryl.on) return;
    const left = t.lessons.filter((x) => !S.lessons[x.id]).length;
    window.Sheryl.lessonDone(left ? `Lekce hotová! V tématu ${left === 1 ? 'zbývá' : 'zbývají'} ${left} ${plural(left, 'lekce', 'lekce', 'lekcí')}.` : 'Všechny lekce tématu hotové! Teď test tématu.');
  }
  function viewLesson(main, l) {
    const t = topicById(l._topic);
    const idx = t.lessons.indexOf(l);
    const prev = t.lessons[idx - 1], next = t.lessons[idx + 1];
    const checkQs = shuffle(t.questions.filter((q) => q.lesson === l.id)).slice(0, 5);
    const wrap = h('div', { class: 'wrap lesson-wrap' },
      h('a', { class: 'back', href: '#tema-' + t.id }, icon('left'), t.title),
      h('article', { class: 'lesson lesson-sheet' },
        h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, `Modul ${t.module} · lekce ${l._n} z ${t.lessons.length}`), h('h1', null, l.title), l.source ? h('span', { class: 'src' }, 'Zdroj: ' + l.source) : null),
        (l.oral || []).filter((n) => IDX.oral[n]).map((n) => h('a', { class: 'oral-link', href: '#ustni-' + n }, icon('mic'), h('span', { class: 'stack', style: 'gap:2px;min-width:0' }, h('span', { class: 'eyebrow' }, `Ústní otázka ${n}`), h('b', null, IDX.oral[n].q)), oralChip(n))),
        (l.blocks || []).map(renderBlock),
        (l.oral || []).filter((n) => IDX.oral[n]).length ? h('a', { class: 'btn', href: '#ustni-' + l.oral.find((n) => IDX.oral[n]), style: 'align-self:flex-start' }, icon('mic'), 'Procvičit ústní odpověď') : null,
        h('div', { class: 'lesson-foot' },
          prev ? h('a', { class: 'btn ghost', href: '#l-' + prev.id }, icon('left'), 'Předchozí') : h('span'),
          checkQs.length
            ? h('button', { class: 'btn accent', onclick: () => startCheck() }, 'Ověřit si lekci (' + checkQs.length + ' ' + plural(checkQs.length, 'otázka', 'otázky', 'otázek') + ')')
            : h('button', { class: 'btn accent', onclick: () => { S.lessons[l.id] = Date.now(); markActivity(); save(); sherylLessonDone(t); go(next ? 'l-' + next.id : 'tema-' + t.id); } }, 'Označit jako hotové'))));
    wrap.append(lessonRail(t, l));
    main.append(wrap);
    function startCheck() {
      main.replaceChildren();
      runQuiz(main, {
        title: 'Ověření: ' + l.title, back: { href: 'l-' + l.id, label: 'Zpět do lekce' }, questions: checkQs, mode: 'practice',
        onDone: (res) => {
          S.lessons[l.id] = Date.now(); logAttempt('l', l.id, res.ok, res.n); setTimeout(() => sherylLessonDone(t), 2600);
          return [
            next ? h('a', { class: 'btn primary', href: '#l-' + next.id }, 'Další lekce: ' + next.title, icon('right')) : h('a', { class: 'btn primary', href: '#testtema-' + t.id }, 'Test tématu', icon('right')),
            h('a', { class: 'btn', href: '#l-' + l.id, onclick: (e) => { e.preventDefault(); route(); } }, 'Zpět do lekce'),
          ];
        },
      });
    }
  }

  // ---------- quiz engine ----------
  const TYPE_LABEL = { mc: 'Vyber jednu odpověď', multi: 'Vyber všechny správné', tf: 'Pravda, nebo nepravda?', match: 'Přiřaď dvojice', order: 'Seřaď správně', cloze: 'Doplň' };
  function makeQuestion(q, opts) {
    const exam = opts.mode === 'exam';
    const box = h('div', { class: 'opts' });
    let answer = opts.saved ?? null; // current answer
    let locked = false;
    const onChange = () => opts.onChange && opts.onChange(answer);
    let grade = () => false, reveal = () => {}, answered = () => answer != null;
    const letters = 'ABCDEFGH';

    if (q.type === 'mc' || q.type === 'multi') {
      const order = opts.order || shuffle(q.options.map((_, i) => i));
      opts.setOrder && opts.setOrder(order);
      const multi = q.type === 'multi';
      if (multi && !Array.isArray(answer)) answer = answer ? answer : [];
      const btns = order.map((oi, k) => {
        const b = h('button', { class: 'opt', type: 'button', 'aria-pressed': multi ? String(answer.includes(oi)) : String(answer === oi) }, h('span', { class: 'k' }, letters[k]), h('span', { html: mdInline(q.options[oi]) }));
        b.addEventListener('click', () => {
          if (locked) return;
          if (multi) { answer = answer.includes(oi) ? answer.filter((x) => x !== oi) : [...answer, oi]; b.setAttribute('aria-pressed', String(answer.includes(oi))); }
          else { answer = oi; btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); if (!exam && opts.instant) opts.instant(); }
          onChange();
        });
        b._oi = oi; return b;
      });
      box.append(...btns);
      answered = () => (multi ? answer && answer.length > 0 : answer != null);
      grade = () => (multi ? answer.length === q.answers.length && q.answers.every((a) => answer.includes(a)) : answer === q.answer);
      reveal = () => { locked = true; btns.forEach((b) => { const right = multi ? q.answers.includes(b._oi) : b._oi === q.answer; const chosen = multi ? answer.includes(b._oi) : answer === b._oi; if (right) b.classList.add('is-ok'); else if (chosen) b.classList.add('is-bad'); b.disabled = true; }); };
    } else if (q.type === 'tf') {
      box.className = 'tf';
      const mk = (val, label) => { const b = h('button', { class: 'opt', type: 'button', 'aria-pressed': String(answer === val) }, label); b.addEventListener('click', () => { if (locked) return; answer = val; [bt, bf].forEach((x) => x.setAttribute('aria-pressed', String(x === b))); onChange(); if (!exam && opts.instant) opts.instant(); }); b._v = val; return b; };
      const bt = mk(true, 'Pravda'), bf = mk(false, 'Nepravda');
      box.append(bt, bf);
      grade = () => answer === q.answer;
      reveal = () => { locked = true; [bt, bf].forEach((b) => { if (b._v === q.answer) b.classList.add('is-ok'); else if (answer === b._v) b.classList.add('is-bad'); b.disabled = true; }); };
    } else if (q.type === 'match') {
      box.className = 'match';
      const n = q.pairs.length;
      const rightOrder = opts.order || shuffle(q.pairs.map((_, i) => i));
      opts.setOrder && opts.setOrder(rightOrder);
      if (!Array.isArray(answer)) answer = new Array(n).fill(null); // answer[leftIndex] = rightIndex (original)
      let selLeft = null;
      const L = q.pairs.map((p, i) => h('button', { class: 'opt', type: 'button' }, h('span', { class: 'k' }), h('span', { html: mdInline(p[0]) })));
      const R = rightOrder.map((ri) => { const b = h('button', { class: 'opt', type: 'button' }, h('span', { class: 'k' }), h('span', { html: mdInline(q.pairs[ri][1]) })); b._ri = ri; return b; });
      const paint = () => {
        L.forEach((b, i) => { b.classList.toggle('sel', selLeft === i); b.querySelector('.k').textContent = answer[i] != null ? String(i + 1) : ''; });
        R.forEach((b) => { const li = answer.indexOf(b._ri); b.querySelector('.k').textContent = li >= 0 ? String(li + 1) : ''; });
      };
      L.forEach((b, i) => b.addEventListener('click', () => { if (locked) return; if (answer[i] != null) { answer[i] = null; selLeft = i; } else selLeft = selLeft === i ? null : i; paint(); onChange(); }));
      R.forEach((b) => b.addEventListener('click', () => { if (locked) return; const cur = answer.indexOf(b._ri); if (cur >= 0) { answer[cur] = null; paint(); onChange(); return; } if (selLeft == null) { const free = answer.indexOf(null); if (free < 0) return; selLeft = free; } answer[selLeft] = b._ri; selLeft = answer.indexOf(null) >= 0 ? answer.indexOf(null) : null; paint(); onChange(); }));
      L.forEach((b, i) => { b.querySelector('.k').textContent = ''; });
      selLeft = answer.indexOf(null) >= 0 ? answer.indexOf(null) : null;
      box.append(h('div', { class: 'match-col' }, L), h('div', { class: 'match-col' }, R));
      paint();
      answered = () => answer.every((x) => x != null);
      grade = () => answer.every((ri, li) => ri === li);
      reveal = () => { locked = true; L.forEach((b, i) => { b.classList.add(answer[i] === i ? 'is-ok' : 'is-bad'); b.disabled = true; }); R.forEach((b) => { const li = answer.indexOf(b._ri); b.classList.add(li === b._ri ? 'is-ok' : 'is-bad'); b.disabled = true; }); };
      opts.extraReveal = () => h('div', { class: 'stack', style: 'gap:4px;font-size:var(--t-sm)' }, h('b', null, 'Správně:'), q.pairs.map((p) => h('div', { html: `${mdInline(p[0])} → ${mdInline(p[1])}` })));
    } else if (q.type === 'order') {
      box.className = 'order-list';
      if (!Array.isArray(answer)) { let o = shuffle(q.items.map((_, i) => i)); if (o.every((x, i) => x === i) && o.length > 1) o = o.reverse(); answer = o; }
      const draw = () => {
        box.replaceChildren(...answer.map((ii, pos) => {
          const row = h('div', { class: 'order-item' }, h('span', { class: 'mono muted' }, pos + 1 + '.'), h('span', { class: 't', html: mdInline(q.items[ii]) }),
            h('span', { class: 'mv' },
              h('button', { type: 'button', 'aria-label': 'Posunout nahoru', disabled: locked || pos === 0, onclick: () => { [answer[pos - 1], answer[pos]] = [answer[pos], answer[pos - 1]]; draw(); onChange(); } }, icon('up')),
              h('button', { type: 'button', 'aria-label': 'Posunout dolů', disabled: locked || pos === answer.length - 1, onclick: () => { [answer[pos + 1], answer[pos]] = [answer[pos], answer[pos + 1]]; draw(); onChange(); } }, icon('down'))));
          if (locked) row.classList.add(ii === pos ? 'is-ok' : 'is-bad');
          return row;
        }));
      };
      draw();
      answered = () => true;
      grade = () => answer.every((ii, pos) => ii === pos);
      reveal = () => { locked = true; draw(); };
      opts.extraReveal = () => h('div', { class: 'stack', style: 'gap:2px;font-size:var(--t-sm)' }, h('b', null, 'Správné pořadí:'), q.items.map((it, i) => h('div', { html: `${i + 1}. ${mdInline(it)}` })));
      setTimeout(onChange, 0);
    } else if (q.type === 'cloze') {
      box.className = 'stack';
      const inp = h('input', { class: 'cloze-in', id: 'cloze-' + q.id, type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'Napiš odpověď…', value: answer || '' });
      inp.addEventListener('input', () => { answer = inp.value; onChange(); });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !exam && opts.instant) { e.preventDefault(); opts.instant(); } });
      box.append(inp);
      answered = () => answer && answer.trim().length > 0;
      grade = () => { const a = norm(answer || ''); return [q.answer, ...(q.accept || [])].some((x) => norm(x) === a); };
      reveal = () => { locked = true; inp.disabled = true; inp.classList.add(grade() ? 'is-ok' : 'is-bad'); };
      opts.extraReveal = () => h('div', null, 'Správná odpověď: ', h('b', null, q.answer));
      setTimeout(() => { if (!exam) inp.focus({ preventScroll: true }); }, 50);
    }
    const qtext = q.type === 'cloze' ? q.q.replace(/_{3,}/g, '______') : q.q;
    const el = h('div', { class: 'qcard' }, h('span', { class: 'qtype' }, TYPE_LABEL[q.type] || ''), h('div', { class: 'qtext', html: mdInline(qtext) }), box);
    return { el, grade, reveal, answered: () => !!answered(), get answer() { return answer; }, opts };
  }

  function runQuiz(main, cfg) {
    const qs = cfg.questions;
    const exam = cfg.mode === 'exam';
    const answers = new Array(qs.length).fill(null);
    const orders = new Array(qs.length).fill(null);
    const results = new Array(qs.length).fill(null);
    let i = 0, timerId = null, endAt = exam && cfg.minutes ? Date.now() + cfg.minutes * 60000 : 0;
    const wrap = h('div', { class: 'wrap quiz-wrap' });
    main.append(wrap);
    const top = h('div', { class: 'quiz-top' });
    const body = h('div', { class: 'card stack quiz-body', style: 'gap:18px' });
    const railEl = h('aside', { class: 'card quiz-rail', 'aria-label': 'Průběh' }); // desktop side panel, hidden elsewhere
    const navEl = exam ? h('div', { class: 'qnav' }) : null;
    const shy = !exam && window.Sheryl ? window.Sheryl.quiz() : null; // Sheryl reacts in practice, stays quiet during a test
    wrap.append(
      h('a', { class: 'back', href: '#' + cfg.back.href }, icon('left'), cfg.back.label),
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, cfg.kind ? (cfg.kind.k === 't' ? 'Test tématu' : 'Test modulu') : exam ? 'Test nanečisto' : 'Procvičování'), h('h2', null, cfg.title)),
      top, body, navEl || '', railEl);
    // the top row is built once and only its texts change, so the timer never blinks out and nothing shifts
    const counter = h('span', { class: 'mono qcount' });
    const barFill = h('i');
    const timerEl = exam && endAt ? h('span', { class: 'timer', role: 'timer' }) : null;
    const scoreEl = timerEl ? null : h('span', { class: 'mono muted qscore' });
    top.append(counter, h('div', { class: 'bar' }, barFill), timerEl || scoreEl);
    if (timerEl) {
      const tick = () => { const left = Math.max(0, endAt - Date.now()); timerEl.textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`; timerEl.classList.toggle('low', left < 120000); if (left <= 0) { clearInterval(timerId); finish(); } };
      tick();
      timerId = setInterval(tick, 1000);
      cleanup = () => clearInterval(timerId);
    }
    function drawTop() {
      const done = exam ? answers.filter((a, k) => a != null && (!Array.isArray(a) || a.length)).length : results.filter((r) => r != null).length;
      counter.textContent = `${i + 1} / ${qs.length}`;
      barFill.style.width = `${(done / qs.length) * 100}%`;
      if (scoreEl) scoreEl.textContent = `${results.filter((r) => r === true).length} ✓`;
      const has = (x) => x != null && (!Array.isArray(x) || x.some((y) => y != null));
      const good = results.filter((r) => r === true).length, wrong = results.filter((r) => r === false).length;
      railEl.replaceChildren(h('b', null, exam ? 'Otázky' : 'Průběh'),
        h('div', { class: 'rail-q' }, qs.map((_, k) => {
          const at = { class: exam ? (has(answers[k]) ? 'is-a' : '') : results[k] === true ? 'is-ok' : results[k] === false ? 'is-bad' : '', 'aria-current': k === i ? 'true' : null };
          return exam ? h('button', { ...at, type: 'button', onclick: () => { i = k; show(); } }, k + 1) : h('span', at, k + 1);
        })),
        h('span', { class: 'muted s' }, exam ? `Vyplněno ${done} z ${qs.length}` : `Správně ${good} · špatně ${wrong} · zbývá ${qs.length - good - wrong}`));
      if (navEl) navEl.replaceChildren(...qs.map((_, k) => h('button', { type: 'button', 'data-a': answers[k] != null && (!Array.isArray(answers[k]) || answers[k].some((x) => x != null)) ? '1' : '0', 'aria-current': k === i ? 'true' : 'false', onclick: () => { i = k; show(); } }, k + 1)));
    }
    function show() {
      const q = qs[i];
      let checked = results[i] != null;
      const qo = { mode: cfg.mode, saved: answers[i], order: orders[i], setOrder: (o) => (orders[i] = o), onChange: (a) => { answers[i] = Array.isArray(a) ? a.slice() : a; if (exam) drawTop(); updateBtn(); } };
      const Q = makeQuestion(q, qo);
      const fb = h('div');
      const actions = h('div', { class: 'qactions' });
      const checkBtn = h('button', { class: 'btn primary', type: 'button' }, 'Zkontrolovat');
      const nextBtn = h('button', { class: 'btn primary', type: 'button' }, i < qs.length - 1 ? 'Další otázka' : 'Výsledky', icon('right'));
      const prevBtn = h('button', { class: 'btn ghost', type: 'button', disabled: i === 0 }, icon('left'), 'Předchozí');
      const doCheck = () => {
        if (checked || !Q.answered()) return;
        checked = true;
        const ok = Q.grade(); results[i] = ok; Q.reveal();
        if (!cfg.noRecord) recordAnswer(q.id, ok);
        if (shy) shy.answer(ok);
        fb.replaceChildren(h('div', { class: 'feedback ' + (ok ? 'ok' : 'bad'), role: 'status' }, h('b', null, ok ? 'Správně!' : 'Špatně'), !ok && Q.opts.extraReveal ? Q.opts.extraReveal() : null, q.explain ? h('div', { html: mdInline(q.explain) }) : null));
        actions.replaceChildren(nextBtn); nextBtn.focus({ preventScroll: true }); drawTop();
      };
      qo.instant = doCheck;
      const updateBtn = () => { checkBtn.disabled = !Q.answered(); };
      checkBtn.addEventListener('click', doCheck);
      nextBtn.addEventListener('click', () => { if (exam) { if (i < qs.length - 1) { i++; show(); } else finish(); } else if (i < qs.length - 1) { i++; show(); } else finish(); });
      prevBtn.addEventListener('click', () => { if (i > 0) { i--; show(); } });
      if (exam) {
        actions.replaceChildren(prevBtn, h('span', { class: 'spacer' }), i < qs.length - 1 ? nextBtn : h('button', { class: 'btn accent', type: 'button', onclick: () => confirmFinish() }, 'Odevzdat test'));
        if (i < qs.length - 1) actions.append(h('button', { class: 'btn ghost', type: 'button', onclick: () => confirmFinish() }, 'Odevzdat'));
      } else if (checked) { Q.reveal(); actions.replaceChildren(nextBtn); } else {
        const instantType = q.type === 'mc' || q.type === 'tf';
        actions.replaceChildren(...(instantType ? [] : [checkBtn]));
        if (instantType) actions.append(h('span', { class: 'muted', style: 'font-size:var(--t-xs);align-self:center' }, 'Klepni na odpověď'));
      }
      updateBtn();
      body.replaceChildren(Q.el, fb, shy ? h('div', { class: 'sh-qrow' }, shy.el, actions) : actions);
      if (shy && !checked) shy.question();
      drawTop();
    }
    function confirmFinish() {
      const unanswered = answers.filter((a) => a == null || (Array.isArray(a) && (!a.length || a.some((x) => x == null)))).length;
      if (!unanswered) return finish();
      const box = h('div', { class: 'feedback bad' }, h('b', null, `Nemáš zodpovězeno ${unanswered} ${plural(unanswered, 'otázku', 'otázky', 'otázek')}.`), h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => box.remove() }, 'Pokračovat v testu'), h('button', { class: 'btn small accent', onclick: () => finish() }, 'Přesto odevzdat')));
      body.append(box);
    }
    function finish() {
      clearInterval(timerId);
      if (shy) shy.stop();
      if (exam) {
        qs.forEach((q, k) => { const Q = makeQuestion(q, { mode: 'exam', saved: answers[k], order: orders[k] }); const ok = Q.answered() ? Q.grade() : false; results[k] = ok; recordAnswer(q.id, ok); });
      }
      const ok = results.filter((r) => r === true).length;
      const score = pct(ok / qs.length);
      const byTopic = {};
      qs.forEach((q, k) => { const t = q._topic; byTopic[t] = byTopic[t] || { ok: 0, n: 0 }; byTopic[t].n++; if (results[k]) byTopic[t].ok++; });
      if (cfg.kind) logAttempt(cfg.kind.k, cfg.kind.id, ok, qs.length);
      if (exam && !cfg.kind) { S.tests.push({ ts: Date.now(), score, ok, n: qs.length, byTopic }); S.tests = S.tests.slice(-40); save(); }
      const grade = score >= 90 ? ['1', 'Výborně'] : score >= 75 ? ['2', 'Velmi dobře'] : score >= 60 ? ['3', 'Dobře'] : ['4', 'Nedostatečně'];
      wrap.replaceChildren(...[
        h('a', { class: 'back', href: '#' + cfg.back.href }, icon('left'), cfg.back.label),
        h('div', { class: 'card result-hero' }, ring(ok / qs.length, score + ' %'), window.Sheryl ? window.Sheryl.result(score, PASS) : null,
          h('div', { class: 'stack', style: 'gap:6px' }, h('span', { class: 'eyebrow' }, cfg.kind ? 'Výsledek testu' : exam ? 'Výsledek testu nanečisto' : 'Výsledek'), h('div', { class: 'grade' }, `${ok} z ${qs.length} správně`),
            exam ? h('div', null, `Orientační známka: `, h('b', null, `${grade[0]} – ${grade[1]}`)) : null,
            cfg.kind ? h('div', { class: score >= PASS ? 'pass-ok' : 'muted' }, score >= PASS ? 'Test splněn, počítá se do pokroku.' : `Do pokroku se test počítá od ${PASS} %. Zkus to znovu, otázky budou jiné.`) : null,
            h('div', { class: 'row' }, cfg.onDone ? cfg.onDone({ ok, n: qs.length }) : null, results.some((r) => r === false) ? h('button', { class: 'btn', onclick: () => { main.replaceChildren(); runQuiz(main, { ...cfg, mode: 'practice', title: 'Oprava chyb', questions: qs.filter((_, k) => results[k] === false) }); } }, 'Zopakovat chybné') : null))),
        Object.keys(byTopic).length > 1 ? h('section', { class: 'card stack' }, h('h3', null, 'Podle témat'), Object.entries(byTopic).map(([tid, v]) => h('div', { class: 'stack', style: 'gap:4px' }, h('div', { class: 'row' }, h('span', { style: 'flex:1;min-width:0' }, topicById(tid).title), h('b', { class: 'num' }, `${v.ok}/${v.n}`)), h('div', { class: 'bar ' + (v.ok / v.n >= 0.75 ? 'ok' : '') }, h('i', { style: `width:${(v.ok / v.n) * 100}%` }))))) : null,
        exam ? h('section', { class: 'stack' }, h('h3', null, 'Projdi si odpovědi'), qs.map((q, k) => { const Q = makeQuestion(q, { mode: 'exam', saved: answers[k], order: orders[k] }); Q.reveal(); return h('div', { class: 'card stack' }, h('span', { class: 'mono ' + (results[k] ? '' : 'muted') }, `${k + 1}. ${results[k] ? '✓ správně' : '✗ špatně'}`), Q.el, !results[k] && Q.opts.extraReveal ? Q.opts.extraReveal() : null, q.explain ? h('div', { class: 'muted', html: mdInline(q.explain) }) : null); })) : null,
      ].filter(Boolean));
      window.scrollTo(0, 0);
      renderNav(location.hash.slice(1).split('-')[0] === 'test' ? 'test' : '');
    }
    show();
  }
  function ring(frac, label, color) {
    const r = 54, c = 2 * Math.PI * r;
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 132 132'); s.setAttribute('class', 'ring');
    s.innerHTML = `<circle cx="66" cy="66" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="12"/><circle cx="66" cy="66" r="${r}" fill="none" stroke="${color || (frac >= 0.6 ? 'var(--ok)' : 'var(--bad)')}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c * frac} ${c}" transform="rotate(-90 66 66)"/><text x="66" y="74" text-anchor="middle" font-size="26">${esc(label)}</text>`;
    return s;
  }

  function viewTopicQuiz(main, t) {
    // prefer questions not yet mastered, then mix in the rest
    const weak = shuffle(t.questions.filter((q) => !qMastered(q.id)));
    const strong = shuffle(t.questions.filter((q) => qMastered(q.id)));
    const qs = [...weak, ...strong].slice(0, 15);
    runQuiz(main, { title: t.title, back: { href: 'tema-' + t.id, label: t.title }, questions: shuffle(qs), mode: 'practice', onDone: () => [h('a', { class: 'btn primary', href: '#kviz-' + t.id, onclick: (e) => { e.preventDefault(); route(); } }, 'Další kolo')] });
  }

  // ---------- test nanečisto ----------
  // ---------- průběžný test nanečisto: vzorové testy (C.bank) + otázky z kurzu ve formátu a–e ----------
  function testPool(src, scope) {
    const inScope = (tid) => scope === 'all' || String((topicById(tid) || {}).module) === String(scope);
    if (src === 'real') return { course: [], bank: (C.bank || []).filter((q) => q.real) };
    // m8-skutecny questions are in the bank (real: true), so they are not taken twice from the course
    const course = src === 'vzor' ? [] : C.topics.filter((t) => inScope(t.id) && t.id !== REAL_TOPIC).flatMap((t) => t.questions.filter((q) => q.type === 'multi' || q.type === 'mc' || q.type === 'tf'));
    const bank = src === 'kurz' ? [] : (C.bank || []).filter((q) => inScope(q._topic) || (q.real && inScope(REAL_TOPIC)));
    return { course, bank };
  }
  function viewTestSetup(main) {
    let n = 25, minutes = 30, scope = 'all', src = 'mix';
    const last = S.tests.slice(-5).reverse();
    const info = h('p', { class: 'muted s' });
    const upd = () => { const p = testPool(src, scope); info.textContent = `V zásobníku je ${p.bank.length} ${plural(p.bank.length, 'otázka', 'otázky', 'otázek')} ze vzorových testů a ${p.course.length} z kurzu.`; };
    const wrap = h('div', { class: 'wrap setup-wrap' },
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Generálka'), h('h1', null, 'Průběžný test nanečisto'), h('p', null, 'Otázky jako v průběžném testu: možnosti a–e a správných odpovědí může být víc. Otázka se počítá jako správná, jen když označíš přesně všechny správné možnosti. Výsledek uvidíš až po odevzdání.')),
      h('div', { class: 'card stack', style: 'gap:18px' },
        segField('Počet otázek', [[15, '15'], [25, '25'], [40, '40']], n, (v) => (n = v)),
        segField('Časový limit', [[0, 'bez limitu'], [20, '20 min'], [30, '30 min'], [45, '45 min']], minutes, (v) => (minutes = v)),
        segField('Otázky', [['mix', 'vzorové testy + kurz'], ['vzor', 'jen vzorové testy'], ['kurz', 'jen z kurzu'], ['real', 'skutečný test 12/2026']], src, (v) => { src = v; upd(); }),
        segField('Rozsah', [['all', 'vše'], ...modules().map((m) => [String(m), MODNAME[m] || 'Modul ' + m])], scope, (v) => { scope = v; upd(); }),
        info,
        h('div', null, h('button', { class: 'btn accent', onclick: () => start() }, 'Spustit test', icon('right')))),
      h('section', { class: 'card stack' }, h('h3', null, 'Testy témat a modulů'), h('p', { class: 'muted' }, `Tyhle testy se počítají do pokroku v kurzu (od ${PASS} %).`), checkpointList()),
      last.length ? h('section', { class: 'card stack' }, h('h3', null, 'Poslední pokusy'), h('table', { class: 'num-table' }, h('tbody', null, last.map((t) => h('tr', null, h('td', null, new Date(t.ts).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })), h('td', null, `${t.ok}/${t.n}`), h('td', { class: 'v' }, t.score + ' %')))))) : null);
    upd();
    main.append(wrap);
    function start() {
      const p = testPool(src, scope);
      const fromBank = src === 'kurz' ? 0 : src === 'real' ? p.bank.length : Math.min(p.bank.length, src === 'vzor' ? n : Math.round(n * 0.5));
      const qs = shuffle(p.bank).slice(0, fromBank);
      const rest = src === 'vzor' || src === 'real' ? 0 : n - qs.length;
      // course questions spread evenly over the topics in scope
      const byT = {};
      p.course.forEach((q) => (byT[q._topic] = byT[q._topic] || []).push(q));
      const ts = Object.keys(byT), per = Math.ceil(rest / Math.max(1, ts.length));
      let cq = shuffle(ts.flatMap((t) => shuffle(byT[t]).slice(0, per))).slice(0, rest);
      if (cq.length < rest) { const have = new Set(cq.map((q) => q.id)); cq = cq.concat(shuffle(p.course.filter((q) => !have.has(q.id))).slice(0, rest - cq.length)); }
      const all = shuffle([...qs, ...cq]);
      if (!all.length) { toast('V tomto rozsahu zatím nejsou žádné otázky.'); return; }
      main.replaceChildren();
      runQuiz(main, { title: `${all.length} otázek`, back: { href: 'test', label: 'Test nanečisto' }, questions: all, mode: 'exam', minutes, onDone: () => [h('a', { class: 'btn primary', href: '#test' }, 'Nový test')] });
    }
  }

  // ---------- ústní zkouška: losování otázek, osnova odpovědi, odškrtání ----------
  const oralState = (n) => (S.oral || {})[n] || null;
  function oralChip(n) {
    const r = oralState(n);
    if (!r) return h('span', { class: 'pill' }, 'nezkoušeno');
    return h('span', { class: 'pill' + (r.best >= ORAL_OK ? ' ok' : '') }, r.best >= ORAL_OK ? icon('check') : null, r.best + ' %');
  }
  function oralHomeCard() {
    const O = IDX.oralList.length, ready = progressOf(S).oReady, f = ready / Math.max(1, O);
    return h('a', { class: 'card topic-card', href: '#ustni' },
      h('div', { class: 'row' }, h('span', { class: 'eyebrow' }, 'Hlavní zkouška'), h('span', { class: 'pct' }, pct(f) + ' %')),
      h('h3', null, `Ústní zkouška: ${O} ${plural(O, 'otázka', 'otázky', 'otázek')}`),
      h('p', null, 'Vylosuj si otázku, odpověz nahlas a podle osnovy si odškrtej, co jsi řekl/a. K tomu doplňující otázky zkoušejícího.'),
      h('div', { class: 'bar' }, h('i', { style: `width:${pct(f)}%` })),
      h('span', { class: 'mono muted' }, `${ready} z ${O} připraveno`));
  }
  // draw a question: unprepared ones first, never one of `exclude`; `notMod` = prefer another module
  function drawOral(exclude, notMod) {
    let list = IDX.oralList.filter((o) => !(exclude || []).includes(o.n));
    if (notMod != null && list.some((o) => (topicById(o._topic) || {}).module !== notMod)) list = list.filter((o) => (topicById(o._topic) || {}).module !== notMod);
    const weak = list.filter((o) => !(oralState(o.n) && oralState(o.n).best >= ORAL_OK));
    const pool = weak.length ? weak : list;
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  }
  function viewOral(main) {
    const O = IDX.oralList, P = progressOf(S), sims = (S.osim || []).slice(-5).reverse();
    main.append(h('div', { class: 'wrap' },
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Hlavní zkouška'), h('h1', null, 'Ústní zkouška'),
        h('p', null, `${O.length} otázek ze seznamu ke zkoušce. Nejdřív si odpověď řekni nahlas (nebo si napiš body), pak si odkryj vzorovou osnovu a odškrtej, co jsi zmínil/a. Otázka je připravená od ${ORAL_OK} %.`)),
      h('section', { class: 'card stack' },
        h('div', { class: 'row' }, h('div', { class: 'bar ok', style: 'flex:1' }, h('i', { style: `width:${pct(P.oReady / Math.max(1, O.length))}%` })), h('b', { class: 'num' }, `${P.oReady}/${O.length}`)),
        h('span', { class: 'muted s' }, 'připravených otázek'),
        h('div', { class: 'row', style: 'flex-wrap:wrap' },
          h('button', { class: 'btn accent', type: 'button', onclick: () => { const o = drawOral(); if (o) go('ustni-' + o.n); } }, icon('mic'), 'Vylosovat otázku'),
          h('a', { class: 'btn', href: '#ustni-sim' }, 'Zkouška nanečisto (2 otázky)'))),
      sims.length ? h('section', { class: 'card stack' }, h('h3', null, 'Zkoušky nanečisto'), h('table', { class: 'num-table' }, h('tbody', null, sims.map((t) => h('tr', null, h('td', null, new Date(t.ts).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })), h('td', null, 'otázky ' + (t.qs || []).join(' a ')), h('td', { class: 'v' }, t.score + ' %')))))) : null,
      modules().map((m) => {
        const list = O.filter((o) => (topicById(o._topic) || {}).module === m);
        return list.length ? h('section', { class: 'stack' }, h('h2', null, modLabel(m)),
          h('div', { class: 'cp-list oral-list' }, list.map((o) => h('a', { class: 'cp-row', href: '#ustni-' + o.n }, h('span', { class: 'mono' }, o.n), h('span', { class: 't' }, o.q), oralChip(o.n))))) : null;
      })));
  }
  // one question: ask → outline with checkboxes → save. cfg.sim = part of the mock exam, cfg.onScore(score) continues it
  function oralCard(o, cfg) {
    let phase = 'ask';
    const ticks = o.outline.map(() => false);
    const t0 = Date.now();
    const box = h('div', { class: 'stack', style: 'gap:16px' });
    const notes = h('textarea', { class: 'oral-notes', rows: 5, placeholder: 'Sem si můžeš napsat body odpovědi (nepovinné, neukládá se).' });
    const timerEl = h('span', { class: 'mono' });
    const tick = () => { const s = Math.floor((Date.now() - t0) / 1000); timerEl.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    const weight = (i) => (o.outline[i].must ? 2 : 1);
    const total = o.outline.reduce((a, _, i) => a + weight(i), 0);
    const score = () => pct(o.outline.reduce((a, _, i) => a + (ticks[i] ? weight(i) : 0), 0) / Math.max(1, total));
    const shy = window.Sheryl ? window.Sheryl.oral() : null;
    const head = (sub) => h('div', { class: 'card stack oral-q' }, h('span', { class: 'eyebrow' }, `Otázka ${o.n}` + (sub ? ' · ' + sub : '')), h('h2', null, o.q));
    function drawAsk() {
      box.replaceChildren(
        head(),
        h('div', { class: 'card stack' },
          h('p', null, 'Odpověz nahlas, jako by naproti seděl zkoušející: začni definicí, pak dělení a podrobnosti, nakonec příklad a souvislosti. Dobrá odpověď trvá zhruba 3–5 minut.'),
          h('div', { class: 'row oral-timer' }, icon('mic'), h('span', { class: 'muted' }, 'Mluvíš'), timerEl, shy ? shy.el : null),
          notes,
          h('div', { class: 'row', style: 'flex-wrap:wrap' },
            h('button', { class: 'btn accent', type: 'button', onclick: () => { phase = 'check'; draw(); window.scrollTo(0, 0); } }, 'Ukázat osnovu a odškrtat'),
            cfg.sim ? null : h('button', { class: 'btn ghost', type: 'button', onclick: () => { const x = drawOral([o.n]); if (x) go('ustni-' + x.n); } }, 'Jinou otázku'))));
    }
    function drawCheck() {
      const scoreEl = h('b', { class: 'num pct-big' }, score() + ' %');
      const actions = h('div', { class: 'row', style: 'flex-wrap:wrap' }, h('button', { class: 'btn accent', type: 'button', onclick: () => saveIt(actions) }, cfg.sim ? 'Uložit a pokračovat' : 'Uložit výsledek'));
      const items = o.outline.map((pt, i) => {
        const cb = h('input', { type: 'checkbox' });
        cb.checked = ticks[i];
        cb.addEventListener('change', () => { ticks[i] = cb.checked; scoreEl.textContent = score() + ' %'; });
        return h('label', { class: 'oral-pt' + (pt.must ? ' must' : '') }, cb, h('span', { class: 'stack', style: 'gap:2px;min-width:0' }, h('b', null, pt.h, pt.must ? h('span', { class: 'pill' }, 'nutné') : null), h('span', { html: mdInline(pt.md || '') })));
      });
      const ls = (o.lessons || []).filter((id) => IDX.lessons[id]);
      box.replaceChildren(
        head('vzorová osnova'),
        o.intro ? h('div', { class: 'blk-key' }, h('h4', null, 'Úvodní věta'), h('p', { html: mdInline(o.intro) })) : null,
        h('div', { class: 'card stack' }, h('h3', null, 'Co jsi řekl/a? Odškrtej'), h('p', { class: 'muted s' }, 'Body „nutné“ mají dvojnásobnou váhu. Odškrtni jen to, co jsi opravdu řekl/a správně.'), items,
          h('div', { class: 'row oral-score' }, h('span', { style: 'flex:1' }, 'Výsledek'), scoreEl, shy ? shy.el : null), actions),
        o.example ? h('div', { class: 'blk-priklad' }, h('span', { class: 'eyebrow' }, 'Příklad do odpovědi'), h('div', { class: 'blk-text', html: md(o.example) })) : null,
        (o.pitfalls || []).length ? h('div', { class: 'blk-tip' }, icon('bulb'), h('div', null, h('b', null, 'Na co si dát pozor'), h('ul', null, o.pitfalls.map((x) => h('li', { html: mdInline(x) }))))) : null,
        (o.followups || []).length ? h('div', { class: 'card stack' }, h('h3', null, 'Doplňující otázky zkoušejícího'), h('p', { class: 'muted s' }, 'Nejdřív odpověz, pak klepni na otázku.'),
          o.followups.map((f) => { const el = h('button', { type: 'button', class: 'oral-fu closed', onclick: () => el.classList.toggle('closed') }, h('b', { html: mdInline(f.q) }), h('span', { class: 'fu-a', html: mdInline(f.a) })); return el; })) : null,
        ls.length && !cfg.sim ? h('div', { class: 'card stack' }, h('h3', null, 'Lekce k otázce'), ls.map((id) => h('a', { class: 'oral-lesson', href: '#l-' + id }, h('span', null, IDX.lessons[id].title), icon('right')))) : null);
    }
    function saveIt(actions) {
      const sc = score(), prev = oralState(o.n) || {};
      S.oral = S.oral || {};
      S.oral[o.n] = { t: Date.now(), s: sc, best: Math.max(prev.best || 0, sc), tries: (prev.tries || 0) + 1 };
      markActivity(); save();
      if (shy) shy.saved(sc, ORAL_OK);
      if (cfg.onScore) { cfg.onScore(sc); return; }
      actions.replaceChildren(
        h('span', { class: sc >= ORAL_OK ? 'pass-ok' : 'muted', style: 'flex-basis:100%' }, sc >= ORAL_OK ? `Uloženo: ${sc} %. Otázka je připravená.` : `Uloženo: ${sc} %. Projdi lekci k otázce a zkus to znovu.`),
        h('button', { class: 'btn accent', type: 'button', onclick: () => { const x = drawOral([o.n]); if (x) go('ustni-' + x.n); } }, 'Vylosovat další'),
        h('a', { class: 'btn', href: '#ustni' }, 'Seznam otázek'));
      setTimeout(checkRewards, 400);
    }
    function draw() { if (phase === 'ask') { drawAsk(); if (shy) shy.talk(); } else { drawCheck(); if (shy) shy.check(); } }
    draw(); tick();
    const timerId = setInterval(tick, 1000);
    return { el: box, stop: () => clearInterval(timerId) };
  }
  function viewOralQuestion(main, o) {
    const prev = oralState(o.n);
    const card = oralCard(o, {});
    main.append(h('div', { class: 'wrap' },
      h('a', { class: 'back', href: '#ustni' }, icon('left'), 'Ústní zkouška'),
      prev ? h('p', { class: 'muted s' }, `Naposledy ${prev.s} %, nejlépe ${prev.best} % · zkoušeno ${prev.tries}×`) : null,
      card.el));
    return card.stop;
  }
  // mock exam: two questions, from different modules when possible
  function viewOralSim(main) {
    const a = drawOral();
    const b = a ? drawOral([a.n], (topicById(a._topic) || {}).module) : null;
    const qs = [a, b].filter(Boolean), scores = [];
    let k = 0, card = null;
    const wrap = h('div', { class: 'wrap' });
    main.append(wrap);
    const back = () => h('a', { class: 'back', href: '#ustni' }, icon('left'), 'Ústní zkouška');
    function step() {
      if (card) card.stop();
      if (k >= qs.length) { result(); return; }
      card = oralCard(qs[k], { sim: true, onScore: (sc) => { scores.push(sc); k++; step(); window.scrollTo(0, 0); } });
      wrap.replaceChildren(back(),
        h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, `Zkouška nanečisto · otázka ${k + 1} z ${qs.length}`), h('h1', null, 'Vylosované otázky'),
          h('ol', { class: 'oral-drawn' }, qs.map((q, i) => h('li', { class: i === k ? 'cur' : i < k ? 'done' : '' }, `${q.n}. ${q.q}`)))),
        card.el);
    }
    function result() {
      const avg = Math.round(scores.reduce((x, y) => x + y, 0) / Math.max(1, scores.length));
      S.osim = [...(S.osim || []), { ts: Date.now(), score: avg, qs: qs.map((q) => q.n) }].slice(-30);
      save();
      const grade = avg >= 90 ? 'výborně' : avg >= 75 ? 'velmi dobře' : avg >= 60 ? 'dobře' : 'zatím nestačí';
      wrap.replaceChildren(back(),
        h('div', { class: 'card result-hero' }, ring(avg / 100, avg + ' %'),
          h('div', { class: 'stack', style: 'gap:6px' }, h('span', { class: 'eyebrow' }, 'Výsledek zkoušky nanečisto'), h('div', { class: 'grade' }, 'Orientačně: ' + grade),
            qs.map((q, i) => h('div', null, `${q.n}. ${q.q} `, h('b', null, scores[i] + ' %'))),
            h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#ustni-sim', onclick: (e) => { e.preventDefault(); route(); } }, 'Losovat znovu'), h('a', { class: 'btn', href: '#ustni' }, 'Seznam otázek')))));
      setTimeout(checkRewards, 400);
    }
    step();
    return () => { if (card) card.stop(); };
  }
  // >>> otMatch: tolerant grading of short open answers (typos, word endings, missing diacritics, word order)
  // q.keys = items, each a list of acceptable variants; q.need = items needed for a full point (default all), half of them = half a point
  // q.not = variants of the wrong option (choosing both options of an „A, nebo B?“ question gives 0); q.ordered = items must come in this order
  // territories / continents (q.a = „X – Y; X – Y; …“) are graded pair by pair
  const otNorm = (s) => String(s).replace(/‰/g, ' promile ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  function otLev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    // edit distance where swapping two neighbouring letters (Japosnko) counts as one typo
    let pp = null, prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let low = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (pp && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], pp[j - 2] + 1);
        if (cur[j] < low) low = cur[j];
      }
      if (low > max) return max + 1;
      pp = prev; prev = cur;
    }
    return prev[b.length];
  }
  const otTol = (n) => (n <= 3 ? 0 : n <= 8 ? 1 : n <= 12 ? 2 : 3);
  function otWord(v, u) {
    if (v === u) return true;
    // short words, numbers and a different first letter (emigrace × imigrace, import × export) must match exactly
    if (v.length <= 3 || u.length <= 2 || /\d/.test(v) || /\d/.test(u) || v[0] !== u[0]) return false;
    if (otLev(v, u, otTol(v.length)) <= otTol(v.length)) return true;
    // same stem, other ending (Německo × Německem, přírůstek × přírůstku): the first letters, a little stricter, and only a short ending
    const s = Math.max(4, v.length - 3);
    if (u.length < s || Math.abs(u.length - v.length) > 3) return false;
    const t = s <= 6 ? 0 : s <= 10 ? 1 : 2;
    return otLev(v.slice(0, s), u.slice(0, s), t) <= t;
  }
  // position in the answer where the variant was found, -1 if not found
  function otFind(v, ut) {
    const vt = otNorm(v).split(' ').filter(Boolean);
    if (!vt.length) return -1;
    // abbreviations of single letters (S – I – A): exact sequence of letters, also written together (SIA)
    if (vt.length > 1 && vt.every((w) => w.length <= 2)) {
      const want = vt.join('');
      for (let i = 0; i < ut.length; i++) { let run = ''; for (let j = i; j < ut.length && run.length < want.length && (j === i || ut[j].length <= 2); j++) { run += ut[j]; if (run === want) return i; } }
      return -1;
    }
    const need = vt.filter((w) => w.length > 1 || /\d/.test(w));
    // a phrase counts where its last word is (neviditelný export × neviditelný import differ only there)
    let at = -1;
    for (const w of need.length ? need : vt) { const k = ut.findIndex((u) => otWord(w, u)); if (k < 0) return -1; at = Math.max(at, k); }
    return at;
  }
  const otItem = (item, ut) => item.reduce((best, v) => { const k = otFind(v, ut); return k >= 0 && (best < 0 || k < best) ? k : best; }, -1);
  const otPoints = (found, need) => (found >= need ? 1 : need >= 2 && found >= need / 2 ? 0.5 : 0);
  function otPairs(q, answer) {
    const pairs = q.a.split(/;/).map((p) => p.split(/\s[–-]\s/)).filter((p) => p.length === 2).map(([x, y]) => [x.trim(), y.replace(/\(.*?\)/g, '').trim()]);
    if (pairs.length < 2) return null;
    const segs = String(answer).split(/[,;\n]+/).map((s) => otNorm(s).split(' ').filter(Boolean)).filter((s) => s.length);
    let found = 0;
    pairs.forEach(([x, y], i) => {
      const item = (q.keys || []).find((it) => it.some((v) => otFind(v, otNorm(y).split(' ')) >= 0)) || [y];
      // the i-th answer (written in the same order as the question), or any answer that names the territory itself
      const ok = (segs[i] && otItem(item, segs[i]) >= 0) || segs.some((s) => otFind(x, s) >= 0 && otItem(item, s) >= 0);
      if (ok) found++;
    });
    return otPoints(found, pairs.length);
  }
  function otScore(q, answer) {
    if (!q.keys || !q.keys.length) return null;
    const ut = otNorm(answer).split(' ').filter(Boolean);
    if (!ut.length) return 0;
    if (q.not && q.not.some((v) => otFind(v, ut) >= 0)) return 0;
    if (q.kind === 'uzemi' || q.kind === 'svetadil') { const p = otPairs(q, answer); if (p != null) return p; }
    const pos = q.keys.map((item) => otItem(item, ut));
    let found = pos.filter((k) => k >= 0).length;
    if (q.ordered && found === pos.length && pos.some((k, i) => i && k <= pos[i - 1])) found = 0;
    return otPoints(found, Math.min(q.need || q.keys.length, q.keys.length));
  }
  // <<< otMatch

  // ---------- cvičné testy podle SE_102 (otevřené otázky, opravuje se podle vzorové odpovědi) ----------
  const openTestByN = (n) => (C.openTests || []).find((t) => t.n === n);
  const otKey = (t) => `${LS_KEY}:otest:${Sync.uid || ''}:${t.id}`;
  const otDraft = (t) => { try { return JSON.parse(localStorage.getItem(otKey(t))) || null; } catch (e) { return null; } };
  const fmtPts = (p) => String(p).replace('.', ',');
  function openTestList() {
    const list = C.openTests || [];
    if (!list.length) return null;
    const total = list.reduce((s, t) => s + t.questions.length, 0);
    return h('section', { class: 'card stack' }, h('h3', null, 'Testy podle SE_102 (T5)'),
      h('p', { class: 'muted' }, `${list.length} ${plural(list.length, 'test', 'testy', 'testů')} ve stejné podobě jako písemka SE_102 test T5: stručné otevřené odpovědi a podobný mix témat. Dohromady ${total} otázek a žádná se neopakuje. Odpovědi napíšeš, po odevzdání je porovnáš se vzorovými a přidělíš si body.`),
      h('div', { class: 'cp-list' }, list.map((t) => {
        const r = (S.ot || {})[t.id], d = otDraft(t), started = d && !d.sub && Object.values(d.ans || {}).some((v) => String(v).trim());
        return h('a', { class: 'cp-row', href: '#otest-' + t.n }, h('span', { class: 'mono' }, t.n), h('span', { class: 't' }, `Test ${t.n}`, h('span', { class: 'muted' }, ` · ${t.questions.length} otázek`)), h('b', { class: 'num' }, r ? r.best + ' %' : '–'),
          started ? h('span', { class: 'pill' }, 'rozepsáno') : r ? (r.best >= 60 ? h('span', { class: 'pill ok' }, icon('check')) : h('span', { class: 'pill' }, 'znovu')) : h('span', { class: 'pill' }, 'spustit'));
      })));
  }
  function viewOpenTest(main, T) {
    const qs = T.questions;
    const fresh = () => ({ ans: {}, gr: {}, sub: false, saved: false, base: 0 });
    let D = Object.assign(fresh(), otDraft(T) || {});
    const keep = () => { try { localStorage.setItem(otKey(T), JSON.stringify(D)); } catch (e) { /* ignore */ } };
    const next = openTestByN(T.n + 1);
    const qline = (q, i) => h('div', { class: 'ot-t' }, h('span', { class: 'mono' }, i + 1 + '.'), h('span', { html: mdInline(q.q) }));
    const wrap = h('div', { class: 'wrap' });
    main.append(wrap);
    draw();
    function draw() {
      wrap.replaceChildren(
        h('a', { class: 'back', href: '#test' }, icon('left'), 'Test nanečisto'),
        h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'SE_102 · test nanečisto'), h('h2', null, `Test ${T.n} z ${C.openTests.length}`),
          D.sub ? null : h('p', null, `${qs.length} otázek. Odpovídej stručně jako v písemce, stačí klíčová slova. Rozepsané odpovědi se průběžně ukládají v tomto zařízení.`)),
        ...(D.sub ? review() : write()));
    }
    // numbered questions like on the T5 paper
    function paper(render) {
      return h('div', { class: 'card stack ot-paper' }, h('h3', { class: 'ot-head' }, 'Doplňte stručnou odpověď:'), qs.map(render));
    }
    function write() {
      const sheet = paper((q, i) => {
        const input = h('textarea', { class: 'ot-in', rows: 1, 'aria-label': `Odpověď na otázku ${i + 1}`, placeholder: 'Odpověď…', autocapitalize: 'off' });
        input.value = D.ans[q.id] || '';
        const fit = () => { input.style.height = 'auto'; input.style.height = input.scrollHeight + 3 + 'px'; };
        input.addEventListener('input', () => { D.ans[q.id] = input.value; keep(); fit(); });
        requestAnimationFrame(fit);
        return h('div', { class: 'ot-q' }, qline(q, i), input);
      });
      const msg = h('div');
      const submit = () => {
        const empty = qs.filter((q) => !String(D.ans[q.id] || '').trim()).length;
        if (!empty) return doSubmit();
        msg.replaceChildren(h('div', { class: 'feedback bad' }, h('b', null, `Nemáš vyplněno ${empty} ${plural(empty, 'otázku', 'otázky', 'otázek')}.`),
          h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: () => msg.replaceChildren() }, 'Pokračovat v testu'), h('button', { class: 'btn small accent', type: 'button', onclick: doSubmit }, 'Přesto odevzdat'))));
      };
      return [sheet, msg, h('div', { class: 'qactions' }, h('button', { class: 'btn accent', type: 'button', onclick: submit }, 'Odevzdat a opravit', icon('right')))];
    }
    function doSubmit() {
      D.sub = true; D.saved = false; D.gr = {}; D.auto = {};
      // graded automatically with tolerance for typos, endings and diacritics (otScore); the student can still change the points
      qs.forEach((q) => {
        const a = String(D.ans[q.id] || '').trim();
        const g = !a ? 0 : otScore(q, a) ?? (norm(a) === norm(q.a) ? 1 : null);
        if (g != null) { D.gr[q.id] = g; D.auto[q.id] = true; }
      });
      keep(); draw(); window.scrollTo(0, 0);
    }
    function review() {
      const pts = () => qs.reduce((s, q) => s + (D.gr[q.id] || 0), 0);
      const left = () => qs.filter((q) => D.gr[q.id] == null).length;
      const hero = h('div', { class: 'card result-hero' });
      const paintHero = () => {
        const p = pts(), sc = pct(p / qs.length), l = left();
        const grade = sc >= 90 ? '1 – Výborně' : sc >= 75 ? '2 – Velmi dobře' : sc >= 60 ? '3 – Dobře' : '4 – Nedostatečně';
        hero.replaceChildren(ring(l ? 0 : p / qs.length, l ? '?' : sc + ' %', l ? 'transparent' : null),
          h('div', { class: 'stack', style: 'gap:6px' }, h('span', { class: 'eyebrow' }, 'Výsledek testu ' + T.n),
            h('div', { class: 'grade' }, l ? `Oprav ještě ${l} ${plural(l, 'odpověď', 'odpovědi', 'odpovědí')}` : `${fmtPts(p)} z ${qs.length} bodů`),
            l ? h('p', { class: 'muted' }, 'Porovnej svou odpověď se vzorovou a přiděl si celý bod, půl bodu, nebo nic.') : h('div', null, 'Podle stupnice předmětu: ', h('b', null, grade)),
            h('p', { class: 'muted', style: 'font-size:var(--t-sm)' }, 'Opraveno automaticky: překlepy, chybějící diakritika, jiné koncovky ani pořadí slov nevadí. Když s hodnocením nesouhlasíš, změň body u otázky.'),
            h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { D = fresh(); keep(); draw(); window.scrollTo(0, 0); } }, 'Napsat znovu'),
              next ? h('a', { class: 'btn primary', href: '#otest-' + next.n }, `Test ${next.n}`, icon('right')) : h('a', { class: 'btn primary', href: '#test' }, 'Všechny testy'))));
      };
      // once everything is graded the result is saved; regrading later rewrites the same attempt
      const commit = () => {
        if (left()) return;
        const sc = pct(pts() / qs.length), prev = S.ot[T.id];
        if (!D.saved) { D.base = prev ? prev.best || 0 : 0; markActivity(); }
        S.ot[T.id] = { t: Date.now(), n: qs.length, last: sc, best: Math.max(D.base, sc), tries: (prev ? prev.tries || 0 : 0) + (D.saved ? 0 : 1) };
        D.saved = true; keep(); save();
      };
      const sheet = paper((q, i) => {
        const mine = String(D.ans[q.id] || '').trim();
        const VALS = [[1, 'Správně'], [0.5, 'Napůl'], [0, 'Špatně']];
        const card = h('div', { class: 'ot-q' });
        const btns = VALS.map(([v, l]) => h('button', { type: 'button', onclick: () => { D.gr[q.id] = v; if (D.auto) D.auto[q.id] = false; keep(); paint(); paintHero(); commit(); } }, l));
        const how = h('span', { class: 'muted ot-how' });
        const paint = () => {
          btns.forEach((b, k) => b.setAttribute('aria-pressed', String(D.gr[q.id] === VALS[k][0])));
          card.dataset.g = D.gr[q.id] == null ? '' : String(D.gr[q.id]);
          how.textContent = D.gr[q.id] == null ? 'Ohodnoť:' : D.auto && D.auto[q.id] ? 'Opraveno automaticky, můžeš změnit:' : 'Upraveno ručně:';
        };
        card.append(qline(q, i),
          h('div', { class: 'ot-ans' }, h('span', { class: 'eyebrow' }, 'Tvoje odpověď'), mine ? h('div', { class: 'ot-mine' }, mine) : h('div', { class: 'muted' }, 'nevyplněno')),
          h('div', { class: 'ot-ans ot-model' }, h('span', { class: 'eyebrow' }, 'Vzorová odpověď'), h('b', { html: mdInline(q.a) }), q.note ? h('div', { class: 'muted', html: mdInline(q.note) }) : null),
          how, h('div', { class: 'seg ot-grade', role: 'group', 'aria-label': `Body za otázku ${i + 1}` }, btns));
        paint();
        return card;
      });
      paintHero();
      if (!D.saved) commit();
      return [hero, sheet];
    }
  }
  // Sheryl next to the pomodoro tomato (only the account that has her as a gift)
  function sherylPomoField() {
    return h('div', { class: 'stack', style: 'gap:6px' },
      segField('Sheryl u pomodora', [['stale', 'pořád běží'], ['obcas', 'občas se protáhne'], ['konec', 'jen začátek a konec'], ['off', 'vypnutá']], sherylPomo(),
        (v) => { S.settings.sheryl = { pomo: v }; S.sT = Date.now(); save(); sherylSync(); toast(v === 'off' ? 'Sheryl u pomodora vypnutá' : 'Uloženo'); }),
      h('span', { class: 'muted', style: 'font-size:var(--t-xs)' }, '„Občas“: sedí u rajčátka a zhruba každé 4 minuty se krátce proběhne. „Jen začátek a konec“: ukáže se, když se učení nebo pauza spustí a skončí.'));
  }
  function segField(label, options, cur, onSel) {
    const seg = h('div', { class: 'seg', role: 'group', 'aria-label': label });
    options.forEach(([v, l]) => { const b = h('button', { type: 'button', 'aria-pressed': String(v === cur) }, l); b.addEventListener('click', () => { $$('button', seg).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); onSel(v); }); seg.append(b); });
    return h('div', { class: 'field' }, h('label', null, label), seg);
  }

  // ---------- wrong answers ----------
  function viewWrong(main) {
    const list = wrongList();
    if (!list.length) {
      main.append(h('div', { class: 'wrap' }, h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Oprava chyb'), h('h1', null, 'Moje chyby')), h('div', { class: 'card empty' }, h('b', null, 'Zatím žádné chyby k opravě.'), h('p', null, 'Každá otázka, kterou zodpovíš špatně, se sem uloží. Odsud zmizí, až ji dvakrát za sebou zodpovíš správně.'), h('a', { class: 'btn', href: '#lekce' }, 'K lekcím'))));
      return;
    }
    runQuiz(main, { title: `${list.length} ${plural(list.length, 'otázka', 'otázky', 'otázek')} k opravě`, back: { href: 'domu', label: 'Přehled' }, questions: shuffle(list).slice(0, 20), mode: 'practice', onDone: () => [h('a', { class: 'btn primary', href: '#chyby', onclick: (e) => { e.preventDefault(); route(); } }, 'Další kolo')] });
  }

  // ---------- flashcards view ----------
  function viewCards(main, topicId) {
    const { due, fresh } = dueCards(topicId);
    let queue = shuffle(due).concat(fresh);
    const total = queue.length;
    let done = 0;
    const wrap = h('div', { class: 'wrap cards-wrap' });
    main.append(wrap);
    const boxesCount = [0, 0, 0, 0, 0, 0];
    C.topics.filter((t) => !topicId || t.id === topicId).forEach((t) => t.flashcards.forEach((c) => { const s = S.cards[c.id]; boxesCount[s ? s.b : 0]++; }));
    const head = h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Rozložené opakování'), h('h1', null, topicId ? 'Kartičky: ' + topicById(topicId).title : 'Kartičky'),
      h('p', null, 'Kartička se otočí klepnutím. Pak ohodnoť, jak dobře odpověď umíš: co nevíš, uvidíš brzy znovu, co umíš, až za několik dní. Nové kartičky se odemykají s přečtenými lekcemi.'));
    const filt = h('div', { class: 'chips' }, h('a', { class: 'chip', href: '#karticky', 'aria-pressed': String(!topicId) }, 'Všechna témata'), C.topics.map((t) => h('a', { class: 'chip', href: '#karticky-' + t.id, 'aria-pressed': String(topicId === t.id) }, short(t))));
    const boxes = h('div', { class: 'boxes' }, ['nové', '1', '2', '3', '4', 'umím'].map((l, k) => h('div', null, h('b', null, boxesCount[k]), h('span', null, k === 0 ? 'nenaučené' : k === 5 ? 'umím' : 'přihrádka ' + l))));
    const stage = h('div', { class: 'stack cards-stage', style: 'gap:16px' });
    const shy = window.Sheryl ? window.Sheryl.cards() : null;
    wrap.append(head, filt, stage, h('div', { class: 'card stack cards-boxes' }, h('span', { class: 'eyebrow' }, 'Přihrádky (Leitnerův systém)'), boxes));
    function next() {
      if (!queue.length) {
        const none = total === 0;
        stage.replaceChildren(h('div', { class: 'card empty' }, h('b', null, none ? 'Na dnes je hotovo.' : `Hotovo! Za tebou: ${done} ${plural(done, 'kartička', 'kartičky', 'kartiček')}.`),
          h('p', null, none ? (Object.keys(S.lessons).length || topicId ? 'Žádné kartičky teď nečekají na opakování. Přijď zítra, nebo si přečti další lekci.' : 'Kartičky se odemknou, až si přečteš první lekci. Nebo si vyber téma nahoře a začni rovnou.') : 'Další opakování ti kurz připraví podle tvých odpovědí.'),
          h('div', { class: 'row', style: 'justify-content:center' }, h('a', { class: 'btn', href: '#domu' }, 'Přehled'), !none ? null : h('a', { class: 'btn primary', href: '#lekce' }, 'K lekcím'))));
        renderNav('karticky');
        return;
      }
      const c = queue.shift();
      const t = topicById(c._topic);
      const isNew = !S.cards[c.id];
      const fc = h('button', { class: 'fc', type: 'button', 'aria-label': 'Otočit kartičku' },
        h('div', { class: 'fc-face front' }, h('div', { class: 'eyebrow' }, h('span', null, short(t)), h('span', null, isNew ? 'nová' : `přihrádka ${S.cards[c.id].b}`)), h('div', { class: 'fc-front', html: mdInline(c.front) }), h('div', { class: 'fc-hint' }, 'Klepni pro otočení')),
        h('div', { class: 'fc-face back' }, h('div', { class: 'eyebrow' }, h('span', null, 'Odpověď'), h('span', null, `${done + 1}/${total}`)), h('div', { class: 'fc-back', html: md(c.back) }), h('div', { class: 'fc-hint' }, '← nevím · potáhni kartičku · vím →')));
      const rate = h('div', { class: 'rate', hidden: true },
        h('button', { class: 'btn r1', type: 'button', onclick: () => doRate(1) }, 'Nevím', h('small', null, 'znovu teď')),
        h('button', { class: 'btn r2', type: 'button', onclick: () => doRate(2) }, 'Napůl', h('small', null, 'zítra')),
        h('button', { class: 'btn r3', type: 'button', onclick: () => doRate(3) }, 'Vím', h('small', null, 'za ' + INTERVAL[Math.min(5, (S.cards[c.id]?.b || 0) + 1)] + ' ' + plural(INTERVAL[Math.min(5, (S.cards[c.id]?.b || 0) + 1)], 'den', 'dny', 'dní'))));
      let suppressClick = false, drag = null, rated = false;
      const flip = (instant) => { if (suppressClick) return; fc.style.transform = ''; fc.style.transition = ''; fc.classList.toggle('instant', instant === true); fc.classList.toggle('flipped'); if (fc.classList.contains('flipped')) rate.hidden = false; };
      fc.addEventListener('click', flip);
      // Direct manipulation (after flip): card follows the finger 1:1; release velocity is projected forward
      // (Apple's deceleration projection) to decide throw vs. spring back. Right = knew, left = didn't.
      const [r1, , r3] = rate.children;
      const base = () => (fc.classList.contains('flipped') ? ' rotateY(180deg)' : '');
      const project = (v, d = 0.99) => ((v / 1000) * d) / (1 - d);
      const settle = () => fc.addEventListener('transitionend', () => { if (!drag) { fc.style.transform = ''; fc.style.transition = ''; } }, { once: true });
      fc.addEventListener('pointerdown', (e) => {
        if (drag || !fc.classList.contains('flipped') || e.button > 0 || rated) return;
        drag = { x0: e.clientX, id: e.pointerId, hist: [[e.clientX, e.timeStamp]], live: false };
      });
      fc.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x0;
        if (!drag.live) { if (Math.abs(dx) < 10) return; drag.live = true; try { fc.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } fc.style.transition = 'none'; }
        drag.hist.push([e.clientX, e.timeStamp]); if (drag.hist.length > 6) drag.hist.shift();
        fc.style.transform = `translateX(${dx}px) rotate(${dx / 30}deg)` + base();
        r1.classList.toggle('lit', dx < -60); r3.classList.toggle('lit', dx > 60);
      });
      const endDrag = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag; drag = null;
        if (!d.live) return;
        suppressClick = true; setTimeout(() => (suppressClick = false), 350);
        r1.classList.remove('lit'); r3.classList.remove('lit');
        const dx = e.clientX - d.x0;
        const [xa, ta] = d.hist[0], [xb, tb] = d.hist[d.hist.length - 1];
        const v = tb > ta ? ((xb - xa) / (tb - ta)) * 1000 : 0;
        const landing = dx + project(v);
        if (Math.abs(landing) > 160) {
          const dir = Math.sign(landing);
          fc.style.transition = 'transform .32s cubic-bezier(.2, .8, .2, 1), opacity .3s ease';
          fc.style.transform = `translateX(${dir * window.innerWidth}px) rotate(${dir * 16}deg)` + base();
          fc.style.opacity = '0';
          setTimeout(() => doRate(dir > 0 ? 3 : 1), 240);
        } else {
          fc.style.transition = 'transform .5s cubic-bezier(.34, 1.4, .64, 1)';
          fc.style.transform = base().trim() || 'none';
          settle();
        }
      };
      fc.addEventListener('pointerup', endDrag);
      fc.addEventListener('pointercancel', endDrag);
      const onKey = (e) => { if (e.target.closest && e.target.closest('input,textarea')) return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(true); } else if (fc.classList.contains('flipped') && ['1', '2', '3'].includes(e.key)) doRate(+e.key); };
      document.addEventListener('keydown', onKey);
      cleanup = () => document.removeEventListener('keydown', onKey);
      function doRate(r) {
        if (rated) return; rated = true;
        document.removeEventListener('keydown', onKey);
        rateCard(c.id, r); done++;
        if (shy) shy.rate(r);
        if (r === 1) queue.splice(Math.min(queue.length, 4), 0, c);
        next();
      }
      const remaining = queue.length + 1;
      stage.replaceChildren(h('div', { class: 'quiz-top' }, h('span', { class: 'mono' }, `zbývá ${remaining}`), h('div', { class: 'bar' }, h('i', { style: `width:${total ? (done / (done + remaining)) * 100 : 0}%` })), shy ? shy.el : null), h('div', { class: 'fc-stage' }, fc), rate);
    }
    next();
  }

  // ---------- numbers ----------
  function viewNumbers(main) {
    const nums = C.topics.flatMap((t) => (t.numbers || []).map((n) => ({ ...n, _topic: t.id })));
    const wrap = h('div', { class: 'wrap' }, h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Data'), h('h1', null, 'Čísla a data'), h('p', null, 'Údaje, které se v testu hodí: hlavně z World Population Data Sheet 2026. Nejdřív si je projdi, pak si zahraj odhadovačku.')));
    main.append(wrap);
    if (!nums.length) { wrap.append(h('div', { class: 'card empty' }, 'Čísla se doplňují.')); return; }
    const game = h('div', { class: 'card stack' });
    wrap.append(game, h('section', { class: 'card' }, h('h3', null, 'Tahák'), h('table', { class: 'num-table' }, h('tbody', null, nums.map((n) => h('tr', null, h('td', null, n.label, h('div', { class: 'mono muted' }, n.source || '')), h('td', { class: 'v' }, fmtNum(n.value) + (n.unit ? ' ' + n.unit : ''))))))));
    let score = 0, round = 0;
    const play = () => {
      const n = nums[Math.floor(Math.random() * nums.length)];
      const v = n.value;
      if (typeof v !== 'number') return play();
      const dec = String(v).includes('.') ? String(v).split('.')[1].length : 0;
      const fm = (x) => Number(x.toFixed(dec));
      const set = new Set([v]);
      const factors = shuffle([0.5, 0.7, 1.35, 1.6, 2, 0.8, 1.2]);
      for (const f of factors) { if (set.size >= 4) break; const c = fm(v * f); if (c !== v && c > 0) set.add(c); }
      const opts = shuffle([...set]);
      round++;
      game.replaceChildren(h('div', { class: 'row' }, h('span', { class: 'eyebrow', style: 'flex:1' }, 'Odhadovačka · kolo ' + round), h('span', { class: 'mono' }, `${score} ✓`)), h('div', { class: 'qtext' }, n.label + '?'),
        h('div', { class: 'opts', style: 'grid-template-columns:repeat(auto-fit,minmax(140px,1fr))' }, opts.map((o) => { const b = h('button', { class: 'opt', type: 'button', style: 'justify-content:center;font-family:var(--f-mono)' }, fmtNum(o) + (n.unit ? ' ' + n.unit : '')); b.addEventListener('click', () => { $$('.opt', game).forEach((x) => (x.disabled = true)); if (o === v) { score++; b.classList.add('is-ok'); } else { b.classList.add('is-bad'); $$('.opt', game).find((x) => x.textContent.startsWith(fmtNum(v) + (n.unit ? ' ' : '')) || x.textContent === fmtNum(v))?.classList.add('is-ok'); } markActivity(); save(); game.append(h('div', { class: 'qactions' }, h('button', { class: 'btn primary', onclick: play }, 'Další', icon('right')))); }); return b; })));
    };
    play();
  }

  // ---------- glossary ----------
  function viewGlossary(main) {
    const items = [];
    for (const t of C.topics) for (const l of t.lessons) for (const b of l.blocks || []) if (b.type === 'definition') items.push({ term: b.term, md: b.md, l });
    const seenT = new Set(items.map((i) => norm(i.term)));
    for (const t of C.topics) for (const c of t.flashcards) { const m = /^(co je|co jsou|co znamená|co znamena|definuj)\s+(.+?)\??$/i.exec(c.front.trim()); if (m && !seenT.has(norm(m[2]))) { items.push({ term: m[2].replace(/^„|“$/g, ''), md: c.back, l: IDX.lessons[c.lesson] }); seenT.add(norm(m[2])); } }
    items.sort((a, b) => a.term.localeCompare(b.term, 'cs'));
    const list = h('div');
    const inp = h('input', { class: 'search', id: 'gl-search', type: 'search', placeholder: `Hledej mezi ${items.length} pojmy…`, autocomplete: 'off' });
    const draw = () => { const q = norm(inp.value); const f = items.filter((i) => !q || norm(i.term + ' ' + i.md).includes(q)); list.replaceChildren(...(f.length ? f.map((i) => h('div', { class: 'gl-item' }, h('b', null, i.term), h('div', { html: mdInline(i.md) }), i.l ? h('a', { href: '#l-' + i.l.id }, '→ ' + i.l.title) : null)) : [h('p', { class: 'muted' }, 'Nic nenalezeno.')])); };
    inp.addEventListener('input', draw);
    main.append(h('div', { class: 'wrap glossary-wrap' }, h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Rejstřík'), h('h1', null, 'Slovníček pojmů')), inp, h('div', { class: 'card' }, list)));
    draw();
  }

  // ---------- settings ----------
  function applyTheme() {
    const look = signedOut() ? readLook() : null;
    const t = look ? look.theme : S.settings.theme; if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t); else document.documentElement.removeAttribute('data-theme');
    document.documentElement.setAttribute('data-glass', S.settings.glass === 'frost' ? 'frost' : 'clear');
    if (window.Pomodoro) window.Pomodoro.enable(S.settings.pomodoro !== false);
    if (window.Sheryl) window.Sheryl.configure({ pomo: sherylPomo() });
    applyProfile();
  }
  function viewSettings(main) {
    const date = h('input', { type: 'date', id: 'set-date', value: S.settings.testDate || '' });
    date.addEventListener('change', () => { S.settings.testDate = date.value; S.sT = Date.now(); save(); toast('Datum zkoušky uloženo'); });
    const per = h('select', { id: 'set-new' }, [10, 15, 25, 40, 60].map((v) => h('option', { value: v, selected: v === S.settings.newPerDay }, v)));
    per.addEventListener('change', () => { S.settings.newPerDay = +per.value; S.sT = Date.now(); save(); toast('Uloženo'); });
    const imp = h('textarea', { id: 'set-import', placeholder: 'Sem vlož kód ze staré verze' });
    let resetArmed = false;
    // the admin account gets a link to the overview (the server decides who is admin)
    const adminSlot = h('div', { hidden: true }, h('a', { class: 'btn primary', href: '#sprava' }, 'Přehled návštěvnosti'));
    // sign-in may still be finishing (phone, slow network): ask again for a few seconds
    (async () => { for (let i = 0; i < 20; i++) { if (await checkAdmin()) { adminSlot.hidden = false; return; } if (Admin.ok === false) return; await new Promise((r) => setTimeout(r, 500)); } })();
    const resetBtn = h('button', { class: 'btn', type: 'button' }, 'Smazat veškerý pokrok');
    resetBtn.addEventListener('click', () => { if (!resetArmed) { resetArmed = true; resetBtn.textContent = 'Opravdu smazat? Klepni znovu'; resetBtn.classList.add('accent'); return; } const keep = S.settings; S = blank(); S.settings = keep; S.resetAt = Date.now(); save(); toast('Pokrok smazán'); go('domu'); });
    main.append(h('div', { class: 'wrap settings-wrap' },
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Nastavení'), h('h1', null, 'Nastavení')),
      h('div', { class: 'card stack', style: 'gap:18px' },
        h('div', { class: 'field' }, h('label', { for: 'set-date' }, 'Datum zkoušky (průběžný test nebo ústní)'), date),
        h('div', { class: 'field' }, h('label', { for: 'set-new' }, 'Nových kartiček denně (nejméně)'), per,
          newPerDay() > (S.settings.newPerDay || 25) ? h('span', { class: 'muted', style: 'font-size:var(--t-xs)' }, `Podle data testu kurz dnes pustí až ${newPerDay()} nových kartiček, aby do testu přišly na řadu všechny.`) : null),
        segField('Vzhled', [['system', 'podle systému'], ['light', 'světlý'], ['dark', 'tmavý']], S.settings.theme || 'system', (v) => { S.settings.theme = v; S.sT = Date.now(); applyTheme(); save(); }),
        segField('Sklo', [['clear', 'průhledné'], ['frost', 'matné']], S.settings.glass === 'frost' ? 'frost' : 'clear', (v) => { S.settings.glass = v; S.sT = Date.now(); applyTheme(); save(); }),
        segField('Pomodoro časovač', [['on', 'zapnutý'], ['off', 'vypnutý']], S.settings.pomodoro === false ? 'off' : 'on', (v) => { S.settings.pomodoro = v === 'on'; S.sT = Date.now(); applyTheme(); save(); toast(v === 'on' ? 'Pomodoro zapnuté' : 'Pomodoro vypnuté'); }),
        hasSheryl() ? sherylPomoField() : null),
      Sync.uid ? h('div', { class: 'card stack' }, h('h3', null, 'Účet'),
        h('p', null, 'E-mail účtu: ', h('b', null, Sync.email)),
        h('p', { class: 'muted' }, 'Pokrok se ukládá do účtu a po přihlášení je stejný na každém zařízení.'),
        h('div', { class: 'row' },
          h('button', { class: 'btn', type: 'button', onclick: async (e) => { e.currentTarget.disabled = true; try { await window.KurzCloud.resetPassword(Sync.email); toast('Odkaz na nové heslo je v e-mailu'); } catch (err) { toast(err.message); e.currentTarget.disabled = false; } } }, 'Změnit heslo e-mailem'),
          h('button', { class: 'btn', type: 'button', onclick: async () => { trackTick(); trackFlush(); clearTimeout(Sync.timer); if (Sync.uid) { try { await pushRemote(); } catch (err) { /* ignore */ } try { localStorage.removeItem(lsKey()); } catch (err) { /* ignore */ } } location.hash = 'domu'; await window.KurzCloud.signOut(); } }, 'Odhlásit')),
        adminSlot,
        h('details', { class: 'old-import' }, h('summary', null, 'Jak přidat kurz na plochu'), installGuide()))
        : h('div', { class: 'card stack' }, h('h3', null, 'Uložení pokroku'), h('p', { class: 'muted' }, 'Pokrok se ukládá jen v tomto prohlížeči.')),
      h('div', { class: 'card stack' }, h('h3', null, 'Začít znovu'), h('p', { class: 'muted' }, 'Smaže přečtené lekce, kartičky, odpovědi i výsledky testů. Datum testu zůstane.'), h('div', null, resetBtn)),
      h('p', { class: 'muted', style: 'font-size:var(--t-xs)' }, 'Obsah vychází ze seznamu otázek k ústní zkoušce, přednášek a cvičení předmětu 2PR102 (ZS 2026/27), učebnice předmětu a zpracovaných otázek. Platné právo: občanský zákoník (89/2012 Sb.) a zákon o obchodních korporacích (90/2012 Sb.). Otázky průběžného testu jsou ze studentských sbírek vzorových testů, klíče jsou ověřené podle přednášek a učebnice. Profilovky Kočička, Zajíček, Medvídek a další jsou vlastní kresby z kurzu geografie.')));
  }

  // ---------- admin overview: who uses the course and for how long ----------
  // Only the admin account may read everyone's users/{uid} and stats/{uid} (Firestore rules enforce it, not this code).
  const Admin = { ok: null, range: 30, data: null, at: 0 };
  async function checkAdmin() { if (Admin.ok === null && Sync.uid && window.KurzCloud && window.KurzCloud.isAdmin) Admin.ok = await window.KurzCloud.isAdmin(); return !!Admin.ok; }
  const AREAS = [['lekce', 'Lekce'], ['ustni', 'Ústní zkouška'], ['kviz', 'Kvízy a Moje chyby'], ['test', 'Test nanečisto'], ['karticky', 'Kartičky'], ['jine', 'Ostatní stránky']];
  const sumOf = (o) => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0);
  const fmtDur = (sec) => { const m = Math.round(sec / 60); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''); };
  const fmtDay = (k) => { const [, m, d] = k.split('-'); return +d + '. ' + +m + '.'; };
  const fmtDate = (ms) => (ms ? new Date(ms).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric' }) : '–');
  const dayOfMs = (ms) => Math.floor((ms - new Date(ms).getTimezoneOffset() * 60000) / 86400000);

  // single-series bar chart: one bar per day, 2px gaps, 4px rounded tops on the baseline, hover/tap tooltip
  function barChart(rows, label, fmtV, tipOf) {
    const box = h('div', { class: 'chart' });
    const tip = h('div', { class: 'chart-tip', hidden: true });
    const draw = () => {
      const W = Math.max(260, Math.floor(box.clientWidth || 600)), H = 190, m = { l: 34, r: 14, t: 10, b: 24 };
      const max = Math.max(1, ...rows.map((r) => r.v));
      const y = d3.scaleLinear().domain([0, max]).nice(4).range([H - m.b, m.t]);
      const step = (W - m.l - m.r) / rows.length, bw = Math.max(1, step - 2);
      const every = Math.max(1, Math.ceil(rows.length / Math.max(1, Math.floor((W - m.l) / 62))));
      let s = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">`;
      for (const t of y.ticks(4)) { const l = fmtV(t); if (l === null) continue; s += `<line class="gl" x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}"/><text x="${m.l - 6}" y="${y(t) + 4}" text-anchor="end">${esc(l)}</text>`; }
      rows.forEach((r, i) => {
        const x0 = m.l + i * step + 1, x1 = x0 + bw, base = y(0);
        if (r.v > 0) { const top = Math.min(y(r.v), base - 1.5), rr = Math.min(4, bw / 2, base - top); s += `<path class="bm" data-i="${i}" d="M${x0},${base}V${top + rr}Q${x0},${top} ${x0 + rr},${top}H${x1 - rr}Q${x1},${top} ${x1},${top + rr}V${base}Z"/>`; }
        if ((rows.length - 1 - i) % every === 0) s += `<text x="${x0 + bw / 2}" y="${H - 6}" text-anchor="middle">${esc(r.label)}</text>`;
      });
      s += `<line class="axis" x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}"/></svg>`;
      box.innerHTML = s; box.append(tip);
      const svg = box.querySelector('svg');
      const show = (e) => {
        const r = svg.getBoundingClientRect();
        const i = Math.max(0, Math.min(rows.length - 1, Math.floor((e.clientX - r.left - m.l) / step)));
        box.classList.add('hover'); $$('.bm', box).forEach((b) => b.classList.toggle('on', +b.dataset.i === i));
        tip.replaceChildren(...tipOf(rows[i]).filter(Boolean)); tip.hidden = false;
        const cx = m.l + i * step + step / 2, tw = tip.offsetWidth;
        tip.style.left = Math.max(0, Math.min(W - tw, cx - tw / 2)) + 'px';
      };
      const hide = () => { box.classList.remove('hover'); tip.hidden = true; };
      svg.addEventListener('pointermove', show); svg.addEventListener('pointerdown', show); svg.addEventListener('pointerleave', hide);
    };
    box._draw = draw;
    return box;
  }

  function adminPeople(data) {
    const byId = {};
    const get = (id) => byId[id] || (byId[id] = { id, email: '', created: 0, last: 0, st: null, days: {} });
    for (const u of data.users) { const p = get(u.id); p.email = u.email || p.email; p.last = Math.max(p.last, u.at || 0); try { p.st = JSON.parse(u.state || 'null'); } catch (e) { /* ignore */ } }
    for (const x of data.stats) { const p = get(x.id); p.email = x.email || p.email; p.created = x.created || 0; p.last = Math.max(p.last, x.last || 0); for (const [k, v] of Object.entries(x.days || {})) p.days[k] = v || {}; }
    for (const p of Object.values(byId)) {
      // active day = time was measured, or the progress shows answers, cards or lessons from that day (also before measuring began)
      p.active = new Set(Object.entries(p.days).filter(([, v]) => sumOf(v) > 0).map(([k]) => k));
      if (p.st && p.st.days) for (const [n, c] of Object.entries(p.st.days)) if (c > 0) p.active.add(dayKey(+n));
      p.total = Object.values(p.days).reduce((a, v) => a + sumOf(v), 0);
      const lastActive = [...p.active].sort().pop();
      p.lastAny = Math.max(p.last, lastActive ? Date.parse(lastActive + 'T12:00') : 0);
      // main progress, badges and finished steps per day (lessons with their check, tests)
      const st = p.st ? Object.assign(blank(), p.st) : null;
      p.P = st ? progressOf(st) : null;
      p.badges = st ? earnedOf(rewardCtx(st)).length : 0;
      p.av = st && st.prof ? st.prof.av || '' : '';
      p.done = {};
      const add = (k, l, t) => { const d = p.done[k] || (p.done[k] = { lessons: new Set(), tests: [] }); if (l) d.lessons.add(l); if (t) d.tests.push(t); };
      if (st) {
        for (const [id, ts] of Object.entries(st.lessons)) if (IDX.lessons[id] && ts) add(kOf(ts), id);
        for (const e of st.log) { if (e.k === 'l') { if (IDX.lessons[e.id]) add(kOf(e.ts), e.id); } else add(kOf(e.ts), null, { k: e.k, id: e.id, s: scoreOf(e) }); }
        for (const t of st.tests) add(kOf(t.ts), null, { k: 'x', s: t.score });
      }
    }
    return Object.values(byId);
  }
  const testName = (x) => (x.k === 'x' ? 'test nanečisto' : x.k === 't' ? 'test tématu ' + (topicById(x.id) ? short(topicById(x.id)) : x.id) : 'test modulu ' + x.id);
  function adminDetail(p) {
    const P = p.P;
    const lessonsTxt = (set) => { const by = {}; for (const id of set) { const l = IDX.lessons[id]; if (l) (by[l._topic] = by[l._topic] || []).push(l._n); } return Object.entries(by).map(([tid, ns]) => short(topicById(tid)) + ' ' + ns.sort((a, b) => a - b).join(', ')).join(' · '); };
    const dayKeys = [...new Set([...Object.keys(p.done), ...Object.keys(p.days).filter((k) => sumOf(p.days[k]) > 0)])].sort().reverse().slice(0, 21);
    const mark = (best, passed) => (best == null ? '–' : best + ' %' + (passed ? ' ✓' : ''));
    return h('div', { class: 'admin-detail' },
      h('div', { class: 'muted' }, `Účet od ${fmtDate(p.created)} · čas celkem ${fmtDur(p.total)} · ${p.badges} ${plural(p.badges, 'odznak', 'odznaky', 'odznaků')}`),
      P ? h('div', { class: 'ad-mods' }, modules().map((m) => h('div', { class: 'stack', style: 'gap:6px' },
        h('div', { class: 'row' }, h('b', { style: 'flex:1' }, 'Modul ' + m), h('b', { class: 'num' }, pct(P.mod[m].frac) + ' %')),
        h('div', { class: 'bar ok' }, h('i', { style: `width:${pct(P.mod[m].frac)}%` })),
        topicsOf(m).map((t) => { const T = P.topic[t.id]; return h('div', { class: 's' }, `${short(t)}: lekce ${T.done}/${T.L} · test ${mark(T.best, T.passed)}`); }),
        h('div', { class: 's' }, `Test modulu: ${mark(P.mod[m].best, P.mod[m].passed)}`)))) : h('p', { class: 'muted' }, 'Pokrok zatím není uložený.'),
      dayKeys.length ? h('div', { class: 'stack', style: 'gap:4px' }, h('b', null, 'Po dnech'), dayKeys.map((k) => {
        const d = p.done[k], t = sumOf(p.days[k]);
        const parts = [d && d.lessons.size ? `${d.lessons.size} ${plural(d.lessons.size, 'lekce', 'lekce', 'lekcí')} (${lessonsTxt(d.lessons)})` : null, ...(d ? d.tests.map((x) => testName(x) + ' ' + x.s + ' %') : []), t ? fmtDur(t) + ' v kurzu' : null].filter(Boolean);
        return h('div', { class: 'ad-day' }, h('span', { class: 'mono' }, fmtDay(k)), h('span', null, parts.join(' · ') || 'procvičování bez dokončené lekce'));
      })) : null);
  }

  function viewAdmin(main) {
    const body = h('div', { class: 'stack', style: 'gap:18px' }, h('p', { class: 'muted' }, 'Načítám data všech účtů…'));
    main.append(h('div', { class: 'wrap' },
      h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Správa kurzu'), h('h1', null, 'Přehled návštěvnosti')),
      body));
    let alive = true, charts = [], lastW = 0;
    const ro = new ResizeObserver(() => { const w = body.clientWidth; if (w && Math.abs(w - lastW) > 4) { lastW = w; charts.forEach((c) => c._draw()); } });
    const load = () => window.KurzCloud.adminData().then((d) => { if (!alive) return; Admin.data = d; Admin.at = Date.now(); draw(); }).catch(() => {
      if (alive) body.replaceChildren(h('div', { class: 'card stack' }, h('h3', null, 'Sem nemáš přístup'), h('p', { class: 'muted' }, 'Přehled vidí jen účet správce kurzu.'), h('div', null, h('a', { class: 'btn', href: '#domu' }, 'Zpět na přehled'))));
    });
    function draw() {
      const ps = adminPeople(Admin.data), N = Admin.range, end = today();
      const keys = Array.from({ length: N }, (_, i) => dayKey(end - N + 1 + i)), inRange = new Set(keys);
      const days = keys.map((k) => {
        const act = ps.filter((p) => p.active.has(k)), t = {};
        for (const p of ps) for (const [a, sec] of Object.entries(p.days[k] || {})) t[a] = (t[a] || 0) + (+sec || 0);
        const dn = ps.filter((p) => p.done[k]).map((p) => ({ p, l: p.done[k].lessons.size, t: p.done[k].tests.length }));
        return { k, label: fmtDay(k), act, t, tt: sumOf(t), timed: ps.filter((p) => sumOf(p.days[k]) > 0).length, dn, les: dn.reduce((a, x) => a + x.l, 0), tst: dn.reduce((a, x) => a + x.t, 0) };
      });
      const time = days.reduce((a, d) => a + d.tt, 0), personDays = days.reduce((a, d) => a + d.timed, 0);
      const activeN = ps.filter((p) => keys.some((k) => p.active.has(k))).length;
      const fresh = ps.filter((p) => p.created && inRange.has(dayKey(dayOfMs(p.created)))).length;
      const firstMeasured = ps.flatMap((p) => Object.keys(p.days)).sort()[0];
      const withP = ps.filter((p) => p.P), avgP = withP.length ? withP.reduce((a, p) => a + p.P.frac, 0) / withP.length : 0;
      const lesN = days.reduce((a, d) => a + d.les, 0), tstN = days.reduce((a, d) => a + d.tst, 0);
      const who = (list) => { const names = list.map((p) => p.email || 'účet bez e-mailu'); return names.length > 6 ? [...names.slice(0, 6), `a ${names.length - 6} dalších`] : names; };
      const lidi = (n) => plural(n, 'člověk', 'lidé', 'lidí');
      const lekci = (n) => n + ' ' + plural(n, 'lekce', 'lekce', 'lekcí'), testu = (n) => n + ' ' + plural(n, 'test', 'testy', 'testů');
      const kpi = (l, v, s) => h('div', { class: 'card kpi' }, h('span', { class: 'eyebrow' }, l), h('b', { class: 'num' }, v), h('span', { class: 'muted' }, s));
      const c1 = barChart(days.map((d) => ({ ...d, v: d.act.length })), 'Aktivní lidé po dnech', (v) => (Number.isInteger(v) ? String(v) : null),
        (r) => [h('b', null, fmtDay(r.k) + ': ' + r.v + ' ' + lidi(r.v)), ...who(r.act).map((n) => h('div', null, n))]);
      const c3 = barChart(days.map((d) => ({ ...d, v: d.les + d.tst })), 'Dokončené lekce a testy po dnech', (v) => (Number.isInteger(v) ? String(v) : null),
        (r) => [h('b', null, fmtDay(r.k) + ': ' + lekci(r.les) + ', ' + testu(r.tst)), ...r.dn.slice(0, 6).map((x) => h('div', null, (x.p.email || 'účet bez e-mailu') + ': ' + [x.l ? lekci(x.l) : '', x.t ? testu(x.t) : ''].filter(Boolean).join(', '))), r.dn.length > 6 ? h('div', null, `a ${r.dn.length - 6} dalších`) : null]);
      const c2 = barChart(days.map((d) => ({ ...d, v: Math.round(d.tt / 60) })), 'Čas v kurzu po dnech v minutách', (v) => (Number.isInteger(v) ? String(v) : null),
        (r) => [h('b', null, fmtDay(r.k) + ': ' + fmtDur(r.tt)),
          ...(r.tt ? AREAS.filter(([a]) => r.t[a] >= 30).map(([a, l]) => h('div', null, l + ' · ' + fmtDur(r.t[a]))) : [h('div', null, 'nic naměřeno')]),
          r.timed ? h('div', { class: 'muted' }, 'průměr ' + fmtDur(r.tt / r.timed) + ' na člověka') : null]);
      charts = [c1, c3, c2];
      const areaT = AREAS.map(([a, l]) => ({ l, v: days.reduce((s, d) => s + (d.t[a] || 0), 0) })), areaMax = Math.max(1, ...areaT.map((x) => x.v));
      const rows = ps.slice().sort((a, b) => b.lastAny - a.lastAny);
      body.replaceChildren(
        h('div', { class: 'row', style: 'justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px' },
          segField('Období', [[7, '7 dní'], [30, '30 dní'], [90, '90 dní']], N, (v) => { Admin.range = v; draw(); }),
          h('button', { class: 'btn small', type: 'button', onclick: (e) => { e.currentTarget.disabled = true; load(); } }, 'Načíst znovu')),
        h('div', { class: 'kpis' },
          kpi('Účty', ps.length, fresh ? `${fresh} ${plural(fresh, 'nový', 'nové', 'nových')} za ${N} dní` : `za ${N} dní žádný nový`),
          kpi('Dnes v kurzu', days[N - 1].act.length, lidi(days[N - 1].act.length)),
          kpi(`Aktivní za ${N} dní`, activeN, lidi(activeN)),
          kpi('Dokončeno', lesN + tstN, `${lekci(lesN)}, ${testu(tstN)} za ${N} dní`),
          kpi('Průměrný pokrok', pct(avgP) + ' %', 'lekce a testy, bez kartiček'),
          kpi('Čas v kurzu', fmtDur(time), personDays ? `za ${N} dní · ${fmtDur(time / personDays)} na člověka a den` : `za ${N} dní`)),
        h('section', { class: 'card stack' }, h('h3', null, 'Aktivní lidé po dnech'), h('p', { class: 'muted' }, 'Počet lidí s nějakou aktivitou v kurzu: čtení lekcí, odpovědi na otázky, opakování kartiček.'), c1),
        h('section', { class: 'card stack' }, h('h3', null, 'Dokončené lekce a testy po dnech'), h('p', { class: 'muted' }, 'Lekce se počítá, když ji člověk dokončí i s ověřením. Testy jsou testy témat, testy modulů a testy nanečisto. Po najetí na sloupec uvidíš, kdo co udělal.'), c3),
        h('section', { class: 'card stack' }, h('h3', null, 'Čas v kurzu po dnech (minuty)'),
          h('p', { class: 'muted' }, 'Počítá se jen čas, kdy je kurz na obrazovce a člověk s ním pracuje. U lekcí a testu stačí pohyb jednou za 3 minuty, jinde zhruba jednou za minutu. ' + (firstMeasured ? `Měří se od ${fmtDate(Date.parse(firstMeasured + 'T12:00'))}.` : 'Zatím nic naměřeno.')), c2),
        h('section', { class: 'card stack' }, h('h3', null, `Kde lidé tráví čas (${N} dní)`),
          h('div', { class: 'area-rows' }, areaT.map((x) => [h('span', null, x.l), h('div', { class: 'bar' }, h('i', { style: `width:${(x.v / areaMax) * 100}%` })), h('b', { class: 'num' }, fmtDur(x.v))]))),
        h('section', { class: 'card stack' }, h('h3', null, 'Lidé'),
          h('p', { class: 'muted' }, `Pokrok = lekce s ověřením (40 %), ústní otázky (25 %), testy témat (20 %) a testy modulů (15 %); test se počítá od ${PASS} %, ústní otázka od ${ORAL_OK} %. Kartičky se do pokroku nepočítají. Klepnutím na řádek otevřeš podrobnosti po modulech a po dnech.`),
          h('div', { class: 'admin-tbl' }, h('table', { class: 'admin-table' },
            h('thead', null, h('tr', null, ['Účet', 'Naposledy', `Čas (${N} dní)`, 'Pokrok', 'Lekce', 'Ústní', 'Testy témat', 'Testy modulů', 'Odznaky'].map((x, i) => h('th', { class: i > 1 ? 'n' : null }, x)))),
            h('tbody', null, rows.flatMap((p) => {
              const P = p.P, tRange = keys.reduce((a, k) => a + sumOf(p.days[k]), 0);
              const det = h('tr', { class: 'ad-det', hidden: true }, h('td', { colspan: 9 }, adminDetail(p)));
              const toggle = () => { det.hidden = !det.hidden; tr.setAttribute('aria-expanded', String(!det.hidden)); };
              const tr = h('tr', { class: 'ad-main', tabindex: '0', 'aria-expanded': 'false', onclick: toggle, onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } } },
                h('td', null, h('span', { class: 'ad-acc' }, avatarEl(p.av, 'xs', p.email || '?'), p.email || h('span', { class: 'muted' }, 'e-mail zatím neznámý'))),
                h('td', null, fmtDate(p.lastAny)),
                h('td', { class: 'n' }, fmtDur(tRange)),
                h('td', { class: 'n' }, P ? h('b', null, pct(P.frac) + ' %') : '–'),
                h('td', { class: 'n' }, P ? P.lessons + '/' + P.Ls : '–'),
                h('td', { class: 'n' }, P ? P.oReady + '/' + P.O : '–'),
                h('td', { class: 'n' }, P ? P.tPassed + '/' + P.T : '–'),
                h('td', { class: 'n' }, P ? P.mPassed + '/' + P.M : '–'),
                h('td', { class: 'n' }, p.badges));
              return [tr, det];
            }))))),
        h('p', { class: 'muted', style: 'font-size:var(--t-xs)' }, `Načteno v ${new Date(Admin.at).toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' })}. U účtů, které od zavedení přehledu kurz neotevřely, se e-mail a datum založení doplní při příští návštěvě.`));
      lastW = body.clientWidth; charts.forEach((c) => c._draw());
    }
    ro.observe(body);
    if (Admin.data) draw(); else load();
    return () => { alive = false; ro.disconnect(); };
  }

  // ---------- map ----------
  let WORLD = null;
  const GROUPS = [
    ['g7', 'G7'], ['brics', 'BRICS'], ['eu', 'EU'], ['ez', 'Eurozóna'], ['imf', 'Vyspělé (IMF)'], ['aniz', 'ANIZ'], ['mist', 'MIST'], ['e7', 'E7'],
  ];
  const GROUP_INFO = {
    g7: 'Sedm nejvyspělejších ekonomik: USA, Kanada, Japonsko, Německo, Spojené království, Francie, Itálie.',
    brics: 'Brazílie, Rusko, Indie, Čína, JAR a od rozšíření také Egypt, Etiopie, Írán, Indonésie, SAE a Saúdská Arábie (podle shrnutí opory).',
    eu: '27 členských států Evropské unie.',
    ez: 'Státy EU platící eurem. Mimo eurozónu: Česko, Dánsko, Maďarsko, Polsko, Rumunsko, Švédsko. Bulharsko přijalo euro 1. 1. 2026 (starší podklady ho uvádějí mimo eurozónu).',
    imf: 'Advanced economies podle Mezinárodního měnového fondu (41 ekonomik, stav 04/2025).',
    aniz: 'Asijské nově industrializované země („asijští tygři“): Singapur, Hongkong, Jižní Korea, Tchaj-wan.',
    mist: 'Mexiko, Indonésie, Jižní Korea, Turecko.',
    e7: 'Sedm velkých rozvíjejících se ekonomik: Brazílie, Čína, Indie, Indonésie, Mexiko, Rusko, Turecko.',
  };
  // 6 regions as used in the lecture (and in the World Population Data Sheet); Cyprus belongs to Asia
  const REG6 = ['Severní Amerika', 'Latinská Amerika a Karibik', 'Evropa', 'Afrika', 'Asie', 'Oceánie'];
  // states named in the lecture example + typical traps
  const REG_TRICKY = ['UY', 'GT', 'SV', 'MD', 'CY', 'BW', 'ZM', 'GH', 'GW', 'SR', 'SO', 'SZ', 'SY', 'TR', 'RU', 'GE', 'AM', 'AZ', 'KZ', 'EG', 'MX', 'PG', 'ID', 'TL', 'GY', 'BZ', 'TT', 'IL', 'IS', 'MT', 'LB', 'SD', 'MA'];
  // dependent / overseas territories: [name, owner, lat, lon, iso on map]
  const TERR = [
    ['Grónsko', 'Dánsko', 72, -40, 'GL'], ['Faerské ostrovy', 'Dánsko', 62, -6.8, 'FO'],
    ['Špicberky', 'Norsko', 78.2, 16],
    ['Madeira', 'Portugalsko', 32.7, -16.9], ['Azory', 'Portugalsko', 38.5, -28],
    ['Kanárské ostrovy', 'Španělsko', 28.3, -15.6], ['Ceuta', 'Španělsko', 35.89, -5.32], ['Melilla', 'Španělsko', 35.29, -2.94],
    ['Aruba', 'Nizozemsko', 12.5, -69.97, 'AW'], ['Curaçao', 'Nizozemsko', 12.17, -68.98, 'CW'], ['Sint Maarten', 'Nizozemsko', 18.04, -63.05, 'SX'], ['Bonaire', 'Nizozemsko', 12.15, -68.27],
    ['Nová Kaledonie', 'Francie', -21.3, 165.5, 'NC'], ['Francouzská Polynésie', 'Francie', -17.6, -149.4, 'PF'], ['Réunion', 'Francie', -21.1, 55.5], ['Mayotte', 'Francie', -12.8, 45.15],
    ['Martinik', 'Francie', 14.64, -61.02], ['Guadeloupe', 'Francie', 16.25, -61.55], ['Francouzská Guyana', 'Francie', 4, -53], ['Saint-Pierre a Miquelon', 'Francie', 46.9, -56.3, 'PM'],
    ['Wallis a Futuna', 'Francie', -13.3, -176.2, 'WF'], ['Korsika', 'Francie', 42.15, 9.1],
    ['Bermudy', 'Spojené království', 32.3, -64.75, 'BM'], ['Falklandy', 'Spojené království', -51.8, -59.5, 'FK'], ['Gibraltar', 'Spojené království', 36.14, -5.35],
    ['Kajmanské ostrovy', 'Spojené království', 19.3, -81.25, 'KY'], ['Britské Panenské ostrovy', 'Spojené království', 18.43, -64.62, 'VG'], ['Svatá Helena', 'Spojené království', -15.97, -5.7, 'SH'],
    ['Turks a Caicos', 'Spojené království', 21.7, -71.8, 'TC'], ['Anguilla', 'Spojené království', 18.22, -63.05, 'AI'], ['Ostrov Man', 'Spojené království', 54.24, -4.55, 'IM'], ['Jersey', 'Spojené království', 49.21, -2.13, 'JE'],
    ['Portoriko', 'Spojené státy americké', 18.22, -66.5, 'PR'], ['Guam', 'Spojené státy americké', 13.44, 144.79, 'GU'], ['Americká Samoa', 'Spojené státy americké', -14.3, -170.7, 'AS'],
    ['Americké Panenské ostrovy', 'Spojené státy americké', 18.34, -64.9, 'VI'], ['Severní Mariany', 'Spojené státy americké', 15.2, 145.75, 'MP'], ['Havaj', 'Spojené státy americké', 20.8, -156.3],
    ['Hongkong', 'Čína', 22.3, 114.17, 'HK'], ['Macao', 'Čína', 22.17, 113.55, 'MO'],
    ['Alandy', 'Finsko', 60.2, 20, 'AX'], ['Galapágy', 'Ekvádor', -0.8, -91], ['Velikonoční ostrov', 'Chile', -27.1, -109.35],
    ['Cookovy ostrovy', 'Nový Zéland', -21.2, -159.8, 'CK'], ['Niue', 'Nový Zéland', -19.05, -169.87, 'NU'], ['Tokelau', 'Nový Zéland', -9.2, -171.8],
    ['Norfolk', 'Austrálie', -29.04, 167.95, 'NF'], ['Vánoční ostrov', 'Austrálie', -10.49, 105.62], ['Tasmánie', 'Austrálie', -42, 146.8],
    ['Andamany a Nikobary', 'Indie', 11.7, 92.7], ['Kaliningradská oblast', 'Rusko', 54.7, 20.5], ['Sachalin', 'Rusko', 50.5, 142.8],
    ['Sardinie', 'Itálie', 40.1, 9], ['Kréta', 'Řecko', 35.2, 24.9],
  ];
  const TERR_LECTURE = ['Madeira', 'Aruba', 'Špicberky', 'Faerské ostrovy', 'Nová Kaledonie', 'Bermudy', 'Melilla'];
  const OWNERS = [...new Set(TERR.map((t) => t[1]))];
  // overview of dependent territories exactly as listed in the summary of the study text (shrnutí opory, "Závislá území"),
  // EU status from the lecture notes. [mother state iso, name, short name, note]
  const DEP_OWN = [
    ['GB', 'Spojené království', 'Británie'], ['FR', 'Francie', 'Francie'], ['US', 'Spojené státy americké', 'USA'], ['NO', 'Norsko', 'Norsko'], ['DK', 'Dánsko', 'Dánsko'],
    ['NL', 'Nizozemsko', 'Nizozemsko', 'Zdroj uvádí také Nizozemské Antily, souhrnný název nizozemských ostrovů v Karibiku.'], ['FI', 'Finsko', 'Finsko'],
    ['AU', 'Austrálie', 'Austrálie'], ['NZ', 'Nový Zéland', 'Nový Zéland'], ['ES', 'Španělsko', 'Španělsko'], ['PT', 'Portugalsko', 'Portugalsko'], ['CN', 'Čína', 'Čína'], ['IL', 'Izrael', 'Izrael'],
  ];
  const SVMARTIN = 'Ostrov Svatý Martin je rozdělený: francouzská část patří do EU, nizozemská ne.';
  // [name, mother iso, lat, lon, iso of its own shape on the map, note]
  const DEP = [
    ['Anguilla', 'GB', 18.22, -63.05, 'AI'], ['Bermudy', 'GB', 32.3, -64.75, 'BM', 'Pozor, nezaměňovat s Bahamami: ty jsou samostatný stát.'],
    ['Britské indickooceánské území', 'GB', -7.3, 72.4, 'IO', 'Čagoské ostrovy. Podle přednášky britské území do roku 2024; vojensko-strategické místo (základna) pro Perský záliv a jižní Asii.'],
    ['Britské Panenské ostrovy', 'GB', 18.43, -64.62, 'VG'], ['Falklandy', 'GB', -51.8, -59.5, 'FK'], ['Gibraltar', 'GB', 36.14, -5.35], ['Guernsey', 'GB', 49.45, -2.58, 'GG'], ['Jersey', 'GB', 49.21, -2.13, 'JE'],
    ['Jižní Georgie a Jižní Sandwichovy ostrovy', 'GB', -54.4, -36.6], ['Kajmanské ostrovy', 'GB', 19.3, -81.25, 'KY'], ['Ostrov Man', 'GB', 54.24, -4.55, 'IM'], ['Montserrat', 'GB', 16.74, -62.19, 'MS'],
    ['Pitcairnovy ostrovy', 'GB', -25.07, -130.1, 'PN'], ['Svatá Helena, Ascension a Tristan da Cunha', 'GB', -15.97, -5.7, 'SH'], ['Turks a Caicos', 'GB', 21.7, -71.8, 'TC'],
    ['Francouzská Guyana', 'FR', 4, -53], ['Francouzská Polynésie', 'FR', -17.6, -149.4, 'PF'], ['Guadeloupe', 'FR', 16.25, -61.55], ['Martinik', 'FR', 14.64, -61.02], ['Mayotte', 'FR', -12.8, 45.15],
    ['Nová Kaledonie', 'FR', -21.3, 165.5, 'NC'], ['Réunion', 'FR', -21.1, 55.5], ['Svatý Bartoloměj', 'FR', 17.9, -62.83, 'BL'], ['Svatý Martin (francouzská část)', 'FR', 18.07, -63.06, 'MF', SVMARTIN],
    ['Saint-Pierre a Miquelon', 'FR', 46.9, -56.3, 'PM'], ['Wallis a Futuna', 'FR', -13.3, -176.2, 'WF'], ['Bassas da India', 'FR', -21.5, 39.7], ['Glorieuses', 'FR', -11.55, 47.3], ['Europa', 'FR', -22.35, 40.36], ['Antarktida (francouzská část)', 'FR', -67, 140],
    ['Americká Samoa', 'US', -14.3, -170.7, 'AS'], ['Americké Panenské ostrovy', 'US', 18.34, -64.9, 'VI'], ['Guam', 'US', 13.44, 144.79, 'GU'], ['Portoriko', 'US', 18.22, -66.5, 'PR'], ['Severní Mariany', 'US', 15.2, 145.75, 'MP'], ['Bakerův ostrov', 'US', 0.19, -176.48],
    ['Špicberky', 'NO', 78.2, 16], ['Bouvetův ostrov', 'NO', -54.42, 3.36], ['Jan Mayen', 'NO', 71, -8.4],
    ['Grónsko', 'DK', 72, -40, 'GL'], ['Faerské ostrovy', 'DK', 62, -6.8, 'FO'],
    ['Aruba', 'NL', 12.5, -69.97, 'AW'], ['Curaçao', 'NL', 12.17, -68.98, 'CW'], ['Bonaire', 'NL', 12.15, -68.27], ['Sint Maarten (nizozemská část Svatého Martina)', 'NL', 18.04, -63.05, 'SX', SVMARTIN], ['Saba', 'NL', 17.63, -63.24], ['Svatý Eustach', 'NL', 17.49, -62.97],
    ['Alandy', 'FI', 60.2, 20, 'AX'],
    ['Vánoční ostrov', 'AU', -10.49, 105.62], ['Heardův ostrov', 'AU', -53.1, 73.5], ['Norfolk', 'AU', -29.04, 167.95, 'NF'], ['Kokosové ostrovy', 'AU', -12.17, 96.84], ['Ostrovy Korálového moře', 'AU', -16.5, 150.5], ['Ostrovy Ashmore a Cartier', 'AU', -12.3, 123],
    ['Cookovy ostrovy', 'NZ', -21.2, -159.8, 'CK'], ['Tokelau', 'NZ', -9.2, -171.8], ['Niue', 'NZ', -19.05, -169.87, 'NU'],
    ['Kanárské ostrovy', 'ES', 28.3, -15.6], ['Ceuta', 'ES', 35.89, -5.32, null, 'Leží v Africe.'], ['Melilla', 'ES', 35.29, -2.94, null, 'Leží v Africe (zaznělo na přednášce).'],
    ['Azory', 'PT', 38.5, -28], ['Madeira', 'PT', 32.7, -16.9, null, 'Hornatý ostrov; příznivé podmínky pro pěstování jsou jen na jižním pobřeží.'],
    ['Hongkong', 'CN', 22.3, 114.17, 'HK', 'Jeden z asijských tygrů (ANIZ).'], ['Macao', 'CN', 22.17, 113.55, 'MO'],
    ['Pásmo Gazy', 'IL', 31.42, 34.37, null, 'Takto ho uvádí shrnutí studijní opory.'],
  ].map(([n, o, lat, lon, iso, note]) => ({ n, o, lat, lon, iso, note }));
  // outermost regions of the EU (OMR): full parts of the state and of the EU (9, lecture); OCT examples from the lecture
  const DEP_OMR = ['Azory', 'Madeira', 'Kanárské ostrovy', 'Francouzská Guyana', 'Svatý Martin (francouzská část)', 'Guadeloupe', 'Martinik', 'Mayotte', 'Réunion'];
  const DEP_OCT = ['Nová Kaledonie', 'Francouzská Polynésie'];
  const DEP_LECT = [...TERR_LECTURE, 'Melilla'];
  const MAPTOPIC = { id: 'mapa', title: 'Politická mapa světa', module: '', summary: '', lessons: [], flashcards: [], questions: [] };
  function terrQuestion(t, i) {
    const others = shuffle(OWNERS.filter((o) => o !== t[1])).slice(0, 3);
    return { id: 'map-ter-' + i, _topic: 'mapa', type: 'mc', q: `Kterému státu patří území **${t[0]}**?`, options: [t[1], ...others], answer: 0, explain: `${t[0]} → ${t[1]}.`, _terr: i };
  }
  function regionQuestion(f) {
    const w = f.properties.w;
    return { id: 'map-reg-' + f.iso, _topic: 'mapa', type: 'mc', q: `Do kterého ze 6 regionů světa patří **${f.properties.n}**?`, options: REG6.slice(), answer: REG6.indexOf(w), explain: `${f.properties.n} patří do regionu ${w}.` + (f.iso === 'CY' ? ' Kypr je člen EU, ale geograficky patří do Asie (jak zaznělo na přednášce).' : f.iso === 'MX' ? ' Mexiko se řadí do Latinské Ameriky, ne do Severní Ameriky.' : f.iso === 'RU' ? ' Rusko se v tomto členění počítá do Evropy.' : f.iso === 'TR' ? ' Turecko se v tomto členění počítá do Asie.' : '') };
  }
  function registerMapQuestions() {
    if (MAPTOPIC.questions.length || !WORLD) return;
    const regs = WORLD.features.filter((f) => f.properties.ind && f.properties.w).map(regionQuestion);
    const terrs = TERR.map(terrQuestion);
    MAPTOPIC.questions = [...regs, ...terrs];
    for (const q of MAPTOPIC.questions) IDX.questions[q.id] = q;
    renderNav(location.hash.slice(1) || 'domu');
  }
  function mapExamQuestions(k) {
    if (!MAPTOPIC.questions.length) return [];
    const regs = MAPTOPIC.questions.filter((q) => q.id.startsWith('map-reg-'));
    const tricky = shuffle(regs.filter((q) => REG_TRICKY.includes(q.id.slice(8))));
    const terrs = shuffle(MAPTOPIC.questions.filter((q) => q.id.startsWith('map-ter-')));
    const nr = Math.ceil(k * 0.6);
    return shuffle([...tricky.slice(0, Math.ceil(nr / 2)), ...shuffle(regs).filter((q) => !REG_TRICKY.includes(q.id.slice(8))).slice(0, Math.floor(nr / 2)), ...terrs.slice(0, k - nr)]);
  }
  function mapStats() {
    const ids = Object.keys(S.map);
    const known = ids.filter((k) => { const m = S.map[k]; return m.ok >= 1 && m.last === 1; }).length;
    return { known, pct: Math.min(100, Math.round((known / 150) * 100)) };
  }
  async function loadWorld() {
    if (WORLD) return WORLD;
    const res = await fetch('data/world.json', { cache: 'no-cache' });
    const topo = await res.json();
    const fc = topojson.feature(topo, topo.objects.countries);
    fc.features.forEach((f) => { f.properties = f.properties || {}; f.iso = f.id; });
    WORLD = { features: fc.features, byIso: Object.fromEntries(fc.features.map((f) => [f.iso, f])) };
    return WORLD;
  }
  function viewMap(main) {
    let alive = true;
    const wrap = h('div', { class: 'wrap map-wrap' }, h('div', { class: 'page-head' }, h('span', { class: 'eyebrow' }, 'Znalost politické mapy světa'), h('h1', null, 'Mapa světa')));
    main.append(wrap);
    if (!window.d3 || !window.topojson) { wrap.append(h('div', { class: 'card empty' }, 'Mapu se nepodařilo načíst. Zkontroluj připojení k internetu a obnov stránku.')); return null; }
    const modeSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Režim' });
    const box = h('div', { class: 'map-box' });
    const side = h('div', { class: 'map-side' });
    wrap.append(modeSeg, h('div', { class: 'map-shell' }, h('div', { class: 'stack' }, box), side));
    box.append(h('div', { class: 'loading', style: 'min-height:0;height:100%' }, 'Načítám mapu…'));

    let mode = 'explore';
    const MODES = [['explore', 'Prozkoumat'], ['region', '6 regionů'], ['dep', 'Závislá území'], ['terr', 'Komu patří?'], ['find', 'Najdi stát'], ['name', 'Poznej stát'], ['group', 'Skupiny']];
    MODES.forEach(([id, l]) => { const b = h('button', { type: 'button', 'aria-pressed': String(id === mode) }, l); b.addEventListener('click', () => { mode = id; $$('button', modeSeg).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); setup(); }); modeSeg.append(b); });

    let svg, g, paths, dots, zoom, projection, pathGen, W = 960, H = 560;
    let onPick = () => {};
    let onClose = () => {};
    let moved = false;
    const prompt = h('div', { class: 'map-prompt' });
    // live content (tapped state, answers, feedback) sits over the bottom of the map so it is always in view, also on phones
    const sheet = h('div', { class: 'map-sheet', hidden: true });
    new MutationObserver(() => {
      const was = sheet.hidden;
      sheet.hidden = !sheet.textContent.trim() && !sheet.querySelector('button');
      // on a phone the bottom of the map can sit under the tab bar: scroll just enough to show the panel
      if (was && !sheet.hidden) requestAnimationFrame(() => {
        const bar = $('.tabbar'); const barTop = bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().top : innerHeight;
        const over = sheet.getBoundingClientRect().bottom - (barTop - 10);
        if (over > 0) window.scrollBy({ top: over, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
    }).observe(sheet, { childList: true, subtree: true, characterData: true });
    loadWorld().then((world) => {
      if (!alive) return;
      box.replaceChildren();
      const d3 = window.d3;
      projection = d3.geoNaturalEarth1();
      pathGen = d3.geoPath(projection);
      // draw in the box's own pixels; a box narrower than the world (phone) gets the map fitted to its
      // height, north to south, and the rest is reached by panning sideways
      const rect = box.getBoundingClientRect();
      if (rect.width > 50 && rect.height > 50) { W = Math.round(rect.width); H = Math.round(rect.height); }
      const all = { type: 'FeatureCollection', features: world.features };
      let panX = [0, W];
      projection.fitExtent([[8, 8], [W - 8, H - 8]], all);
      const [[, by0], [, by1]] = pathGen.bounds(all);
      if (by1 - by0 < H - 24) { // width-limited: empty sea above and below, so fit the height instead
        projection.fitHeight(H - 12, all);
        const [, ty] = projection.translate();
        const [cx] = projection([15, 0]); // start centred on Europe and Africa
        projection.translate([projection.translate()[0] + W / 2 - cx, ty + 6]);
        const [[x0], [x1]] = pathGen.bounds(all);
        panX = [Math.min(0, x0 - 6), Math.max(W, x1 + 6)];
      }
      svg = d3.select(box).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('preserveAspectRatio', 'xMidYMid meet').attr('role', 'img').attr('aria-label', 'Mapa světa');
      g = svg.append('g');
      g.append('path').attr('class', 'graticule').attr('d', pathGen(d3.geoGraticule10()));
      paths = g.selectAll('path.country').data(world.features).join('path').attr('class', 'country').attr('d', pathGen).attr('data-iso', (d) => d.iso)
        .on('click', (ev, d) => { if (!moved) onPick(d); });
      // tappable markers for small states
      const small = world.features.filter((f) => f.properties.n && d3.geoArea(f) < 0.00006 && (f.properties.ind || (f.properties.g || []).length));
      dots = g.selectAll('circle.dot').data(small).join('circle').attr('class', 'dot').attr('r', 4).attr('cx', (d) => projection(d3.geoCentroid(d))[0]).attr('cy', (d) => projection(d3.geoCentroid(d))[1]).attr('data-iso', (d) => d.iso)
        .on('click', (ev, d) => { if (!moved) onPick(d); });
      let startXY = null;
      zoom = d3.zoom().scaleExtent([1, 14]).translateExtent([[panX[0], 0], [panX[1], H]])
        .on('start', (ev) => { moved = false; startXY = ev.sourceEvent ? [ev.sourceEvent.clientX, ev.sourceEvent.clientY] : null; })
        .on('zoom', (ev) => { g.attr('transform', ev.transform); dots.attr('r', 4 / Math.sqrt(ev.transform.k)); g.selectAll('.pin').attr('r', 9 / Math.sqrt(ev.transform.k)); g.selectAll('.tdot').attr('r', 5 / Math.sqrt(ev.transform.k)); if (ev.sourceEvent && startXY && ev.sourceEvent.clientX != null && Math.hypot(ev.sourceEvent.clientX - startXY[0], ev.sourceEvent.clientY - startXY[1]) > 6) moved = true; if (ev.sourceEvent && ev.sourceEvent.type === 'wheel') moved = true; })
        .on('end', () => { setTimeout(() => (moved = false), 0); });
      svg.call(zoom).on('dblclick.zoom', null);
      box.append(prompt, sheet, h('div', { class: 'map-tools' },
        h('button', { type: 'button', 'aria-label': 'Přiblížit', onclick: () => svg.transition().duration(250).call(zoom.scaleBy, 1.6) }, '+'),
        h('button', { type: 'button', 'aria-label': 'Oddálit', onclick: () => svg.transition().duration(250).call(zoom.scaleBy, 1 / 1.6) }, '−'),
        h('button', { type: 'button', 'aria-label': 'Celý svět', onclick: () => resetZoom() }, '⟲')));
      setup();
    }).catch(() => { box.replaceChildren(h('div', { class: 'empty' }, 'Mapu se nepodařilo načíst.')); });

    const resetZoom = () => svg && svg.transition().duration(400).call(zoom.transform, window.d3.zoomIdentity);
    function zoomToPoint(lon, lat, k = 3.5) {
      const [x, y] = projection([lon, lat]);
      svg.transition().duration(600).call(zoom.transform, window.d3.zoomIdentity.translate(W / 2, H / 2).scale(k).translate(-x, -y));
    }
    function setPin(lon, lat) {
      g.selectAll('.pin').remove();
      if (lon == null) return;
      const [x, y] = projection([lon, lat]);
      g.append('circle').attr('class', 'pin').attr('cx', x).attr('cy', y).attr('r', 9 / Math.sqrt(window.d3.zoomTransform(svg.node()).k));
    }
    const regCls = (d) => (d.properties.w ? 'reg-' + REG6.indexOf(d.properties.w) : '');
    const regLegend = () => h('div', { class: 'legend' }, REG6.map((r, k) => h('span', null, h('i', { class: 'sw reg-' + k }), r)));
    function zoomTo(f, maxK = 6) {
      const [[x0, y0], [x1, y1]] = pathGen.bounds(f);
      const k = Math.min(maxK, 0.5 / Math.max((x1 - x0) / W, (y1 - y0) / H));
      const d3 = window.d3;
      svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity.translate(W / 2, H / 2).scale(Math.max(1, k)).translate(-(x0 + x1) / 2, -(y0 + y1) / 2));
    }
    const setCls = (pred) => { paths.attr('class', (d) => 'country ' + (pred(d) || '')); dots.attr('class', (d) => 'dot ' + (pred(d) || '')); };
    const quizzable = (filter) => WORLD.features.filter((f) => f.properties.n && f.properties.ind && (!filter || filter(f)));
    const recordMap = (iso, ok) => { const m = S.map[iso] || { ok: 0, bad: 0 }; if (ok) m.ok++; else m.bad++; m.last = ok ? 1 : 0; m.t = Date.now(); S.map[iso] = m; markActivity(); save(); };

    const REGIONS = [['', 'Celý svět'], ['Evropa', 'Evropa'], ['Asie', 'Asie'], ['Afrika', 'Afrika'], ['Amerika', 'Amerika'], ['Oceánie', 'Oceánie'], ['g:g7', 'G7'], ['g:brics', 'BRICS'], ['g:eu', 'EU']];
    let region = '';
    const regionFilter = () => (region.startsWith('g:') ? (f) => (f.properties.g || []).includes(region.slice(2)) : region ? (f) => f.properties.r === region : null);
    const regionFocus = () => { if (!region || region.startsWith('g:')) return resetZoom(); const feats = WORLD.features.filter((f) => f.properties.r === region && f.iso !== 'RU' && f.iso !== 'GL' && !(region === 'Evropa' && ['FR'].includes(f.iso) && false)); zoomTo({ type: 'FeatureCollection', features: region === 'Evropa' ? feats.filter((f) => window.d3.geoCentroid(f)[0] > -25) : feats }, 8); };
    const regionChips = (onChange) => h('div', { class: 'chips' }, REGIONS.map(([v, l]) => { const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(v === region) }, l); b.addEventListener('click', () => { region = v; $$('.chip', b.parentNode).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); onChange(); }); return b; }));

    function infoCard(f) {
      const p = f.properties;
      return h('div', { class: 'info stack' }, h('div', { class: 'row', style: 'justify-content:space-between;flex-wrap:nowrap' }, h('h3', null, p.n || 'Území'), h('button', { class: 'sheet-x', type: 'button', 'aria-label': 'Zavřít', onclick: () => { sheet.replaceChildren(); onClose(); } }, '✕')), h('dl', null, h('dt', null, 'Region'), h('dd', null, [p.r, p.s].filter(Boolean).join(' · ')), h('dt', null, 'Skupiny'), h('dd', null, (p.g || []).length ? (p.g || []).map((x) => GROUPS.find((y) => y[0] === x)?.[1]).join(', ') : '–')));
    }

    let setupTok = 0;
    function setup() {
      const tok = ++setupTok;
      if (!paths) return;
      prompt.replaceChildren(); side.replaceChildren(); sheet.replaceChildren(); onPick = () => {}; onClose = () => {}; setPin(null); g.selectAll('.tdot').remove();
      if (mode === 'explore') {
        let grp = '';
        const ginfo = h('p', { class: 'muted', style: 'font-size:var(--t-sm)' });
        const paint = (sel) => setCls((d) => [grp === 'reg6' ? regCls(d) : grp && (d.properties.g || []).includes(grp) ? 'member' : '', sel && d.iso === sel ? 'hl' : ''].join(' '));
        const chips = h('div', { class: 'chips' }, [['', 'Bez skupiny'], ['reg6', '6 regionů'], ...GROUPS].map(([v, l]) => { const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(v === grp) }, l); b.addEventListener('click', () => { grp = v; $$('.chip', chips).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); ginfo.replaceChildren(v === 'reg6' ? regLegend() : v ? GROUP_INFO[v] : ''); paint(); }); return b; }));
        side.append(h('div', { class: 'card stack' }, h('b', null, 'Zvýraznit skupinu států'), chips, ginfo));
        paint();
        onPick = (d) => { sheet.replaceChildren(infoCard(d)); paint(d.iso); };
        onClose = () => paint();
        resetZoom();
      } else if (mode === 'find' || mode === 'name') {
        let target = null, tries = 0, score = 0, asked = 0, roundLen = 10, queue = [];
        const msg = h('div', { class: 'map-msg', role: 'status' });
        const start = () => {
          queue = shuffle(quizzable(regionFilter())).sort((a, b) => ((S.map[a.iso]?.last === 1 ? 1 : 0) - (S.map[b.iso]?.last === 1 ? 1 : 0))).slice(0, roundLen);
          queue = shuffle(queue); score = 0; asked = 0; regionFocus(); nextQ();
        };
        const opts = h('div', { class: 'opts' });
        sheet.append(msg, mode === 'name' ? opts : '');
        side.append(h('div', { class: 'card stack' }, h('b', null, 'Oblast'), regionChips(start)), h('div', { class: 'card' }, h('p', { class: 'muted', style: 'font-size:var(--t-sm)' }, mode === 'find' ? 'Klepni na mapě na hledaný stát. Malé státy jsou označené kroužkem.' : 'Který stát je zvýrazněný? Odpověď vyber dole na mapě.')));
        const nextQ = () => {
          if (!queue.length) {
            prompt.replaceChildren(h('div', { class: 'q' }, `Hotovo: ${score} z ${asked}`));
            msg.className = 'map-msg'; msg.replaceChildren(h('button', { class: 'btn primary', onclick: start }, 'Nové kolo'));
            opts.replaceChildren(); setCls(() => ''); return;
          }
          target = queue.shift(); tries = 0; asked++;
          msg.className = 'map-msg'; msg.textContent = '';
          if (mode === 'find') {
            setCls(() => '');
            prompt.replaceChildren(h('div', { class: 'q' }, target.properties.n), h('span', { class: 'score mono' }, `${asked}/${asked + queue.length} · ${score} ✓`));
          } else {
            setCls((d) => (d.iso === target.iso ? 'target' : ''));
            zoomTo(target, 4);
            prompt.replaceChildren(h('div', { class: 'q' }, 'Který stát to je?'), h('span', { class: 'score mono' }, `${asked}/${asked + queue.length} · ${score} ✓`));
            const pool = quizzable((f) => f.properties.r === target.properties.r && f.iso !== target.iso);
            const choices = shuffle([target, ...shuffle(pool).slice(0, 3)]);
            opts.replaceChildren(...choices.map((c) => { const b = h('button', { class: 'opt', type: 'button' }, c.properties.n); b.addEventListener('click', () => { $$('.opt', opts).forEach((x) => (x.disabled = true)); const ok = c.iso === target.iso; b.classList.add(ok ? 'is-ok' : 'is-bad'); if (!ok) $$('.opt', opts)[choices.indexOf(target)].classList.add('is-ok'); if (ok) score++; recordMap(target.iso, ok); setCls((d) => (d.iso === target.iso ? (ok ? 'ok' : 'bad') : '')); msg.className = 'map-msg ' + (ok ? 'ok' : 'bad'); msg.textContent = ok ? 'Správně!' : `Je to ${target.properties.n}.`; setTimeout(() => alive && tok === setupTok && nextQ(), ok ? 900 : 1800); }); return b; }));
          }
        };
        if (mode === 'find') onPick = (d) => {
          if (!target) return;
          if (d.iso === target.iso) {
            if (tries === 0) score++;
            recordMap(target.iso, tries === 0);
            setCls((x) => (x.iso === target.iso ? 'ok' : ''));
            msg.className = 'map-msg ok'; msg.textContent = tries === 0 ? 'Správně!' : 'Ano, to je ono.';
            target = null; setTimeout(() => alive && tok === setupTok && nextQ(), 900);
          } else {
            tries++;
            setCls((x) => (x.iso === d.iso ? 'bad' : ''));
            msg.className = 'map-msg bad'; msg.textContent = `To je ${d.properties.n || 'jiné území'}.`;
            if (tries >= 2) { recordMap(target.iso, false); const t = target; setCls((x) => (x.iso === t.iso ? 'target' : x.iso === d.iso ? 'bad' : '')); msg.textContent = `To je ${d.properties.n || 'jiné území'}. ${t.properties.n} bliká.`; zoomTo(t, 4); target = null; setTimeout(() => { if (alive && tok === setupTok) { regionFocus(); nextQ(); } }, 2600); }
          }
        };
        start();
      } else if (mode === 'dep') {
        // overview: pick a mother state or a territory; the state is shaded, its territories get markers
        let own = '', sel = null;
        const ownOf = (iso) => DEP_OWN.find((o) => o[0] === iso);
        const items = () => DEP.filter((t) => !own || t.o === own);
        const xy = (t) => projection([t.lon, t.lat]);
        const paint = () => {
          const its = items(), owners = new Set(own ? [own] : DEP_OWN.map((o) => o[0])), shapes = new Set(its.map((t) => t.iso).filter(Boolean));
          setCls((d) => (sel && sel.iso === d.iso ? 'target' : shapes.has(d.iso) ? 'hl' : owners.has(d.iso) ? 'member' : ''));
          g.selectAll('circle.tdot').data(its, (t) => t.n).join('circle').attr('class', (t) => 'tdot' + (sel === t ? ' on' : ''))
            .attr('cx', (t) => xy(t)[0]).attr('cy', (t) => xy(t)[1]).attr('r', 5 / Math.sqrt(window.d3.zoomTransform(svg.node()).k))
            .on('click', (ev, t) => { if (!moved) pick(t); });
          setPin(sel ? sel.lon : null, sel ? sel.lat : null);
          prompt.replaceChildren(h('div', { class: 'q' }, own ? 'Závislá území: ' + ownOf(own)[2] : 'Závislá území'), h('span', { class: 'score mono' }, its.length + ' území'));
          $$('[data-dep]', side).forEach((b) => b.setAttribute('aria-pressed', String(!!sel && b.dataset.dep === sel.n)));
        };
        const fitOwner = () => {
          if (!own) return resetZoom();
          const pts = items().map(xy), [[a0, b0], [a1, b1]] = pathGen.bounds(WORLD.byIso[own]);
          const xs = [a0, a1, ...pts.map((p) => p[0])], ys = [b0, b1, ...pts.map((p) => p[1])];
          const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
          const k = Math.min(8, 0.85 / Math.max((x1 - x0) / W, (y1 - y0) / H));
          svg.transition().duration(600).call(zoom.transform, window.d3.zoomIdentity.translate(W / 2, H / 2).scale(Math.max(1, k)).translate(-(x0 + x1) / 2, -(y0 + y1) / 2));
        };
        const card = (t) => h('div', { class: 'info stack' },
          h('div', { class: 'row', style: 'justify-content:space-between;flex-wrap:nowrap' }, h('h3', null, t.n), h('button', { class: 'sheet-x', type: 'button', 'aria-label': 'Zavřít', onclick: () => { sheet.replaceChildren(); sel = null; paint(); } }, '✕')),
          h('dl', null, h('dt', null, 'Patří'), h('dd', null, ownOf(t.o)[1]),
            DEP_OMR.includes(t.n) ? [h('dt', null, 'EU'), h('dd', null, 'Nejvzdálenější region EU (OMR): plnohodnotná součást státu i EU.')] : DEP_OCT.includes(t.n) ? [h('dt', null, 'EU'), h('dd', null, 'Zámořské území (OCT): jen pod správou státu, do EU nepatří.')] : null,
            DEP_LECT.includes(t.n) ? [h('dt', null, 'Test'), h('dd', null, '★ příklad z přednášky')] : null,
            t.note ? [h('dt', null, 'Pozn.'), h('dd', null, t.note)] : null),
          own !== t.o ? h('button', { class: 'btn', type: 'button', onclick: () => setOwn(t.o) }, 'Všechna území: ' + ownOf(t.o)[2]) : null);
        const pick = (t) => {
          sel = t; sheet.replaceChildren(card(t)); paint();
          const f = t.iso && WORLD.byIso[t.iso];
          if (f && window.d3.geoArea(f) > 0.0005) zoomTo(f, 5); else zoomToPoint(t.lon, t.lat, 5);
        };
        const list = h('div', { class: 'dep-list' });
        const groups = () => DEP_OWN.filter(([o]) => !own || o === own).map(([o, name, , note]) => {
          const its = DEP.filter((t) => t.o === o);
          return h('div', { class: 'dep-group' }, h('div', { class: 'dep-head' }, h('b', null, name), h('span', { class: 'mono muted' }, its.length)),
            h('div', { class: 'chips' }, its.map((t) => h('button', { class: 'chip', type: 'button', 'data-dep': t.n, 'aria-pressed': 'false', onclick: () => pick(t) },
              DEP_LECT.includes(t.n) ? '★ ' : null, t.n, DEP_OMR.includes(t.n) ? h('span', { class: 'dep-eu' }, 'EU') : null))),
            note ? h('p', { class: 'muted s', style: 'margin:6px 0 0' }, note) : null);
        });
        const setOwn = (o) => {
          own = o; sel = null; sheet.replaceChildren();
          $$('.chip[data-own]', side).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.own === own)));
          list.replaceChildren(...groups()); paint(); fitOwner();
        };
        const ownChips = h('div', { class: 'chips' }, [['', 'Všechny státy'], ...DEP_OWN.map(([o, , s]) => [o, s])].map(([o, l]) => h('button', { class: 'chip', type: 'button', 'data-own': o, 'aria-pressed': String(o === own), onclick: () => setOwn(o) }, l)));
        side.append(
          h('div', { class: 'card stack dep-card' }, h('b', null, 'Závislá území podle mateřského státu'), ownChips, list),
          h('div', { class: 'card stack' }, h('b', null, 'Co si pohlídat'),
            h('div', { class: 'legend' }, h('span', null, h('i', { class: 'sw', style: 'background:var(--deep)' }), 'mateřský stát'), h('span', null, h('i', { class: 'sw', style: 'background:var(--accent)' }), 'závislé území')),
            h('ul', { class: 'dep-tips' },
              h('li', null, h('b', null, '★'), ' příklad z přednášky: Madeira, Aruba, Špicberky, Faerské ostrovy, Nová Kaledonie, Bermudy, Melilla.'),
              h('li', null, h('span', { class: 'dep-eu' }, 'EU'), ' nejvzdálenější region EU (OMR): plnohodnotná součást státu i EU. Je jich 9: Azory, Madeira, Kanárské ostrovy, Francouzská Guyana, Svatý Martin (francouzská část), Guadeloupe, Martinik, Mayotte, Réunion.'),
              h('li', null, 'Zámořské země a území (OCT) jsou jen pod správou státu a do EU nepatří, např. Nová Kaledonie a Francouzská Polynésie.'),
              h('li', null, 'Bermudy patří Británii, Bahamy jsou samostatný stát.'),
              h('li', null, 'Seznam je podle shrnutí studijní opory. Procvičit ho můžeš v záložce Komu patří?'))));
        list.replaceChildren(...groups());
        onPick = (d) => {
          const t = DEP.find((x) => x.iso === d.iso);
          if (t) return pick(t);
          if (ownOf(d.iso)) return setOwn(d.iso);
          sel = null; sheet.replaceChildren(infoCard(d)); paint();
        };
        onClose = () => paint();
        paint(); resetZoom();
      } else if (mode === 'region' || mode === 'terr') {
        const isReg = mode === 'region';
        let queue = [], cur = null, score = 0, asked = 0, total = 0;
        const msg = h('div', { class: 'map-msg', role: 'status' });
        const opts = h('div', { class: 'opts' });
        const qid = (item) => (isReg ? 'map-reg-' + item.iso : 'map-ter-' + TERR.indexOf(item));
        const known = (item) => S.q[qid(item)] && S.q[qid(item)].last === 1;
        const start = () => {
          if (isReg) {
            const all = quizzable((f) => f.properties.w);
            const tricky = shuffle(all.filter((f) => REG_TRICKY.includes(f.iso))).sort((a, b) => known(a) - known(b)).slice(0, 7);
            const rest = shuffle(all.filter((f) => !REG_TRICKY.includes(f.iso))).sort((a, b) => known(a) - known(b)).slice(0, 5);
            queue = shuffle([...tricky, ...rest]);
          } else {
            const lect = TERR.filter((t) => TERR_LECTURE.includes(t[0]));
            const rest = shuffle(TERR.filter((t) => !TERR_LECTURE.includes(t[0]))).sort((a, b) => known(a) - known(b)).slice(0, 7);
            queue = shuffle([...shuffle(lect).sort((a, b) => known(a) - known(b)).slice(0, 5), ...rest]);
          }
          total = queue.length; score = 0; asked = 0; next();
        };
        const finishRound = () => {
          cur = null; setPin(null); setCls((d) => (isReg ? regCls(d) : ''));
          prompt.replaceChildren(h('div', { class: 'q' }, `Hotovo: ${score} z ${total}`));
          opts.replaceChildren(); msg.className = 'map-msg'; msg.replaceChildren(h('button', { class: 'btn primary', type: 'button', onclick: start }, 'Nové kolo'));
          resetZoom();
        };
        const next = () => {
          if (!queue.length) return finishRound();
          cur = queue.shift(); asked++;
          msg.className = 'map-msg'; msg.textContent = '';
          let answerOpts, correct, label;
          if (isReg) {
            setPin(null); setCls((d) => (d.iso === cur.iso ? 'target' : 'dim'));
            zoomTo(cur, 3.2);
            label = cur.properties.n; correct = cur.properties.w; answerOpts = REG6;
            prompt.replaceChildren(h('div', { class: 'q' }, label + ' → region?'), h('span', { class: 'score mono' }, `${asked}/${total} · ${score} ✓`));
          } else {
            const [name, owner, lat, lon, iso] = cur;
            setCls((d) => (iso && d.iso === iso ? 'target' : ''));
            setPin(lon, lat); zoomToPoint(lon, lat, 3);
            label = name; correct = owner; answerOpts = shuffle([owner, ...shuffle(OWNERS.filter((o) => o !== owner)).slice(0, 3)]);
            prompt.replaceChildren(h('div', { class: 'q' }, 'Komu patří: ' + name + '?'), h('span', { class: 'score mono' }, `${asked}/${total} · ${score} ✓`));
          }
          opts.replaceChildren(...answerOpts.map((o) => {
            const b = h('button', { class: 'opt', type: 'button' }, o);
            b.addEventListener('click', () => {
              $$('.opt', opts).forEach((x) => { x.disabled = true; if (x.textContent === correct) x.classList.add('is-ok'); });
              const ok = o === correct;
              if (!ok) b.classList.add('is-bad'); else score++;
              recordAnswer(qid(cur), ok);
              if (isReg) { recordMap(cur.iso, ok); setCls((d) => (d.iso === cur.iso ? (ok ? 'ok' : 'bad') : 'dim')); }
              msg.className = 'map-msg ' + (ok ? 'ok' : 'bad');
              msg.textContent = isReg ? `${label} patří do regionu ${correct}.` : `${label} → ${correct}.`;
              const extra = isReg && cur.iso === 'CY' ? ' Kypr je v EU, ale geograficky je to Asie.' : isReg && cur.iso === 'MX' ? ' Mexiko je Latinská Amerika.' : '';
              if (extra) msg.textContent += extra;
              setTimeout(() => alive && tok === setupTok && cur && next(), ok ? 1100 : 2400);
            });
            return b;
          }));
        };
        sheet.append(msg, opts);
        side.append(
          h('div', { class: 'card stack' }, isReg
            ? [h('b', null, 'Regiony podle přednášky'), h('p', { class: 'muted', style: 'font-size:var(--t-sm)' }, 'Na testu se zařazuje stát do jednoho ze 6 regionů. Pozor na chytáky: Kypr patří do Asie, Mexiko do Latinské Ameriky, Turecko a Kavkaz do Asie, Rusko do Evropy.'), regLegend()]
            : [h('b', null, 'Politická příslušnost území'), h('p', { class: 'muted', style: 'font-size:var(--t-sm)' }, 'Na testu se ptá, kterému státu území patří (příklady z přednášky: Madeira, Aruba, Špicberky, Faerské ostrovy, Nová Kaledonie, Bermudy). Místo ukazuje špendlík.')]));
        onPick = (d) => { if (!cur && d.properties.n) { msg.className = 'map-msg'; msg.textContent = isReg ? `${d.properties.n}: ${d.properties.w || '–'}` : d.properties.n; } };
        start();
      } else if (mode === 'group') {
        let grp = 'g7', sel = new Set(), checked = false;
        const msg = h('div', { class: 'map-msg', role: 'status' });
        const actions = h('div', { class: 'row' });
        const paint = () => setCls((d) => { const mem = (d.properties.g || []).includes(grp); if (!checked) return sel.has(d.iso) ? 'sel' : ''; if (mem && sel.has(d.iso)) return 'ok'; if (mem) return 'target'; if (sel.has(d.iso)) return 'bad'; return ''; });
        const reset = () => { sel = new Set(); checked = false; msg.textContent = ''; msg.className = 'map-msg'; prompt.replaceChildren(h('div', { class: 'q' }, 'Označ všechny státy: ' + GROUPS.find((x) => x[0] === grp)[1]), h('span', { class: 'score mono' }, `${sel.size} označeno`)); actions.replaceChildren(h('button', { class: 'btn primary', onclick: check }, 'Zkontrolovat')); paint(); grp === 'eu' || grp === 'ez' ? zoomTo({ type: 'FeatureCollection', features: WORLD.features.filter((f) => (f.properties.g || []).includes('eu') && f.iso !== 'FR') }, 6) : resetZoom(); };
        const check = () => {
          checked = true;
          const members = WORLD.features.filter((f) => (f.properties.g || []).includes(grp));
          const hit = members.filter((f) => sel.has(f.iso)).length, extra = [...sel].filter((iso) => !(WORLD.byIso[iso]?.properties.g || []).includes(grp));
          members.forEach((f) => recordMap(f.iso, sel.has(f.iso)));
          msg.className = 'map-msg ' + (hit === members.length && !extra.length ? 'ok' : 'bad');
          msg.replaceChildren(h('div', null, `Správně ${hit} z ${members.length}${extra.length ? `, navíc ${extra.length}` : ''}.`), hit < members.length ? h('div', { class: 'muted', style: 'font-weight:400' }, 'Chybí (bliká): ' + members.filter((f) => !sel.has(f.iso)).map((f) => f.properties.n).join(', ')) : null, extra.length ? h('div', { class: 'muted', style: 'font-weight:400' }, 'Nepatří sem: ' + extra.map((i) => WORLD.byIso[i]?.properties.n).join(', ')) : null);
          actions.replaceChildren(h('button', { class: 'btn primary', onclick: reset }, 'Zkusit znovu'));
          paint();
        };
        const chips = h('div', { class: 'chips' }, GROUPS.map(([v, l]) => { const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(v === grp) }, l); b.addEventListener('click', () => { grp = v; $$('.chip', chips).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); reset(); }); return b; }));
        sheet.append(msg, actions);
        side.append(h('div', { class: 'card stack' }, h('b', null, 'Skupina'), chips), h('div', { class: 'card' }, h('p', { class: 'muted', style: 'font-size:var(--t-sm)' }, 'Klepáním označ na mapě všechny členy vybrané skupiny a pak dole na mapě zkontroluj.')));
        onPick = (d) => { if (checked) return; sel.has(d.iso) ? sel.delete(d.iso) : sel.add(d.iso); $('.score', prompt) && ($('.score', prompt).textContent = `${sel.size} označeno`); paint(); };
        reset();
      }
    }
    // turning the phone/iPad: redraw the map for the new box shape
    let rz = 0;
    const onResize = () => { clearTimeout(rz); rz = setTimeout(() => { if (alive && svg && Math.abs(box.clientWidth - W) > 40) route(); }, 250); };
    window.addEventListener('resize', onResize);
    return () => { alive = false; window.removeEventListener('resize', onResize); };
  }

  // ---------- boot ----------
  async function boot() {
    bgStyles(); loadLocal(); applyTheme();
    if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => renderStreaks());
    try {
      const res = await fetch('data/course.json', { cache: 'no-cache' });
      C = await res.json();
      // no typed (open) answers anywhere: only click/tap question types
      C.topics.forEach((t) => { t.questions = t.questions.filter((q) => q.type !== 'cloze'); });
    } catch (e) {
      $('#boot').textContent = 'Kurz se nepodařilo načíst. Obnov stránku.';
      const bs = $('#boot-screen'); if (bs) { bs.querySelector('.spinner')?.remove(); bs.append(h('p', { class: 'boot-msg' }, 'Kurz se nepodařilo načíst. Zkontroluj internet a obnov stránku.')); }
      return;
    }
    indexCourse();
    window.addEventListener('hashchange', route);
    // a link to the page we are already on (e.g. "Zpět do lekce" from that lesson's check) fires no hashchange: re-render instead
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a && !e.defaultPrevented && a.getAttribute('href') === (location.hash || '#domu')) { e.preventDefault(); route(); }
    });
    if (window.topojson) loadWorld().then(registerMapQuestions).catch(() => {});
    if (window.KurzCloud) { const b = $('#boot'); if (b) b.textContent = 'Přihlašování…'; initSync(); } else { Sync.loaded = true; route(); setSync(false); appReady(); setTimeout(maybeNews, 900); if (GIFT_TEST) giftCheck(); else sherylSync(); }
  }
  // Safari ignores user-scalable=no: stop page pinch-zoom here (the map handles its own two-finger zoom via touch events)
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, (x) => { if (!(x.target.closest && x.target.closest('.map-box'))) x.preventDefault(); }, { passive: false });
  window.addEventListener('error', () => appReady());
  window.addEventListener('unhandledrejection', () => appReady());
  boot().catch(() => appReady());
})();
