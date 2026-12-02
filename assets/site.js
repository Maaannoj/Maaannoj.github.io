/* Manoj Pawar — site behaviour */
(() => {
'use strict';

/* ---------------- basics ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = window.matchMedia('(pointer: fine)').matches;
const isSafari = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const C = window.CONFIG || {};
const P = window.PROJECTS || [];
const byId = Object.fromEntries(P.map(p => [p.id, p]));
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mail = C.email || ($('#mail-link') ? $('#mail-link').textContent.trim() : '');
// Reduced motion (for example Windows with animation effects off) only turns off smooth scrolling and parallax.
if (rm) root.classList.add('rm');

/* ---------------- toast ---------------- */
const toastEl = $('#toast'), toastT = $('#toast-t');
let toastTimer;
function toast(msg, ms = 2800) {
  toastT.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
}

/* ---------------- pixel transition canvas ---------------- */
const fx = (() => {
  const cv = $('#pxfx'), ctx = cv.getContext('2d');
  let W, H, S, cols, rows, dpr;
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    S = Math.max(24, Math.round(W / 32));
    cols = Math.ceil(W / S); rows = Math.ceil(H / S);
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  addEventListener('resize', size);
  function order(ox, oy) {
    const cx = ox == null ? W / 2 : ox, cy = oy == null ? H / 2 : oy;
    const max = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) || 1;
    const a = [];
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const d = Math.hypot(x * S + S / 2 - cx, y * S + S / 2 - cy) / max;
      a.push([x, y, d * .72 + Math.random() * .28]);
    }
    return a.sort((p, q) => p[2] - q[2]);
  }
  function run(list, dur, paint) {
    return new Promise(res => {
      const t0 = performance.now(); let i = 0;
      const step = (now) => {
        const t = Math.min(1, (now - t0) / dur);
        const lim = Math.floor(t * list.length);
        for (; i < lim; i++) paint(list[i]);
        if (t < 1) requestAnimationFrame(step); else { for (; i < list.length; i++) paint(list[i]); res(); }
      };
      requestAnimationFrame(step);
    });
  }
  return {
    fill(color) { ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); },
    cover(color, ox, oy, dur = 260) {
      ctx.fillStyle = color;
      return run(order(ox, oy), dur, ([x, y]) => ctx.fillRect(x * S, y * S, S, S));
    },
    reveal(ox, oy, dur = 340) {
      if (!dur) { ctx.clearRect(0, 0, W, H); return Promise.resolve(); }
      return run(order(ox, oy), dur, ([x, y]) => ctx.clearRect(x * S, y * S, S, S)).then(() => ctx.clearRect(0, 0, W, H));
    }
  };
})();

/* ---------------- pixel boot (SVG pixelate filter) ---------------- */
const NS = 'http://www.w3.org/2000/svg';
const defs = document.createElementNS(NS, 'svg');
defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.setAttribute('aria-hidden', 'true');
defs.style.position = 'absolute';
document.body.appendChild(defs);
let fid = 0;
function pxBoot(el, dur = 380) {
  if (!el) return;
  if (isSafari) {
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'steps(4, end)' });
    return;
  }
  const id = 'pb' + (++fid);
  const f = document.createElementNS(NS, 'filter');
  f.setAttribute('id', id); f.setAttribute('x', '0'); f.setAttribute('y', '0');
  f.setAttribute('width', '100%'); f.setAttribute('height', '100%');
  f.setAttribute('color-interpolation-filters', 'sRGB');
  const fl = document.createElementNS(NS, 'feFlood');
  fl.setAttribute('width', '1'); fl.setAttribute('height', '1');
  const c1 = document.createElementNS(NS, 'feComposite');
  const tl = document.createElementNS(NS, 'feTile'); tl.setAttribute('result', 'a');
  const c2 = document.createElementNS(NS, 'feComposite');
  c2.setAttribute('in', 'SourceGraphic'); c2.setAttribute('in2', 'a'); c2.setAttribute('operator', 'in');
  const mo = document.createElementNS(NS, 'feMorphology'); mo.setAttribute('operator', 'dilate');
  f.append(fl, c1, tl, c2, mo); defs.appendChild(f);
  const sizes = [24, 14, 8, 4, 2];
  const set = (s) => {
    const h = Math.floor(s / 2);
    fl.setAttribute('x', h); fl.setAttribute('y', h);
    c1.setAttribute('width', s); c1.setAttribute('height', s);
    mo.setAttribute('radius', Math.ceil(s / 2));
  };
  set(sizes[0]);
  el.classList.add('boot');
  el.style.filter = `url(#${id})`;
  let k = 0;
  const tick = () => {
    k++;
    if (k < sizes.length) { set(sizes[k]); setTimeout(tick, dur / sizes.length); }
    else { el.style.filter = ''; el.classList.remove('boot'); f.remove(); }
  };
  setTimeout(tick, dur / sizes.length);
}

