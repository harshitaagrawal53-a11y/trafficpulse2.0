/* ==========================================================================
   TrafficPulse Component: Modular Dashboard Foundation Shell
   Stage 1 pluggable module registry for future dashboard modules.
   ========================================================================== */

(function (global) {
  'use strict';

  const TrafficPulse = (global.TrafficPulse = global.TrafficPulse || {});

  const MODULE_BLUEPRINTS = {
    topology: {
      title: 'Corridor Topology & Bottleneck Map',
      status: 'Module Slot 01 · Foundation Ready',
      summary:
        'Designed to host interactive spatial corridor views, arterial node graphs, and junction dependency layers once data feeds are connected.',
      svgMarkup: `
        <svg viewBox="0 0 560 190" width="100%" height="190" role="img" aria-label="Conceptual urban corridor topology diagram">
          <defs>
            <linearGradient id="tpRouteCyan" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#16D9F5" stop-opacity="0.2" />
              <stop offset="50%" stop-color="#16D9F5" stop-opacity="0.95" />
              <stop offset="100%" stop-color="#67ECFF" stop-opacity="0.3" />
            </linearGradient>
          </defs>
          <g stroke="rgba(154,198,236,0.12)" stroke-width="1">
            <line x1="0" y1="45" x2="560" y2="45" />
            <line x1="0" y1="95" x2="560" y2="95" />
            <line x1="0" y1="145" x2="560" y2="145" />
            <line x1="120" y1="0" x2="120" y2="190" />
            <line x1="280" y1="0" x2="280" y2="190" />
            <line x1="440" y1="0" x2="440" y2="190" />
          </g>
          <path d="M24 140 C120 140, 155 62, 278 78 C375 90, 425 46, 536 52" fill="none" stroke="url(#tpRouteCyan)" stroke-width="3" />
          <path d="M24 62 C150 62, 200 132, 330 128 C420 125, 470 105, 536 112" fill="none" stroke="rgba(103,236,255,0.4)" stroke-width="2" stroke-dasharray="6 5" />
          <g fill="#061426" stroke="#16D9F5" stroke-width="2">
            <circle cx="120" cy="108" r="6" />
            <circle cx="278" cy="78" r="8" />
            <circle cx="440" cy="54" r="6" />
            <circle cx="330" cy="128" r="5" />
          </g>
          <circle cx="278" cy="78" r="14" fill="rgba(22,217,245,0.16)" class="tp-pulse-dot" />
          <text x="278" y="42" text-anchor="middle" fill="#A3B8D0" font-family="JetBrains Mono, monospace" font-size="11">PRIMARY INTERCHANGE NODE</text>
        </svg>
      `,
      slots: [
        {
          label: 'Layer A · Spatial Canvas',
          title: 'Road Network Graph Container',
          desc: 'Reserved viewport for multi-corridor geometry and directional flow overlays.',
        },
        {
          label: 'Layer B · Diagnostics',
          title: 'Incident & Cause Attribution Panel',
          desc: 'Structured slot for root-cause breakdown across connected intersections.',
        },
      ],
    },
    prediction: {
      title: 'Prediction Horizon & Congestion Forecasting',
      status: 'Module Slot 02 · Foundation Ready',
      summary:
        'Prepared to visualize short- and medium-horizon traffic propagation curves before bottlenecks cascade across adjacent corridors.',
      svgMarkup: `
        <svg viewBox="0 0 560 190" width="100%" height="190" role="img" aria-label="Conceptual prediction horizon curve diagram">
          <defs>
            <linearGradient id="tpAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#16D9F5" stop-opacity="0.32" />
              <stop offset="100%" stop-color="#16D9F5" stop-opacity="0" />
            </linearGradient>
          </defs>
          <g stroke="rgba(154,198,236,0.12)" stroke-width="1">
            <line x1="28" y1="40" x2="532" y2="40" />
            <line x1="28" y1="95" x2="532" y2="95" />
            <line x1="28" y1="150" x2="532" y2="150" />
          </g>
          <path d="M28 142 C110 138, 170 112, 240 82 C310 52, 370 58, 435 94 C480 118, 505 126, 532 128 L532 150 L28 150 Z" fill="url(#tpAreaGrad)" />
          <path d="M28 142 C110 138, 170 112, 240 82 C310 52, 370 58, 435 94 C480 118, 505 126, 532 128" fill="none" stroke="#16D9F5" stroke-width="3" />
          <line x1="240" y1="24" x2="240" y2="162" stroke="rgba(103,236,255,0.45)" stroke-dasharray="4 4" />
          <circle cx="240" cy="82" r="7" fill="#061426" stroke="#67ECFF" stroke-width="2.5" />
          <text x="240" y="18" text-anchor="middle" fill="#67ECFF" font-family="JetBrains Mono, monospace" font-size="11">FORECAST HORIZON WINDOW</text>
        </svg>
      `,
      slots: [
        {
          label: 'Module C · Time Series',
          title: 'Congestion Propagation Timeline',
          desc: 'Dedicated mount point for predictive corridor load curves and threshold markers.',
        },
        {
          label: 'Module D · Alerts',
          title: 'Early Disruption Triggers',
          desc: 'Threshold-based pre-alert cards for mobility operators and commuters.',
        },
      ],
    },
    intervention: {
      title: 'Intervention Planner & Decision Support',
      status: 'Module Slot 03 · Foundation Ready',
      summary:
        'Built to surface recommended signal timing adjustments, corridor rerouting options, and commuter advisories prior to gridlock.',
      svgMarkup: `
        <svg viewBox="0 0 560 190" width="100%" height="190" role="img" aria-label="Conceptual intervention decision flow diagram">
          <g fill="rgba(9,28,52,0.9)" stroke="rgba(22,217,245,0.48)" stroke-width="1.5">
            <rect x="28" y="62" width="136" height="66" rx="12" />
            <rect x="212" y="62" width="136" height="66" rx="12" />
            <rect x="396" y="62" width="136" height="66" rx="12" />
          </g>
          <path d="M164 95 L212 95" stroke="#16D9F5" stroke-width="2" />
          <path d="M348 95 L396 95" stroke="#16D9F5" stroke-width="2" />
          <text x="96" y="90" text-anchor="middle" fill="#16D9F5" font-family="JetBrains Mono, monospace" font-size="11">01. PREDICT</text>
          <text x="96" y="109" text-anchor="middle" fill="#F8FBFF" font-family="Inter, sans-serif" font-size="12">Congestion Risk</text>
          <text x="280" y="90" text-anchor="middle" fill="#16D9F5" font-family="JetBrains Mono, monospace" font-size="11">02. UNDERSTAND</text>
          <text x="280" y="109" text-anchor="middle" fill="#F8FBFF" font-family="Inter, sans-serif" font-size="12">Causal Impact</text>
          <text x="464" y="90" text-anchor="middle" fill="#16D9F5" font-family="JetBrains Mono, monospace" font-size="11">03. PREVENT</text>
          <text x="464" y="109" text-anchor="middle" fill="#F8FBFF" font-family="Inter, sans-serif" font-size="12">Smart Action</text>
        </svg>
      `,
      slots: [
        {
          label: 'Module E · Playbooks',
          title: 'Recommended Mitigation Strategies',
          desc: 'Structured comparison slot for signal coordination and diversion plans.',
        },
        {
          label: 'Module F · Commuter API',
          title: 'Advisory Dispatch Surface',
          desc: 'Prepared interface for publishing route guidance to commuters and agencies.',
        },
      ],
    },
  };

  function initDashboardShell() {
    const shell = document.querySelector('[data-tp-dashboard-shell]');
    if (!shell) return;

    const tabs = Array.from(shell.querySelectorAll('[data-tp-tab]'));
    const titleEl = shell.querySelector('[data-tp-canvas-title]');
    const statusEl = shell.querySelector('[data-tp-canvas-status]');
    const summaryEl = shell.querySelector('[data-tp-canvas-summary]');
    const diagramEl = shell.querySelector('[data-tp-canvas-diagram]');
    const slotsEl = shell.querySelector('[data-tp-dashboard-slots]');

    function renderModule(moduleKey) {
      const mod = MODULE_BLUEPRINTS[moduleKey];
      if (!mod) return;

      tabs.forEach((tab) => {
        const isActive = tab.getAttribute('data-tp-tab') === moduleKey;
        tab.classList.toggle('is-active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
      });

      if (titleEl) titleEl.textContent = mod.title;
      if (statusEl) statusEl.textContent = mod.status;
      if (summaryEl) summaryEl.textContent = mod.summary;
      if (diagramEl) diagramEl.innerHTML = mod.svgMarkup;

      if (slotsEl) {
        slotsEl.innerHTML = mod.slots
          .map(
            (slot) => `
            <article class="tp-module-slot">
              <span class="tp-module-slot__label">${slot.label}</span>
              <h4 class="tp-module-slot__title">${slot.title}</h4>
              <p class="tp-module-slot__desc">${slot.desc}</p>
            </article>
          `
          )
          .join('');
      }
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        renderModule(tab.getAttribute('data-tp-tab'));
      });
    });

    // Expose a clean registration hook so future dashboard modules can plug in seamlessly.
    TrafficPulse.registerDashboardModule = function (key, blueprint) {
      if (key && blueprint) {
        MODULE_BLUEPRINTS[key] = blueprint;
      }
    };

    renderModule('topology');
  }

  TrafficPulse.initDashboardShell = initDashboardShell;
})(window);
