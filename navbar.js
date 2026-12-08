/* ==========================================================================
   TrafficPulse Component: Responsive Navigation & Mobile Drawer
   Works cleanly alongside TrafficPulse.Router across all 7 sections.
   ========================================================================== */

(function (global) {
  'use strict';

  const TrafficPulse = (global.TrafficPulse = global.TrafficPulse || {});

  function initNavbar() {
    const header = document.querySelector('[data-tp-header]');
    const toggleBtn = document.querySelector('[data-tp-nav-toggle]');
    const drawer = document.querySelector('[data-tp-mobile-drawer]');
    const navLinks = Array.from(document.querySelectorAll('[data-tp-nav-link]'));

    if (!header) return;

    function updateScrollState() {
      header.classList.toggle('is-scrolled', global.scrollY > 24);
    }

    function closeDrawer() {
      if (!drawer || !toggleBtn) return;
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }

    function openDrawer() {
      if (!drawer || !toggleBtn) return;
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      toggleBtn.setAttribute('aria-expanded', 'true');
    }

    if (toggleBtn && drawer) {
      toggleBtn.addEventListener('click', () => {
        if (drawer.classList.contains('is-open')) closeDrawer();
        else openDrawer();
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
          closeDrawer();
          toggleBtn.focus();
        }
      });

      document.addEventListener('click', (event) => {
        if (
          drawer.classList.contains('is-open') &&
          !drawer.contains(event.target) &&
          !toggleBtn.contains(event.target)
        ) {
          closeDrawer();
        }
      });
    }

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        closeDrawer();
      });
    });

    document.addEventListener('tp:routechange', () => {
      closeDrawer();
      updateScrollState();
    });

    global.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();
  }

  TrafficPulse.initNavbar = initNavbar;
})(window);