/* ---------------- split text + block reveal ---------------- */
function split(el) {
  if (el.classList.contains('split')) return;
  const text = el.textContent.replace(/\s+/g, ' ').trim();
  const wrap = document.createElement('span');
  wrap.setAttribute('aria-hidden', 'true');
  const walk = (node, into) => {
    node.childNodes.forEach(n => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { into.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          [...part].forEach(ch => { const c = document.createElement('span'); c.className = 'ch'; c.textContent = ch; w.appendChild(c); });
          into.appendChild(w);
        });
      } else if (n.nodeType === 1) {
        const cl = n.cloneNode(false); into.appendChild(cl); walk(n, cl);
      }
    });
  };
  walk(el, wrap);
  el.textContent = '';
  el.appendChild(wrap);
  const sr = document.createElement('span'); sr.className = 'vh'; sr.textContent = text;
  el.appendChild(sr);
  el.classList.add('split');
}
function blockReveal(el) {
  if (!el) return;
  split(el);
  if (el.classList.contains('in')) return;
  el.classList.add('in');
  const chars = $$('.ch', el), n = chars.length;
  const total = Math.min(520, 160 + n * 14);
  chars.forEach(c => c.classList.add('blk'));
  chars.forEach((c, i) => {
    const t = 30 + (i / n) * total * .75 + Math.random() * total * .25;
    setTimeout(() => {
      c.classList.remove('blk');
      if (Math.random() < .14) { setTimeout(() => c.classList.add('blk'), 30); setTimeout(() => c.classList.remove('blk'), 70); }
    }, t);
  });
}
const revealIO = new IntersectionObserver((es) => es.forEach(e => {
  if (e.isIntersecting) { blockReveal(e.target); revealIO.unobserve(e.target); }
}), { threshold: .3, rootMargin: '0px 0px -6% 0px' });
function watchReveals(scope) {
  $$('[data-reveal]', scope).forEach(el => { if (el.dataset.reveal === 'hero') return; split(el); revealIO.observe(el); });
}

/* ---------------- smooth scroll ---------------- */
gsap.registerPlugin(ScrollTrigger);
// Native scrolling: instant response to wheel, trackpad and touch on every device.
const lenis = null;
const lockScroll = (on) => { root.style.overflow = on ? 'hidden' : ''; };
const scrollToY = (y, immediate) => window.scrollTo({ top: y, behavior: immediate || rm ? 'auto' : 'smooth' });
const scrollToEl = (el) => { if (!el) return; scrollToY(el.getBoundingClientRect().top + scrollY - (el.id === 'top' ? 0 : 76)); };

/* ---------------- theme ---------------- */
const isDark = () => root.getAttribute('data-theme') === 'dark' || (!root.getAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches);
function setTheme(t) { root.setAttribute('data-theme', t); try { localStorage.setItem('mp-theme', t); } catch (e) { } syncColors(); }
const cssv = (n) => getComputedStyle(root).getPropertyValue(n).trim();
const PALS = {"blue": {"c": "#1d2bd6", "a": "#ffd43b", "light": "#f3f4f8", "dark": "#060820"}, "black": {"c": "#0e0e0e", "a": "#ffd43b", "light": "#f4f4f1", "dark": "#050505"}, "red": {"c": "#d7192e", "a": "#ffe7c4", "light": "#f8f3f1", "dark": "#120507"}, "green": {"c": "#0d7a3e", "a": "#c8ff3d", "light": "#f1f5f0", "dark": "#03120a"}, "purple": {"c": "#6a2bd9", "a": "#ff8ad8", "light": "#f5f2fb", "dark": "#0c0620"}, "orange": {"c": "#ec5a13", "a": "#fff0a8", "light": "#faf4ef", "dark": "#140804"}, "pink": {"c": "#e3207f", "a": "#ffd43b", "light": "#fbf2f6", "dark": "#160511"}};
const pal = () => root.getAttribute('data-pal') || 'blue';
const COL = { y: '#ffd43b', t: '#6f7cff' };
function syncColors() {
  COL.y = cssv('--yellow') || COL.y; COL.t = cssv('--trail') || COL.t;
  const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.setAttribute('content', cssv('--hero') || '#d7192e');
  $$('#pal-pop [data-pal]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pal === pal())));
}
function setPal(k) {
  if (k === 'blue') root.removeAttribute('data-pal'); else root.setAttribute('data-pal', k);
  try { localStorage.setItem('mp-pal', k); } catch (e) { }
  syncColors();
}
const palBox = $('#pal'), palBtn = $('#pal-btn');
const palOpen = (on) => { palBox.classList.toggle('open', on); palBtn.setAttribute('aria-expanded', String(on)); };
palBtn.addEventListener('click', (e) => { e.stopPropagation(); palOpen(!palBox.classList.contains('open')); });
document.addEventListener('click', (e) => { if (!palBox.contains(e.target)) palOpen(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') palOpen(false); });
$('#pal-pop').addEventListener('click', async (e) => {
  const b = e.target.closest('[data-pal]'); if (!b) return;
  e.stopPropagation();
  const k = b.dataset.pal; palOpen(false);
  if (k === pal()) return;
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  await fx.cover(PALS[k].c, x, y, 220);
  setPal(k);
  await sleep(20);
  fx.reveal(x, y, 300);
  toast(b.getAttribute('aria-label') + ' it is.');
});
syncColors();
$('#theme-btn').addEventListener('click', async (e) => {
  const next = isDark() ? 'light' : 'dark';
  const r = e.currentTarget.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  await fx.cover(PALS[pal()][next], x, y, 220);
  setTheme(next);
  await sleep(20);
  fx.reveal(x, y, 300);
});

/* ---------------- clock ---------------- */
function tick() {
  let t = '';
  try { t = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).format(new Date()); } catch (e) { }
  if (!t) return;
  $('#clock').textContent = t;
  $('#clock2').textContent = t + ' in Bengaluru';
}
tick(); setInterval(tick, 1000);

/* ---------------- socials + email ---------------- */
const socials = [['LinkedIn', C.linkedin], ['Instagram', C.instagram], ['X', C.x], ['GitHub', C.github], ['Steam', C.steam], ['Discord', C.discord]];
$$('[data-socials]').forEach(box => {
  box.innerHTML = socials.map(([n, u]) => u && !/^https?:/.test(u)
    ? `<a href="#" data-copy="${esc(u)}" title="${n}: ${esc(u)}">${n}</a>`
    : u
    ? `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`
    : `<a href="#" class="soon" data-soon="${n} link is on its way.">${n}</a>`).join('');
});
$('#copy-mail').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(mail); toast('Email copied. Talk soon.'); }
  catch (e) {
    const r = document.createRange(); r.selectNodeContents($('#mail-link'));
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
    toast('Email selected. Press Ctrl+C to copy it.');
  }
});

