/* Глава 1: стена «500 оттенков», лаборатория надписи и реконструкция ранних макетов. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = () => innerWidth <= 760;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const hex = (h, s, l) => {
    s /= 100; l /= 100;
    const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))));
    return '#' + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  };
  const shade = () => hex(rnd(60, 135), rnd(45, 100), rnd(28, 70));

  /* ---------- заголовок: буквы точно по краям колонки ----------
     У Bebas есть небольшие поля слева и справа от букв, из-за них строка
     отходит от края на пару пикселей. Измеряем их и компенсируем. */
  const titleSpans = [...document.querySelectorAll('.ch1__title > span')];
  const mctx = document.createElement('canvas').getContext('2d');
  function alignTitle() {
    // если самая длинная строка не влезает в колонку (на телефоне), уменьшаем заголовок
    document.querySelectorAll('.ch1__title').forEach(t => {
      t.style.fontSize = '';
      const cs = getComputedStyle(t), fs = parseFloat(cs.fontSize);
      mctx.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      const ls = parseFloat(cs.letterSpacing) || 0;
      const widest = Math.max(...[...t.querySelectorAll(':scope > span')].map(sp => {
        const txt = sp.textContent.toUpperCase();
        return mctx.measureText(txt).width + ls * txt.length;
      }));
      const avail = t.clientWidth;
      if (widest > avail) t.style.fontSize = (fs * avail / widest) + 'px';
    });
    titleSpans.forEach(sp => {
      const cs = getComputedStyle(sp), fs = parseFloat(cs.fontSize);
      mctx.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      const txt = sp.textContent.toUpperCase();
      const m = mctx.measureText(txt);
      const stroke = fs * .014;                         // половина обводки выходит наружу
      const left = -m.actualBoundingBoxLeft - stroke;   // поле слева
      const ls = parseFloat(cs.letterSpacing) || 0;     // трекинг добавляется и после последней буквы
      const right = m.width - m.actualBoundingBoxRight + ls - stroke;
      sp.style.marginLeft = (-left) + 'px';
      sp.style.marginRight = (-right) + 'px';
    });
  }
  document.fonts.ready.then(alignTitle); alignTitle();
  addEventListener('resize', alignTitle);

  /* ---------- стена оттенков ---------- */
  if (matchMedia('(hover: none)').matches) document.querySelector('.shades__hint').textContent = 'Нажми на плитку, чтобы увидеть код оттенка';
  const wall = document.getElementById('shadeWall');
  const cols = mobile() ? 8 : 12, rows = 8;
  const chosenIdx = Math.floor(rows / 2) * cols + Math.floor(cols / 2) + 1;
  const tiles = [];
  for (let i = 0; i < cols * rows; i++) {
    const t = document.createElement('div');
    t.className = 'shades__tile';
    const c = i === chosenIdx ? '#8ACE00' : shade();
    t.style.setProperty('--c', c); t.dataset.hex = c;
    if (i === chosenIdx) t.classList.add('is-chosen');
    const s = document.createElement('span');
    s.className = 't' + Math.floor(Math.random() * 7);
    s.textContent = 'brat';
    t.appendChild(s);
    wall.appendChild(t); tiles.push(t);
    // под курсором (или пальцем) плитка сразу докрашивается до своего цвета и замирает
    const hold = () => {
      tiles.forEach(x => x !== t && x.classList.remove('is-hover'));
      t.classList.add('is-hover');
      t.getAnimations().forEach(an => an.transitionProperty === 'background-color' && an.finish());
    };
    t.addEventListener('pointerenter', hold);
    t.addEventListener('click', hold);
    t.addEventListener('pointerleave', () => t.classList.remove('is-hover'));
  }
  // перебор продолжается: плитки меняют оттенки
  if (!reduce) setInterval(() => {
    for (let k = 0; k < 4; k++) {
      const i = Math.floor(Math.random() * tiles.length);
      // плитку, на которую смотрят, не перекрашиваем — её код должен совпадать с цветом
      if (i === chosenIdx || tiles[i].classList.contains('is-hover')) continue;
      const c = shade(); tiles[i].style.setProperty('--c', c); tiles[i].dataset.hex = c;
    }
  }, 300);

  // стена «разворачивается» к читателю по мере прокрутки
  const view = wall.parentElement;
  let dx = 0;
  function tilt() {
    const r = view.getBoundingClientRect();
    const k = Math.min(1, Math.max(0, 1 - (r.top + r.height / 2) / innerHeight)); // 0 внизу экрана → 1 вверху
    wall.style.setProperty('--ry', (-34 + k * 26) + 'deg');
    wall.style.setProperty('--rx', (18 - k * 12) + 'deg');
    // перспектива уводит стену вбок — возвращаем её видимый центр в центр правой половины
    const corners = [0, cols - 1, tiles.length - cols, tiles.length - 1].map(i => tiles[i].getBoundingClientRect());
    const cx = (Math.min(...corners.map(c => c.left)) + Math.max(...corners.map(c => c.right))) / 2;
    const v = view.getBoundingClientRect();
    dx += (v.left + v.width / 2) - cx;
    wall.style.setProperty('--dx', dx.toFixed(1) + 'px');
  }
  addEventListener('scroll', () => requestAnimationFrame(tilt), { passive: true });
  tilt();

  // «оттенков зелёного»: последняя строка стоит на одной линии с низом цифр 500
  const numBox = document.querySelector('.shades__num');
  const numLbl = numBox.querySelector('span');
  function alignNum() {
    numLbl.style.transform = '';
    const probe = () => { const i = document.createElement('i'); i.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; return i; };
    const pb = probe(), pl = probe();
    numBox.querySelector('b').appendChild(pb); numLbl.appendChild(pl);
    const d = pb.getBoundingClientRect().top - pl.getBoundingClientRect().top;
    pb.remove(); pl.remove();
    numLbl.style.transform = `translateY(${d}px)`;
  }
  alignNum(); document.fonts.ready.then(alignNum); addEventListener('resize', alignNum);

  // счётчик 0 → 500, когда блок появился
  const num = document.getElementById('shadeNum');
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    if (reduce) return;
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 1600);
      num.textContent = Math.round(500 * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(step);
    };
    num.textContent = '0'; requestAnimationFrame(step);
  }, { threshold: .5 }).observe(num);

  /* ---------- лаборатория надписи ---------- */
  const cv = document.getElementById('labArt'), ctx = cv.getContext('2d');
  const off = document.createElement('canvas'), octx = off.getContext('2d');
  const rW = document.getElementById('rW'), rP = document.getElementById('rP'), rB = document.getElementById('rB');
  const oW = document.getElementById('oW'), oP = document.getElementById('oP'), oB = document.getElementById('oB');
  const S = cv.width;
  function draw() {
    const w = +rW.value / 100, p = +rP.value, b = +rB.value;
    oW.textContent = rW.value + '%'; oP.textContent = p ? p : 'нет'; oB.textContent = b;
    const block = p ? p * 5 : 1;                     // размер «пикселя»
    const n = Math.max(8, Math.round(S / block));
    off.width = off.height = n;
    octx.fillStyle = '#8ACE00'; octx.fillRect(0, 0, n, n);
    octx.save();
    octx.fillStyle = '#000'; octx.textAlign = 'center'; octx.textBaseline = 'middle';
    octx.translate(n / 2, n / 2); octx.scale(w, 1);
    octx.font = `${Math.round(n * .27)}px Arial, sans-serif`;
    const r = b * .9 * n / S;                        // радиус размытия
    if (r > .05) {
      // ctx.filter не работает в Safari и на iPhone, поэтому размываем тенью:
      // сама надпись рисуется за краем холста, на квадрат попадает только её размытая тень
      const K = n * 4;
      octx.shadowColor = '#000'; octx.shadowBlur = r * 2;
      octx.shadowOffsetX = K * w;                    // смещение тени не масштабируется вместе с текстом
      octx.fillText('brat', -K, 0);
    } else octx.fillText('brat', 0, 0);
    octx.restore();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, S, S); ctx.drawImage(off, 0, 0, S, S);
  }
  [rW, rP, rB].forEach(r => r.addEventListener('input', draw));
  // «как на обложке»: узкие буквы, без пикселей, лёгкое размытие — ползунки едут сами
  document.getElementById('labFinal').addEventListener('click', () => {
    const target = { rW: 82, rP: 0, rB: 4 }, from = { rW: +rW.value, rP: +rP.value, rB: +rB.value };
    const els = { rW, rP, rB }, t0 = performance.now();
    const step = (now) => {
      const k = reduce ? 1 : Math.min(1, (now - t0) / 700), e = 1 - (1 - k) ** 3;
      for (const key in els) els[key].value = Math.round(from[key] + (target[key] - from[key]) * e);
      draw(); if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  draw();

  /* ---------- Arial → надпись обложки (по скроллу) ----------
     итог по кадру из Figma: буквы уже (~80%), выше (~125%) и размыты */
  const morph = document.getElementById('morph');
  const word = document.getElementById('morphWord');
  let cur = 0, target = 0, raf2 = 0;
  const ease = (t) => (t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  function render(p) {
    const e = ease(p);
    const sx = 1 - .2 * e, sy = 1 + .25 * e;
    const fs = parseFloat(getComputedStyle(word).fontSize);
    const blur = fs * .011 * e;                       // размытие растёт вместе с размером шрифта
    word.style.transform = `scale(${sx}, ${sy})`;
    word.style.filter = blur > .1 ? `blur(${blur.toFixed(2)}px)` : 'none';
  }
  function measure() {
    const r = morph.getBoundingClientRect();
    target = Math.min(1, Math.max(0, (-r.top) / (morph.offsetHeight - innerHeight) * 1.15 - .05));
    if (reduce) { cur = target; render(cur); return; }
    if (!raf2) raf2 = requestAnimationFrame(loop);
  }
  function loop() {                                      // мягкое догоняние, чтобы не дёргалось
    cur += (target - cur) * .14;
    render(cur);
    raf2 = Math.abs(target - cur) > .001 ? requestAnimationFrame(loop) : 0;
  }
  addEventListener('scroll', measure, { passive: true });
  addEventListener('resize', measure);
  render(0); measure();
})();

/* Вступление главы 1 «читается» при прокрутке: слова заливаются цветом, как текст во 2 блоке. */
(() => {
  document.querySelectorAll('.ch1__lead').forEach(readOnScroll);
  function readOnScroll(lead) {
  lead.querySelectorAll('p').forEach(p => {
    [...p.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/([ \n\t]+)/).forEach(part => {
          if (!part) return;
          if (/^[ \n\t]+$/.test(part)) { frag.append(' '); return; }
          const s = document.createElement('span');
          s.className = 'w'; s.textContent = part;
          frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) n.classList.add('w');
    });
  });
  const words = [...lead.querySelectorAll('.w')];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { words.forEach(w => w.classList.add('on')); return; }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  function frame() {
    const r = lead.getBoundingClientRect(), H = innerHeight;
    // начинает заливаться, когда верх текста на 85% высоты экрана, заканчивает — когда низ текста на 55%
    const start = H * .85, end = H * .55;
    const q = clamp((start - r.top) / ((start - end) + r.height), 0, 1);
    const n = Math.round(q * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  }
  let raf = 0;
  const req = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; frame(); }); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', req);
  frame();
  }
})();
