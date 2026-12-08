/* ==========================================================================
   TrafficPulse Core: Client-Side Application Router
   Manages the 7 main application sections without replaying intro animation.
   ========================================================================== */

(function (global) {
  'use strict';

  const TrafficPulse = (global.TrafficPulse = global.TrafficPulse || {});

  const ROUTES = [
    'overview',
    'live-traffic',
    'ai-predictions',
    'incident-reports',
    'route-intelligence',
    'traffic-simulation',
    'about',
  ];

  const ROUTE_TITLES = {
    overview: 'Overview',
    'live-traffic': 'Live Traffic',
    'ai-predictions': 'AI Predictions',
    'incident-reports': 'Incident Reports',
    'route-intelligence': 'Route Intelligence',
    'traffic-simulation': 'Traffic Simulation',
    about: 'About TrafficPulse',
  };

  let currentRoute = 'overview';

  function normalizeRoute(rawHash) {
    const cleaned = String(rawHash || '')
      .replace(/^#\/?/, '')
      .trim()
      .toLowerCase();
    if (!cleaned || cleaned === 'home') return 'overview';
    if (cleaned === 'traffic-dashboard') return 'live-traffic';
    return ROUTES.includes(cleaned) ? cleaned : 'overview';
  }

  function activateRoute(routeId, options) {
    const opts = options || {};
    const resolved = normalizeRoute(routeId);
    currentRoute = resolved;

    const views = Array.from(document.querySelectorAll('[data-tp-view]'));
    views.forEach((view) => {
      const isMatch = view.getAttribute('data-tp-view') === resolved;
      view.hidden = !isMatch;
      view.classList.toggle('is-active-view', isMatch);
    });

    const navLinks = Array.from(document.querySelectorAll('[data-tp-nav-link]'));
    navLinks.forEach((link) => {
      const target = normalizeRoute(link.getAttribute('href'));
      const isMatch = target === resolved;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    const pageTitleEl = document.querySelector('[data-tp-current-section]');
    if (pageTitleEl) {
      pageTitleEl.textContent = ROUTE_TITLES[resolved] || 'Overview';
    }

    if (opts.updateHash !== false && global.location.hash !== `#${resolved}`) {
      try {
        global.history.pushState({ route: resolved }, '', `#${resolved}`);
      } catch (_err) {
        global.location.hash = `#${resolved}`;
      }
    }

    if (opts.scrollTop !== false) {
      global.scrollTo({ top: 0, behavior: 'auto' });
    }

    document.dispatchEvent(
      new CustomEvent('tp:routechange', {
        detail: { route: resolved },
      })
    );
  }

  function initRouter() {
    const initial = normalizeRoute(global.location.hash);
    activateRoute(initial, { updateHash: false, scrollTop: false });

    document.addEventListener('click', (event) => {
      const anchor = event.target.closest('a[href^="#"]');
      if (!anchor) return;

      const rawHref = anchor.getAttribute('href');
      const targetKey = normalizeRoute(rawHref);
      if (ROUTES.includes(targetKey)) {
        event.preventDefault();
        activateRoute(targetKey);
      }
    });

    global.addEventListener('hashchange', () => {
      const next = normalizeRoute(global.location.hash);
      activateRoute(next, { updateHash: false });
    });
  }

  TrafficPulse.Router = {
    ROUTES,
    ROUTE_TITLES,
    init: initRouter,
    navigate: (routeId) => activateRoute(routeId),
    getCurrentRoute: () => currentRoute,
  };
})(window);
