/* ==========================================================================
   PG CLINIC — Interações gerais
   Parallax do hero · scroll reveal · slider antes/depois · menu mobile
   ========================================================================== */

(() => {
  'use strict';

  const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------- Header ao rolar ----- */
  const header = document.querySelector('.site-header');
  const sticky = document.querySelector('.sticky-cta');

  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 60);
    if (sticky) sticky.classList.toggle('show', y > 620);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------- Menu mobile --------- */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const aberto = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', aberto);
      document.body.style.overflow = aberto ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }));
  }

  /* ------------------------------------------------- Parallax do hero ---- */
  // Parallax fica só no desktop: em telas pequenas o repaint por frame do
  // fundo do hero é o maior custo de scroll e o efeito quase não se percebe.
  const heroBg = document.querySelector('.hero-bg');
  const telaGrande = window.matchMedia('(min-width: 769px)').matches;
  if (heroBg && !reduz && telaGrande) {
    let ticking = false;
    const parallax = () => {
      const y = window.scrollY;
      if (y < window.innerHeight * 1.2) {
        heroBg.style.transform = `translate3d(0, ${y * 0.32}px, 0) scale(1.06)`;
      }
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(parallax); ticking = true; }
    }, { passive: true });
    parallax();
  }

  /* ------------------------------------------------- Scroll reveal ------- */
  const alvos = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && alvos.length) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -60px 0px' });
    alvos.forEach(a => io.observe(a));
  } else {
    alvos.forEach(a => a.classList.add('in'));
  }

  /* ------------------------------------------------- Antes / depois ------ */
  document.querySelectorAll('.ba-stage').forEach(stage => {
    const after = stage.querySelector('.ba-after');
    const handle = stage.querySelector('.ba-handle');
    if (!after || !handle) return;

    let arrastando = false;

    const setPos = clientX => {
      const r = stage.getBoundingClientRect();
      let p = ((clientX - r.left) / r.width) * 100;
      p = Math.max(0, Math.min(100, p));
      after.style.clipPath = `inset(0 0 0 ${p}%)`;
      handle.style.left = `${p}%`;
      stage.setAttribute('aria-valuenow', Math.round(p));
    };

    const start = e => {
      arrastando = true;
      stage.style.cursor = 'grabbing';
      setPos(e.touches ? e.touches[0].clientX : e.clientX);
    };
    const move = e => {
      if (!arrastando) return;
      if (e.touches) { setPos(e.touches[0].clientX); }
      else { e.preventDefault(); setPos(e.clientX); }
    };
    const end = () => { arrastando = false; stage.style.cursor = 'ew-resize'; };

    stage.addEventListener('mousedown', start);
    stage.addEventListener('touchstart', start, { passive: true });
    window.addEventListener('mousemove', move);
    window.addEventListener('touchmove', move, { passive: true });
    window.addEventListener('mouseup', end);
    window.addEventListener('touchend', end);

    // Clique simples também reposiciona
    stage.addEventListener('click', e => setPos(e.clientX));

    // Acessibilidade: setas do teclado
    stage.setAttribute('role', 'slider');
    stage.setAttribute('tabindex', '0');
    stage.setAttribute('aria-label', 'Comparar antes e depois');
    stage.setAttribute('aria-valuemin', '0');
    stage.setAttribute('aria-valuemax', '100');
    stage.setAttribute('aria-valuenow', '50');
    stage.addEventListener('keydown', e => {
      const atual = parseFloat(stage.getAttribute('aria-valuenow')) || 50;
      let novo = atual;
      if (e.key === 'ArrowLeft') novo = Math.max(0, atual - 4);
      else if (e.key === 'ArrowRight') novo = Math.min(100, atual + 4);
      else return;
      e.preventDefault();
      after.style.clipPath = `inset(0 0 0 ${novo}%)`;
      handle.style.left = `${novo}%`;
      stage.setAttribute('aria-valuenow', novo);
    });
  });

  /* ------------------------------------------------- Ano no rodapé ------- */
  const ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();
})();
