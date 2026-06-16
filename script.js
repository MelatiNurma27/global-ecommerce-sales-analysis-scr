/**
 * Global E-Commerce Sales Analysis
 * script.js — Kelompok 10 | Data Visualisasi 2026
 */

'use strict';

/* ══════════════════════════════════════
   1. NAVBAR — Sticky scroll + hamburger
══════════════════════════════════════ */
(function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  // Scroll shadow
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  // Hamburger toggle
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Close menu on link click (mobile)
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  // Active nav-link on scroll
  const sections = document.querySelectorAll('section[id]');
  const links    = navLinks.querySelectorAll('.nav-link');

  function setActiveLink() {
    const scrollY = window.scrollY + 100;
    sections.forEach(section => {
      const sectionTop    = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const id = section.getAttribute('id');
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        links.forEach(l => l.classList.remove('active'));
        const active = navLinks.querySelector(`[href="#${id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', setActiveLink, { passive: true });
})();


/* ══════════════════════════════════════
   2. INTERSECTION OBSERVER — Fade-in
══════════════════════════════════════ */
(function initFadeIn() {
  const targets = document.querySelectorAll('.fade-in, .fade-in-up');

  if (!targets.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger delay for groups of elements
        const delay = entry.target.dataset.delay
          ? parseFloat(entry.target.dataset.delay)
          : 0;

        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay * 1000);

        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px'
  });

  targets.forEach((el, i) => {
    // Auto-stagger siblings in the same parent
    const siblings = el.parentElement.querySelectorAll('.fade-in-up');
    siblings.forEach((sib, idx) => {
      if (!sib.dataset.delay) {
        sib.dataset.delay = (idx * 0.1).toFixed(1);
      }
    });
    observer.observe(el);
  });
})();


/* ══════════════════════════════════════
   3. KPI COUNTER ANIMATION
══════════════════════════════════════ */
(function initCounters() {
  const kpiValues = document.querySelectorAll('.kpi-value');

  function animateCount(el) {
    const raw = el.textContent.trim();

    // Extract number from strings like "£2.695K", "4.012", "34", "£671,7"
    const numMatch = raw.match(/[\d.,]+/);
    if (!numMatch) return;

    const numStr   = numMatch[0].replace(',', '.');
    const numFloat = parseFloat(numStr);
    if (isNaN(numFloat)) return;

    const prefix = raw.slice(0, raw.indexOf(numMatch[0]));
    const suffix = raw.slice(raw.indexOf(numMatch[0]) + numMatch[0].length);

    const duration = 1400;
    const steps    = 50;
    const interval = duration / steps;
    let current    = 0;

    const timer = setInterval(() => {
      current++;
      const progress = current / steps;
      // Ease-out cubic
      const eased   = 1 - Math.pow(1 - progress, 3);
      const value   = numFloat * eased;

      // Format the value to match original string format
      let formatted;
      if (numStr.includes('.')) {
        formatted = value.toFixed(1).replace('.', ',');
      } else {
        formatted = Math.round(value).toLocaleString('id-ID');
      }

      el.textContent = prefix + formatted + suffix;

      if (current >= steps) {
        el.textContent = raw; // Restore original exact string
        clearInterval(timer);
      }
    }, interval);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  kpiValues.forEach(el => observer.observe(el));
})();


/* ══════════════════════════════════════
   4. SMOOTH SCROLL for anchor links
══════════════════════════════════════ */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const navHeight = document.getElementById('navbar')?.offsetHeight || 68;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


/* ══════════════════════════════════════
   5. SCROLL PROGRESS INDICATOR
══════════════════════════════════════ */
(function initScrollProgress() {
  // Create thin progress bar at top of page
  const bar = document.createElement('div');
  bar.style.cssText = `
    position: fixed;
    top: 0; left: 0;
    height: 3px;
    width: 0%;
    background: linear-gradient(90deg, #45AAD6, #2E8AB8, #45AAD6);
    background-size: 200% 100%;
    z-index: 1001;
    transition: width 0.1s ease;
    animation: gradientShift 2s linear infinite;
  `;
  document.body.prepend(bar);

  window.addEventListener('scroll', () => {
    const scrollTop  = document.documentElement.scrollTop;
    const scrollHt   = document.documentElement.scrollHeight - window.innerHeight;
    const pct        = scrollHt > 0 ? (scrollTop / scrollHt) * 100 : 0;
    bar.style.width  = pct + '%';
  }, { passive: true });
})();


/* ══════════════════════════════════════
   6. HERO PARALLAX (subtle)
══════════════════════════════════════ */
(function initParallax() {
  const orbs = document.querySelectorAll('.hero-orb');
  if (!orbs.length) return;

  // Only on non-touch / prefers-motion-ok
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('ontouchstart' in window) return;

  window.addEventListener('mousemove', (e) => {
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;

    orbs.forEach((orb, i) => {
      const factor = (i + 1) * 14;
      orb.style.transform = `translate(${dx * factor}px, ${dy * factor}px)`;
    });
  }, { passive: true });
})();


/* ══════════════════════════════════════
   7. RECO ITEMS — hover ripple
══════════════════════════════════════ */
(function initRecoHover() {
  document.querySelectorAll('.reco-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
      item.style.transition = 'border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease';
      item.style.transform  = 'translateX(4px)';
    });
    item.addEventListener('mouseleave', () => {
      item.style.transform = 'translateX(0)';
    });
  });
})();


/* ══════════════════════════════════════
   8. FINDING ITEMS — staggered reveal
══════════════════════════════════════ */
(function initFindingStagger() {
  const grids = document.querySelectorAll('.findings-grid');
  grids.forEach(grid => {
    const items = grid.querySelectorAll('.finding-item');
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          items.forEach((item, i) => {
            setTimeout(() => {
              item.style.opacity   = '1';
              item.style.transform = 'translateY(0)';
            }, i * 80);
          });
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    items.forEach(item => {
      item.style.opacity   = '0';
      item.style.transform = 'translateY(20px)';
      item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    });

    obs.observe(grid);
  });
})();


/* ══════════════════════════════════════
   9. NAV LINK ACTIVE STYLE injection
══════════════════════════════════════ */
(function injectActiveStyle() {
  const style = document.createElement('style');
  style.textContent = `.nav-link.active { color: var(--primary) !important; background: var(--primary-glow) !important; }`;
  document.head.appendChild(style);
})();


/* ══════════════════════════════════════
   INIT LOG
══════════════════════════════════════ */
console.log(
  '%c🌐 Global E-Commerce Sales Analysis\n%cKelompok 10 — Data Visualisasi 2026',
  'color:#45AAD6;font-size:14px;font-weight:700;',
  'color:#64748B;font-size:11px;'
);