/* ---------------- games ---------------- */
$('#games').innerHTML = (window.GAMES || []).map(([n, s]) => `<li class="g-row"><span class="g-name">${esc(n)}</span><span class="g-say">${esc(s)}</span></li>`).join('');
if (!matchMedia('(hover: hover)').matches) { const h = $('[data-hover-hint]'); if (h) h.textContent = 'What each one taught me.'; }

/* ---------------- work panels ---------------- */
const stack = $('#stack');
stack.innerHTML = P.map((p, i) => {
  const ph = p.screens.filter(s => s.kind === 'phone');
  const vis = !p.screens.length ? renderPending(p)
    : p.kind === 'phone' && ph.length > 1 ? `<div class="duo-ph">${renderScreen(ph[0])}${renderScreen(ph[1])}</div>`
    : renderScreen(p.screens[0]);
  const meta = p.meta.filter(([k]) => k === 'Runs on' || k === 'Status');
  return `<a class="panel" href="#${p.id}" data-route="${p.id}" data-cursor="Open" data-kind="${p.kind}" style="--pc:${p.color};--pi:${p.ink};--i:${i}">
    <div>
      <p class="p-kind">${esc(p.short)}</p>
      <span class="p-name">${esc(p.name)}</span>
      <p class="p-line">${esc(p.line)}</p>
      <dl class="p-meta">${meta.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <span class="p-open"><i></i>Open project</span>
    </div>
    <div class="p-vis">${vis}</div>
  </a>`;
}).join('');
const visIO = new IntersectionObserver((es) => es.forEach(e => {
  if (!e.isIntersecting) return;
  $$('.dev', e.target).forEach((d, i) => setTimeout(() => pxBoot(d), i * 140));
  visIO.unobserve(e.target);
}), { threshold: .25 });
$$('.p-vis', stack).forEach(v => visIO.observe(v));

/* ---------------- AI demo ---------------- */
(() => {
  const prompts = window.PROMPTS || [];
  const pEl = $('#ai-prompt'), steps = $('#ai-steps'), state = $('#ai-state'), name = $('#ai-name'), prev = $('#ai-prev'), tabs = $('#ai-tabs');
  steps.innerHTML = '<i></i>'.repeat(24);
  const segs = $$('i', steps);
  tabs.innerHTML = prompts.map(([id], i) => `<button type="button" data-i="${i}" aria-pressed="false">${esc(byId[id].name)}</button>`).join('');
  let idx = 0, token = 0, visible = false, running = false;
  async function play(i, auto) {
    const my = ++token; idx = i; running = true;
    const [id, text] = prompts[i]; const p = byId[id];
    $$('button', tabs).forEach((b, k) => b.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
    name.textContent = p.name; state.textContent = 'Building';
    segs.forEach(s => s.classList.remove('on'));
    const shot = () => p.screens.length ? renderScreen(p.screens[0]) : renderPending(p);
    if (!prev.firstElementChild) prev.innerHTML = shot();
    prev.firstElementChild.classList.add('dim');
    pEl.innerHTML = '<span></span><i class="cur"></i>';
    const span = pEl.firstChild;
    for (let c = 1; c <= text.length; c++) { if (my !== token) return; span.textContent = text.slice(0, c); await sleep(text[c - 1] === ' ' ? 9 : 14); }
    for (let s = 0; s < segs.length; s++) { if (my !== token) return; segs[s].classList.add('on'); await sleep(16 + Math.random() * 18); }
    if (my !== token) return;
    state.textContent = 'Shipped';
    prev.innerHTML = shot();
    pxBoot(prev.firstElementChild, 320);
    await sleep(3000);
    if (my !== token) return;
    running = false;
    if (auto && visible) play((i + 1) % prompts.length, true);
  }
  tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) play(+b.dataset.i, true); });
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !running) play(idx, true);
  }, { threshold: .35 }).observe($('#ai'));
})();

/* ---------------- hero: name fit, trail ---------------- */
const nameEl = $('#hero-name');
function fitName() {
  const W = nameEl.clientWidth;
  const lines = $$('.nl', nameEl);
  const one = innerWidth / innerHeight > 1.15;
  nameEl.classList.toggle('one', one);
  const prevT = lines.map(l => l.style.transition);
  lines.forEach(l => { l.style.transition = 'none'; l.style.fontStretch = '125%'; l.style.fontSize = ''; });
  const width = (node) => { const r = document.createRange(); r.selectNodeContents(node); return r.getBoundingClientRect().width || 1; };
  if (one) {
    nameEl.style.fontSize = '100px';
    nameEl.style.fontSize = Math.min(100 * W / width(nameEl) * .985, innerHeight * .34) + 'px';
  } else {
    nameEl.style.fontSize = '';
    lines.forEach(l => { l.style.fontSize = '100px'; l.style.fontSize = Math.min(100 * W / width(l) * .985, innerHeight * .2) + 'px'; });
  }
  lines.forEach((l, i) => { l.style.fontStretch = ''; void l.offsetWidth; l.style.transition = prevT[i]; });
}
function fitDown(el) {
  if (!el) return;
  el.style.fontSize = '';
  const r = document.createRange(); r.selectNodeContents(el);
  const w = r.getBoundingClientRect().width, W = el.clientWidth;
  if (w > W) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * W / w * .97) + 'px';
}
const fitPanels = () => $$('.p-name').forEach(fitDown);
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { fitName(); fitPanels(); fitDown($('#v-project .pv-name')); ScrollTrigger.refresh(); }, 150); });

