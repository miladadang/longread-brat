/* Прелоадер «оттенки»: фон перебирает зелёные и останавливается на #8ACE00.
   Уходит, когда закончился перебор И загрузилась страница. ?nopl — без прелоадера. */
(() => {
  const el = document.getElementById('pl5');
  const root = document.documentElement;
  const done = () => { el.classList.add('is-gone'); root.classList.remove('is-loading'); };
  if (/[?&]nopl/.test(location.search)) { done(); return; }

  const hexEl = document.getElementById('pl5Hex'), nEl = document.getElementById('pl5N');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const hex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(r => addEventListener('load', r, { once: true }));
  const capped = Promise.race([loaded, wait(6000)]);   // медленная сеть не держит экран дольше 6 с

  async function shades() {
    const total = reduce ? 1 : 38;
    for (let i = 0; i < total; i++) {
      const last = i === total - 1;
      const c = last ? '#8ACE00' : hex(60 + Math.random() * 120, 140 + Math.random() * 110, Math.random() * 90);
      el.style.setProperty('--c', c); hexEl.textContent = c;
      nEl.textContent = `оттенок ${last ? 500 : Math.round((i + 1) / total * 480)} / 500`;
      await wait(40 + i * 3.2);
    }
    nEl.textContent = 'выбран · 500 / 500';
  }

  Promise.all([shades(), capped]).then(async () => {
    await wait(reduce ? 200 : 800);
    root.classList.remove('is-loading');
    el.classList.add('is-out');
    el.addEventListener('transitionend', done, { once: true });
    setTimeout(done, 1200);
  });
})();
