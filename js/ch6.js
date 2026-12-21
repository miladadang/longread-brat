/* Глава 6: квадраты одного цвета собираются в обложку, вступление читается по ходу сборки,
   в конце обложка вырастает на весь экран — «больше, чем обложкой». */
(() => {
  const pin = document.getElementById('ch6Pin');
  if (!pin) return;
  const art = document.getElementById('ch6Art'), txt = document.getElementById('ch6Txt');
  const lead = document.getElementById('ch6Lead'), stage = pin.querySelector('.ch6__stage');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // слова вступления
  lead.querySelectorAll('p').forEach(p => [...p.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/([ \n\t]+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { f.append(' '); return; }
        const s = document.createElement('span'); s.className = 'w'; s.textContent = part; f.append(s);
      });
      n.replaceWith(f);
    } else if (n.nodeType === 1) n.classList.add('w');
  }));
  const words = [...lead.querySelectorAll('.w')];

  // 64 квадрата: каждый стартует из своего случайного места (одинаково при каждой загрузке)
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sq = [];
  for (let i = 0; i < 64; i++) {
    const s = document.createElement('i'); s.className = 'ch6__sq';
    s._g = [(i % 8) * 100, Math.floor(i / 8) * 100];
    s._p = [rnd() * 1300 - 200, rnd() * 1300 - 250, rnd() * 200 - 100, .35 + rnd() * .9];
    s._d = rnd() * .25;                                         // кто-то прилетает раньше, кто-то позже
    art.prepend(s); sq.push(s);
  }

  // наклейки brat: те же, что разлетаются на первом экране
  const layer = document.getElementById('ch6Stickers'), finalEl = stage.querySelector('.ch6__final');
  const SHADES = ['#8ACE00', '#9BE10A', '#A6E81E', '#7FC200', '#B4F03A'];
  let stickers = [];
  function placeStickers() {
    layer.replaceChildren();
    const W = layer.clientWidth, H = layer.clientHeight, mobile = W < 760;
    const fr = finalEl.getBoundingClientRect(), lr = layer.getBoundingClientRect();
    // поле фразы, куда наклейки не садятся
    let tl = Infinity, tr = -Infinity, tt = Infinity, tb = -Infinity;
    finalEl.querySelectorAll('p').forEach(p => { const r = p.getBoundingClientRect();
      tl = Math.min(tl, r.left - lr.left); tr = Math.max(tr, r.right - lr.left); tt = Math.min(tt, r.top - lr.top); tb = Math.max(tb, r.bottom - lr.top); });
    const pad = 18;
    let sd = 5; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    stickers = [];
    const n = mobile ? 30 : 60;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span'); el.className = 'sticker'; el.textContent = 'brat';
      const size = Math.round(12 + rr() ** 2 * 44);
      el.style.fontSize = size + 'px'; el.style.background = SHADES[i % SHADES.length];
      const w = size * 2.3, h = size * 1.25;
      let x, y, k = 0;
      do { x = rr() * (W - w); y = rr() * (H - h); k++; }
      while (k < 40 && x + w > tl - pad && x < tr + pad && y + h > tt - pad && y < tb + pad);
      layer.appendChild(el);
      stickers.push({ el, x, y, size, rot: (rr() - .5) * 50, d: rr() * .05 });
    }
  }
  placeStickers();

  function frame() {
    const r = pin.getBoundingClientRect();
    const p = reduce ? 1 : clamp(-r.top / (pin.offsetHeight - innerHeight));
    const W = art.offsetWidth / 800;

    // 1. сборка (0–.5) и чтение вступления
    sq.forEach(s => {
      const g = ease(span(p, .02 + s._d * .6, .32 + s._d * .7));
      const [x0, y0, r0, k0] = s._p, [gx, gy] = s._g;
      s.style.transform = `translate(${(x0 + (gx - x0) * g) * W}px, ${(y0 + (gy - y0) * g) * W}px) rotate(${r0 * (1 - g)}deg) scale(${k0 + (1 - k0) * g})`;
    });
    const n = Math.round(span(p, .02, .5) * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
    art.style.setProperty('--co', span(p, .5, .53).toFixed(3));     // щели закрываются цельным квадратом
    art.style.setProperty('--wo', span(p, .52, .58).toFixed(3));    // типографика: проявляется надпись

    // 2. основной текст (.6–.68)
    txt.style.setProperty('--bo', span(p, .6, .68).toFixed(3));

    // 3. финал: обложка растёт на весь экран, текст уходит (.78–.92), фраза (.9–.97)
    const f = ease(span(p, .78, .92));
    const sr = stage.getBoundingClientRect(), ar = art.getBoundingClientRect();
    const base = art.offsetWidth;
    const cx = (sr.left + sr.width / 2) - (ar.left + ar.width / 2 - (parseFloat(art.style.getPropertyValue('--ax')) || 0));
    const cy = (sr.top + sr.height / 2) - (ar.top + ar.height / 2 - (parseFloat(art.style.getPropertyValue('--ay')) || 0));
    const big = Math.max(sr.width, sr.height) / base * 1.5;
    art.style.setProperty('--ax', (cx * f).toFixed(1) + 'px');
    art.style.setProperty('--ay', (cy * f).toFixed(1) + 'px');
    art.style.setProperty('--as', (1 + (big - 1) * f).toFixed(3));
    art.style.setProperty('--wo', (span(p, .52, .58) * (1 - span(p, .78, .84))).toFixed(3));
    txt.style.setProperty('--to', (1 - span(p, .76, .82)).toFixed(3));
    stage.style.setProperty('--fo', span(p, .9, .97).toFixed(3));

    // наклейки вылетают из центра вслед за фразой (.9–.99)
    const W2 = layer.clientWidth / 2, H2 = layer.clientHeight / 2;
    stickers.forEach(s => {
      const k = reduce ? 1 : span(p, .89 + s.d, .95 + s.d);
      const e = 1 - Math.pow(1 - k, 3);
      const x = W2 - s.size + (s.x - W2 + s.size) * e, y = H2 + (s.y - H2) * e;
      s.el.style.opacity = Math.min(1, k * 5).toFixed(2);
      s.el.style.transform = `translate(${x}px, ${y}px) rotate(${s.rot * e}deg) scale(${.2 + .8 * e})`;
    });
  }
  let raf = 0;
  const req = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; frame(); }); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { placeStickers(); req(); });
  document.fonts.ready.then(() => { placeStickers(); frame(); }); frame();
})();
