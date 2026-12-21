/* Глава 3: «+17%» во всю ширину; при появлении размытие уходит и число досчитывает 0 → 17. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stat = document.getElementById('stat');
  const num = document.getElementById('statNum'), val = document.getElementById('statVal');

  // подгонка: строка «+17%» ровно во всю ширину колонки
  function fit() {
    num.style.fontSize = '100px';
    val.textContent = '17'; val.style.width = '';
    num.style.width = 'max-content';                 // меряем ширину самого текста, а не колонки
    const w = num.getBoundingClientRect().width;
    num.style.width = '';
    const share = innerWidth <= 760 ? .9 : .66;       // цифра занимает ~2/3 ширины
    num.style.fontSize = (100 * stat.clientWidth * share / w) + 'px';
    val.style.width = val.getBoundingClientRect().width + 'px';   // ширина не скачет, пока идёт счёт
  }
  document.fonts.ready.then(fit); fit();
  addEventListener('resize', fit);

  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    stat.classList.add('is-on');
    if (reduce) return;
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 1400);
      val.textContent = Math.round(17 * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(step);
    };
    val.textContent = '0';
    requestAnimationFrame(step);
  }, { threshold: .45 }).observe(stat);
})();
