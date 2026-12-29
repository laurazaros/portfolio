{
  const body = document.body;
  const $ = (s, r = document) => r.querySelector(s);

  // Header colour on scroll, mobile menu
  const onScroll = () => body.classList.toggle('scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const burger = $('.burger');
  const menu = open => {
    body.classList.toggle('open', open);
    body.classList.toggle('locked', open);
    burger.setAttribute('aria-expanded', open);
    (open ? $('.close') : burger).focus();
  };
  burger.onclick = () => menu(true);
  $('.close').onclick = () => menu(false);
  document.querySelectorAll('.head nav a').forEach(a => a.addEventListener('click', () => {
    body.classList.remove('open', 'locked');
    burger.setAttribute('aria-expanded', false);
  }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && body.classList.contains('open')) menu(false); });
  $('.top').onclick = () => scrollTo(0, 0);

  // Lightbox
  const box = $('.box'), big = $('.box img');
  let set = [], at = 0, x0 = null;
  const show = i => {
    at = (i + set.length) % set.length;
    big.src = set[at].dataset.full;
    big.alt = $('img', set[at]).alt;
  };
  document.querySelectorAll('.grid').forEach(g => {
    const all = [...g.querySelectorAll('button')];
    all.forEach((b, i) => b.onclick = () => { set = all; show(i); box.showModal(); body.classList.add('locked'); });
  });
  box.addEventListener('close', () => { body.classList.remove('locked'); big.removeAttribute('src'); });
  box.onclick = e => { if (e.target === box || e.target === big || e.target.closest('.x')) box.close(); };
  $('.prev').onclick = () => show(at - 1);
  $('.next').onclick = () => show(at + 1);
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });
  box.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', e => {
    if (x0 === null) return;
    const d = e.changedTouches[0].clientX - x0;
    if (Math.abs(d) > 50) show(at + (d < 0 ? 1 : -1));
    x0 = null;
  });

  // Drawings and notes: play once when visible, then drop the overlay so only the original picture remains
  const calm = !document.documentElement.classList.contains('anim');
  const ready = i => !i || i.complete ? Promise.resolve() : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000); });
  const play = async el => {
    const s = $('.ink', el), pic = $('img', el);
    pic.loading = 'eager';
    await ready(pic);
    el.classList.add('go');
    setTimeout(() => el.classList.add('done'), 900);
    if (s) setTimeout(() => s.remove(), s.dataset.end * 1000);
  };
  if (!calm) {
    const hero = $('.hero');
    if (hero) play(hero);
    const see = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { see.unobserve(e.target); play(e.target); }
    }), { threshold: .3 });
    document.querySelectorAll('.paper').forEach(p => see.observe(p));
  }

  // Contact form (form action, otherwise Netlify Forms). "Thank you!" appears only once the server accepted the message.
  const form = $('form');
  if (form) form.onsubmit = async e => {
    e.preventDefault();
    const note = $('.note'), btn = $('.send'), preview = 'preview' in form.dataset;
    btn.disabled = true;
    try {
      if (preview) throw new Error('preview');
      const r = await fetch(form.getAttribute('action') || '/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }, body: new URLSearchParams(new FormData(form)) });
      if (!r.ok) throw new Error(r.status);
      form.hidden = true;
      note.textContent = 'Thank you!';
    } catch {
      note.textContent = preview ? 'This is a preview, so nothing was sent.' : 'Sorry, your message could not be sent. Please try again or reach me on LinkedIn.';
      btn.disabled = false;
    }
    note.hidden = false;
  };
}
