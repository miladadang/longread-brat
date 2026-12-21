/* Глава 4: заголовок, слева вступление, справа две плитки — крутящийся BRAT и словарь. */
(() => {
  // вторая строка заголовка начинается ровно под «стал»; если так не влезает (телефон) — остаётся справа
  const title = document.querySelector('.ch4__title');
  const anchor = title.querySelector('.ch4__anchor');
  const line2 = title.querySelector(':scope > span + span');
  function anchorTitle() {
    title.classList.remove('is-anchored');
    line2.style.marginLeft = '';
    const off = anchor.getBoundingClientRect().left - title.getBoundingClientRect().left;
    const fits = off + line2.getBoundingClientRect().width <= title.clientWidth + 1;
    if (!fits) return;
    title.classList.add('is-anchored');
    line2.style.marginLeft = off + 'px';
  }
  const run2 = () => requestAnimationFrame(anchorTitle);  // после подгонки заголовков в ch1.js
  document.fonts.ready.then(run2); run2();
  addEventListener('resize', run2);

  /* ---------- две плитки: открываются снизу, когда доезжают до экрана;
     в словаре старое значение перечёркивается, новое заливается зелёным ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tiles = document.getElementById('ch4Tiles');
  const rep = tiles.querySelector('.k__rep'), dict = tiles.querySelector('.k__dict');
  const oldDef = tiles.querySelector('.k__old'), newDef = tiles.querySelector('.k__new');
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const span = (t, a, b) => clamp((t - a) / (b - a));

  function frame() {
    const r = tiles.getBoundingClientRect();
    // 0 — плитки только показались снизу, 1 — их центр поднялся чуть выше середины экрана
    const t = reduce ? 1 : clamp((innerHeight - r.top) / (innerHeight * .5 + r.height * .5 + innerHeight * .1));
    rep.style.setProperty('--c', (1 - ease(span(t, 0, .4))).toFixed(4));
    dict.style.setProperty('--c', (1 - ease(span(t, .1, .5))).toFixed(4));
    oldDef.style.setProperty('--st', span(t, .55, .75).toFixed(3));
    newDef.style.setProperty('--hl', span(t, .75, 1).toFixed(3));
  }
  let raf = 0;
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; frame(); }); }, { passive: true });
  addEventListener('resize', frame);
  frame();
})();
