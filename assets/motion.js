/**
 * motion.js — Scroll & interaction animations for Rungta Event Hub
 * Works on every page. No dependencies.
 */
(function () {
  'use strict';

  /* ── Skip for admin pages ── */
  if (window.location.pathname.includes('admin')) return;

  /* ── Respect prefers-reduced-motion ── */
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  /* ════════════════════════════════════════════════
     1. INJECT GLOBAL MOTION STYLES
  ════════════════════════════════════════════════ */
  const style = document.createElement('style');
  style.textContent = `

    /* ── Scroll-reveal base ── */
    .m-hidden {
      opacity: 0;
      transform: translateY(28px);
      transition: opacity 0.65s cubic-bezier(.22,.68,0,1.2),
                  transform 0.65s cubic-bezier(.22,.68,0,1.2);
      will-change: opacity, transform;
    }
    .m-hidden.m-left  { transform: translateX(-32px); }
    .m-hidden.m-right { transform: translateX(32px); }
    .m-hidden.m-scale { transform: scale(0.92); }
    .m-hidden.m-up    { transform: translateY(40px); }

    .m-visible {
      opacity: 1 !important;
      transform: none !important;
    }

    /* ── Stagger children ── */
    .m-stagger > * {
      opacity: 0;
      transform: translateY(22px);
      transition: opacity 0.55s cubic-bezier(.22,.68,0,1.2),
                  transform 0.55s cubic-bezier(.22,.68,0,1.2);
      will-change: opacity, transform;
    }
    .m-stagger.m-visible > * { opacity: 1; transform: none; }
    .m-stagger > *:nth-child(1)  { transition-delay: 0.00s; }
    .m-stagger > *:nth-child(2)  { transition-delay: 0.08s; }
    .m-stagger > *:nth-child(3)  { transition-delay: 0.16s; }
    .m-stagger > *:nth-child(4)  { transition-delay: 0.24s; }
    .m-stagger > *:nth-child(5)  { transition-delay: 0.32s; }
    .m-stagger > *:nth-child(6)  { transition-delay: 0.40s; }
    .m-stagger > *:nth-child(7)  { transition-delay: 0.48s; }
    .m-stagger > *:nth-child(8)  { transition-delay: 0.56s; }
    .m-stagger > *:nth-child(9)  { transition-delay: 0.64s; }
    .m-stagger > *:nth-child(n+10) { transition-delay: 0.72s; }

    /* ── Page entrance wipe ── */
    @keyframes m-page-in {
      from { opacity: 0; transform: translateY(14px); }
      to   { opacity: 1; transform: none; }
    }
    .m-page-enter {
      animation: m-page-in 0.55s cubic-bezier(.22,.68,0,1.2) both;
    }

    /* ── Hero title letter pop ── */
    @keyframes m-letter-pop {
      from { opacity: 0; transform: translateY(16px) scale(0.94); }
      to   { opacity: 1; transform: none; }
    }
    .m-letter {
      display: inline-block;
      animation: m-letter-pop 0.5s cubic-bezier(.22,.68,0,1.2) both;
    }

    /* ── Number count-up shimmer ── */
    @keyframes m-num-flash {
      0%   { color: inherit; }
      40%  { color: #38BDF8; text-shadow: 0 0 18px rgba(56,189,248,0.6); }
      100% { color: inherit; }
    }
    .m-counted { animation: m-num-flash 0.6s ease both; }

    /* ── Magnetic hover on cards ── */
    .m-mag {
      transition: transform 0.25s cubic-bezier(.22,.68,0,1.2),
                  box-shadow 0.25s ease,
                  border-color 0.25s ease;
    }

    /* ── Glide line under nav links ── */
    .nav-links a, .links a {
      position: relative;
    }
    .nav-links a::after, .links a::after {
      content: '';
      position: absolute;
      left: 0; right: 100%; bottom: -3px;
      height: 1.5px;
      background: #38BDF8;
      border-radius: 2px;
      transition: right 0.25s cubic-bezier(.22,.68,0,1.2);
    }
    .nav-links a:hover::after,
    .nav-links a.active::after,
    .links a:hover::after,
    .links a.active::after {
      right: 0;
    }

    /* ── Scroll progress bar at top ── */
    #m-progress {
      position: fixed;
      top: 0; left: 0;
      height: 2px;
      width: 0%;
      background: linear-gradient(90deg, #1E88E5, #38BDF8, #22D3EE);
      z-index: 9999;
      pointer-events: none;
      transition: width 0.1s linear;
      box-shadow: 0 0 8px rgba(56,189,248,0.6);
    }

    /* ── Timeline dot animate ── */
    @keyframes m-dot-pop {
      from { transform: scale(0); opacity: 0; }
      to   { transform: scale(1); opacity: 1; }
    }
    .t-dot, .timeline-dot {
      animation: m-dot-pop 0.4s cubic-bezier(.22,.68,0,1.2) both;
    }

    /* ── Button ripple ── */
    .m-ripple {
      position: relative;
      overflow: hidden;
    }
    .m-ripple-wave {
      position: absolute;
      border-radius: 50%;
      background: rgba(255,255,255,0.18);
      transform: scale(0);
      animation: m-ripple-anim 0.55s linear;
      pointer-events: none;
    }
    @keyframes m-ripple-anim {
      to { transform: scale(4); opacity: 0; }
    }

    /* ── Seat bar fill animation ── */
    .seat-fill, .m-bar-fill {
      width: 0 !important;
      transition: width 1.1s cubic-bezier(.22,.68,0,1.2) !important;
    }
    .seat-fill.m-bar-go, .m-bar-fill.m-bar-go {
      width: var(--bar-w) !important;
    }

    /* ── Parallax hero overlay ── */
    .m-parallax {
      will-change: transform;
    }

    /* ── Float badge on hero kicker ── */
    @keyframes m-float {
      0%, 100% { transform: translateY(0px); }
      50%       { transform: translateY(-5px); }
    }
    .hero-kicker, .eyebrow, .boot-line {
      animation: m-float 4s ease-in-out infinite;
    }

    /* ── Glow pulse on CTA buttons ── */
    @keyframes m-cta-pulse {
      0%, 100% { box-shadow: 0 0 18px rgba(56,189,248,0.3); }
      50%       { box-shadow: 0 0 32px rgba(56,189,248,0.6), 0 0 60px rgba(56,189,248,0.2); }
    }
    .btn-primary, .nav-cta, .btn.btn-primary {
      animation: m-cta-pulse 3s ease-in-out infinite;
    }

    /* ── Card tilt shine ── */
    .m-shine::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: radial-gradient(
        600px circle at var(--mx, 50%) var(--my, 50%),
        rgba(56,189,248,0.07),
        transparent 55%
      );
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.4s ease;
    }
    .m-shine:hover::after { opacity: 1; }
  `;
  document.head.appendChild(style);

  /* ════════════════════════════════════════════════
     2. SCROLL PROGRESS BAR
  ════════════════════════════════════════════════ */
  const bar = document.createElement('div');
  bar.id = 'm-progress';
  document.body.prepend(bar);

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = total > 0 ? (scrolled / total * 100) + '%' : '0%';
  }, { passive: true });

  /* ════════════════════════════════════════════════
     3. PAGE ENTRANCE
  ════════════════════════════════════════════════ */
  const mainEl = document.querySelector('main') || document.querySelector('.page-header') || document.querySelector('.hero');
  if (mainEl) mainEl.classList.add('m-page-enter');

  /* ════════════════════════════════════════════════
     4. TAG ELEMENTS FOR SCROLL-REVEAL
  ════════════════════════════════════════════════ */
  function tag() {
    /* ── grids that stagger their children ── */
    const staggerSelectors = [
      '.events-grid', '.gallery-grid', '.speakers-grid', '.stats-grid',
      '.track-grid', '.pillar-grid', '.benefit-grid', '.team-grid',
      '.phase-grid', '.stat-grid', '.venue-grid', '.venues-grid',
      '.about-grid', '.footer-grid', '.head-stats',
      '.hero-btns', '.cta-row',
    ];
    staggerSelectors.forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        if (!el.dataset.mTagged) {
          el.classList.add('m-hidden', 'm-stagger');
          el.dataset.mTagged = '1';
        }
      });
    });

    /* ── individual reveal elements ── */
    const revealSelectors = [
      '.section-label', '.eyebrow',
      '.section-title', '.section-head h2', '.page-head h1', '.page-hero h1',
      '.section-desc', '.section-head p', '.page-head p', '.page-hero p',
      '.boot-line',
      '.countdown', '.countdown-box',
      '.about-copy', '.venue-copy',
      '.photo-banner', '.spotlight',
      '.t-card', '.timeline-item',
      '.faq-item',
      '.register-banner',
      '.phase-card',
      '.track-card',
      '.speaker-card',
      '.gallery-card',
      '.event-card',
      '.stat-cell',
      '.venue-card',
      '.pillar-card',
      '.benefit-card',
      '.wizard',
      '.map-card',
    ];
    revealSelectors.forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        /* don't double-tag stagger children */
        if (!el.dataset.mTagged && !el.closest('.m-stagger')) {
          el.classList.add('m-hidden');
          el.dataset.mTagged = '1';
        }
      });
    });

    /* ── left/right alternating on timeline items ── */
    document.querySelectorAll('.t-item').forEach((el, i) => {
      if (!el.dataset.mTagged) {
        el.classList.add('m-hidden', i % 2 === 0 ? 'm-left' : 'm-right');
        el.dataset.mTagged = '1';
      }
    });

    /* ── scale on stat cells ── */
    document.querySelectorAll('.stat-cell, .cd-item, .countdown .unit').forEach(el => {
      if (!el.dataset.mTagged) {
        el.classList.add('m-hidden', 'm-scale');
        el.dataset.mTagged = '1';
      }
    });

    /* ── cards get mag + shine ── */
    document.querySelectorAll(
      '.event-card, .gallery-card, .speaker-card, .track-card, .venue-card, .pillar-card, .benefit-card, .team-card, .glass, .stat-card'
    ).forEach(el => {
      el.classList.add('m-mag', 'm-shine');
      el.style.position = el.style.position || 'relative';
    });

    /* ── buttons get ripple ── */
    document.querySelectorAll(
      '.btn-primary, .btn-ghost, .nav-cta, .btn, .btn.btn-primary, a.btn-primary, a.btn-ghost'
    ).forEach(el => {
      if (!el.dataset.mRipple) {
        el.classList.add('m-ripple');
        el.dataset.mRipple = '1';
      }
    });
  }

  /* ════════════════════════════════════════════════
     5. INTERSECTION OBSERVER (scroll reveal)
  ════════════════════════════════════════════════ */
  function revealElement(el) {
    if (!el || el.classList.contains('m-visible')) return;
    el.classList.add('m-visible');
    io.unobserve(el);

    /* trigger number count-up for stat numbers */
    el.querySelectorAll('.stat-num, .cd-val, .stat-card b, .countdown .unit b').forEach(numEl => {
      countUp(numEl);
    });
    /* also trigger if the visible element itself is a number */
    if (el.matches('.stat-num, .cd-val, .stat-card b')) countUp(el);

    /* animate seat bars */
    el.querySelectorAll('.seat-fill').forEach(fill => {
      const w = fill.style.width || fill.getAttribute('style')?.match(/width:\s*([\d.]+%)/)?.[1];
      if (w) {
        fill.style.setProperty('--bar-w', w);
        fill.style.width = '0';
        requestAnimationFrame(() => fill.classList.add('m-bar-go'));
      }
    });
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      revealElement(entry.target);
    });
  }, { threshold: 0.01, rootMargin: '0px 0px 80px 0px' });

  function observeAll() {
    const viewBottom = (window.innerHeight || document.documentElement.clientHeight) + 80;
    document.querySelectorAll('.m-hidden:not(.m-visible)').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= viewBottom) {
        revealElement(el);
      } else {
        io.observe(el);
      }
    });
  }

  /* ════════════════════════════════════════════════
     6. NUMBER COUNT-UP
  ════════════════════════════════════════════════ */
  function countUp(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const raw = el.textContent.trim();
    const match = raw.match(/([\d,]+)/);
    if (!match) return;
    const target = parseInt(match[1].replace(/,/g, ''), 10);
    if (!target || target < 2) return;
    const suffix = raw.replace(match[0], '').replace(/^[\d,]+/, '');
    const prefix = raw.slice(0, raw.indexOf(match[0]));
    const duration = 900;
    const start = performance.now();
    function step(now) {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      const val = Math.round(ease * target);
      el.textContent = prefix + val.toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(step);
      else {
        el.textContent = prefix + target.toLocaleString() + suffix;
        el.classList.add('m-counted');
      }
    }
    requestAnimationFrame(step);
  }

  /* ════════════════════════════════════════════════
     7. RIPPLE ON CLICK
  ════════════════════════════════════════════════ */
  document.addEventListener('click', e => {
    const btn = e.target.closest('.m-ripple');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.6;
    const wave = document.createElement('span');
    wave.className = 'm-ripple-wave';
    wave.style.cssText = `
      width: ${size}px; height: ${size}px;
      left: ${e.clientX - rect.left - size / 2}px;
      top:  ${e.clientY - rect.top  - size / 2}px;
    `;
    btn.appendChild(wave);
    wave.addEventListener('animationend', () => wave.remove());
  });

  /* ════════════════════════════════════════════════
     8. MAGNETIC CARD TILT + SHINE
  ════════════════════════════════════════════════ */
  document.addEventListener('mousemove', e => {
    const card = e.target.closest('.m-mag');
    if (!card) {
      /* reset any card that lost hover */
      document.querySelectorAll('.m-mag[data-tilt]').forEach(c => {
        c.style.transform = '';
        delete c.dataset.tilt;
      });
      return;
    }
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    const tiltX = dy * -5;
    const tiltY = dx * 5;
    card.style.transform = `perspective(700px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(4px)`;
    card.dataset.tilt = '1';

    /* update shine origin */
    const mx = ((e.clientX - rect.left) / rect.width) * 100;
    const my = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty('--mx', mx + '%');
    card.style.setProperty('--my', my + '%');
  });

  document.addEventListener('mouseleave', e => {
    const card = e.target.closest('.m-mag');
    if (card) {
      card.style.transform = '';
      delete card.dataset.tilt;
    }
  }, true);

  /* ════════════════════════════════════════════════
     9. PARALLAX ON HERO SCRIM / SLIDESHOW
  ════════════════════════════════════════════════ */
  const parallaxTarget = document.querySelector('.hero-scrim') || document.querySelector('.slideshow') || document.querySelector('.video-bg-wrap');
  if (parallaxTarget) {
    parallaxTarget.classList.add('m-parallax');
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      parallaxTarget.style.transform = `translateY(${y * 0.28}px)`;
    }, { passive: true });
  }

  /* ════════════════════════════════════════════════
     10. HERO TITLE LETTER ANIMATION
  ════════════════════════════════════════════════ */
  function animateHeroTitle() {
    const titleEl = document.querySelector('.hero-title, .hero h1, .page-hero h1, .page-head h1');
    if (!titleEl || titleEl.dataset.mLettered) return;
    titleEl.dataset.mLettered = '1';

    /* Wrap lines not individual letters (keeps semantics, animates per word) */
    const words = titleEl.innerHTML.split(/(<[^>]+>|\s+)/);
    let delay = 0;
    titleEl.innerHTML = words.map(part => {
      if (!part.trim() || part.startsWith('<')) return part;
      const span = `<span class="m-letter" style="animation-delay:${delay}s">${part}</span>`;
      delay += 0.06;
      return span;
    }).join('');
  }

  /* ════════════════════════════════════════════════
     11. SECTION HEADER FADE-IN ON LOAD
  ════════════════════════════════════════════════ */
  function animateHeroSection() {
    const hero = document.querySelector('.hero-content, .page-header .glass, .page-header > *');
    if (hero && !hero.dataset.mHero) {
      hero.dataset.mHero = '1';
      hero.style.opacity = '0';
      hero.style.transform = 'translateY(24px)';
      hero.style.transition = 'opacity 0.75s cubic-bezier(.22,.68,0,1.2), transform 0.75s cubic-bezier(.22,.68,0,1.2)';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        hero.style.opacity = '1';
        hero.style.transform = 'none';
      }));
    }
  }

  /* ════════════════════════════════════════════════
     12. NAV LINK ACTIVE HIGHLIGHT
  ════════════════════════════════════════════════ */
  function setActiveNav() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a, .links a').forEach(a => {
      const href = a.getAttribute('href') || '';
      if (href === path || href === '/' + path) {
        a.classList.add('active');
      }
    });
  }

  /* ════════════════════════════════════════════════
     13. SMOOTH ANCHOR SCROLL with offset
  ════════════════════════════════════════════════ */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });

  /* ════════════════════════════════════════════════
     14. OBSERVE DYNAMICALLY ADDED ELEMENTS
        (for pages that render cards via JS)
  ════════════════════════════════════════════════ */
  const mutObs = new MutationObserver(() => {
    tag();
    observeAll();
  });
  mutObs.observe(document.body, { childList: true, subtree: true });

  /* ════════════════════════════════════════════════
     INIT
  ════════════════════════════════════════════════ */
  function init() {
    setActiveNav();
    animateHeroTitle();
    animateHeroSection();
    tag();
    observeAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