const trail = (() => {
  const hero = $('#top'), cv = $('#trail'), ctx = cv.getContext('2d');
  let W, H, S = 22, cols, rows, I, dpr, on = false, raf = 0, last = null;
  const sn = { x: 5, y: 5, dx: 1, dy: 0, t: 0 };
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    if (!W || !H) return;
    S = W < 700 ? 18 : 24;
    cols = Math.ceil(W / S); rows = Math.ceil(H / S);
    I = new Float32Array(cols * rows);
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    hero.style.backgroundImage = 'radial-gradient(circle at 1px 1px, rgba(255,255,255,.13) 1px, transparent 1.4px)';
    hero.style.backgroundSize = `${S}px ${S}px`;
    sn.x = Math.floor(cols * .7); sn.y = Math.floor(rows * .35);
  }
  const add = (x, y, v) => { if (!I || x < 0 || y < 0 || x >= cols || y >= rows) return; const k = y * cols + x; I[k] = Math.min(1.4, I[k] + v); };
  function point(px, py) {
    const x = Math.floor(px / S), y = Math.floor(py / S);
    if (last) {
      const dx = x - last[0], dy = y - last[1], n = Math.max(Math.abs(dx), Math.abs(dy));
      for (let i = 1; i <= n; i++) add(Math.round(last[0] + dx * i / n), Math.round(last[1] + dy * i / n), .9);
    }
    add(x, y, 1.1); add(x + 1, y, .35); add(x - 1, y, .35); add(x, y + 1, .35); add(x, y - 1, .35);
    last = [x, y];
  }
  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); point(e.clientX - r.left, e.clientY - r.top); });
  hero.addEventListener('pointerleave', () => { last = null; });
  let lt = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!I) return;
    const dt = Math.min(64, now - (lt || now)); lt = now;
    sn.t += dt;
    if (sn.t > 95) {
      sn.t = 0;
      if (Math.random() < .16) { if (sn.dx) { sn.dy = Math.random() < .5 ? 1 : -1; sn.dx = 0; } else { sn.dx = Math.random() < .5 ? 1 : -1; sn.dy = 0; } }
      sn.x = (sn.x + sn.dx + cols) % cols; sn.y = (sn.y + sn.dy + rows) % rows;
      add(sn.x, sn.y, .62);
    }
    const decay = Math.pow(.92, dt / 16.7);
    ctx.clearRect(0, 0, W, H);
    for (let k = 0; k < I.length; k++) {
      const v = I[k]; if (v < .02) { I[k] = 0; continue; }
      I[k] = v * decay;
      const x = (k % cols) * S, y = Math.floor(k / cols) * S;
      ctx.fillStyle = v > .72 ? COL.y : v > .42 ? COL.t : v > .2 ? 'rgba(255,255,255,.2)' : 'rgba(255,255,255,.09)';
      ctx.fillRect(x + 1, y + 1, S - 2, S - 2);
    }
  }
  size();
  addEventListener('resize', size);
  let inView = true;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; inView ? start() : stop(); }).observe(hero);
  function start() { if (on || !inView || document.hidden) return; size(); on = true; lt = 0; raf = requestAnimationFrame(frame); }
  function stop() { on = false; cancelAnimationFrame(raf); }
  document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
  return { start, stop };
})();

/* ---------------- marquees ---------------- */
(() => {
  const ms = $$('[data-marq]').map(m => {
    const t = $('.mq-track', m), c1 = t.cloneNode(true), c2 = t.cloneNode(true);
    m.append(c1, c2);
    return { m, tracks: [t, c1, c2], dir: +m.dataset.marq, x: 0, w: 0 };
  });
  const measure = () => ms.forEach(o => { o.w = o.tracks[0].getBoundingClientRect().width; });
  measure(); addEventListener('resize', measure); document.fonts && document.fonts.ready.then(measure);
  let vis = false;
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) measure(); }).observe($('.marqs'));
  let sdir = 1, lastSY = scrollY;
  gsap.ticker.add((t, dt) => {
    if (!vis) return;
    const y = scrollY, v = (y - lastSY) / Math.max(1, dt / 16.7); lastSY = y;
    if (v > .2) sdir = 1; else if (v < -.2) sdir = -1;
    const boost = 1 + Math.min(Math.abs(v) * .12, 7);
    ms.forEach(o => {
      if (!o.w) return;
      o.x -= o.dir * sdir * boost * dt * .06;
      if (o.x <= -o.w) o.x += o.w; if (o.x > 0) o.x -= o.w;
      o.tracks.forEach(tr => { tr.style.transform = `translate3d(${o.x}px,0,0)`; });
    });
  });
})();

