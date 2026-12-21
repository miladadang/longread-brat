/* Первый экран: обложка brat по центру, play включает музыку на весь лонгрид —
   через встроенный плеер Яндекс Музыки. */
const TRACK = {
  src: 'https://music.yandex.ru/iframe/album/31587007/track/125764934',   // 360 — Charli xcx (brat, 2024)
  length: 134                                                             // секунд
};

const body = document.body;
const linesEl = document.getElementById('titleLines');
const stickersLayer = document.getElementById('stickers');
const dock = document.getElementById('dock');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = (s) => document.querySelectorAll(s);

/* ---------- заголовок: как в первом варианте — каждая строка во всю ширину экрана ---------- */
const LINES = ['как зелёный квадрат', 'стал больше, чем обложкой'];
const LINES_MOBILE = ['как зелёный', 'квадрат стал', 'больше, чем', 'обложкой'];
const LINES_CENTER = ['как зелёный квадрат', 'стал больше, чем', 'обложкой'];   // раскладка 5: по центру, строки одного размера
const layout = () => document.body.dataset.layout || '1';
const lines = () => (innerWidth <= 760 ? LINES_MOBILE : layout() === '5' ? LINES_CENTER : LINES);
const STRETCH = 1.2;                        // вытяжка по вертикали — как в CSS (.line scaleY)
function buildTitle() {
  linesEl.innerHTML = lines().map(t => `<span class="line">${t}</span>`).join('');
  fitTitle();
}
function fitTitle() {
  const els = [...linesEl.children];
  els.forEach(el => (el.style.fontSize = '100px'));
  // каждая строка — во всю ширину
  let sizes = els.map(el => 100 * linesEl.clientWidth / el.scrollWidth);
  // если по высоте не влезает (низкий экран), уменьшаем все строки одинаково
  // раскладка 5: все строки одного размера (по самой длинной)
  if (layout() === '5' && innerWidth > 760) { const m = Math.min(...sizes) * .86; sizes = sizes.map(() => m); }   // чуть меньше, чтобы был воздух сверху и снизу
  if (innerWidth > 760) {
    const pad = parseFloat(getComputedStyle(document.querySelector('.hero')).paddingTop) * 2;
    const avail = innerHeight - pad
      - document.querySelector('.hero__bar').offsetHeight
      - document.querySelector('.hero__foot').offsetHeight - 24;
    const perLine = 0.84 * STRETCH + 0.06;
    const need = sizes.reduce((a, b) => a + b, 0) * perLine;
    if (need > avail) sizes = sizes.map(v => v * avail / need);
  }
  els.forEach((el, i) => (el.style.fontSize = sizes[i] + 'px'));
  centerCover();
}
// обложка — точно по центру блока заголовка (на телефоне она стоит под ним, в потоке)
function centerCover() {
  const sq = document.getElementById('sq');
  if (!sq) return;                                     // в варианте с телефоном квадрата нет
  if (innerWidth <= 760) { sq.style.left = sq.style.top = ''; return; }
  const hero = document.querySelector('.hero').getBoundingClientRect();
  const t = linesEl.getBoundingClientRect();
  sq.style.left = (t.left + t.width / 2 - hero.left) + 'px';
  if (layout() === '4') {
    // обложка отдельно, над заголовком: нижним краем чуть заходит на первую строку
    const first = linesEl.firstElementChild.getBoundingClientRect();
    sq.style.top = (first.top - hero.top - sq.offsetHeight / 2 + first.height * .32) + 'px';
  } else {
    sq.style.top = (t.top + t.height / 2 - hero.top) + 'px';
  }
}
document.fonts.ready.then(fitTitle);
buildTitle();
let wasMobile = innerWidth <= 760;
addEventListener('resize', () => {
  const m = innerWidth <= 760;
  if (m !== wasMobile) { wasMobile = m; buildTitle(); } else fitTitle();
});
// когда снизу выезжает плеер, место под заголовок уменьшается — пересчитываем

/* ---------- плеер ----------
   Яндекс не даёт сайту управлять плеером (пауза, прогресс) — только автозапуск.
   Поэтому обложка включает трек и выключает его целиком, а пауза — в самом плеере. */
