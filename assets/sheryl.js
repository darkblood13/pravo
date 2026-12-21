/* Sheryl: animovaná kočka s měsíčkem, exkluzivní dárek jednoho účtu.
   Zapíná ji app.js (Sheryl.enable) až po kontrole otisku e-mailu (GIFTS), jinak se nic nenačte a nic neukáže.
   Přehrávač vychází z balíčku „Nox-web“ (záloha v archiv/zdroje-nox-2026-12-21): pás snímků 192×208 px na animaci,
   tady jako assets/sheryl/<animace>.webp. Modul si vkládá vlastní CSS. Bez knihoven. */
(function () {
  'use strict';
  if (window.Sheryl) return;

  const BASE = new URL('sheryl/', (document.currentScript && document.currentScript.src) || location.href).href;
  const CLIPS = {
    idle: { t: [280, 110, 110, 140, 140, 320], loop: true },
    'running-right': { t: [120, 120, 120, 120, 120, 120, 120, 220], loop: true },
    'running-left': { t: [120, 120, 120, 120, 120, 120, 120, 220], loop: true },
    waving: { t: [140, 140, 140, 280], loop: false },
    jumping: { t: [140, 140, 140, 140, 280], loop: false },
    failed: { t: [140, 140, 140, 140, 140, 140, 140, 240], loop: false },
    waiting: { t: [150, 150, 150, 150, 150, 260], loop: true },
    running: { t: [120, 120, 120, 120, 120, 220], loop: true },
    review: { t: [150, 150, 150, 150, 150, 280], loop: false },
    look: { t: Array(16).fill(140), loop: true },
  };
  const FLAG = 'pravo-sheryl'; // this device has Sheryl's account: the start-up screen can show her before sign-in finishes
  const mm = (q) => !!(window.matchMedia && matchMedia(q).matches);
  const reduced = mm('(prefers-reduced-motion: reduce)');
  const fine = mm('(hover: hover) and (pointer: fine)');
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* ignore */ } } };
  let on = false;
  const pets = new Set();
  // setting from app.js (saved in the account): how lively she is at the pomodoro
  // 'off' | 'konec' (only when a phase starts and ends) | 'obcas' (sits, a short run every few minutes) | 'stale' (runs the whole time)
  const cfg = { pomo: 'obcas' };

  /* ---------- vzhled ---------- */
  const css = `
.sh-pet { display: block; width: var(--sh-w, 120px); max-width: 100%; aspect-ratio: 192 / 208; background-repeat: no-repeat; background-size: 100% 100%; pointer-events: none; user-select: none; -webkit-user-select: none; flex: none; }
.sh-spot { position: relative; display: inline-block; line-height: 0; flex: none; }
.sh-spot > .sh-pet { filter: drop-shadow(0 8px 10px rgba(60, 25, 35, .2)); }
.sh-bub { position: absolute; bottom: 90%; left: 50%; z-index: 3; width: max-content; max-width: min(230px, 62vw); transform: translate(-50%, 6px) scale(.92); opacity: 0; pointer-events: none;
  background: var(--surface, #fff); color: var(--ink, #3a2128); border: 1px solid var(--line, rgba(0,0,0,.12)); border-radius: 14px; padding: 6px 11px;
  font: 650 .8rem/1.3 var(--f-body, system-ui, sans-serif); text-wrap: balance; text-align: left; box-shadow: 0 6px 18px rgba(110, 50, 66, .16);
  transition: opacity .18s ease, transform .22s cubic-bezier(.2, .9, .3, 1.3); }
.sh-bub::after { content: ""; position: absolute; left: 50%; top: 100%; margin-left: -6px; border: 6px solid transparent; border-top-color: var(--surface, #fff); }
.sh-spot.talk > .sh-bub { opacity: 1; transform: translate(-50%, 0) scale(1); }
.sh-spot.b-left > .sh-bub { left: auto; right: 62%; transform: translate(0, 6px) scale(.92); }
.sh-spot.b-right > .sh-bub { left: 62%; transform: translate(0, 6px) scale(.92); }
.sh-spot.b-left.talk > .sh-bub, .sh-spot.b-right.talk > .sh-bub { transform: translate(0, 0) scale(1); }
.sh-spot.b-left > .sh-bub::after { left: auto; right: 14px; }
.sh-spot.b-right > .sh-bub::after { left: 14px; }
/* profilovka: celá kočka v kroužku, pomalu */
.av.sh-av { position: relative; }
.av.sh-av > :not(.sh-pet) { visibility: hidden; }
.av.sh-av > .sh-pet { position: absolute; width: 157%; max-width: none; left: -25%; top: -44%; } /* hlava a límeček přes celý kroužek, jako statická profilovka */
/* 1 přehled */
.next-step.sh-has { position: relative; padding-right: 136px; }
.next-step > .sh-home { position: absolute; right: 10px; bottom: -6px; }
/* 2 kvíz a kartičky */
.sh-qrow { display: flex; align-items: flex-end; gap: 10px; }
.sh-qrow > .qactions { flex: 1; min-width: 0; }
.quiz-top > .sh-cards { margin: -26px 0 -8px 4px; }
/* 3 výsledek */
.result-hero > .sh-res { margin-left: auto; }
/* 4 ústní */
.oral-timer > .sh-oral, .oral-score > .sh-oral { margin: -18px 0 -6px; }
/* 5 odměna */
.reward-hero.sh-rh { display: flex; align-items: flex-end; justify-content: center; gap: 4px; }
.reward-hero.sh-rh > .sh-spot { margin-left: -14px; }
/* 7 start a ukládání */
.boot-screen .sh-boot { margin-bottom: -8px; }
.sh-chip { position: fixed; z-index: 70; top: calc(14px + env(safe-area-inset-top, 0px)); right: 16px; display: flex; align-items: center; gap: 8px; padding: 3px 14px 3px 3px; border-radius: 999px;
  background: var(--glass-heavy, rgba(255,255,255,.9)); border: 1px solid var(--line, rgba(0,0,0,.12)); box-shadow: var(--glass-shadow, 0 8px 24px rgba(0,0,0,.15));
  -webkit-backdrop-filter: var(--blur, blur(12px)); backdrop-filter: var(--blur, blur(12px)); font: 650 var(--t-xs, .8rem) var(--f-body, system-ui, sans-serif); color: var(--ink, #3a2128);
  transition: opacity .25s ease, transform .25s ease; pointer-events: none; }
.sh-chip.out { opacity: 0; transform: translateY(-8px); }
.sh-chip .sh-cav { width: 38px; height: 38px; border-radius: 50%; overflow: hidden; position: relative; background: var(--accent-soft, #f3dde3); flex: none; }
.sh-chip .sh-cav .sh-pet { position: absolute; width: 157%; max-width: none; left: -25%; top: -44%; }
.sh-chip[data-st="err"] { color: var(--bad, #b3261e); }
@media (max-width: 1023px) { .sh-chip { top: auto; right: auto; left: 12px; bottom: calc(var(--tab-h, 62px) + 24px + env(safe-area-inset-bottom, 0px)); } }
/* 8 lekce hotová */
.sh-run { position: fixed; z-index: 65; left: 0; right: 0; bottom: 8px; height: 150px; pointer-events: none; overflow: hidden; }
.sh-run > .sh-spot { position: absolute; left: 0; bottom: 0; transform: translateX(-140px); }
.sh-run > .sh-spot > .sh-bub { max-width: min(260px, 70vw); }
@media (max-width: 1023px) { .sh-run { bottom: calc(var(--tab-h, 62px) + 14px + env(safe-area-inset-bottom, 0px)); } }
/* 9 pomodoro */
.pomo > .sh-pomo { position: absolute; bottom: 4px; right: calc(100% + 2px); transition: opacity .25s ease; }
.pomo > .sh-pomo.at-right { right: auto; left: calc(100% + 2px); }
.pomo > .sh-pomo.gone { opacity: 0; pointer-events: none; }
.pomo.is-off > .sh-pomo { display: none; }
@media (prefers-reduced-motion: reduce) { .sh-bub, .sh-chip { transition: none; } }
`;
  function addCss() { if (document.getElementById('sheryl-css')) return; const s = document.createElement('style'); s.id = 'sheryl-css'; s.textContent = css; document.head.append(s); }

  /* ---------- přehrávač ---------- */
  class Pet {
    constructor(el, o = {}) {
      this.el = el; this.dead = false; this.timer = null; this.clip = 'idle'; this.miss = 0;
      this.speed = o.speed || 1; this.rest = o.rest || 0; this.wander = !!o.wander;
      this.follow = o.follow !== false && fine && !reduced;
      el.classList.add('sh-pet'); el.setAttribute('aria-hidden', 'true');
      el.style.setProperty('--sh-w', o.width || '120px');
      pets.add(this);
      this.play(o.start || 'idle', o.startOpt || {});
    }
    frame(name, f) {
      const n = CLIPS[name].t.length, s = this.el.style;
      s.backgroundImage = `url("${BASE}${name}.webp")`;
      s.backgroundSize = `${n * 100}% 100%`;
      s.backgroundPosition = `${n === 1 ? 0 : (f * 100) / (n - 1)}% 0%`;
    }
    // o.loop, o.times (loops of a looping clip), o.next ('idle' by default, null = stop on the last frame)
    play(name, o = {}) {
      if (this.dead || !CLIPS[name]) return this;
      clearTimeout(this.timer);
      this.clip = name;
      const c = CLIPS[name], loop = o.loop ?? c.loop, next = o.next === undefined ? 'idle' : o.next, k = 1 / this.speed, max = o.times || Infinity;
      let f = 0, rounds = 0;
      const step = () => {
        if (this.dead || this.clip !== name) return;
        this.frame(name, f);
        if (reduced) { if (!loop && next) this.timer = setTimeout(() => this.clip === name && this.play(next), 700); return; }
        let d = c.t[f] * k;
        if (f + 1 < c.t.length) f++;
        else if (loop && ++rounds < max) {
          f = 0;
          if (name === 'idle' && this.rest) {
            d += this.rest * (0.6 + Math.random() * 0.8);
            if (this.wander && !this.follow && Math.random() < 0.25) { this.timer = setTimeout(() => this.clip === name && this.play('look', { loop: false }), d); return; }
          }
        } else { this.timer = setTimeout(() => { if (next && this.clip === name) this.play(next); }, d); return; }
        this.timer = setTimeout(step, d);
      };
      step();
      return this;
    }
    idle() { return this.play('idle'); }
    gaze(x, y) {
      if (this.dead || (this.clip !== 'idle' && this.clip !== 'gaze')) return;
      const r = this.el.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
      const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2), dist = Math.hypot(dx, dy);
      if (dist < Math.max(14, r.width * 0.12) || dist > 1100) { if (this.clip === 'gaze') this.idle(); return; }
      clearTimeout(this.timer);
      this.clip = 'gaze';
      this.frame('look', Math.round(((((Math.atan2(dx, -dy) * 180) / Math.PI) % 360 + 360) % 360) / 22.5) % 16);
      this.timer = setTimeout(() => this.clip === 'gaze' && this.idle(), 900);
    }
    stop() { this.dead = true; clearTimeout(this.timer); pets.delete(this); }
  }
  // pets whose element left the page stop (checked twice, an element may be moved between parents)
  setInterval(() => { for (const p of pets) { if (p.el.isConnected) p.miss = 0; else if (++p.miss > 1) p.stop(); } }, 2500);
  let px = 0, py = 0, raf = 0;
  window.addEventListener('pointermove', (e) => {
    if (!on || e.pointerType === 'touch') return;
    px = e.clientX; py = e.clientY;
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; for (const p of pets) if (p.follow) p.gaze(px, py); });
  }, { passive: true });

  // a Sheryl with a speech bubble; o.side = where the bubble grows ('left' | 'right' | centred)
  function spot(o = {}) {
    const el = document.createElement('div');
    el.className = 'sh-spot' + (o.side ? ' b-' + o.side : '') + (o.cls ? ' ' + o.cls : '');
    const p = document.createElement('div'), bub = document.createElement('div');
    bub.className = 'sh-bub'; bub.setAttribute('role', 'status');
    el.append(p, bub);
    const pet = new Pet(p, o);
    let t = null;
    pet.spot = el;
    pet.say = (txt, ms = 2800) => { bub.textContent = txt; el.classList.add('talk'); clearTimeout(t); t = setTimeout(() => el.classList.remove('talk'), ms); return pet; };
    pet.hush = () => { clearTimeout(t); el.classList.remove('talk'); return pet; };
    return pet;
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const narrow = () => mm('(max-width: 520px)');

  /* ---------- 7 start: before sign-in, on a device where Sheryl's account was last ---------- */
  function bootScreen() {
    const bs = document.getElementById('boot-screen'), sc = bs && bs.querySelector('.boot-scales');
    if (!sc) return;
    addCss();
    const p = spot({ width: '132px', follow: false, start: 'running', cls: 'sh-boot' });
    sc.replaceWith(p.spot);
  }
  if (store.get(FLAG) === '1') { on = true; bootScreen(); }

  /* ---------- 7 ukládání ---------- */
  let chip = null, chipPet = null, chipT = null, busyT = null, shown = false;
  function chipShow(state, text) {
    if (!chip) {
      chip = document.createElement('div'); chip.className = 'sh-chip out'; chip.setAttribute('role', 'status');
      const av = document.createElement('span'); av.className = 'sh-cav';
      const p = document.createElement('div'); av.append(p);
      chip.append(av, document.createElement('span'));
      document.body.append(chip);
      chipPet = new Pet(p, { width: '60px', follow: false });
    }
    clearTimeout(chipT);
    chip.dataset.st = state; chip.lastChild.textContent = text;
    requestAnimationFrame(() => chip.classList.remove('out'));
    shown = true;
  }
  function chipHide(ms) { clearTimeout(chipT); chipT = setTimeout(() => { if (chip) chip.classList.add('out'); shown = false; }, ms); }
  function sync(state, label) {
    if (!on) return;
    clearTimeout(busyT);
    if (state === 'busy') { busyT = setTimeout(() => { chipShow('busy', label || 'Ukládám…'); chipPet.play('running'); }, 900); return; }
    if (state === 'ok') { if (shown) { chipShow('ok', 'Uloženo'); chipPet.play('jumping'); chipHide(1600); } return; }
    if (state === 'err') { chipShow('err', /Offline/.test(label || '') ? 'Bez internetu, uložím to později' : 'Neuloženo, zkusím to znovu'); chipPet.play('failed', { next: 'waiting' }); chipHide(4200); }
  }

  /* ---------- 9 pomodoro ---------- */
  let pomo = null, pomoLast = null;
  const pomoOff = () => { if (!pomo) return; clearTimeout(pomo.hideT); clearInterval(pomo.tick); pomo.stop(); pomo.spot.remove(); pomo = null; };
  window.addEventListener('pomodoro:state', (e) => pomoState(e.detail || {}));
  function pomoState(d) {
    pomoLast = d;
    const pm = cfg.pomo;
    if (!on || pm === 'off') { pomoOff(); return; }
    const root = document.querySelector('.pomo');
    if (!root) return;
    if (!pomo || !pomo.spot.isConnected) { addCss(); pomo = spot({ width: narrow() ? '66px' : '86px', side: 'left', cls: 'sh-pomo gone' }); root.append(pomo.spot); }
    const r = root.getBoundingClientRect();
    pomo.spot.classList.toggle('at-right', r.left < 110);
    pomo.spot.classList.toggle('b-left', r.left >= 110); pomo.spot.classList.toggle('b-right', r.left < 110);
    clearTimeout(pomo.hideT); clearInterval(pomo.tick);
    const show = () => pomo.spot.classList.remove('gone');
    const hideLater = (ms) => { pomo.hideT = setTimeout(() => { pomo.spot.classList.add('gone'); pomo.hush(); }, ms); };
    // 'obcas': a short run now and then while a phase runs, otherwise she sits next to the tomato
    const now = (clip) => { if (!pomo.spot.classList.contains('gone')) pomo.play(clip, { loop: true, times: 2 }); };
    const often = (clip) => { if (pm === 'obcas') pomo.tick = setInterval(() => now(clip), 240000); };
    if (d.ended === 'work') { show(); pomo.play('waving', { loop: true, times: 3 }).say('Pauza! Protáhni se.', 3600); if (!d.running || pm === 'konec') hideLater(9000); else often('waving'); return; }
    if (d.ended) { show(); pomo.play('jumping', { loop: true, times: 2 }).say('Zpátky k učení!', 3000); if (!d.running || pm === 'konec') hideLater(9000); else often('running'); return; }
    if (d.running && d.mode === 'work') {
      const fresh = pomo.spot.classList.contains('gone'); show();
      if (pm === 'stale') pomo.play('running'); else if (fresh) pomo.play('running', { loop: true, times: 2 }); else pomo.idle();
      if (fresh) pomo.say(pick(['Jdeme na to!', 'Učím se s tebou.', '25 minut, zvládneme to.']), 2400);
      if (pm === 'konec') hideLater(fresh ? 5000 : 0); else often('running');
      return;
    }
    if (d.running) { show(); if (pm === 'stale') pomo.play('waiting'); else pomo.idle(); if (pm === 'konec') hideLater(4000); else often('waving'); return; }
    pomo.idle(); hideLater(1500);
  }

  /* ---------- rozhraní pro app.js: všechno vrací null / nic nedělá, dokud Sheryl není zapnutá ---------- */
  window.Sheryl = {
    get on() { return on; },
    configure(o) {
      const was = cfg.pomo;
      Object.assign(cfg, o || {});
      // a change while the timer runs applies at once (without the start greeting)
      if (was !== cfg.pomo && pomoLast) { if (cfg.pomo === 'off') pomoOff(); else if (pomoLast.running || pomo) pomoState({ mode: pomoLast.mode, running: pomoLast.running }); }
    },
    enable(v) {
      v = !!v;
      store.set(FLAG, v ? '1' : null);
      if (v === on && (v ? document.getElementById('sheryl-css') : true)) return;
      on = v;
      if (v) { addCss(); for (const n of Object.keys(CLIPS)) { const i = new Image(); i.src = BASE + n + '.webp'; } }
      else {
        for (const p of [...pets]) p.stop();
        document.querySelectorAll('.sh-spot, .sh-chip, .sh-run').forEach((x) => x.remove());
        chip = null; pomoOff();
      }
    },
    // 6 live profile picture (sizes top / lg / xl): the whole cat in the circle, slow, blinks now and then
    avatar(el, size) {
      if (!on || !el) return el;
      const p = document.createElement('div');
      el.classList.add('sh-av'); el.append(p);
      const pet = new Pet(p, { width: '80%', speed: 0.55, rest: 3200, wander: true, follow: size !== 'top' });
      if (size !== 'top') { el.style.cursor = 'pointer'; el.addEventListener('click', () => pet.play('waving', { loop: true, times: 2 })); }
      return el;
    },
    // 1 overview: sits on the "next step" card; text = today's plan in one line; streak = days in a row
    home(card, text, streak) {
      if (!on || !card) return;
      const p = spot({ width: narrow() ? '96px' : '116px', side: 'left', cls: 'sh-home' });
      card.classList.add('sh-has'); card.append(p.spot);
      const now = Date.now(), last = +store.get('pravo-sheryl-hi') || 0, day = new Date().toDateString();
      const streakNew = streak > 1 && store.get('pravo-sheryl-streak') !== day + ':' + streak;
      if (now - last > 3600000) {
        store.set('pravo-sheryl-hi', String(now));
        setTimeout(() => {
          p.play('waving', { loop: true, times: 2 }).say(text, 3600);
          if (streakNew) { store.set('pravo-sheryl-streak', day + ':' + streak); setTimeout(() => p.play('jumping', { loop: true, times: 2 }).say(`${streak}. den v řadě! 🔥`, 2600), 3900); }
        }, 500);
      } else if (streakNew) { store.set('pravo-sheryl-streak', day + ':' + streak); setTimeout(() => p.play('jumping', { loop: true, times: 2 }).say(`${streak}. den v řadě! 🔥`, 2600), 500); }
    },
    // 2 practice quiz: one Sheryl per quiz, moved under each question
    quiz() {
      if (!on) return null;
      const p = spot({ width: narrow() ? '78px' : '92px', side: 'right', cls: 'sh-quiz' });
      let t = null;
      return {
        el: p.spot,
        question() { clearTimeout(t); p.hush(); if (p.clip !== 'jumping' && p.clip !== 'failed') p.idle(); t = setTimeout(() => p.play('waiting').say('Klidně přemýšlej…', 2400), 15000); },
        answer(ok) {
          clearTimeout(t);
          if (ok) p.play('jumping').say(pick(['Správně!', 'Přesně tak!', 'Paráda!', 'Ano!']), 1800);
          else p.play('failed').say(pick(['Nevadí, uložím ji do Moje chyby.', 'Tahle se vrátí v Moje chyby.', 'Příště to dáš.']), 2800);
        },
        stop() { clearTimeout(t); },
      };
    },
    // 2 flashcards: r = 1 nevím, 2 napůl, 3 vím
    cards() {
      if (!on) return null;
      const p = spot({ width: '64px', side: 'left', cls: 'sh-cards', follow: false });
      return { el: p.spot, rate(r) { if (r === 3) p.play('jumping'); else if (r === 2) p.play('review'); else p.play('failed'); } };
    },
    // 3 result of a test or quiz
    result(score, pass) {
      if (!on) return null;
      const p = spot({ width: narrow() ? '104px' : '128px', side: 'left', cls: 'sh-res' });
      setTimeout(() => {
        if (score >= pass) p.play('jumping', { loop: true, times: 3 }).say(score >= 90 ? 'Výborně, to je skoro všechno!' : 'Paráda, máš to!', 3000);
        else if (score >= 50) p.play('review', { loop: true, times: 2 }).say('Kousek chybí. Kouknem na chyby?', 3000);
        else p.play('failed', { next: 'waiting' }).say('Nevadí. Projdeme chyby spolu.', 3200);
      }, 350);
      return p.spot;
    },
    // 4 oral exam: listens while you talk, checks the outline with you, reacts to the saved score
    oral() {
      if (!on) return null;
      const p = spot({ width: narrow() ? '70px' : '84px', side: 'left', cls: 'sh-oral', follow: false });
      return {
        el: p.spot,
        talk() { p.play('waiting').say('Poslouchám…', 2600); },
        check() { p.play('review', { loop: true, times: 3 }).say('Co všechno zaznělo?', 2600); },
        saved(sc, ok) { if (sc >= ok) p.play('jumping', { loop: true, times: 3 }).say(`${sc} %, připraveno!`, 3000); else p.play('failed', { next: 'waiting' }).say(`${sc} %. Zítra znovu, zvládneš to.`, 3200); },
      };
    },
    // 5 reward window: Sheryl jumps beside the new picture
    reward(hero) {
      if (!on || !hero) return;
      const p = spot({ width: narrow() ? '84px' : '100px', follow: false, start: 'jumping', startOpt: { loop: true, times: 4 } });
      hero.classList.add('sh-rh'); hero.append(p.spot);
    },
    // 5 the gift itself: the first meeting
    giftHero() {
      if (!on) return null;
      const p = spot({ width: '170px', follow: false, start: 'waving', startOpt: { loop: true, times: 4 } });
      return p.spot;
    },
    // 8 lesson done: runs in from the left, jumps, says how many are left, runs off to the right
    async lessonDone(text) {
      if (!on || reduced || document.querySelector('.sh-run')) return;
      const lane = document.createElement('div'); lane.className = 'sh-run'; lane.setAttribute('aria-hidden', 'true');
      const p = spot({ width: narrow() ? '96px' : '116px', follow: false, start: 'running-right' });
      lane.append(p.spot); document.body.append(lane);
      const W = lane.clientWidth, mid = Math.max(0, W / 2 - 58), s = p.spot.style;
      await sleep(30);
      s.transition = 'transform 1.3s linear'; s.transform = `translateX(${mid}px)`;
      await sleep(1300);
      p.play('jumping', { loop: true, times: 2, next: null }).say(text, 1900);
      await sleep(1700);
      p.hush(); p.play('running-right');
      s.transition = 'transform 1.2s linear'; s.transform = `translateX(${W + 30}px)`;
      await sleep(1250);
      p.stop(); lane.remove();
    },
    sync,
  };
})();