/* ---------------- scroll stories (home) ---------------- */
function homeScroll() {
  const st = $('#story');
  if (!st.dataset.done) {
    st.dataset.done = 1;
    const words = st.textContent.trim().split(/\s+/);
    st.innerHTML = words.map(w => `<span class="sw">${esc(w)}</span>`).join(' ');
  }
  gsap.to($$('.sw', st), { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: st, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  if (!rm) {
    gsap.to('#hero-name', { yPercent: 22, ease: 'none', scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-grid', { y: -60, opacity: .2, ease: 'none', scrollTrigger: { trigger: '#top', start: '30% top', end: 'bottom top', scrub: true } });
    gsap.matchMedia().add('(min-width: 1021px)', () => {
      const ps = $$('.panel', stack);
      ps.forEach((p, i) => {
        const n = ps[i + 1]; if (!n) return;
        gsap.to(p, { scale: .93, opacity: .5, ease: 'none', scrollTrigger: { trigger: n, start: 'top bottom', end: 'top 100px', scrub: true } });
      });
    });
  }
}

/* ---------------- reveals, counters, progress ---------------- */
const fmt = (n) => n >= 1000 ? Math.round(n).toLocaleString('en-US') : String(Math.round(n));
function countUp(el, to, pre = '', suf = '', dur = 1100) {
  const t0 = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(2, -10 * t);
    el.textContent = pre + fmt(to * (t < 1 ? e : 1)) + suf;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const upIO = new IntersectionObserver((es) => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target;
  el.classList.add('in');
  if (el.dataset.count) countUp(el, +el.dataset.count, el.dataset.pre || '', el.dataset.suf || '');
  upIO.unobserve(el);
}), { threshold: .2, rootMargin: '0px 0px -8% 0px' });
function watchUps(scope) {
  $$('[data-stagger]', scope).forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--k', i)));
  $$('[data-up]:not([data-up=hero]),[data-stagger],[data-count]', scope).forEach(el => {
    if (el.dataset.count) el.textContent = (el.dataset.pre || '') + '0' + (el.dataset.suf || '');
    upIO.observe(el);
  });
}
const progEl = $('#prog'), totop = $('#totop');
const setProg = () => {
  const h = document.documentElement.scrollHeight - innerHeight;
  progEl.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
  totop.classList.toggle('on', scrollY > innerHeight * .8);
};
totop.addEventListener('click', () => scrollToY(0));
addEventListener('scroll', setProg, { passive: true });

/* ---------------- experience: level select ---------------- */
const xq = (() => {
  const list = $('#xq-list'), card = $('#xq-card'), data = window.XP || [];
  let cur = -1, auto = true, timer = null, seen = false;
  list.innerHTML = data.map((d, i) => `<button class="xq-btn" type="button" role="tab" id="xq-t${i}" aria-controls="xq-card" aria-selected="false" data-i="${i}"><span class="lv px">${esc(d.lvl)}</span><span><b>${esc(d.role)}</b><small>${esc(d.when)}</small></span><i class="bar"></i></button>`).join('');
  const btns = $$('.xq-btn', list);
  function select(i, user) {
    if (user) { auto = false; clearTimeout(timer); }
    if (i === cur) return;
    cur = i;
    const d = data[i];
    btns.forEach((b, k) => { b.setAttribute('aria-selected', k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
    card.setAttribute('aria-labelledby', 'xq-t' + i);
    card.innerHTML = `<div class="xq-in"><span class="lvl px">${esc(d.lvl)}, ${esc(d.when)}</span>
      <h3>${esc(d.role)}</h3><p class="where">${esc(d.where)}</p>
      ${d.stats.length ? `<div class="xq-stats">${d.stats.map(([n, pre, suf, l]) => `<div><b data-n="${n}" data-pre="${esc(pre)}" data-suf="${esc(suf)}">${esc(pre)}0${esc(suf)}</b><small>${esc(l)}</small></div>`).join('')}</div>` : ''}
      <ul class="xq-pts">${d.pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
      <div class="xq-nav"><button type="button" data-d="-1"${i === 0 ? ' disabled' : ''}>Previous level</button><button type="button" data-d="1"${i === data.length - 1 ? ' disabled' : ''}>Next level</button></div></div>`;
    $$('.xq-stats b', card).forEach(b => countUp(b, +b.dataset.n, b.dataset.pre, b.dataset.suf, 900));
    const b = btns[i]; if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: b.offsetLeft - 20, behavior: 'smooth' });
    if (auto) { clearTimeout(timer); if (i < data.length - 1) timer = setTimeout(() => auto && select(i + 1), 4000); else btns[i].querySelector('.bar').style.animation = 'none'; }
    else btns.forEach(x => { const bar = x.querySelector('.bar'); bar.style.animation = 'none'; });
  }
  list.addEventListener('click', (e) => { const b = e.target.closest('.xq-btn'); if (b) select(+b.dataset.i, true); });
  list.addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    const n = Math.max(0, Math.min(data.length - 1, cur + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1)));
    select(n, true); btns[n].focus();
  });
  card.addEventListener('click', (e) => { const b = e.target.closest('[data-d]'); if (b) select(cur + (+b.dataset.d), true); });
  select(data.length - 1);
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; if (auto) { cur = -1; select(0); } } }, { threshold: .35 }).observe($('#xq'));
  return { select };
})();

