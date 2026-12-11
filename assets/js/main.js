/* ==========================================================
   ELIV. Marketing Digital  |  motion
   ========================================================== */

/* ---- Contatos: preencha aqui ---- */
const CONTATO = {
  whatsapp: '5534992511474', // só números com DDI e DDD, ex: '5511999999999'
  whatsappMsg: 'Olá, Eliv! Vim pelo site e quero conversar sobre a minha marca.',
  instagram: 'elivcomunicacoes', // ex: 'eliv.marketing' (sem @)
  email: 'elivcomunicacoes@gmail.com', // ex: 'contato@elivcomunicacoes.com.br'
  fundadora: 'Gabriela Baldoino' // nome da fundadora, ex: 'Maria Silva'
};

(function () {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- conteúdo dinâmico ---------- */
  $$('[data-ano]').forEach(el => (el.textContent = new Date().getFullYear()));
  if (CONTATO.fundadora) $$('[data-fundadora-nome]').forEach(el => (el.textContent = CONTATO.fundadora));
  $$('[data-contato]').forEach(a => {
    const k = a.dataset.contato;
    if (k === 'whatsapp' && CONTATO.whatsapp) a.href = `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(CONTATO.whatsappMsg)}`;
    if (k === 'instagram' && CONTATO.instagram) a.href = `https://instagram.com/${CONTATO.instagram}`;
    if (k === 'email' && CONTATO.email) a.href = `mailto:${CONTATO.email}`;
  });
  if (CONTATO.instagram) $$('[data-contato-texto="instagram"]').forEach(el => (el.textContent = '@' + CONTATO.instagram));
  if (CONTATO.email) $$('[data-contato-texto="email"]').forEach(el => (el.textContent = CONTATO.email));
  else $$('[data-contato="email"]').forEach(el => el.remove());

  /* ---------- sem GSAP? mostra tudo e sai ---------- */
  if (!window.gsap || !window.ScrollTrigger) {
    root.classList.remove('js');
    root.classList.add('no-js');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- split helpers ---------- */
  function splitChars(el) {
    const txt = el.textContent;
    el.textContent = '';
    return [...txt].map(c => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c === ' ' ? ' ' : c;
      el.appendChild(s);
      return s;
    });
  }
  function splitWords(el) {
    const out = [];
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span');
            w.className = 'word';
            w.textContent = part;
            frag.appendChild(w);
            out.push(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    return out;
  }

  /* ---------- menu mobile ---------- */
  const burger = $('.nav__burger');
  const menu = $('#menu');
  let menuOpen = false;
  function toggleMenu(force) {
    menuOpen = typeof force === 'boolean' ? force : !menuOpen;
    root.classList.toggle('menu-open', menuOpen);
    burger.setAttribute('aria-expanded', menuOpen);
    burger.setAttribute('aria-label', menuOpen ? 'Fechar menu' : 'Abrir menu');
    if (menuOpen) {
      lenis && lenis.stop();
      gsap.set(menu, { visibility: 'visible' });
      gsap.to(menu, { clipPath: 'inset(0 0 0% 0)', duration: reduced ? 0 : .8, ease: 'expo.inOut' });
      gsap.fromTo($$('a', menu), { yPercent: 110 }, { yPercent: 0, duration: reduced ? 0 : .8, stagger: .06, ease: 'expo.out', delay: reduced ? 0 : .3 });
    } else {
      lenis && lenis.start();
      gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: reduced ? 0 : .7, ease: 'expo.inOut', onComplete: () => gsap.set(menu, { visibility: 'hidden' }) });
    }
  }
  burger.addEventListener('click', () => toggleMenu());

  /* ---------- Lenis ---------- */
  let lenis = null;
  if (!reduced && window.Lenis) {
    lenis = new Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('[data-scroll]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (!id || !id.startsWith('#')) return;
    const target = id === '#topo' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    if (menuOpen) toggleMenu(false);
    if (lenis) lenis.scrollTo(target, { duration: 1.6, offset: 0 });
    else if (target === 0) window.scrollTo(0, 0);
    else target.scrollIntoView();
  }));

  /* ---------- nav esconde ao rolar ---------- */
  const nav = $('.nav');
  ScrollTrigger.create({
    start: 'top -120',
    onUpdate: self => nav.classList.toggle('is-hidden', self.direction === 1 && !menuOpen)
  });

  /* ---------- corujas: olhos seguem o mouse ---------- */
  const eyeSets = $$('.hero__owl svg, .method__eye svg');
  const pupils = eyeSets.map(svg => ({ svg, p: $$('.pupil', svg) }));
  const lookAt = (x, y) => {
    pupils.forEach(({ svg, p }) => {
      const r = svg.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const sx = r.width / 343;
      p.forEach(c => {
        const cx = r.left + (+c.getAttribute('cx')) * sx;
        const cy = r.top + 139 * sx;
        const a = Math.atan2(y - cy, x - cx);
        const d = Math.min(1, Math.hypot(x - cx, y - cy) / 300) * 26;
        gsap.to(c, { x: Math.cos(a) * d, y: Math.sin(a) * d, duration: .5, ease: 'power3.out', overwrite: 'auto' });
      });
    });
  };
  if (!reduced) {
    if (fine) window.addEventListener('mousemove', e => lookAt(e.clientX, e.clientY), { passive: true });
    else {
      // em telas de toque, a coruja olha em volta sozinha
      const wander = () => { lookAt(Math.random() * innerWidth, Math.random() * innerHeight); gsap.delayedCall(1.8 + Math.random() * 1.6, wander); };
      gsap.delayedCall(2, wander);
    }
    // piscadinha
    const blink = () => {
      pupils.forEach(({ p }) => gsap.to(p, { scaleY: .1, transformOrigin: '50% 50%', duration: .08, yoyo: true, repeat: 1, ease: 'power1.inOut' }));
      gsap.delayedCall(3 + Math.random() * 4, blink);
    };
    gsap.delayedCall(4, blink);
  }

  /* ---------- cursor ---------- */
  const cursor = $('.cursor');
  if (fine && !reduced) {
    const dot = $('.cursor__dot'), ring = $('.cursor__ring'), label = $('.cursor__ring span');
    const dx = gsap.quickTo(cursor, 'x', { duration: .12, ease: 'power3' });
    const dy = gsap.quickTo(cursor, 'y', { duration: .12, ease: 'power3' });
    const rx = gsap.quickTo(ring, 'x', { duration: .55, ease: 'power3' });
    const ry = gsap.quickTo(ring, 'y', { duration: .55, ease: 'power3' });
    window.addEventListener('mousemove', e => { cursor.classList.add('is-on'); dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', () => { label.textContent = el.dataset.cursor; cursor.classList.add('is-hover'); });
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
    });
    $$('a:not([data-cursor]), button').forEach(el => {
      el.addEventListener('mouseenter', () => gsap.to(ring, { scale: 1.5, duration: .3 }));
      el.addEventListener('mouseleave', () => gsap.to(ring, { scale: 1, duration: .3 }));
    });
  } else if (cursor) cursor.remove();

  /* ---------- hero: split ---------- */
  const titleSpan = $('.hero__title span');
  const chars = splitChars(titleSpan);

  /* ---------- reduzido: mostra tudo, sem coreografia ---------- */
  if (reduced) {
    gsap.set('.rv, .rv-hero', { opacity: 1, y: 0 });
    return;
  }

  /* ---------- loader + intro ---------- */
  const loader = $('.loader');
  const lPath = $('.loader__owl path');
  const lEyes = $$('.loader__owl circle');
  const count = $('.loader__count');
  const len = lPath.getTotalLength();
  gsap.set(lPath, { strokeDasharray: len, strokeDashoffset: len });
  gsap.set('.rv-hero', { opacity: 0, y: 30 });
  gsap.set(chars, { yPercent: 110, rotate: 6 });
  gsap.set('.hero__photo', { yPercent: 40, scale: .92, opacity: 0 });
  if (lenis) lenis.stop();
  window.scrollTo(0, 0);

  const counter = { v: 0 };
  const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  intro
    .to(lPath, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, 0)
    .to(counter, { v: 100, duration: 1.9, ease: 'power2.inOut', onUpdate: () => (count.textContent = Math.round(counter.v)) }, 0)
    .fromTo(lEyes, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: .5, stagger: .08, ease: 'back.out(3)' }, 1.2)
    .to(lPath, { fill: '#F3EBDF', duration: .4, ease: 'none' }, 1.5)
    .to('.loader__owl', { scale: .8, opacity: 0, duration: .6, ease: 'power3.in' }, 2.1)
    .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, 2.3)
    .set(loader, { display: 'none' })
    .to(chars, { yPercent: 0, rotate: 0, duration: 1.4, stagger: .05 }, 2.75)
    .to('.hero__photo', { yPercent: 0, scale: 1, opacity: 1, duration: 1.6 }, 2.85)
    .to('.rv-hero', { opacity: 1, y: 0, duration: 1.2, stagger: .08 }, 3.15)
    .add(() => { lenis && lenis.start(); ScrollTrigger.refresh(); }, 3.2);

  /* ---------- hero: scroll ---------- */
  const mid = (chars.length - 1) / 2;
  const heroTl = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  chars.forEach((c, i) => heroTl.to(c, { xPercent: (i - mid) * 22, yPercent: -Math.abs(i - mid) * 6, ease: 'none' }, 0));
  heroTl
    .to('.hero__title', { opacity: .25, ease: 'none' }, 0)
    .to('.hero__photo', { yPercent: 12, scale: 1.08, ease: 'none' }, 0)
    .to('.hero__script', { yPercent: -60, ease: 'none' }, 0)
    .to('.hero__top', { yPercent: -80, opacity: 0, ease: 'none' }, 0);

  /* ---------- marquee reage à rolagem ---------- */
  const track = $('.marquee__track');
  const item = $('.marquee__item');
  track.appendChild(item.cloneNode(true));
  const marq = gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
  let dir = 1;
  ScrollTrigger.create({
    trigger: '.marquee', start: 'top bottom', end: 'bottom top',
    onUpdate: self => {
      const v = self.getVelocity();
      if (self.direction !== dir) dir = self.direction;
      gsap.to(marq, { timeScale: dir * Math.min(6, 1 + Math.abs(v) / 300), duration: .2, overwrite: true });
      gsap.to(marq, { timeScale: dir, duration: 1.2, delay: .2, ease: 'power2.out' });
    }
  });

  /* ---------- manifesto: palavras acendem ---------- */
  const words = splitWords($('[data-words]'));
  gsap.to(words, {
    opacity: 1, stagger: .1, ease: 'none',
    scrollTrigger: { trigger: '.manifesto__text', start: 'top 80%', end: 'bottom 45%', scrub: true }
  });
  gsap.from('.manifesto__label', { scaleX: 0, transformOrigin: 'left', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.manifesto', start: 'top 85%' } });

  /* ---------- reveals genéricos ---------- */
  ScrollTrigger.batch('.rv', {
    start: 'top 88%',
    onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 1.2, stagger: .1, ease: 'expo.out', overwrite: true })
  });

  /* ---------- serviços: rolagem horizontal ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const tr = $('.services__track');
    const dist = () => tr.scrollWidth - innerWidth;
    const h = gsap.to(tr, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.services', pin: '.services__pin', start: 'top top', end: () => '+=' + dist(), scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    gsap.to('.services__progress i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.services', start: 'top top', end: () => '+=' + dist(), scrub: true } });
    $$('.card').forEach(card => {
      gsap.from(card, { rotate: 8, yPercent: 18, opacity: .2, ease: 'none',
        scrollTrigger: { trigger: card, containerAnimation: h, start: 'left 100%', end: 'left 55%', scrub: true } });
      gsap.from($('.card__icon', card), { rotate: -180, scale: .4, ease: 'none',
        scrollTrigger: { trigger: card, containerAnimation: h, start: 'left 100%', end: 'left 50%', scrub: true } });
    });
  });
  mm.add('(max-width: 900px)', () => {
    $$('.card').forEach(card => gsap.from(card, { y: 80, opacity: 0, rotate: 3, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 90%' } }));
  });
  if (fine) $$('.card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', px * 100 + '%');
      card.style.setProperty('--my', py * 100 + '%');
      gsap.to(card, { rotateY: (px - .5) * 10, rotateX: (.5 - py) * 10, transformPerspective: 900, duration: .6, ease: 'power3.out' });
    });
    card.addEventListener('mouseleave', () => gsap.to(card, { rotateX: 0, rotateY: 0, duration: .9, ease: 'elastic.out(1,.5)' }));
  });

  /* ---------- método ---------- */
  gsap.to('.method__line i', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.method__steps', start: 'top 60%', end: 'bottom 60%', scrub: true } });
  $$('.step').forEach(step => {
    ScrollTrigger.create({ trigger: step, start: 'top 60%', end: 'bottom 60%', toggleClass: 'is-active' });
    gsap.from(step.children, { y: 60, opacity: 0, duration: 1.2, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: step, start: 'top 80%' } });
    gsap.fromTo($('.step__num', step), { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: step, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('.method__head h2', { yPercent: 30, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.method', start: 'top 75%' } });

  /* ---------- sobre ---------- */
  gsap.fromTo('.about__media', { clipPath: 'inset(100% 0 0 0 round 999px 999px 28px 28px)' }, {
    clipPath: 'inset(0% 0 0 0 round 999px 999px 28px 28px)', duration: 1.6, ease: 'expo.inOut',
    scrollTrigger: { trigger: '.about__media', start: 'top 80%' }
  });
  gsap.fromTo('.about__media img', { yPercent: 0, scale: 1.08 }, { yPercent: -8, scale: 1, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.to('.badge-rot', { rotate: 360, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.about__badge', { scale: 0, rotate: -90, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.about__media', start: 'top 60%' } });

  /* ---------- contato ---------- */
  gsap.from('.contact h2 .line > span', { yPercent: 110, rotate: 4, duration: 1.4, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.contact', start: 'top 70%' } });
  gsap.from('.contact__bgowl', { yPercent: 30, rotate: -12, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  gsap.from('.magnetic', { scale: 0, rotate: -120, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.contact__row', start: 'top 85%' } });
  gsap.from('.contact__links a', { y: 40, opacity: 0, duration: 1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.contact__row', start: 'top 85%' } });

  /* ---------- botão magnético ---------- */
  if (fine) $$('.magnetic, .nav__cta').forEach(btn => {
    const xTo = gsap.quickTo(btn, 'x', { duration: .6, ease: 'power3' });
    const yTo = gsap.quickTo(btn, 'y', { duration: .6, ease: 'power3' });
    btn.addEventListener('mousemove', e => {
      const r = btn.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * .35);
      yTo((e.clientY - r.top - r.height / 2) * .35);
    });
    btn.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  });

  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
