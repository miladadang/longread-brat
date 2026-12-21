/* Блок 2: при скролле обложка из первого экрана улетает в телефон,
   текст справа заливается цветом по мере чтения. Всё привязано к прокрутке. */
(() => {
  const hero = document.getElementById('hero');
  const story = document.getElementById('story');
  const sq = document.getElementById('sq');
  const slot = document.getElementById('slot');
  const flyer = document.getElementById('flyer');
  const text = document.getElementById('storyText');
  const fadeEls = [...document.querySelectorAll('.hero__title, .hero__foot, .hero__stickers')];

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

  /* ---------- текст режем на слова; выделенное <mark> — одно целое, чтобы полоса шла без разрывов ---------- */
  text.querySelectorAll('p').forEach(p => {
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
      } else if (n.tagName === 'MARK') n.classList.add('w');
    });
  });
  const words = [...text.querySelectorAll('.w')];

  function sizeSlot() { slot.style.setProperty('--sq', slot.offsetWidth + 'px'); }

  function frame() {
    const H = innerHeight;
    const p = clamp(scrollY / hero.offsetHeight, 0, 1);

    // 1. текст первого экрана уходит
    const f = 1 - clamp(p * 2.2, 0, 1);
    fadeEls.forEach(e => (e.style.opacity = f));

    // 2. обложка летит в телефон
    if (p <= 0) {
      flyer.style.visibility = 'hidden'; sq.style.opacity = '';
      story.classList.add('is-waiting');
    } else if (p < 1) {
      const a = sq.getBoundingClientRect(), b = slot.getBoundingClientRect();
      const e = ease(p);
      const w = lerp(sq.offsetWidth, b.width, e);
      const cx = lerp(a.left + a.width / 2, b.left + b.width / 2, e);
      const cy = lerp(a.top + a.height / 2, b.top + b.height / 2, e);
      flyer.style.setProperty('--sq', w + 'px');
      flyer.style.transform = `translate(${cx - w / 2}px, ${cy - w / 2}px) rotate(${lerp(-4, 0, e)}deg)`;
      flyer.style.visibility = 'visible'; sq.style.opacity = '0';
      story.classList.add('is-waiting');
    } else {
      flyer.style.visibility = 'hidden'; sq.style.opacity = '0';
      story.classList.remove('is-waiting');
    }

    // 3. текст заливается по мере прокрутки блока
    const r = story.getBoundingClientRect();
    const q = clamp(-r.top / (story.offsetHeight - H), 0, 1);
    const read = clamp((q - .04) / .82, 0, 1) * words.length;
    words.forEach((w, i) => w.classList.toggle('on', i < Math.round(read)));

    document.body.classList.toggle('in-story', r.top < H * .5 && r.bottom > H * .5);
  }

  let raf = 0;
  const req = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; frame(); }); };
  addEventListener('scroll', req, { passive: true });
  addEventListener('resize', () => { sizeSlot(); req(); });
  sizeSlot(); frame();
  document.fonts.ready.then(() => { sizeSlot(); frame(); });
})();
