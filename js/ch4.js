/* Глава 4: заголовок + плитка-плакат. Плитки собираются по скроллу:
   открываются по очереди, вступление «читается», старое значение перечёркивается,
   новое заливается зелёным, цифры 2024 поднимаются по одной. */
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

  /* ---------- плитка ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 760px)');
  const poster = document.getElementById('ch4Poster');
  const q = (s) => poster.querySelector(s);
  const cells = { rep: q('.k__rep'), lead: q('.k__lead'), dict: q('.k__dict'), num: q('.k__num'), src: q('.k__src') };
  const repIn = q('.k__repIn'), pat = q('.k__pat'), oldDef = q('.k__old'), newDef = q('.k__new');
  const digits = [...q('.k__year').children];

  // вступление — по словам
  const lead = document.getElementById('ch4Lead');
  lead.querySelectorAll('p').forEach(p => {
    [...p.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/([ \n\t]+)/).forEach(part => {
          if (!part) return;
          if (/^[ \n\t]+$/.test(part)) { frag.append(' '); return; }
          const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) n.classList.add('w');
    });
  });
  const words = [...lead.querySelectorAll('.w')];

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const span = (t, a, b) => clamp((t - a) / (b - a));

  // ноутбук: одна шкала на всю сцену; телефон: у каждой плитки своя — по её месту на экране
  function local(el) { const r = el.getBoundingClientRect(); return clamp((innerHeight * .95 - r.top) / (innerHeight * .7)); }

  function frame() {
    let t;
    if (reduce) t = { rep: 1, lead: 1, dict: 1, num: 1, src: 1, read: 1, st: 1, hl: 1, yr: 1, drift: 0 };
    else if (mobile.matches) {
      const L = Object.fromEntries(Object.entries(cells).map(([k, el]) => [k, local(el)]));
      t = { rep: span(L.rep, 0, .45), lead: span(L.lead, 0, .45), dict: span(L.dict, 0, .45), num: span(L.num, 0, .45), src: span(L.src, 0, .45),
            read: span(L.lead, .3, 1), st: span(L.dict, .5, .7), hl: span(L.dict, .7, .95), yr: span(L.num, .35, .9),
            drift: L.rep };
    } else {
      const r = poster.getBoundingClientRect();
      const p = clamp((innerHeight - r.top) / r.height);   // 0 — сцена только показалась, 1 — уходит
      t = { rep: span(p, .06, .3), lead: span(p, .1, .34), dict: span(p, .16, .4), num: span(p, .22, .46), src: span(p, .28, .5),
            read: span(p, .3, .58), st: span(p, .55, .64), hl: span(p, .63, .76), yr: span(p, .46, .7),
            drift: p };
    }
    for (const k in cells) cells[k].style.setProperty('--c', (1 - ease(t[k])).toFixed(4));
    repIn.style.setProperty('--ry', (-t.drift * 45).toFixed(2) + '%');
    pat.style.setProperty('--px', (-t.drift * 30).toFixed(2) + '%');
    const lit = Math.round(t.read * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < lit));
    oldDef.style.setProperty('--st', t.st.toFixed(3));
    newDef.style.setProperty('--hl', t.hl.toFixed(3));
    digits.forEach((d, i) => d.style.setProperty('--d', ease(span(t.yr, i * .18, i * .18 + .46)).toFixed(3)));
  }
  let raf = 0;
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; frame(); }); }, { passive: true });
  addEventListener('resize', frame);
  frame();
})();