let playTimer = 0;
function setPlaying(on) {
  clearTimeout(playTimer);
  body.classList.toggle('is-playing', on);
  $$('.sq__play').forEach(b => b.setAttribute('aria-label', on ? 'Выключить музыку' : 'Включить музыку'));
  if (on) playTimer = setTimeout(() => setPlaying(false), TRACK.length * 1000);
}
let startedAt = 0;
function startMusic() {
  startedAt = performance.now();
  const f = document.createElement('iframe');
  f.title = 'Яндекс Музыка: 360 — Charli xcx';
  f.allow = 'autoplay; clipboard-write';
  f.src = TRACK.src + '?autoplay=1';
  // пока плеер Яндекса грузится (1–3 с), в плашке видно, что музыка уже включается
  const wait = document.createElement('span');
  wait.className = 'dock__wait';
  wait.innerHTML = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>включаем 360…';
  f.addEventListener('load', () => setTimeout(() => wait.remove(), 600), { once: true });
  dock.replaceChildren(f, wait);
  body.classList.add('has-player');
  setPlaying(true);
}
function stopMusic() {
  dock.replaceChildren();
  body.classList.remove('has-player');
  setPlaying(false);
}
// читатель нажал что-то в самом плеере — дальше состояние знает только плеер, обложка перестаёт пульсировать
addEventListener('blur', () => setTimeout(() => {
  if (dock.contains(document.activeElement)) setPlaying(false);
}));

/* ---------- наклейки brat разлетаются от обложки ---------- */
const SHADES = ['#8ACE00', '#9BE10A', '#A6E81E', '#7FC200', '#B4F03A'];
function burst() {
  if (stickersLayer.childElementCount) return;
  const art = [...$$('[data-art]')].find(el => el.offsetParent !== null);
  if (!art) return;
  const r = art.getBoundingClientRect();
  const h = stickersLayer.getBoundingClientRect();
  const cx = r.left + r.width / 2 - h.left;
  const cy = r.top + r.height / 2 - h.top;
  const W = h.width, H = h.height;
  const mobile = W < 760;
  const n = mobile ? 34 : 72;
  const footTop = document.querySelector('.hero__foot').getBoundingClientRect().top - h.top;
  const titleTop = linesEl.getBoundingClientRect().top - h.top;

  for (let i = 0; i < n; i++) {
    const s = document.createElement('span');
    s.className = 'sticker';
    s.textContent = 'brat';
    const size = Math.round(12 + Math.random() ** 2 * 44);
    s.style.fontSize = size + 'px';
    s.style.background = SHADES[i % SHADES.length];
    stickersLayer.appendChild(s);

    let tx, ty;
    if (!mobile && titleTop > H * .3 && i % 5) {
      // 4 из 5 наклеек — в свободное зелёное поле над заголовком, чтобы не терялись за буквами
      tx = Math.random() * (W - size * 2.4);
      ty = H * .07 + Math.random() * (titleTop - H * .07 - size * 1.2);
    } else {
      // остальные — из центра обложки во все стороны, в том числе за текстом
      const ang = Math.random() * Math.PI * 2;
      const reach = Math.max(W, H) * (.18 + Math.random() * .45);
      tx = cx + Math.cos(ang) * reach - size;
      ty = cy - Math.sin(ang) * reach * .6;
    }
    tx = Math.min(Math.max(tx, -size), W - size * 2);
    ty = Math.min(Math.max(ty, H * .06), footTop - size * 2.2);
    const rot = (Math.random() - .5) * 50;

    if (reduceMotion) { s.style.transform = `translate(${tx}px, ${ty}px) rotate(${rot}deg)`; continue; }
    s.animate([
      { transform: `translate(${cx - size}px, ${cy}px) rotate(0deg) scale(.2)`, opacity: 0 },
      { opacity: 1, offset: .15 },
      { transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(1)`, opacity: 1 }
    ], { duration: 900 + Math.random() * 500, delay: i * 14, easing: 'cubic-bezier(.15,.9,.25,1.15)', fill: 'forwards' });
  }
}

/* ---------- управление ---------- */
function onPlayPress() {
  body.classList.add('has-started');
  burst();
  if (!body.classList.contains('is-playing')) return startMusic();
  // второе нажатие сразу после первого (плеер ещё грузится) не выключает музыку
  if (performance.now() - startedAt > 3000) stopMusic();
}
$$('[data-play]').forEach(b => b.addEventListener('click', onPlayPress));

/* ---------- первый экран уехал — плеер переходит вниз ---------- */
new IntersectionObserver(([e]) => body.classList.toggle('past-hero', !e.isIntersecting || e.intersectionRatio < .25),
  { threshold: [0, .25, .5] }).observe(document.querySelector('.hero'));
