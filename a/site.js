(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- the ribbon ----------
   One ribbon runs down the whole page. Every section holds its own piece, so the text always sits above it and the pictures below.
   A stop is [x, y] in fractions of the section, or ['.selector', x, y] in fractions of an element inside it.
   'R' and 'L' are the empty margins. d = wide screens, m = phones. The last number of `out` is where it leaves the section. */
const ROUTES = {
  hero:    { d: { stops: [], out: .93 }, m: { stops: [['.hero-t', 'R', .3], ['.hero-t', 'R', .75]], out: 'R' } },
  intro:   { d: { stops: [['.p1', .94, .16], ['.p1', .9, .5], ['.p1', .16, .76], ['.p1', .72, .97]], out: 'R' }, m: { stops: [['.t', 'R', .4], ['.p1', .93, .2], ['.p1', .8, .5], ['.p1', .12, .72]], out: 'R' } },
  sessions:{ d: { stops: [['R', .3], ['.p1', .8, .25], ['.p1', .14, .6], ['.p1', .72, .97], [.44, .915]], out: 'L' }, m: { stops: [['.t', 'R', .4], ['.t', 'R', .93], ['.p1', .3, .55], ['.p1', .7, 1.08]], out: 'L' } },
  shops:   { d: { stops: [['.p1', .12, .2], ['.p1', .72, .42], ['.p1', .2, .84], ['L', .88]], out: .245 }, m: { stops: [['.p1', .1, .14], ['.p1', .8, .4], ['.p1', .16, .8], ['.t', 'L', .3], ['.t', 'L', .8]], out: 'L' } },
  stage:   { d: { stops: [['.a', .93, .45], ['.a', .36, .9], ['.b', .3, .86], ['.b', .94, .66], ['.c', .55, .93], ['R', .84]], out: 'R' }, m: { stops: [['.b', .3, .3], ['.b', .1, .7], ['.b', .85, .95], ['.c', .8, .55], ['.wrap', 'R', .3]], out: 'R' } },
  honey:   { d: { stops: [['.a', .9, .3], ['.a', .3, .78], ['.b', .5, .45], ['.c', .5, .85]], out: .86 }, m: { stops: [['.t', 'R', .5], ['.a', .86, .3], ['.a', .2, .7], ['.c', .55, .7]], out: 'R' } },
  quote:   { loop: true, d: { stops: [[.8, .2], [.79, .44], [.91, .54], [.93, .38], [.81, .33], [.79, .6]], out: .93 }, m: { stops: [[.62, .1], [.24, .2], [.4, .29], [.6, .2], ['R', .4]], out: 'R' } },
  about:   { d: { stops: [['.t', 'R', .5]], out: .8 }, m: { stops: [['.p1', .96, .6], ['.t', 'R', .3], ['.t', 'R', .85]], out: 'R' } },
  book:    { d: { stops: [], end: '.thread i' }, m: { stops: [['.lead', 'R', .8]], end: '.thread i' } },
  phead:   { from: [.985, 0], d: { stops: [['.p1', .86, .12], ['.p1', .2, .3], ['.p1', .9, .55]], out: 'R' }, m: { stops: [['.t', 'R', .5], ['.p1', .9, .1], ['.p1', .16, .3], ['.p1', .92, .6]], out: 'R' } },
  themes:  { d: { stops: [['R', .74], [.6, .93]], out: 'L' }, m: { stops: [['R', .6]], out: 'R' } },
  host:    { d: { stops: [['.p1', .2, .2], ['.p1', .8, .45], ['.p1', .14, .85], ['L', .93]], out: 'L' }, m: { stops: [['.p1', .9, .16], ['.p1', .24, .5], ['.p1', .5, .97], ['.t', 'R', .12], ['.t', 'R', .7]], out: 'R' } },
  bio:     { d: { stops: [['L', .72], [.22, .94]], out: .5 }, m: { stops: [['R', .5]], out: 'R' } },
  wtop:    { from: [.985, 0], d: { stops: [], out: 'R' }, m: { stops: [], out: 'R' } },
  dance:   { d: { stops: [['.gal', 1.03, .1], ['.gal', .82, .6], ['.gal', .6, .82], ['.gal', .3, .97]], out: 'L' }, m: { stops: [['R', .5]], out: 'R' } },
  river:   { d: { stops: [['L', .5]], out: 'L' }, m: { stops: [['R', .5]], out: 'R' } },
  trees:   { d: { stops: [['L', .5]], out: 'L' }, m: { stops: [['R', .5]], out: 'R' } },
  honeyg:  { d: { stops: [['L', .6]], out: 'L' }, m: { stops: [['R', .5]], out: 'R' } },
  films:   { d: { stops: [['L', .66], [.24, .92]], out: .5 }, m: { stops: [['R', .5]], out: 'R' } },
};
const svgs = $$('.ribbon[data-rb]'), small = matchMedia('(max-width:800px)');
let parts = [], tip = 0, amp = 0, vel = 0, last = scrollY, raf = 0;

function measure() {
  const m = small.matches, W = m ? 9 : 17; let px = null, len = $('.hero-ph') ? 344 : 0, w0 = null, grow = 1; const start = len; parts = [];
  for (const svg of svgs) {
    const R = ROUTES[svg.dataset.rb], r = R[m ? 'm' : 'd'], sec = svg.parentNode, B = sec.getBoundingClientRect(), w = B.width, h = B.height, top = B.top + scrollY;
    const wp = $('.wrap,.hero-t', sec), gut = Math.max(9, parseFloat(getComputedStyle(wp).paddingLeft) * (m ? .36 : .4) + (w > 1600 ? (w - 1600) / 2 : 0));
    const X = (v, box) => v === 'R' ? w - gut : v === 'L' ? gut : box ? box.left - B.left + v * box.width : v * w;
    const spot = s => { if (typeof s[0] === 'string' && s[0] !== 'R' && s[0] !== 'L') { const b = $(s[0], sec).getBoundingClientRect(); return [X(s[1], b), b.top - B.top + s[2] * b.height]; } return [X(s[0]), s[1] * h]; };
    let pts = [];
    const ph = $('.hero-ph img', sec);
    if (ph) { // start exactly where the ribbon in the photograph leaves the picture
      const b = ph.getBoundingClientRect(), iw = +ph.getAttribute('width'), ih = +ph.getAttribute('height'), k = Math.max(b.width / iw, b.height / ih), nw = iw * k, nh = ih * k;
      const x = f => b.right - B.left - (1 - f) * nw, y = f => b.bottom - B.top - (1 - f) * nh; pts = [[x(.8925), y(.935)], [x(.8862), y(1)]]; w0 = nw * .0205; grow = nh * .065;
    } else pts = [[px ?? X(R.from[0]), 0]];
    pts.push(...r.stops.map(spot));
    if (r.end) { const b = $(r.end, sec).getBoundingClientRect(), ex = b.left - B.left + b.width / 2, ey = b.top - B.top; if (!m) pts.push([(pts[0][0] + ex) / 2, ey * .42]); pts.push([ex, ey]); }
    else if (!(ph && !m)) pts.push([X(r.out), h]); else px = pts[1][0];
    if (!(ph && !m)) px = pts.at(-1)[0];
    // smooth curve through the stops, vertical where it crosses into the next section
    const n = pts.length, d = i => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)], o = pts[i]; if (i === 0 && ph) return [(q[0] - p[0]), (q[1] - p[1])]; if (i === 0 || i === n - 1) { const e = Math.abs((i ? o[1] - p[1] : q[1] - o[1])); return [0, Math.max(210, e * .9)]; } if (R.loop) return [(q[0] - p[0]) * .5, (q[1] - p[1]) * .5]; return [0, 1].map(c => (p[c] - o[c]) * (q[c] - o[c]) >= 0 ? 0 : (q[c] - p[c]) * .55); };
    const S = []; let L = len, y = -1e9;
    for (let i = 0; i < n - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], u = d(i), v = d(i + 1), k = Math.min(900, Math.max(6, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9) || 6));
      for (let j = i ? 1 : 0; j <= k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t, f = c => (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * u[c] + (-2 * t3 + 3 * t2) * b[c] + (t3 - t2) * v[c]; const x = f(0), yy = f(1), q = S.at(-1); if (q) L += Math.hypot(x - q.x, yy - q.y); y = Math.max(y, yy); S.push({ x, y: yy, L, my: y }); } }
    len = L;
    parts.push({ svg, top, h, S, W, w0, grow, start, first: !!ph, end: !!r.end, drawn: -1 });
  }
  svgs.forEach((s, i) => { if (!s.firstChild) s.innerHTML = '<path class="r-s"/><path class="r-b"/><path class="r-f"/>'; });
}
const turn = L => Math.cos(L / 150 + 1.1 * Math.sin(L / 390));   // how much of its face the ribbon shows
function draw(p) {
  const n = p.S.findIndex(s => s.my + p.top > tip), S = n < 0 ? p.S : p.S.slice(0, n), A = calm ? 0 : amp;
  const out = { f: '', b: '' }; let side = [], other = [], face = null; const all = [[], []];
  const flush = () => { if (side.length > 1) out[face] += 'M' + side.join('L') + 'L' + other.reverse().join('L') + 'Z'; side = []; other = []; };
  for (let i = 0; i < S.length; i++) { const s = S[i], q = S[Math.min(S.length - 1, i + 1)], o = S[Math.max(0, i - 1)]; let tx = q.x - o.x, ty = q.y - o.y; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    let c = turn(s.L), hw = p.W / 2 * Math.max(.16, Math.abs(c)), f = c > 0 ? 'f' : 'b';
    if (p.w0) { const e = s.L - p.start, t = Math.min(1, e / 175); hw = (p.w0 / 2 * (1 - t) + hw * t) * Math.min(1, .45 + .55 * e / p.grow); }
    const g = s.y + p.top, dx = A * Math.sin(g / 120 + amp * .05) * (p.first ? Math.min(1, i / 14) : 1) * (p.end ? Math.min(1, (p.S.length - i) / 20) : 1);
    const a = (s.x + dx - ty * hw).toFixed(1) + ' ' + (s.y + tx * hw).toFixed(1), b = (s.x + dx + ty * hw).toFixed(1) + ' ' + (s.y - tx * hw).toFixed(1);
    if (face && f !== face) { side.push(a); other.push(b); flush(); } face = f; side.push(a); other.push(b); all[0].push((s.x + dx - ty * hw + 3).toFixed(1) + ' ' + (s.y + tx * hw + 5).toFixed(1)); all[1].push((s.x + dx + ty * hw + 3).toFixed(1) + ' ' + (s.y - tx * hw + 5).toFixed(1)); }
  flush();
  const [sh, bk, fr] = p.svg.children; bk.setAttribute('d', out.b); fr.setAttribute('d', out.f); sh.setAttribute('d', all[0].length > 1 ? 'M' + all[0].join('L') + 'L' + all[1].reverse().join('L') + 'Z' : '');
  p.drawn = S.length;
}
/* ---------- the end of the ribbon ----------
   It slips behind the letter, comes out through a slit in the paper and ends loose across the top of the sheet. The end is free, so it stirs a little when the page moves. */
