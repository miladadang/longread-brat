/* Глава 4: словарная статья. Когда видна — старое значение зачёркивается,
   новое печатается по буквам, сверху падает штамп «слово года 2024». */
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

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dict = document.getElementById('dict');
  const out = document.getElementById('dictNew');
  const full = out.textContent;

  function run() {
    dict.classList.add('is-on');
    if (reduce) { dict.classList.add('is-stamped'); return; }
    out.textContent = '';
    out.classList.add('is-typing');
    let i = 0;
    setTimeout(function type() {
      out.textContent = full.slice(0, ++i);
      if (i < full.length) setTimeout(type, 10 + Math.random() * 8);   // ~1,3 с на всю строку
      else { out.classList.remove('is-typing'); setTimeout(() => dict.classList.add('is-stamped'), 250); }
    }, 650);                                   // сначала успевает зачеркнуться старое значение
  }

  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect(); run();
  }, { threshold: .6 }).observe(dict);
})();
