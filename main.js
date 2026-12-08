/* ==========================================================================
   TrafficPulse Main Entrypoint
   Initializes intro sequence, client-side router, navigation shell,
   Overview dashboard, and modular sub-workspaces.
   ========================================================================== */

(function (global) {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const TP = global.TrafficPulse || {};

    if (typeof TP.initIntro === 'function') TP.initIntro();
    if (TP.Router && typeof TP.Router.init === 'function') TP.Router.init();
    if (typeof TP.initNavbar === 'function') TP.initNavbar();
    if (typeof TP.initOverviewDashboard === 'function') TP.initOverviewDashboard();
    if (typeof TP.initModules === 'function') TP.initModules();
    if (typeof TP.initVoiceAssistant === 'function') TP.initVoiceAssistant();
  });
})(window);
