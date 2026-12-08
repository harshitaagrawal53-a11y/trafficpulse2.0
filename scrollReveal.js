/* ==========================================================================
   TrafficPulse Component: Scroll Reveal Observer
   ========================================================================== */

(function (global) {
  'use strict';

  const TrafficPulse = (global.TrafficPulse = global.TrafficPulse || {});

  function initScrollReveal() {
    const items = Array.from(document.querySelectorAll('[data-reveal]'));
    if (items.length === 0) return;

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.12,
      }
    );

    items.forEach((item) => observer.observe(item));
  }

  TrafficPulse.initScrollReveal = initScrollReveal;
})(window);
