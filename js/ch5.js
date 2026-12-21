/* Глава 5: заголовок с отступом под «образ», шкала событий загорается по скроллу. */
(() => {
  // вторая строка заголовка начинается ровно под «образ»; если так не влезает (телефон) — остаётся справа
  const title = document.querySelector('.ch5__title');
  const anchor = title.querySelector('.ch5__anchor');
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
  const runT = () => requestAnimationFrame(anchorTitle);  // после подгонки заголовков в ch1.js
  document.fonts.ready.then(runT); runT();
  addEventListener('resize', runT);

  const line = document.getElementById('ch5Line');
  const evs = [...line.querySelectorAll('.ch5__ev')];
  const mark = () => innerHeight * .65;                   // событие «наступает», когда доходит до этой высоты

  /* верх заглавных букв элемента относительно его верхнего края: базовая линия минус высота заглавной */
  const ctx = document.createElement('canvas').getContext('2d');
  function capTop(el) {
    const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize);
    const probe = document.createElement('span');
    probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    el.prepend(probe);
    const base = probe.getBoundingClientRect().top - el.getBoundingClientRect().top;
    probe.remove();
    ctx.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
    const asc = ctx.measureText('В').actualBoundingBoxAscent;
    const stroke = parseFloat(cs.webkitTextStrokeWidth) || 0;
    return base - asc - stroke / 2;
  }
  const leadP = document.querySelector('.ch5__lead p'), left = document.querySelector('.ch5__left');
  const firstDate = evs[0].querySelector('.ch5__date');
  function align() {
    const dateCap = capTop(firstDate);
    line.style.setProperty('--dotT', dateCap.toFixed(1) + 'px');
    if (matchMedia('(max-width: 760px)').matches) { line.style.setProperty('--lift', '0px'); return; }
    // левая колонка без липкого сдвига стоит у верха ряда — считаем от него
    const row = line.parentElement.getBoundingClientRect().top;
    const leadCap = leadP.getBoundingClientRect().top - left.getBoundingClientRect().top + capTop(leadP);
    line.style.setProperty('--lift', (leadCap - dateCap).toFixed(1) + 'px');
    frame();
  }
  document.fonts.ready.then(align); addEventListener('resize', align);

  function frame() {
    const r = line.getBoundingClientRect();
    const last = evs[evs.length - 1].getBoundingClientRect();
    const span = last.top - r.top;
    line.style.setProperty('--len', span + 'px');          // линия кончается на последней точке
    line.style.setProperty('--p', Math.min(1, Math.max(0, (mark() - r.top) / span)).toFixed(4));
    evs.forEach(ev => ev.classList.toggle('on', ev.getBoundingClientRect().top < mark()));
  }
  let raf = 0;
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; frame(); }); }, { passive: true });
  addEventListener('resize', frame);
  frame();
})();