const flap = $('.thread'); let loose = 0, since = 0, slitAt = 1e9;
function tail() {
  const w = flap.clientWidth, h = flap.clientHeight, W = small.matches ? 10 : 17, B = [[.52, .3], [.48, .78], [.4, .86], [.31, .5], [.22, .14], [.16, .12], [.08, .6]].map(p => [p[0] * w, p[1] * h]), S = []; let L = 0;
  slitAt = $('i', flap).getBoundingClientRect().top + scrollY;
  for (let s = 0; s < 2; s++) for (let j = s ? 1 : 0; j <= 50; j++) { const t = j / 50, u = 1 - t, [x, y] = [0, 1].map(c => u * u * u * B[s * 3][c] + 3 * u * u * t * B[s * 3 + 1][c] + 3 * u * t * t * B[s * 3 + 2][c] + t * t * t * B[s * 3 + 3][c]), q = S.at(-1); if (q) L += Math.hypot(x - q[0], y - q[1]); S.push([x, y, L]); }
  const n = Math.round((calm ? 1 : 1 - (1 - loose) ** 3) * (S.length - 1)), o = { f: '', b: '' }, sh = [[], []], A = calm ? 0 : amp, at = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1); let a = [], b = [], face = null;
  const flush = () => { if (a.length > 1) o[face] += 'M' + a.join('L') + 'L' + b.reverse().join('L') + 'Z'; a = []; b = []; };
  for (let i = 0; n > 1 && i <= n; i++) { const p = S[i], q = S[Math.min(100, i + 1)], r = S[Math.max(0, i - 1)], l = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1, x = (q[0] - r[0]) / l, y = (q[1] - r[1]) / l, t = p[2] / L, c = Math.cos(t * 4.15 - .1), k = W / 2 * Math.max(.17, Math.abs(c)), f = c > 0 ? 'f' : 'b', dy = A * .7 * t * t * Math.sin(t * 5 + 1), cut = i === n ? W * .8 : 0;
    const e = [p[0] - y * k + x * cut, p[1] + dy + x * k + y * cut], g = [p[0] + y * k, p[1] + dy - x * k]; if (face && f !== face) { a.push(at(e)); b.push(at(g)); flush(); } face = f; a.push(at(e)); b.push(at(g)); sh[0].push(at([e[0] + 2, e[1] + 4])); sh[1].push(at([g[0] + 2, g[1] + 4])); }
  flush(); const [sl, sd, bk, fr] = $('svg', flap).children, z = W * .9;
  sl.setAttribute('d', `M${-z} 0Q0 ${-W * .2} ${z} 0Q0 ${W * .16} ${-z} 0Z`); sl.setAttribute('transform', `translate(${at(S[0])}) rotate(30)`); bk.setAttribute('d', o.b); fr.setAttribute('d', o.f); sd.setAttribute('d', sh[0].length ? 'M' + sh[0].join('L') + 'L' + sh[1].reverse().join('L') + 'Z' : '');
}
const goal = () => { const max = document.documentElement.scrollHeight - innerHeight; return calm ? 1e9 : scrollY + innerHeight * (.72 + .3 * Math.min(1, scrollY / Math.max(1, max))); };
function frame(now) {
  raf = 0; const g = goal(), was = tip; if (g > tip) tip += Math.max(1, (g - tip) * .13); if (g > tip + 3 * innerHeight) tip = g - innerHeight;
  vel += -amp * .055; vel *= .93; amp += vel; if (Math.abs(amp) < .06 && Math.abs(vel) < .06) amp = vel = 0;
  const a = scrollY - 120, b = scrollY + innerHeight + 120;
  for (const p of parts) if (p.top < b && p.top + p.h > a) draw(p); else if (p.top + p.h <= a && p.drawn < p.S.length) draw(p);
  let out = false; if (flap) { if (tip >= slitAt && loose < 1) { since ||= now; loose = Math.min(1, (now - since) / 1100); out = loose < 1; } if (slitAt < b && slitAt > a - 200) tail(); }
  if (tip < g - 1 || amp || vel || out) raf = requestAnimationFrame(frame);
}
const kick = () => { raf ||= requestAnimationFrame(frame); };
function relay() { measure(); if (flap) tail(); for (const p of parts) if (p.drawn < 0) draw(p); kick(); }
if (svgs.length) {
  addEventListener('scroll', () => { const d = scrollY - last; last = scrollY; if (!calm) vel = Math.max(-3.2, Math.min(3.2, vel + d * .012)); kick(); }, { passive: true });
  let t; const later = () => { clearTimeout(t); t = setTimeout(relay, 90); };
  new ResizeObserver(later).observe(document.body); addEventListener('load', relay); document.fonts?.ready.then(relay); const h = $('.hero-ph img'); h && !h.complete && h.addEventListener('load', relay); relay();
}