/* ---------------- magnetic buttons ---------------- */
if (fine) {
  document.addEventListener('pointermove', (e) => {
    const b = e.target.closest('.btn,.gal-nav button');
    $$('.magnet').forEach(m => { if (m !== b) { m.style.transform = ''; m.classList.remove('magnet'); } });
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.classList.add('magnet');
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .25}px)`;
  }, { passive: true });
}

/* ---------------- nav ---------------- */
const nav = $('#nav');
const mmenu = $('#mmenu'), mbtn = $('#menu-btn');
let lastY = 0;
const onScroll = (y) => {
  // The nav stays put so the M is always one click from home.
  lastY = y;
};
if (lenis) lenis.on('scroll', ({ scroll }) => onScroll(scroll)); else addEventListener('scroll', () => onScroll(scrollY), { passive: true });
function menu(open) {
  if (open === mmenu.classList.contains('open')) return;
  mmenu.classList.toggle('open', open);
  mbtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  mbtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  lockScroll(open);
}
mbtn.addEventListener('click', () => menu(!mmenu.classList.contains('open')));

/* ---------------- lightbox ---------------- */
const lightbox = (() => {
  const lb = $('#lb'), stage = $('#lb-stage'), cap = $('#lb-cap');
  let p = null, i = 0, back = null;
  function draw() { stage.innerHTML = renderScreen(p.screens[i]); cap.textContent = `${p.name}: ${p.screenNames[i]} (${i + 1} of ${p.screens.length})`; pxBoot(stage.firstElementChild, 320); }
  function open(proj, k) { p = proj; i = k; back = document.activeElement; draw(); lb.classList.add('open'); lockScroll(true); $('#lb-x').focus(); }
  function close() { lb.classList.remove('open'); stage.innerHTML = ''; lockScroll(false); back && back.focus && back.focus(); }
  const go = (d) => { i = (i + d + p.screens.length) % p.screens.length; draw(); };
  $('#lb-x').addEventListener('click', close);
  $('#lb-p').addEventListener('click', () => go(-1));
  $('#lb-n').addEventListener('click', () => go(1));
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target === stage) close(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'Tab') { const f = $$('button', lb); const k = f.indexOf(document.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
  });
  return { open };
})();
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mmenu.classList.contains('open')) menu(false); });

/* ---------------- router ---------------- */
const views = { home: $('#v-home'), project: $('#v-project'), resume: $('#v-resume') };
const routes = new Set([...P.map(p => p.id), 'resume']);
const routeFromHash = () => { const h = decodeURIComponent(location.hash.slice(1)); return routes.has(h) ? h : ''; };
let view = null, busy = false, homeY = 0, projCleanup = [], ignoreHash = false;
const meta = $('meta[name=theme-color]');

function footerHTML() {
  return `<section class="contact" style="padding-block:clamp(40px,5vw,64px)"><div class="wrap">
    <div class="socials" style="margin-top:0">${$('#socials').innerHTML}</div>
    <footer class="foot" style="margin-top:36px">
      <span class="made">Developed with <svg viewBox="0 0 7 6" aria-label="love" role="img"><path fill="#ff4d6d" d="M1 0h2v1H1zM4 0h2v1H4zM0 1h7v2H0zM1 3h5v1H1zM2 4h3v1H2zM3 5h1v1H3z"/></svg> by Manoj Pawar</span>
      <span class="foot-r"><a href="#contact" data-go="contact">Contact</a><a href="#" data-home>Home</a></span>
    </footer></div></section>`;
}

function actionHTML(p) {
  const L = (C.links || {})[p.id] || {};
  return p.actions.map(([k, label], i) => {
    const cls = i === 0 ? 'btn main' : 'btn';
    if (k === 'mail') return `<a class="${cls}" href="mailto:${esc(mail)}?subject=${encodeURIComponent('A walkthrough of ' + p.name)}"><span class="sq"></span>${esc(label)}</a>`;
    const u = L[k];
    return u ? `<a class="${cls}" href="${esc(u)}" target="_blank" rel="noopener"><span class="sq"></span>${esc(label)}</a>`
      : `<a class="${cls}" href="#" data-soon="${esc(label)}: the link goes live soon. Email me if you want early access."><span class="sq"></span>${esc(label)}</a>`;
  }).join('');
}

function renderProject(id) {
  const p = byId[id], i = P.indexOf(p), np = P[(i + 1) % P.length];
  const v = views.project;
  v.style.cssText = `--pc:${p.color};--pi:${p.ink};--pa:${p.accent === p.color ? p.ink : p.accent}`;
  const has = p.screens.length > 0;
  const phones = p.screens.filter(s => s.kind === 'phone');
  const stage = !has ? renderPending(p) : p.kind === 'phone' && phones.length > 2 ? [phones[1], phones[0], phones[2]].map(s => renderScreen(s)).join('') : renderScreen(p.screens[0]);
  const steps = p.features.map(([t, d, s], k) => `<div class="step${k === 0 ? ' on' : ''}" data-s="${s}"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('');
  const gal = p.screens.map((s, k) => `<figure class="k-${s.kind}" tabindex="0" role="button" data-i="${k}" data-cursor="View" aria-label="View the ${esc(p.screenNames[k])} screen larger">${renderScreen(s)}<figcaption>${esc(p.screenNames[k])}</figcaption></figure>`).join('');
  v.innerHTML = `
  <section class="pv-hero">
    <div class="wrap">
      <a class="pv-back" href="#" data-home><i></i>All work</a>
      <p class="pv-kind">${esc(p.short)}</p>
      <h1 class="pv-name" data-reveal>${esc(p.name)}</h1>
      <div class="pv-sub"><p class="pv-line">${esc(p.line)}</p><div class="pv-acts">${actionHTML(p)}</div></div>
      <dl class="pv-meta">${p.meta.map(([k, val]) => `<div><dt>${k}</dt><dd>${esc(val)}</dd></div>`).join('')}</dl>
      <div class="pv-stage">${stage}</div>
    </div>
  </section>
  <div class="pv-body wrap" style="--pc2:${p.accent === p.ink ? p.color : p.accent}">
    <div class="pv-two">
      <div><h2 class="t-h2" data-reveal>Why I built it</h2><p>${esc(p.why)}</p></div>
      <div><h2 class="t-h2" data-reveal>How I built it</h2><p>${esc(p.how)}</p></div>
    </div>
    ${has ? `<div class="feat k-${p.kind}">
      <div class="feat-steps"><h2 class="t-title" data-reveal>How it works</h2>${steps}</div>
      <div><div class="feat-dev" id="feat-dev" data-s="${p.features[0][2]}">${renderScreen(p.screens[p.features[0][2]] || p.screens[0])}</div></div>
    </div>
    <div class="gal-h">
      <div><h2 class="t-title" data-reveal>Every screen</h2><p>${esc(p.galNote || (p.id === '1440' ? 'Real screens from the demo, with made-up data.' : 'Real screens, with made-up data.'))} Tap a screen to see it bigger.</p></div>
      <div class="gal-nav"><button type="button" data-g="-1" aria-label="Previous screens"><i></i></button><button type="button" data-g="1" aria-label="Next screens"><i></i></button></div>
    </div>
    <div class="gal" id="gal">${gal}</div>` : `<div class="feat-grid"><h2 class="t-title" data-reveal>How it works</h2><div class="fg" data-stagger>${p.features.map(([t, d]) => `<div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div></div>`}
    ${p.next && p.next.length ? `<div class="nextup"><h2 class="t-h2" data-reveal>What's next</h2><ul>${p.next.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}
  </div>
  <a class="np" href="#${np.id}" data-route="${np.id}" data-cursor="Next" style="--npc:${np.color};--npi:${np.ink}"><div class="wrap" style="padding:0"><small>Next project</small><b>${esc(np.name)}</b><span>${esc(np.line)}</span></div></a>
  ${footerHTML()}`;

  fitDown($('.pv-name', v));
  watchReveals(v);
  watchUps(v);
  if (!has) { setTimeout(() => $$('.pv-stage .dev', v).forEach(d => pxBoot(d, 320)), 120); meta && meta.setAttribute('content', p.color); document.title = `${p.name}, by Manoj Pawar`; return; }
  const fd = $('#feat-dev', v);
  const stepIO = new IntersectionObserver((es) => es.forEach(e => {
    if (!e.isIntersecting) return;
    $$('.step', v).forEach(s => s.classList.toggle('on', s === e.target));
    const s = e.target.dataset.s;
    if (fd.dataset.s !== s && p.screens[+s]) { fd.dataset.s = s; fd.innerHTML = renderScreen(p.screens[+s]); pxBoot(fd.firstElementChild, 340); }
  }), { rootMargin: '-45% 0px -45% 0px' });
  if (matchMedia('(min-width: 1021px)').matches) $$('.step', v).forEach(s => stepIO.observe(s));
  projCleanup.push(() => stepIO.disconnect());
  const gal2 = $('#gal', v);
  $$('[data-g]', v).forEach(b => b.addEventListener('click', () => gal2.scrollBy({ left: (+b.dataset.g) * gal2.clientWidth * .8, behavior: rm ? 'auto' : 'smooth' })));
  gal2.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); gal2.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * gal2.clientWidth * .6, behavior: 'smooth' }); } });
  $$('figure', gal2).forEach(f => {
    const open = () => lightbox.open(p, +f.dataset.i);
    f.addEventListener('click', open);
    f.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  setTimeout(() => $$('.pv-stage .dev', v).forEach((d, k) => setTimeout(() => pxBoot(d, 320), k * 160)), 120);
  meta && meta.setAttribute('content', p.color);
  document.title = `${p.name}, by Manoj Pawar`;
}

function show(route) {
  projCleanup.forEach(f => f()); projCleanup = [];
  Object.values(views).forEach(v => v.classList.remove('on'));
  if (!route) {
    views.home.classList.add('on');
    views.project.innerHTML = '';
    meta && meta.setAttribute('content', cssv('--hero') || '#d7192e');
    document.title = 'Manoj Pawar';
  } else if (route === 'resume') {
    views.resume.classList.add('on');
    views.project.innerHTML = '';
    document.title = 'Resume, Manoj Pawar';
    setTimeout(() => $$('.cv', views.resume).forEach(pg => pxBoot(pg, 400)), 140);
  } else {
    views.project.classList.add('on');
    renderProject(route);
  }
  view = route;
  route ? trail.stop() : trail.start();
}

function pushRoute(route) {
  const url = route ? '#' + route : location.pathname + location.search;
  try { history.pushState({ r: route }, '', url); }
  catch (e) { ignoreHash = true; location.hash = route || ''; }
}

async function navigate(route, at, push = true, then) {
  if (busy) return; busy = true;
  menu(false);
  const color = route === 'resume' ? cssv('--paper-2') : route ? byId[route].color : cssv('--paper');
  const x = at ? at[0] : innerWidth / 2, y = at ? at[1] : innerHeight / 2;
  if (view === '') homeY = lenis ? lenis.scroll : scrollY;
  await fx.cover(color, x, y, 260);
  if (push) pushRoute(route);
  show(route);
  await sleep(30);
  ScrollTrigger.refresh();
  scrollToY(route ? 0 : homeY, true);
  if (then) then();
  nav.classList.remove('hide');
  await fx.reveal(x, y, 340);
  busy = false;
}
const syncRoute = () => {
  if (ignoreHash) { ignoreHash = false; if (routeFromHash() === view) return; }
  const r = routeFromHash(); if (r !== view) navigate(r, null, false);
};
addEventListener('popstate', syncRoute);
addEventListener('hashchange', syncRoute);

// When the page runs as a Claude artifact, downloads go through the viewer.
let dlNS = null;
try { if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then(d => { dlNS = d; }).catch(() => { }); } catch (e) { }

document.addEventListener('click', (e) => {
  const a = e.target.closest('a,button');
  if (!a) return;
  const at = [e.clientX || innerWidth / 2, e.clientY || innerHeight / 2];
  if (a.id === 'dl-resume' && dlNS) {
    e.preventDefault();
    fetch(a.getAttribute('href')).then(r => r.blob())
      .then(blob => dlNS.save({ filename: 'Manoj-Pawar-Resume.pdf', data: blob }))
      .then(() => toast('Resume saved.'))
      .catch(err => { if (!err || err.code !== 'declined') toast('The download works once the site is live on its own domain.'); });
    return;
  }
  if (a.dataset.soon) { e.preventDefault(); toast(a.dataset.soon); return; }
  if (a.dataset.copy) {
    e.preventDefault();
    const v = a.dataset.copy;
    (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => toast(`Discord username copied: ${v}`), () => toast(`Add me on Discord: ${v}`));
    return;
  }
  if (a.dataset.route) { e.preventDefault(); if (a.dataset.route !== view) navigate(a.dataset.route, at); return; }
  if (a.hasAttribute('data-home')) {
    e.preventDefault();
    const top = a.dataset.home === 'top';
    if (view !== '') navigate('', at, true, top ? () => scrollToY(0, true) : null);
    else { menu(false); scrollToY(0); }
    return;
  }
  if (a.dataset.go) {
    e.preventDefault();
    const id = a.dataset.go;
    if (view !== '') navigate('', at, true, () => { const t = document.getElementById(id); if (t) scrollToY(t.getBoundingClientRect().top + scrollY - (id === 'top' ? 0 : 76), true); });
    else { menu(false); scrollToEl(document.getElementById(id)); }
  }
});

/* ---------------- konami ---------------- */
(() => {
  const code = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
  let k = 0;
  document.addEventListener('keydown', (e) => {
    const key = (e.key || '').toLowerCase();
    k = key === code[k] ? k + 1 : (key === code[0] ? 1 : 0);
    if (k < code.length) return;
    k = 0;
    toast('Cheat code accepted. Infinite lives unlocked.', 3400);
    if (!isSafari) { root.classList.add('cheat'); setTimeout(() => root.classList.remove('cheat'), 1600); }
    const cols = [COL.y, cssv('--blue'), '#ff4d6d', '#ffffff', COL.t];
    for (let i = 0; i < 70; i++) {
      const d = document.createElement('i'); d.className = 'confetti';
      d.style.background = cols[i % cols.length];
      d.style.left = (Math.random() * 100) + 'vw'; d.style.top = '-20px';
      document.body.appendChild(d);
      d.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${(Math.random() - .5) * 200}px, ${innerHeight + 60}px)` }], { duration: 1400 + Math.random() * 1400, easing: 'steps(18)', delay: Math.random() * 400, fill: 'forwards' }).onfinish = () => d.remove();
    }
  });
  console.log('%cPlayer one, hello.', 'font:700 16px sans-serif;color:#1d2bd6');
  console.log('Built with AI by someone who chose not to learn to code. Try the Konami code.');
})();

/* ---------------- boot sequence ---------------- */
async function boot() {
  const ld = $('#loader'), log = $('#ld-log'), num = $('#ld-num'), bar = $('#ld-bar');
  bar.innerHTML = '<i></i>'.repeat(20);
  const segs = $$('i', bar);
  lenis && lenis.stop();
  let skip = false;
  const doSkip = () => { skip = true; };
  addEventListener('keydown', doSkip, { once: true });
  ld.addEventListener('pointerdown', doSkip, { once: true });
  $('#ld-skip').addEventListener('click', doSkip, { once: true });
  const fonts = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), sleep(2500)]);
  const setP = (p) => { const v = Math.round(p * 100); num.textContent = String(v).padStart(3, '0'); segs.forEach((s, i) => s.classList.toggle('on', i < Math.round(p * 20))); };
  const lines = ['MP-BIOS v3.0, Bengaluru', 'Memory test: 640K OK', 'Loading DANGEROUS.EXE from floppy disk A:', 'Timing the jump in Prince of Persia', 'Buying armour, saving for the next round', 'Asking Claude to build it properly', 'Packing for Vietnam', 'Ready.'];
  {
    for (let L = 0; L < lines.length && !skip; L++) {
      const row = document.createElement('div'); log.appendChild(row);
      const s = document.createElement('span'); row.appendChild(s);
      $$('.cur', log).forEach(c => c.remove());
      const cur = document.createElement('i'); cur.className = 'cur'; row.appendChild(cur);
      for (let c = 1; c <= lines[L].length && !skip; c++) { s.textContent = lines[L].slice(0, c); if (c % 3 === 0) await sleep(7); }
      setP((L + 1) / lines.length * .96);
      await sleep(L === lines.length - 2 ? 140 : 55);
    }
    await fonts;
    setP(1);
    await sleep(skip ? 0 : 160);
  }
  fitName();
  fitPanels();
  fx.fill('#000');
  ld.classList.add('gone');
  const start = routeFromHash();
  show(start);
  homeScroll();
  watchReveals(views.home);
  watchUps(views.home);
  ScrollTrigger.refresh();
  lenis && lenis.start();
  nameEl.classList.add('go');
  setTimeout(() => blockReveal($('[data-reveal=hero]')), start ? 0 : 200);
  setTimeout(() => $('[data-up=hero]').classList.add('in'), start ? 0 : 380);
  await fx.reveal(innerWidth / 2, innerHeight * .7, 560);
}
boot();
})();
