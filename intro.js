/* ==========================================================================
   TrafficPulse Component: Animated Website Introduction
   Runs once on initial open (~2.5s), never replays on internal navigation,
   supports Skip Intro, and respects prefers-reduced-motion.
   ========================================================================== */

(function (global) {
  'use strict';

  const TrafficPulse = (global.TrafficPulse = global.TrafficPulse || {});

  function initIntro() {
    const overlay = document.querySelector('[data-tp-intro]');
    if (!overlay) return;

    const skipBtn = overlay.querySelector('[data-tp-skip-intro]');
    const replayBtn = document.querySelector('[data-tp-replay-intro]');
    let dismissTimer = null;
    let hideTimer = null;

    function finishIntro(immediate) {
      if (dismissTimer) global.clearTimeout(dismissTimer);
      if (hideTimer) global.clearTimeout(hideTimer);

      document.body.classList.remove('is-intro-locked');

      if (immediate) {
        overlay.classList.add('is-leaving');
        overlay.hidden = true;
        return;
      }

      overlay.classList.add('is-leaving');
      hideTimer = global.setTimeout(() => {
        overlay.hidden = true;
      }, 430);
    }

    function playIntro() {
      const prefersReduced =
        global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced) {
        finishIntro(true);
        return;
      }

      // Reset animations cleanly when explicitly replayed
      overlay.hidden = false;
      overlay.classList.remove('is-leaving');
      document.body.classList.add('is-intro-locked');

      const animatedEls = overlay.querySelectorAll(
        '.tp-intro__letter, .tp-intro__route-path, .tp-intro__route-node, .tp-intro__tagline, .tp-intro__subtitle'
      );
      animatedEls.forEach((el) => {
        el.style.animation = 'none';
        void el.offsetWidth;
        el.style.animation = '';
      });

      dismissTimer = global.setTimeout(() => {
        finishIntro(false);
      }, 2500);
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', () => finishIntro(false));
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !overlay.hidden) {
        finishIntro(false);
      }
    });

    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        playIntro();
      });
    }

    // Play on initial entry to root / Overview; skip immediately on deep-linked sub-views
    const rawHash = String(global.location.hash || '').replace(/^#\/?/, '').toLowerCase();
    const isRootOpen = !rawHash || rawHash === 'overview' || rawHash === 'home';

    if (isRootOpen) {
      playIntro();
    } else {
      finishIntro(true);
    }
  }

  TrafficPulse.initIntro = initIntro;
})(window);
