/* Grafy, kalkulačky, matice a řetězce pro lekce (vlastní SVG, bez knihoven).
   Bloky: graf, kalkulacka, matice, retez, schema, kvadrant (matice s osami), pyramida, cyklus, osa (časová osa).
   Formát bloků je popsaný v content/SCHEMA.md. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const W = 420, H = 300, ML = 40, MR = 18, MT = 16, MB = 34;
  const PW = W - ML - MR, PH = H - MT - MB;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let uid = 0;

  // ---------- geometry ----------
  // data space: x 0..xmax, y 0..ymax → svg
  const mk = (xmax, ymax) => ({ X: (x) => ML + (x / xmax) * PW, Y: (y) => MT + PH - (y / ymax) * PH });
  // a curve through its points: 2 points = straight line, more = smooth (Catmull-Rom), sampled for drawing and intersections
  function sample(pts) {
    if (pts.length < 3) return pts.map((p) => p.slice());
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      for (let k = 0; k < 24; k++) {
        const t = k / 24, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    out.push(pts[pts.length - 1].slice());
    return out;
  }
  function segX(a, b, c, d) {
    const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0];
    if (Math.abs(den) < 1e-12) return null;
    const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
    return t >= -1e-9 && t <= 1 + 1e-9 && u >= -1e-9 && u <= 1 + 1e-9 ? [a[0] + t * r[0], a[1] + t * r[1]] : null;
  }
  function intersect(A, B) {
    for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < B.length - 1; j++) { const p = segX(A[i], A[i + 1], B[j], B[j + 1]); if (p) return p; }
    return null;
  }
  // where a curve crosses a horizontal (y) or vertical (x) line
  const atY = (S, y) => intersect(S, [[-1e6, y], [1e6, y]]);
  const atX = (S, x) => intersect(S, [[x, -1e6], [x, 1e6]]);
  function atFrac(S, f) {
    let L = 0; const seg = [];
    for (let i = 0; i < S.length - 1; i++) { const d = Math.hypot(S[i + 1][0] - S[i][0], S[i + 1][1] - S[i][1]); seg.push(d); L += d; }
    let goal = L * f;
    for (let i = 0; i < seg.length; i++) { if (goal <= seg[i]) { const t = seg[i] ? goal / seg[i] : 0; return [S[i][0] + t * (S[i + 1][0] - S[i][0]), S[i][1] + t * (S[i + 1][1] - S[i][1])]; } goal -= seg[i]; }
    return S[S.length - 1];
  }
  const pathOf = (S, m) => S.map((p, i) => (i ? 'L' : 'M') + m.X(p[0]).toFixed(1) + ' ' + m.Y(p[1]).toFixed(1)).join('');

  // ---------- svg pieces ----------
  function axes(m, xl, yl, id, ticks) {
    let s = `<defs><marker id="ah${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>`;
    s += `<g class="g-axes"><path d="M${ML} ${MT + PH}H${ML + PW + 8}" marker-end="url(#ah${id})"/><path d="M${ML} ${MT + PH}V${MT - 6}" marker-end="url(#ah${id})"/></g>`;
    s += `<text class="g-axl" x="${ML + PW + 6}" y="${MT + PH + 26}" text-anchor="end">${esc(xl)}</text>`;
    s += `<text class="g-axl" x="${ML + 8}" y="${MT + 6}">${esc(yl)}</text>`;
    s += `<text class="g-tick" x="${ML - 6}" y="${MT + PH + 14}" text-anchor="end">0</text>`;
    if (ticks) {
      for (const [v, lab] of ticks.x) s += `<path class="g-tk" d="M${m.X(v)} ${MT + PH}v4"/><text class="g-tick" x="${m.X(v)}" y="${MT + PH + 15}" text-anchor="middle">${esc(lab)}</text>`;
      for (const [v, lab] of ticks.y) s += `<path class="g-tk" d="M${ML} ${m.Y(v)}h-4"/><text class="g-tick" x="${ML - 6}" y="${m.Y(v) + 4}" text-anchor="end">${esc(lab)}</text>`;
    }
    return s;
  }
  // positioning map: axes cross in the middle, each end has its own label; x = [left, right], y = [bottom, top]
  function axesCross(x, y, quads, id) {
    const cx = ML + PW / 2, cy = MT + PH / 2, X = [].concat(x || ['', '']), Y = [].concat(y || ['', '']);
    let s = `<defs><marker id="ah${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>`;
    if (quads) [[ML + 8, MT + 22, 'start'], [ML + PW - 4, MT + 22, 'end'], [ML + 8, MT + PH - 10, 'start'], [ML + PW - 4, MT + PH - 10, 'end']].forEach(([qx, qy, an], k) => { if (quads[k]) s += `<text class="g-quad" x="${qx}" y="${qy}" text-anchor="${an}">${esc(quads[k])}</text>`; });
    s += `<g class="g-axes"><path d="M${ML} ${cy}H${ML + PW}" marker-start="url(#ah${id})" marker-end="url(#ah${id})"/><path d="M${cx} ${MT + PH}V${MT}" marker-start="url(#ah${id})" marker-end="url(#ah${id})"/></g>`;
    s += `<text class="g-axl" x="${ML + 2}" y="${cy + 18}">${esc(X[0])}</text><text class="g-axl" x="${ML + PW - 2}" y="${cy + 18}" text-anchor="end">${esc(X[1])}</text>`;
    s += `<text class="g-axl" x="${cx + 8}" y="${MT + 8}">${esc(Y[1])}</text><text class="g-axl" x="${cx + 8}" y="${MT + PH - 2}">${esc(Y[0])}</text>`;
    return s;
  }
  const colorOf = (c) => 'g-c' + (c || 1);
  function curveSvg(S, def, style, m, cls) {
    const end = def.lxy || (def.lpos === 'start' ? S[0] : S[S.length - 1]);
    const [dx, dy] = def.loff || [6, def.lpos === 'start' ? -6 : 4];
    return `<g class="g-curve ${colorOf(def.color)} ${style === 'old' ? 'g-old' : ''} ${cls || ''}"><path d="${pathOf(S, m)}" ${def.dash ? 'stroke-dasharray="6 5"' : ''}/>` +
      (def.label ? `<text x="${(m.X(end[0]) + dx).toFixed(1)}" y="${(m.Y(end[1]) + dy).toFixed(1)}" ${def.lpos === 'start' || def.anchor === 'end' ? 'text-anchor="end"' : ''}>${esc(def.label)}</text>` : '') + '</g>';
  }
  function pointSvg(p, m, lab, fmt) {
    const x = m.X(p[0]), y = m.Y(p[1]);
    let s = '';
    if (lab.x != null || lab.y != null || lab.guides) {
      s += `<path class="g-guide" d="M${x.toFixed(1)} ${y.toFixed(1)}V${MT + PH}M${x.toFixed(1)} ${y.toFixed(1)}H${ML}"/>`;
      if (lab.x != null) s += `<text class="g-gl" x="${x.toFixed(1)}" y="${MT + PH + 15}" text-anchor="middle">${esc(fmt ? fmt(lab.x) : lab.x)}</text>`;
      if (lab.y != null) s += `<text class="g-gl" x="${ML - 5}" y="${(y + 4).toFixed(1)}" text-anchor="end">${esc(fmt ? fmt(lab.y) : lab.y)}</text>`;
    }
    s += `<circle class="g-pt${lab.hi ? ' g-pt-hi' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5"/>`;
    if (lab.label) { const [dx, dy] = lab.loff || [8, -8]; s += `<text class="g-ptl" x="${(x + dx).toFixed(1)}" y="${(y + dy).toFixed(1)}" ${dx < 0 ? 'text-anchor="end"' : ''}>${esc(lab.label)}</text>`; }
    return s;
  }
  function arrowSvg(a, b, m, id) {
    const x1 = m.X(a[0]), y1 = m.Y(a[1]), x2 = m.X(b[0]), y2 = m.Y(b[1]), d = Math.hypot(x2 - x1, y2 - y1);
    if (d < 8) return '';
    const k = 5 / d; // stop a little before the target curve
    return `<path class="g-arrow" d="M${(x1 + (x2 - x1) * k).toFixed(1)} ${(y1 + (y2 - y1) * k).toFixed(1)}L${(x2 - (x2 - x1) * k).toFixed(1)} ${(y2 - (y2 - y1) * k).toFixed(1)}" marker-end="url(#aa${id})"/>`;
  }

  // ---------- block: graf ----------
  function graf(b, h, md) {
    const id = ++uid, xmax = b.xmax || 100, ymax = b.ymax || 100, m = mk(xmax, ymax);
    const defs = {}; for (const c of b.curves || []) defs[c.id] = c;
    const S = {}; for (const c of b.curves || []) S[c.id] = sample(c.pts);
    const all = (b.curves || []).map((c) => c.id);
    const steps = b.steps && b.steps.length ? b.steps : [{ show: all, points: b.points, arrows: b.arrows, areas: b.areas }];
    const norm = (it) => (typeof it === 'string' ? { id: it.split(':')[0], style: it.split(':')[1] || '' } : it);
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'g-svg'); svg.setAttribute('role', 'img');
    const cap = h('div', { class: 'g-cap' });
    let i = 0, raf = 0;
    const base = (b.axes === 'kriz' ? axesCross(b.x, b.y, b.quads, id) : axes(m, b.x || '', b.y || '', id)) + `<defs><marker id="aa${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="g-ahead"/></marker></defs>`;
    function frame(step, mix) {
      const show = (step.show || all).map(norm);
      let s = base;
      for (const a of step.areas || []) s += `<polygon class="g-area ${colorOf(a.color)}" points="${a.pts.map((p) => m.X(p[0]).toFixed(1) + ',' + m.Y(p[1]).toFixed(1)).join(' ')}"/>` + (a.label ? `<text class="g-arl" x="${m.X(a.lxy ? a.lxy[0] : a.pts.reduce((t, p) => t + p[0], 0) / a.pts.length).toFixed(1)}" y="${m.Y(a.lxy ? a.lxy[1] : a.pts.reduce((t, p) => t + p[1], 0) / a.pts.length).toFixed(1)}" text-anchor="middle">${esc(a.label)}</text>` : '');
      for (const it of show) {
        const def = defs[it.id]; if (!def) continue;
        let pts = S[it.id];
        if (mix < 1 && it.from && S[it.from] && S[it.from].length === pts.length) pts = pts.map((p, k) => [S[it.from][k][0] + (p[0] - S[it.from][k][0]) * mix, S[it.from][k][1] + (p[1] - S[it.from][k][1]) * mix]);
        s += curveSvg(pts, def, it.style, m);
      }
      if (mix >= 1) {
        let extra = '';
        for (const a of step.arrows || []) {
          let p, q;
          if (a.pts) { p = a.pts[0]; q = a.pts[1]; } else if (S[a.from] && S[a.to]) {
            if (a.x != null) { p = atX(S[a.from], a.x); q = atX(S[a.to], a.x); } else { const y = a.y != null ? a.y : atFrac(S[a.from], a.at != null ? a.at : 0.8)[1]; p = atY(S[a.from], y); q = atY(S[a.to], y); }
          }
          if (p && q) extra += arrowSvg(p, q, m, id);
        }
        for (const pt of step.points || []) { const p = pt.at ? intersect(S[pt.at[0]] || [], S[pt.at[1]] || []) : pt.xy; if (p) extra += pointSvg(p, m, pt); }
        s += `<g class="g-late">${extra}</g>`;
      }
      svg.innerHTML = s;
    }
    function go(n, anim) {
      i = Math.max(0, Math.min(steps.length - 1, n));
      const step = steps[i];
      cancelAnimationFrame(raf);
      const moving = anim && !reduce() && (step.show || []).map(norm).some((x) => x.from);
      if (moving) { const t0 = performance.now(), dur = 700; const tick = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); frame(step, k < 1 ? e : 1); if (k < 1) raf = requestAnimationFrame(tick); }; frame(step, 0); raf = requestAnimationFrame(tick); } else frame(step, 1);
      cap.replaceChildren(...[step.title ? h('b', null, step.title) : null, step.md ? h('div', { html: md(step.md) }) : null].filter(Boolean));
      cap.hidden = !step.title && !step.md;
      svg.setAttribute('aria-label', (b.title || 'Graf') + (step.title ? ': ' + step.title : ''));
      if (nav) { prev.disabled = i === 0; next.disabled = i === steps.length - 1; dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i))); }
    }
    let nav = null, prev, next, dots = [];
    if (steps.length > 1) {
      prev = h('button', { type: 'button', class: 'btn small', onclick: () => go(i - 1, false) }, '← Zpět');
      next = h('button', { type: 'button', class: 'btn small accent', onclick: () => go(i + 1, true) }, 'Další krok →');
      dots = steps.map((s, k) => h('button', { type: 'button', class: 'g-dot', 'aria-label': 'Krok ' + (k + 1) + (s.title ? ': ' + s.title : ''), onclick: () => go(k, k === i + 1) }, String(k + 1)));
      nav = h('div', { class: 'g-nav' }, prev, h('div', { class: 'g-dots' }, dots), next);
    }
    const el = h('figure', { class: 'blk-graf' }, b.title ? h('h4', null, b.title) : null, h('div', { class: 'g-box' }, svg), nav, cap, b.md ? h('figcaption', { class: 'g-note', html: md(b.md) }) : null);
    go(0, false);
    return el;
  }

  // ---------- tiny expression evaluator for calculators (numbers, variables, + - * / ^, min max round abs) ----------
  function evalExpr(src, vars) {
    const tk = String(src).match(/\d+(?:[.,]\d+)?|[A-Za-z_][A-Za-z0-9_]*|[-+*/^(),]/g) || [];
    let p = 0;
    const peek = () => tk[p], eat = () => tk[p++];
    const F = { min: Math.min, max: Math.max, round: (x, d) => { const k = Math.pow(10, d || 0); return Math.round(x * k) / k; }, abs: Math.abs, sqrt: Math.sqrt };
    function prim() {
      const t = eat();
      if (t === '(') { const v = sum(); eat(); return v; }
      if (t === '-') return -prim();
      if (/^\d/.test(t)) return parseFloat(t.replace(',', '.'));
      if (F[t] && peek() === '(') { eat(); const args = [sum()]; while (peek() === ',') { eat(); args.push(sum()); } eat(); return F[t](...args); }
      if (t in vars) return vars[t];
      throw new Error('neznámé: ' + t);
    }
    function pow() { let v = prim(); while (peek() === '^') { eat(); v = Math.pow(v, prim()); } return v; }
    function mul() { let v = pow(); while (peek() === '*' || peek() === '/') { const o = eat(), r = pow(); v = o === '*' ? v * r : v / r; } return v; }
    function sum() { let v = mul(); while (peek() === '+' || peek() === '-') { const o = eat(), r = mul(); v = o === '+' ? v + r : v - r; } return v; }
    const v = sum();
    return v;
  }
  const fmtN = (v, dec) => (Number.isFinite(v) ? v.toLocaleString('cs-CZ', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 }) : '–');
  function niceMax(v) { if (!(v > 0)) return 10; const e = Math.pow(10, Math.floor(Math.log10(v))), f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }

  // ---------- block: kalkulacka ----------
  function kalkulacka(b, h, md) {
    const id = ++uid, vals = {};
    for (const x of b.inputs || []) vals[x.id] = x.value;
    const outBox = h('div', { class: 'k-out' });
    const svg = b.plot ? document.createElementNS(NS, 'svg') : null;
    if (svg) { svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'g-svg'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', b.title || 'Graf'); }
    const inputs = (b.inputs || []).map((x) => {
      const show = h('b', { class: 'num' }, fmtN(x.value, x.dec));
      const r = h('input', { type: 'range', min: x.min, max: x.max, step: x.step || 1, value: x.value, 'aria-label': x.label });
      r.addEventListener('input', () => { vals[x.id] = parseFloat(r.value); show.textContent = fmtN(vals[x.id], x.dec); calc(); });
      return h('label', { class: 'k-in' }, h('span', { class: 'k-lab', html: md(x.label).replace(/^<p>|<\/p>$/g, '') }, ), h('span', { class: 'k-val' }, show, x.unit ? ' ' + x.unit : ''), r);
    });
    function calc() {
      const v = { ...vals };
      const rows = [];
      for (const o of b.outputs || []) { let r; try { r = evalExpr(o.expr, v); } catch (e) { r = NaN; } if (o.id) v[o.id] = r; rows.push(h('div', { class: 'k-row' + (o.main ? ' k-main' : '') }, h('span', { html: md(o.label).replace(/^<p>|<\/p>$/g, '') }), h('b', { class: 'num' }, fmtN(r, o.dec) + (o.unit ? ' ' + o.unit : '')))); }
      outBox.replaceChildren(...rows);
      if (svg) {
        const P = b.plot;
        let xm, ym; try { xm = niceMax(evalExpr(P.xmax, v)); ym = P.ymax ? niceMax(evalExpr(P.ymax, v)) : xm; } catch (e) { xm = ym = 100; }
        const m = mk(xm, ym), tx = [], ty = [];
        // axis numbers next to a marked point's value would overlap its guide label, so they are left out
        const gx = [], gy = [];
        for (const pt of P.points || []) if (pt.guides) { try { gx.push(evalExpr(pt.x, v)); gy.push(evalExpr(pt.y, v)); } catch (e) { /* skip */ } }
        const far = (val, g, mx) => g.every((q) => Math.abs(q - val) > mx * 0.09);
        for (let k = 1; k <= 4; k++) { if (far(xm * k / 4, gx, xm)) tx.push([xm * k / 4, fmtN(xm * k / 4)]); if (far(ym * k / 4, gy, ym)) ty.push([ym * k / 4, fmtN(ym * k / 4)]); }
        let s = axes(m, P.x || '', P.y || '', id, { x: tx, y: ty });
        for (const ln of P.lines || []) {
          const S = []; for (let k = 0; k <= 40; k++) { const x = xm * k / 40; let y; try { y = evalExpr(ln.expr, { ...v, x }); } catch (e) { y = NaN; } if (Number.isFinite(y)) S.push([x, y]); }
          const clip = S.filter((p) => p[1] <= ym * 1.02 && p[1] >= 0);
          if (clip.length > 1) s += curveSvg(clip, ln, '', m);
        }
        for (const pt of P.points || []) { let x, y; try { x = evalExpr(pt.x, v); y = evalExpr(pt.y, v); } catch (e) { continue; } if (x >= 0 && x <= xm && y >= 0 && y <= ym) s += pointSvg([x, y], m, { label: pt.label, x: pt.guides ? fmtN(x) : null, y: pt.guides ? fmtN(y) : null, loff: pt.loff }); }
        svg.innerHTML = s;
      }
    }
    calc();
    return h('div', { class: 'blk-kalk' }, b.title ? h('h4', null, b.title) : null, b.md ? h('div', { class: 'blk-text', html: md(b.md) }) : null,
      h('div', { class: 'k-grid' }, h('div', { class: 'k-ins' }, inputs, outBox), svg ? h('div', { class: 'g-box' }, svg) : null), b.note ? h('p', { class: 'g-note', html: md(b.note).replace(/^<p>|<\/p>$/g, '') }) : null);
  }

  // ---------- block: matice (table with arrows) ----------
  const arrows = (html) => html.replace(/↑/g, '<i class="m-up">↑</i>').replace(/↓/g, '<i class="m-dn">↓</i>').replace(/^=(\s|$)/, '<i class="m-eq">=</i>$1');
  function matice(b, h, md) {
    const inl = (s) => arrows(md(s).replace(/^<p>|<\/p>$/g, ''));
    const tb = h('tbody', null, (b.rows || []).map((r) => h('tr', { tabindex: '0', onclick: (e) => { const tr = e.currentTarget, on = tr.classList.toggle('on'); tr.parentNode.querySelectorAll('tr').forEach((x) => x !== tr && x.classList.remove('on')); if (!on) tr.blur(); } }, r.map((x, k) => h(k ? 'td' : 'th', { scope: k ? null : 'row', html: inl(x) })))));
    return h('div', { class: 'blk-matice' }, b.title ? h('h4', null, b.title) : null, b.md ? h('div', { class: 'blk-text', html: md(b.md) }) : null,
      h('div', { class: 'tbl' }, h('table', { style: `min-width:${Math.max(300, (b.headers || []).length * 120)}px` }, b.groups ? h('thead', null, h('tr', { class: 'm-grp' }, b.groups.map((g) => h('th', { colspan: g[1] || 1 }, g[0])))) : null, h('thead', null, h('tr', null, (b.headers || []).map((x) => h('th', { html: inl(x) })))), tb)),
      b.note ? h('p', { class: 'g-note', html: inl(b.note) }) : null);
  }

  // ---------- block: retez (cause → effect chains) ----------
  function retez(b, h, md) {
    const inl = (s) => arrows(md(s).replace(/^<p>|<\/p>$/g, ''));
    const chains = b.chains || [{ label: '', items: b.items || [] }];
    return h('div', { class: 'blk-retez' }, b.title ? h('h4', null, b.title) : null,
      chains.map((c) => h('div', { class: 'r-chain' }, c.label ? h('span', { class: 'r-lab' }, c.label) : null,
        h('ol', { class: 'r-items' }, c.items.map((x, k) => h('li', null, k ? h('span', { class: 'r-to', 'aria-hidden': 'true' }, '→') : null, h('span', { class: 'r-item', html: inl(x) })))))),
      b.md ? h('div', { class: 'g-note', html: md(b.md) }) : null);
  }

  // ---------- shared: tap a label → its explanation opens right there (trees, nested sets, timelines with "tap": true) ----------
  function taps(h) {
    const all = [];
    const btn = h('button', { type: 'button', class: 's-all', onclick: () => { const open = !all.every((x) => x.open()); all.forEach((x) => x.set(open)); sync(); } });
    function sync() { btn.textContent = all.every((x) => x.open()) ? 'Skrýt vše' : 'Ukázat vše'; }
    return {
      // head = what is always visible, body = the hidden explanation; the caller puts it into the button or after it
      add(cls, head, body, inside) {
        const el = h('button', { type: 'button', class: cls + ' s-tap', 'aria-expanded': 'false' }, head, inside ? body : null);
        const it = { open: () => !body.hidden, set: (v) => { body.hidden = !v; el.setAttribute('aria-expanded', String(v)); } };
        body.hidden = true; all.push(it);
        el.addEventListener('click', () => { it.set(!it.open()); sync(); });
        return el;
      },
      foot() { if (!all.length) return null; sync(); return h('div', { class: 's-all-row' }, btn); },
    };
  }

  // ---------- block: schema (strom = tree, vnoreni = nested sets, diagram = boxes on a grid with arrows) ----------
  // arrow label → lines of at most maxW px (an explicit \n also breaks), measured in the page font
  let measureCtx = null;
  function textW(t) {
    if (measureCtx === null) { try { measureCtx = document.createElement('canvas').getContext('2d') || false; } catch (e) { measureCtx = false; } }
    if (!measureCtx) return t.length * 6.6;
    measureCtx.font = '650 11.5px ' + (getComputedStyle(document.body).fontFamily || 'sans-serif');
    return Math.max(measureCtx.measureText(t).width, t.length * 5.6);
  }
  function wrapLabel(label, maxW) {
    const lines = [];
    for (const part of String(label).split('\n')) {
      let cur = '';
      for (const word of part.split(/\s+/).filter(Boolean)) {
        const next = cur ? cur + ' ' + word : word;
        if (cur && textW(next) > maxW) { lines.push(cur); cur = word; } else cur = next;
      }
      if (cur) lines.push(cur);
    }
    // + the 4 px halo drawn around the letters
    return { lines, w: Math.ceil(Math.max(...lines.map(textW))) + 8 };
  }

  // a tree is drawn sideways only while all its branches fit the width (phone, tablet held upright, narrow column);
  // otherwise it becomes an indented list. Measured on every resize, so turning a tablet switches the layout.
  function fitTree(el) {
    const fit = () => {
      if (!el.isConnected || !el.clientWidth) return;
      // measured with every explanation open, so a tap never flips the layout
      el.classList.remove('s-vert'); el.classList.add('s-measure');
      const wide = el.scrollWidth > el.clientWidth + 1;
      el.classList.remove('s-measure'); if (wide) el.classList.add('s-vert');
    };
    if (window.ResizeObserver) { let w = -1; new ResizeObserver(() => { if (el.clientWidth !== w) { w = el.clientWidth; fit(); } }).observe(el); }
    else { el.classList.add('s-vert'); }
  }

  function schema(b, h, md) {
    const inl = (s) => arrows(md(s).replace(/^<p>|<\/p>$/g, ''));
    let body = null;
    const T = b.tap ? taps(h) : null;
    if (b.kind === 'strom') {
      const box = (n, lvl) => {
        const cls = 's-node' + (lvl ? '' : ' s-root') + (n.hi ? ' s-hi' : ''), lab = h('b', { html: inl(n.label) }), txt = n.md ? h('span', { html: inl(n.md) }) : null;
        return T && lvl && txt ? T.add(cls, lab, txt, true) : h('div', { class: cls }, lab, txt);
      };
      const node = (n, lvl) => h('li', null, box(n, lvl),
        n.children && n.children.length ? h('ul', null, n.children.map((c) => node(c, lvl + 1))) : null);
      body = h('div', { class: 's-tree' }, h('ul', null, node(b.root || {}, 0)));
      fitTree(body);
    } else if (b.kind === 'vnoreni') {
      // items from the innermost (smallest) set to the outermost
      let inner = null;
      (b.items || []).forEach((it, k) => { inner = h('div', { class: 's-set s-l' + Math.min(k, 4) }, T && it.md ? T.add('s-set-h', h('b', { html: inl(it.label) }), h('span', { html: inl(it.md) }), true) : h('div', { class: 's-set-h' }, h('b', { html: inl(it.label) }), it.md ? h('span', { html: inl(it.md) }) : null), inner); });
      body = h('div', { class: 's-nest' }, inner);
    } else {
      const BW = 132, BH = 50, LH = 14, id = ++uid, list = b.nodes || [], nodes = {};
      const cols = Math.max(1, ...list.map((n) => n.col + 1)), rows = Math.max(1, ...list.map((n) => n.row + 1));
      for (const n of list) nodes[n.id] = { ...n };
      const edges = (b.edges || []).filter((e) => nodes[e.from] && nodes[e.to]).map((e) => ({ ...e, L: e.label ? wrapLabel(e.label, 112) : null }));
      // two arrows between the same boxes would lie on top of each other: each bends to its own side
      for (const e of edges) if (edges.some((f) => f !== e && f.from === e.to && f.to === e.from)) e.bend = Math.sign(e.bend || 1) * Math.max(Math.abs(e.bend || 0), 28);
      // the gap between boxes grows until the labels of arrows across it fit
      let CW = 180, CH = 112;
      for (const e of edges) {
        if (!e.L) continue;
        const A = nodes[e.from], B = nodes[e.to], dc = Math.abs(A.col - B.col), dr = Math.abs(A.row - B.row);
        if (A.row === B.row && dc) CW = Math.max(CW, (BW + e.L.w + 10) / dc);
        if (A.col === B.col && dr) CH = Math.max(CH, (BH + e.L.lines.length * LH + 14) / dr);
      }
      CW = Math.ceil(Math.min(CW, 270)); CH = Math.ceil(Math.min(CH, 160));
      for (const n of Object.values(nodes)) { n.cx = n.col * CW + CW / 2; n.cy = n.row * CH + CH / 2; }
      const clipTo = (n, tx, ty) => { const dx = tx - n.cx, dy = ty - n.cy; const k = Math.min(Math.abs((BW / 2 + 4) / (dx || 1e-9)), Math.abs((BH / 2 + 4) / (dy || 1e-9))); return [n.cx + dx * k, n.cy + dy * k]; };
      const boxes = Object.values(nodes).map((n) => ({ x: n.cx - BW / 2 - 3, y: n.cy - BH / 2 - 3, w: BW + 6, h: BH + 6 }));
      const placed = [], overlap = (a, c) => Math.max(0, Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x)) * Math.max(0, Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y));
      let s = `<defs><marker id="sa${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" class="g-ahead"/></marker></defs>`, labels = '';
      for (const e of edges) {
        const A = nodes[e.from], B = nodes[e.to];
        const bend = e.bend || 0, mx = (A.cx + B.cx) / 2, my = (A.cy + B.cy) / 2, L = Math.hypot(B.cx - A.cx, B.cy - A.cy) || 1, nx = -(B.cy - A.cy) / L, ny = (B.cx - A.cx) / L;
        const qx = mx + nx * bend, qy = my + ny * bend, p = clipTo(A, qx, qy), q = clipTo(B, qx, qy);
        const at = (t) => [(1 - t) * (1 - t) * p[0] + 2 * t * (1 - t) * qx + t * t * q[0], (1 - t) * (1 - t) * p[1] + 2 * t * (1 - t) * qy + t * t * q[1]];
        Object.assign(e, { nx, ny, at, pts: Array.from({ length: 25 }, (_, k) => at(k / 24)) });
        s += `<path class="s-edge ${colorOf(e.color || 5)}" d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}Q${qx.toFixed(1)} ${qy.toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}" ${e.dash ? 'stroke-dasharray="5 4"' : ''} marker-end="url(#sa${id})"/>`;
      }
      // a label may cross its own arrow (the halo keeps it readable), but not another arrow, a box or another label
      const clash = (r, own) => [...boxes, ...placed].reduce((sum, o) => sum + overlap(r, o), 0)
        + 40 * edges.reduce((n, f) => n + (f === own ? 0 : f.pts.filter(([x, y]) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h).length), 0);
      for (const e of edges) {
        if (!e.L) continue;
        // the label goes on the first free spot along the arrow (the middle first; outside the bend when it is bent)
        const { nx, ny, at } = e, bend = e.bend || 0, w = e.L.w, hh = e.L.lines.length * LH + 2, sg = Math.sign(bend) || 1;
        // E = the label just beside its own line instead of across it
        const E = (Math.abs(nx) * w + Math.abs(ny) * hh) / 2 + 5;
        const offs = bend ? [13, 24, 36, E, 0, -13].map((o) => o * sg) : [0, 13, -13, 24, -24, E, -E];
        let best = null;
        for (const t of [0.5, 0.4, 0.6, 0.3, 0.7, 0.22, 0.78]) {
          for (const o of offs) {
            const c = at(t), r = { x: c[0] + nx * o - w / 2, y: c[1] + ny * o - hh / 2, w, h: hh }, k = clash(r, e);
            if (!best || k < best.k) best = { r, k };
            if (!k) break;
          }
          if (!best.k) break;
        }
        placed.push(best.r);
        const lx = best.r.x + w / 2, ly = best.r.y + hh / 2, n = e.L.lines.length;
        labels += e.L.lines.map((t, k) => `<text class="s-el ${colorOf(e.color || 5)}" x="${lx.toFixed(1)}" y="${(ly + 4 + (k - (n - 1) / 2) * LH).toFixed(1)}" text-anchor="middle">${esc(t)}</text>`).join('');
      }
      s += labels;
      // the picture is as big as the boxes plus any label pushed past them
      let x0 = 0, y0 = 0, x1 = cols * CW, y1 = rows * CH;
      for (const r of placed) { x0 = Math.min(x0, r.x - 4); y0 = Math.min(y0, r.y - 4); x1 = Math.max(x1, r.x + r.w + 4); y1 = Math.max(y1, r.y + r.h + 4); }
      const VW = Math.ceil(x1 - x0), VH = Math.ceil(y1 - y0);
      for (const n of Object.values(nodes)) {
        const lines = String(n.label).split('\n');
        s += `<g class="s-box ${n.hi ? 's-hi' : ''}"><rect x="${n.cx - BW / 2}" y="${n.cy - BH / 2}" width="${BW}" height="${BH}" rx="12"/>` + lines.map((t, k) => `<text x="${n.cx}" y="${(n.cy + 5 + (k - (lines.length - 1) / 2) * 15).toFixed(1)}" text-anchor="middle">${esc(t)}</text>`).join('') + '</g>';
      }
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', `${Math.floor(x0)} ${Math.floor(y0)} ${VW} ${VH}`); svg.setAttribute('class', 'g-svg s-diag'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', b.title || 'Schéma');
      svg.style.maxWidth = VW * 1.25 + 'px';
      // below ~70 % of its size the box text gets unreadably small: a wide diagram scrolls sideways on a phone instead
      svg.style.minWidth = Math.round(VW * 0.68) + 'px';
      svg.innerHTML = s;
      body = h('div', { class: 'g-box s-scroll' }, svg);
      if (cols >= 3) body = [body, h('p', { class: 's-swipe', 'aria-hidden': 'true' }, '↔ Schéma posuneš prstem do strany.')];
    }
    return h('figure', { class: 'blk-graf blk-schema' }, b.title ? h('h4', null, b.title) : null, b.md ? h('div', { class: 'blk-text', html: md(b.md) }) : null, body, T ? T.foot() : null, b.note ? h('figcaption', { class: 'g-note', html: inl(b.note) }) : null);
  }

  // ---------- shared: tap a part of a picture → its explanation below ----------
  const inlOf = (md) => (s) => arrows(md(s).replace(/^<p>|<\/p>$/g, ''));
  function detail(h, md, hint) {
    const inl = inlOf(md), idle = () => h('span', { class: 'd-hint' }, hint);
    const panel = h('div', { class: 'd-panel', 'aria-live': 'polite' }, idle());
    let cur = null;
    return {
      panel,
      pick(btn, it) {
        if (cur) cur.setAttribute('aria-pressed', 'false');
        if (cur === btn) { cur = null; panel.replaceChildren(idle()); return; }
        cur = btn; btn.setAttribute('aria-pressed', 'true');
        panel.replaceChildren(...[h('b', { html: inl(it.label) }), it.md ? h('div', { html: md(it.md) }) : null].filter(Boolean));
      },
    };
  }
  // a part is a button only when it has something to explain
  function part(h, D, cls, it, kids, style) {
    if (!D || !it.md) return h('div', { class: cls, style }, kids);
    const btn = h('button', { type: 'button', class: cls + ' d-tap', style, 'aria-pressed': 'false', onclick: () => D.pick(btn, it) }, kids);
    return btn;
  }
  const head = (b, h, md) => [b.title ? h('h4', null, b.title) : null, b.md ? h('div', { class: 'blk-text', html: md(b.md) }) : null];
  const foot = (b, h, md) => (b.note ? h('figcaption', { class: 'g-note', html: inlOf(md)(b.note) }) : null);

  // ---------- block: kvadrant (2×2 or bigger matrix with axes: BCG, Ansoff, SWOT, …) ----------
  function kvadrant(b, h, md) {
    const inl = inlOf(md), cols = b.cols || 2, cells = b.cells || [];
    const D = cells.some((c) => c.md) ? detail(h, md, b.hint || 'Klepni na pole matice.') : null;
    const grid = h('div', { class: 'q-grid' + (b.x || cols < 3 ? '' : ' q-free'), style:`grid-template-columns:repeat(${cols},minmax(0,1fr))` },
      cells.map((c) => part(h, D, 'q-cell' + (c.hi ? ' q-hi' : '') + (c.color ? ' q-c' + c.color : ''), c, [h('b', { html: inl(c.label) }), c.sub ? h('span', { html: inl(c.sub) }) : null])));
    const x = b.x, y = b.y;
    // the y axis name sits above the grid (a rotated one would collide with the end labels in a low grid)
    const yName = y ? h('div', { class: 'q-yl' }, '↑ ' + (y.label || '')) : null;
    const yAx = y ? h('div', { class: 'q-y', 'aria-hidden': 'true' }, h('i', null, y.to || ''), h('i', null, y.from || '')) : null;
    const xAx = x ? h('div', { class: 'q-x', 'aria-hidden': 'true' }, h('i', null, x.from || ''), h('b', null, (x.label || '') + ' →'), h('i', null, x.to || '')) : null;
    const wrap = h('div', { class: 'q-wrap' + (yAx ? '' : ' q-noy') }, yAx ? h('span') : null, yName, yAx, grid, yAx ? h('span') : null, xAx);
    return h('figure', { class: 'blk-graf blk-kvadrant' }, ...head(b, h, md), wrap, D ? D.panel : null, foot(b, h, md));
  }

  // ---------- block: pyramida (levels from the top down: Maslow, Carroll, levels of management) ----------
  function pyramida(b, h, md) {
    const inl = inlOf(md), L = b.levels || [], n = L.length, inv = !!b.inverted, step = n > 1 ? 62 / (n - 1) : 0;
    const D = L.some((x) => x.md) ? detail(h, md, b.hint || 'Klepni na patro pyramidy.') : null;
    // the narrowest level is 38 % wide on a wide screen and 64 % on a phone (so its words still fit); CSS picks the set
    const shape = (r, min) => {
      const st = n > 1 ? (100 - min) / (n - 1) : 0, w = min + st * r, cut = ((st / 2) / w) * 100;
      const poly = inv ? `0 0,100% 0,${(100 - cut).toFixed(1)}% 100%,${cut.toFixed(1)}% 100%` : `${cut.toFixed(1)}% 0,${(100 - cut).toFixed(1)}% 0,100% 100%,0 100%`;
      return { w: w.toFixed(1) + '%', clip: `polygon(${poly})`, pad: `calc(${(st / 2).toFixed(1)}% + 10px)` };
    };
    const rows = L.map((it, k) => {
      const r = inv ? n - 1 - k : k, d = shape(r, 38), m = shape(r, 64);
      return part(h, D, 'p-lvl' + (it.hi ? ' p-hi' : ''), it, [h('b', { html: inl(it.label) }), it.sub ? h('span', { html: inl(it.sub) }) : null],
        `--wd:${d.w};--cd:${d.clip};--pd:${d.pad};--wm:${m.w};--cm:${m.clip};--pm:${m.pad};--k:${n > 1 ? (r / (n - 1)).toFixed(2) : 1}`);
    });
    return h('figure', { class: 'blk-graf blk-pyr' }, ...head(b, h, md), h('div', { class: 'p-stack' }, rows), D ? D.panel : null, foot(b, h, md));
  }

  // ---------- block: cyklus (steps that repeat in a circle: PDCA, management functions) ----------
  function cyklus(b, h, md) {
    const inl = inlOf(md), items = b.items || [], n = items.length, id = ++uid;
    const D = items.some((x) => x.md) ? detail(h, md, b.hint || 'Klepni na krok cyklu.') : null;
    const VH = 84, cx = 50, cy = 42, rx = 33, ry = 30, bw = n <= 4 ? 34 : n === 5 ? 30 : 27, bh = 15;
    const at = (t) => [cx + rx * Math.cos(t), cy + ry * Math.sin(t)], ang = (k) => -Math.PI / 2 + (2 * Math.PI * k) / n;
    const C = items.map((_, k) => at(ang(k)));
    const inside = (p, c) => Math.abs(p[0] - c[0]) < bw / 2 + 1.5 && Math.abs(p[1] - c[1]) < bh / 2 + 1.5;
    let s = `<defs><marker id="ca${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" class="g-ahead"/></marker></defs>`;
    for (let k = 0; k < n; k++) {
      const a = C[k], z = C[(k + 1) % n], t0 = ang(k), t1 = ang(k + 1), P = [];
      for (let j = 0; j <= 60; j++) { const p = at(t0 + ((t1 - t0) * j) / 60); if (!inside(p, a) && !inside(p, z)) P.push(p); }
      if (P.length > 2) s += `<path class="c-arc" d="${P.map((p, j) => (j ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('')}" marker-end="url(#ca${id})"/>`;
    }
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 100 ${VH}`); svg.setAttribute('class', 'c-svg'); svg.setAttribute('aria-hidden', 'true'); svg.innerHTML = s;
    const boxes = items.map((it, k) => part(h, D, 'c-box' + (it.hi ? ' c-hi' : ''), it, [h('em', null, String(k + 1)), h('b', { html: inl(it.label) })],
      `left:${C[k][0].toFixed(2)}%;top:${((C[k][1] / VH) * 100).toFixed(2)}%;width:${bw}%`));
    const ring = h('div', { class: 'c-ring' + (n >= 5 ? ' c-many' : ''), style: `aspect-ratio:100/${VH}`, role: 'group', 'aria-label': (b.title || 'Cyklus') + ', ' + n + ' kroků, poslední navazuje na první' },
      svg, b.center ? h('div', { class: 'c-center', html: inl(b.center) }) : null, boxes, h('div', { class: 'c-again', 'aria-hidden': 'true' }, '↺ a znovu od kroku 1'));
    return h('figure', { class: 'blk-graf blk-cyklus' }, ...head(b, h, md), ring, D ? D.panel : null, foot(b, h, md));
  }

  // ---------- block: osa (timeline: history of schools of thought, stages that follow each other) ----------
  function osa(b, h, md) {
    const inl = inlOf(md), T = b.tap ? taps(h) : null;
    const item = (it) => { const lab = h('b', { html: inl(it.label) }), txt = it.md ? h('div', { class: 'o-md', html: md(it.md) }) : null; return T && txt ? [T.add('o-tap', lab, txt, false), txt] : [lab, txt]; };
    return h('figure', { class: 'blk-graf blk-osa' }, ...head(b, h, md),
      h('ol', { class: 'o-list' }, (b.items || []).map((it) => h('li', { class: it.hi ? 'o-hi' : null },
        it.when ? h('span', { class: 'o-when' }, it.when) : null, item(it)))), T ? T.foot() : null,
      foot(b, h, md));
  }

  window.KurzGrafy = { graf, kalkulacka, matice, retez, schema, kvadrant, pyramida, cyklus, osa, _evalExpr: evalExpr, _intersect: intersect, _sample: sample };
})();