/* ---------- notes for Sarah ---------- */
const nb = $('.notes'), setNotes = on => { document.body.classList.toggle('noting', on); $$('.note').forEach(n => { n.hidden = !on; }); nb.textContent = on ? nb.dataset.off : nb.dataset.on; nb.setAttribute('aria-pressed', on); };
if (nb) { let on = new URLSearchParams(location.search).has('notes'); if (on) setNotes(true); nb.addEventListener('click', () => { on = !on; setNotes(on); }); }

/* ---------- the letter ---------- */
const form = $('.letter');
if (form) {
  const F = form.elements, kind = () => form.querySelector('[name=kind]:checked').value, show = () => $$('[data-k]', form).forEach(e => { e.hidden = e.dataset.k !== kind(); });
  form.addEventListener('change', e => { if (e.target.name === 'kind') show(); }); show();
  form.addEventListener('input', e => e.target.classList.remove('bad'));
  $$('a[href="#book"].tag').forEach(a => a.addEventListener('click', () => { const k = document.body.classList.contains('workshops') ? 'workshop' : 'session'; form.querySelector(`[name=kind][value=${k}]`).checked = true; show(); }));
  const text = () => $$('.body > p', form).filter(p => !p.hidden).map(p => { let s = ''; (function walk(n) { for (const c of n.childNodes) { if (c.nodeType === 3) s += c.data; else if (c.hidden) continue; else if (c.matches('input,select,textarea')) s += c.value.trim() || (c.name === 'more' ? '' : c.placeholder); else walk(c); } })(p); return s.replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1').trim(); }).filter(Boolean).join('\n\n');
  form.addEventListener('submit', async e => {
    e.preventDefault(); const st = $('.status', form), bad = [F.name, F.contact].filter(i => !i.value.trim()); st.textContent = '';
    if (bad.length) { bad.forEach(i => i.classList.add('bad')); st.textContent = form.dataset.need; bad[0].focus(); return; }
    const msg = text(), ig = 'https://ig.me/m/' + form.dataset.ig;
    if (form.dataset.email) { // opens their email app with the letter written, and keeps a copy for people who use webmail
      const to = form.dataset.email, subject = `${$('[name=kind]:checked + span', form).textContent} (${F.name.value.trim()})`, a = Object.assign(document.createElement('a'), { href: `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(msg.replace(/\n/g, '\r\n'))}` });
      let copied = true; try { await navigator.clipboard.writeText(msg); } catch { copied = false; }
      st.append(form.dataset[copied ? 'mailed' : 'mailedraw'] + ' ', Object.assign(document.createElement('a'), { href: 'mailto:' + to, textContent: to })); if (!copied) st.append(Object.assign(document.createElement('textarea'), { value: msg, readOnly: true }));
      form.append(a); a.click(); a.remove(); return;
    }
    const link = Object.assign(document.createElement('a'), { href: ig, target: '_blank', rel: 'noopener', textContent: form.dataset.open });
    try { await navigator.clipboard.writeText(msg); st.append(form.dataset.done + ' ', link); open(ig, '_blank', 'noopener'); }
    catch { const ta = Object.assign(document.createElement('textarea'), { value: msg, readOnly: true }); st.append(form.dataset.fail, ta, link); ta.select(); }
  });
}
$$('.copy').forEach(b => b.addEventListener('click', async () => { const p = b.closest('div').nextElementSibling, l = b.firstChild, was = l.data; try { await navigator.clipboard.writeText(p.textContent); l.data = b.dataset.copied; setTimeout(() => { l.data = was; }, 1800); } catch { getSelection().selectAllChildren(p); } }));

/* ---------- pictures at full size ---------- */
const lb = $('.lb'), shots = $$('.shot');
if (lb) { let i = 0; const im = $('img', lb), go = n => { i = (n + shots.length) % shots.length; const s = shots[i], a = $('img', s).alt; im.src = s.dataset.full; im.alt = a; $('p', lb).textContent = a; };
  shots.forEach((s, n) => s.addEventListener('click', () => { go(n); lb.showModal(); })); $('.lbn', lb).addEventListener('click', e => { const d = e.target.dataset.d; if (d === '0') lb.close(); else if (d) go(i + +d); });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); }); let x0; im.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true }); im.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 45) go(i + (d < 0 ? 1 : -1)); }); lb.addEventListener('close', () => shots[i].focus()); }
})();
