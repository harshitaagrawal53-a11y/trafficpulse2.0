/* ==========================================================================
   TrafficPulse Overview Module (Dashboard Home)
   Powers: 4 Summary Cards, Interactive City Corridor Map, Congestion Chart,
   Recent Incident Reports, Prediction Preview, and Quick Actions.
   ========================================================================== */

(function (global) {
  'use strict';

  const TrafficPulse = (global.TrafficPulse = global.TrafficPulse || {});

  function getStatusClass(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'flowing' || s === 'low') return 'tp-status-pill--ok';
    if (s === 'elevated' || s === 'high') return 'tp-status-pill--alert';
    return 'tp-status-pill--warn';
  }

  function renderHourlyChartSvg(corridors) {
    const labels = ['06:00', '09:00', '12:00', '15:00', '18:00', '21:00'];
    const barStep = 76;
    const baseY = 148;
    const maxHeight = 104;

    const bars = labels
      .map((label, idx) => {
        const avg = Math.round(
          corridors.reduce((acc, c) => acc + (c.hourlyLoad[idx] || 0), 0) / corridors.length
        );
        const h = Math.max(10, Math.round((avg / 100) * maxHeight));
        const x = 44 + idx * barStep;
        const y = baseY - h;
        return `
          <g>
            <rect x="${x}" y="${y}" width="34" height="${h}" rx="6" fill="url(#tpLightBar)" stroke="#087F8C" stroke-opacity="0.35" stroke-width="1"/>
            <text x="${x + 17}" y="${y - 7}" text-anchor="middle" fill="#173B57" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600">${avg}%</text>
            <text x="${x + 17}" y="168" text-anchor="middle" fill="#6C8599" font-family="JetBrains Mono, monospace" font-size="11">${label}</text>
          </g>
        `;
      })
      .join('');

    return `
      <svg viewBox="0 0 520 182" width="100%" height="182" role="img" aria-label="Traffic congestion visualization across demonstration hours">
        <defs>
          <linearGradient id="tpLightBar" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#087F8C" stop-opacity="0.92"/>
            <stop offset="100%" stop-color="#BCE9EF" stop-opacity="0.85"/>
          </linearGradient>
        </defs>
        <g stroke="#DCE9F2" stroke-width="1">
          <line x1="28" y1="44" x2="496" y2="44"/>
          <line x1="28" y1="96" x2="496" y2="96"/>
          <line x1="28" y1="148" x2="496" y2="148"/>
        </g>
        ${bars}
      </svg>
    `;
  }

  function renderCityMapSvg(selectedId, corridors, UI) {
    const nodes = [
      { id: 'north-ring', x: 138, y: 74, code: 'NR-01', label: 'North Ring' },
      { id: 'harbor-arterial', x: 268, y: 122, code: 'HB-04', label: 'Harbor Bridge' },
      { id: 'central-boulevard', x: 396, y: 82, code: 'CT-09', label: 'Central Tech' },
    ];

    const nodeMarkup = nodes
      .map((node) => {
        const corridor = corridors.find((c) => c.id === node.id);
        const isSelected = node.id === selectedId;
        const ringColor = isSelected ? '#087F8C' : '#526D82';
        const fill = isSelected ? '#087F8C' : '#FFFFFF';
        return `
          <g class="tp-map-node" data-tp-map-node="${UI.escapeHtml(node.id)}" role="button" tabindex="0" aria-label="Inspect ${UI.escapeHtml(corridor ? corridor.name : node.label)}">
            ${isSelected ? `<circle cx="${node.x}" cy="${node.y}" r="20" fill="rgba(8,127,140,0.14)"/>` : ''}
            <circle class="tp-map-node__ring" cx="${node.x}" cy="${node.y}" r="11" fill="${fill}" stroke="${ringColor}" stroke-width="${isSelected ? 3 : 2}"/>
            <circle cx="${node.x}" cy="${node.y}" r="4" fill="${isSelected ? '#FFFFFF' : '#087F8C'}"/>
            <rect x="${node.x - 42}" y="${node.y + 16}" width="84" height="20" rx="6" fill="#FFFFFF" stroke="#D5E4EF"/>
            <text x="${node.x}" y="${node.y + 30}" text-anchor="middle" fill="#173B57" font-family="JetBrains Mono, monospace" font-size="10" font-weight="600">${node.code}</text>
          </g>
        `;
      })
      .join('');

    return `
      <svg viewBox="0 0 520 205" width="100%" height="205" role="img" aria-label="Interactive smart-city corridor map">
        <g stroke="#DCE9F2" stroke-width="1">
          <line x1="0" y1="45" x2="520" y2="45"/>
          <line x1="0" y1="95" x2="520" y2="95"/>
          <line x1="0" y1="145" x2="520" y2="145"/>
          <line x1="100" y1="0" x2="100" y2="205"/>
          <line x1="260" y1="0" x2="260" y2="205"/>
          <line x1="420" y1="0" x2="420" y2="205"/>
        </g>
        <!-- Secondary arterial lines -->
        <path d="M26 164 C115 164, 165 128, 268 122 C355 117, 425 148, 496 142" fill="none" stroke="#BCE9EF" stroke-width="5" stroke-linecap="round"/>
        <path d="M26 52 C110 56, 175 74, 268 122 C345 96, 405 64, 496 58" fill="none" stroke="#087F8C" stroke-opacity="0.32" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Primary monitored spine -->
        <path d="M36 96 C92 78, 112 74, 138 74 C196 74, 224 122, 268 122 C320 122, 350 82, 396 82 C436 82, 466 94, 494 98" fill="none" stroke="#087F8C" stroke-width="3" stroke-linecap="round"/>
        ${nodeMarkup}
      </svg>
    `;
  }

  function initOverviewDashboard() {
    const mount = document.querySelector('[data-tp-overview]');
    if (!mount) return;

    const Store = TrafficPulse.Store;
    const UI = TrafficPulse.UIStates;

    let selectedMapCorridor = 'harbor-arterial';
    let chartCorridor = 'all';
    let previewHorizon = '30';

    function render() {
      const dataset = Store.getDataset();
      const corridors = Store.getCorridors();
      const incidents = Store.getIncidents();

      const activeCorridor =
        corridors.find((c) => c.id === selectedMapCorridor) || corridors[0];
      const chartList =
        chartCorridor === 'all'
          ? corridors
          : corridors.filter((c) => c.id === chartCorridor);

      const avgLoadPct = Math.round(
        (corridors.reduce((sum, c) => sum + c.congestionIndex, 0) / corridors.length) * 100
      );
      const avgPred30 = Math.round(
        corridors.reduce((sum, c) => sum + c.predictedRisk30, 0) / corridors.length
      );
      const recentIncidents = incidents.slice(0, 3);

      mount.innerHTML = `
        <div class="tp-page-head">
          <div class="tp-page-head__titles">
            <span class="tp-eyebrow">Dashboard Overview</span>
            <h1 class="tp-h1">Smarter Traffic. Better Cities.</h1>
            <p class="tp-lead">
              Understand traffic patterns, anticipate disruptions and explore intelligent mobility decisions.
            </p>
          </div>
          <span class="tp-demo-badge">
            <span class="tp-demo-badge__dot" aria-hidden="true"></span>
            DEMONSTRATION MODE — SIMULATED DATA
          </span>
        </div>

        <div class="tp-quick-actions" aria-label="Quick Actions">
          <a href="#live-traffic" class="tp-btn tp-btn--primary">Open Live Traffic</a>
          <a href="#ai-predictions" class="tp-btn tp-btn--secondary">Explore AI Predictions</a>
          <a href="#incident-reports" class="tp-btn tp-btn--secondary">+ Report Incident</a>
          <a href="#route-intelligence" class="tp-btn tp-btn--soft">Compare Routes</a>
          <a href="#traffic-simulation" class="tp-btn tp-btn--soft">Run Simulation</a>
        </div>

        <!-- 4 Summary Cards -->
        <section class="tp-summary-grid" aria-label="Traffic Summary Metrics">
          <article class="tp-card tp-card--interactive tp-summary-card">
            <div class="tp-summary-card__top">
              <span class="tp-summary-card__label">Active Traffic Incidents</span>
              <span class="tp-summary-card__icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 4L3 20H21L12 4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
                  <path d="M12 10V14M12 17H12.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                </svg>
              </span>
            </div>
            <strong class="tp-summary-card__value">${incidents.length}</strong>
            <span class="tp-summary-card__meta">Sample &amp; localStorage reports</span>
          </article>

          <article class="tp-card tp-card--interactive tp-summary-card">
            <div class="tp-summary-card__top">
              <span class="tp-summary-card__label">Congestion Overview</span>
              <span class="tp-summary-card__icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M4 18V12M10 18V8M16 18V14M22 18V6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                </svg>
              </span>
            </div>
            <strong class="tp-summary-card__value">${avgLoadPct}%</strong>
            <span class="tp-summary-card__meta">Simulated network load index</span>
          </article>

          <article class="tp-card tp-card--interactive tp-summary-card">
            <div class="tp-summary-card__top">
              <span class="tp-summary-card__label">Monitored Road Segments</span>
              <span class="tp-summary-card__icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <circle cx="6" cy="17" r="3" stroke="currentColor" stroke-width="1.8"/>
                  <circle cx="18" cy="7" r="3" stroke="currentColor" stroke-width="1.8"/>
                  <path d="M8.5 15L15.5 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
                </svg>
              </span>
            </div>
            <strong class="tp-summary-card__value">${dataset.meta.monitoredSegments}</strong>
            <span class="tp-summary-card__meta">${corridors.length} primary demo corridors</span>
          </article>

          <article class="tp-card tp-card--interactive tp-summary-card">
            <div class="tp-summary-card__top">
              <span class="tp-summary-card__label">Predicted Congestion (+30m)</span>
              <span class="tp-summary-card__icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M3 16L9 10L13 14L21 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
            </div>
            <strong class="tp-summary-card__value">${avgPred30}%</strong>
            <span class="tp-summary-card__meta">Prototype forecast average</span>
          </article>
        </section>

        <!-- Row 1: Interactive City Map + Traffic Congestion Visualisation -->
        <div class="tp-overview-grid">
          <section class="tp-card tp-panel-card" aria-label="Interactive City Map">
            <div class="tp-panel-card__head">
              <div>
                <h2 class="tp-h3">Interactive City Corridor Map</h2>
                <p class="tp-panel-card__sub">Select a corridor node to inspect simulated mobility metrics.</p>
              </div>
              <span class="tp-chip">Demo Network</span>
            </div>

            <div class="tp-city-map-wrap">
              ${renderCityMapSvg(selectedMapCorridor, corridors, UI)}
            </div>

            <div class="tp-map-inspector">
              <div>
                <span class="tp-list-row__code">${UI.escapeHtml(activeCorridor.code)}</span>
                <strong class="tp-list-row__title">${UI.escapeHtml(activeCorridor.name)}</strong>
                <div class="tp-map-inspector__stats" style="margin-top: 0.35rem;">
                  <span>Speed: <strong>${activeCorridor.avgSpeedKmh} km/h</strong></span>
                  <span>Load: <strong>${Math.round(activeCorridor.congestionIndex * 100)}%</strong></span>
                  <span>Status: <strong>${UI.escapeHtml(activeCorridor.status)}</strong></span>
                </div>
              </div>
              <a href="#live-traffic" class="tp-btn tp-btn--secondary tp-btn--sm">Inspect Corridor</a>
            </div>
          </section>

          <section class="tp-card tp-panel-card" aria-label="Traffic Congestion Visualisation">
            <div class="tp-panel-card__head">
              <div>
                <h2 class="tp-h3">Traffic Congestion Visualisation</h2>
                <p class="tp-panel-card__sub">Hourly corridor load from the demonstration dataset.</p>
              </div>
              <select class="tp-select" aria-label="Filter congestion chart corridor" data-tp-overview-chart-filter>
                <option value="all" ${chartCorridor === 'all' ? 'selected' : ''}>All Corridors</option>
                ${corridors
                  .map(
                    (c) =>
                      `<option value="${UI.escapeHtml(c.id)}" ${
                        chartCorridor === c.id ? 'selected' : ''
                      }>${UI.escapeHtml(c.code)} · ${UI.escapeHtml(c.name)}</option>`
                  )
                  .join('')}
              </select>
            </div>
            ${renderHourlyChartSvg(chartList)}
          </section>
        </div>

        <!-- Row 2: Recent Incident Reports + Traffic Prediction Preview -->
        <div class="tp-overview-grid tp-overview-grid--equal">
          <section class="tp-card tp-panel-card" aria-label="Recent Incident Reports">
            <div class="tp-panel-card__head">
              <div>
                <h2 class="tp-h3">Recent Incident Reports</h2>
                <p class="tp-panel-card__sub">Synced with localStorage incident entries.</p>
              </div>
              <a href="#incident-reports" class="tp-btn tp-btn--soft tp-btn--sm">Manage Reports</a>
            </div>

            <div class="tp-list">
              ${recentIncidents
                .map(
                  (item) => `
                <article class="tp-list-row">
                  <div>
                    <strong class="tp-list-row__title">${UI.escapeHtml(item.type)}</strong>
                    <span class="tp-list-row__meta">${UI.escapeHtml(item.corridor)} · ${UI.escapeHtml(item.createdAt)}</span>
                    <button type="button" class="tp-btn tp-btn--secondary tp-btn--sm tp-report-play" data-tp-play-report="${UI.escapeHtml(
                      String(item.id)
                    )}" aria-label="Play this report in Hindi or English">
                      Play report · रिपोर्ट सुनें
                    </button>
                  </div>
                  <span class="tp-status-pill ${getStatusClass(item.severity)}">${UI.escapeHtml(item.severity)}</span>
                </article>
              `
                )
                .join('')}
            </div>
          </section>

          <section class="tp-card tp-panel-card" aria-label="Traffic Prediction Preview">
            <div class="tp-panel-card__head">
              <div>
                <h2 class="tp-h3">Traffic Prediction Preview</h2>
                <p class="tp-panel-card__sub">Simulated congestion outlook by forecast horizon.</p>
              </div>
              <div class="tp-tab-group" role="group" aria-label="Prediction Preview Horizon">
                <button type="button" class="tp-tab-btn ${previewHorizon === '15' ? 'is-active' : ''}" data-tp-ov-horizon="15">+15m</button>
                <button type="button" class="tp-tab-btn ${previewHorizon === '30' ? 'is-active' : ''}" data-tp-ov-horizon="30">+30m</button>
                <button type="button" class="tp-tab-btn ${previewHorizon === '60' ? 'is-active' : ''}" data-tp-ov-horizon="60">+60m</button>
              </div>
            </div>

            <div class="tp-list">
              ${corridors
                .map((c) => {
                  const pct =
                    previewHorizon === '15'
                      ? c.predictedRisk15
                      : previewHorizon === '60'
                      ? c.predictedRisk60
                      : c.predictedRisk30;
                  return `
                  <div class="tp-list-row" style="display: block;">
                    <div class="tp-meter__meta" style="margin-bottom: 0.4rem;">
                      <span><strong style="font-size: 0.9rem; color: var(--tp-navy);">${UI.escapeHtml(c.name)}</strong></span>
                      <strong style="font-size: 1rem;">${pct}%</strong>
                    </div>
                    <div class="tp-meter__track">
                      <div class="tp-meter__fill" style="width: ${pct}%"></div>
                    </div>
                  </div>
                `;
                })
                .join('')}
            </div>

            <div style="display: flex; justify-content: flex-end;">
              <a href="#ai-predictions" class="tp-btn tp-btn--secondary tp-btn--sm">Open AI Predictions</a>
            </div>
          </section>
        </div>
      `;

      // Interactive Map Node Events
      mount.querySelectorAll('[data-tp-map-node]').forEach((node) => {
        const selectNode = () => {
          selectedMapCorridor = node.getAttribute('data-tp-map-node');
          render();
        };
        node.addEventListener('click', selectNode);
        node.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectNode();
          }
        });
      });

      // Congestion Chart Corridor Filter
      const chartFilter = mount.querySelector('[data-tp-overview-chart-filter]');
      if (chartFilter) {
        chartFilter.addEventListener('change', (e) => {
          chartCorridor = e.target.value;
          render();
        });
      }

      // Prediction Horizon Preview Buttons
      mount.querySelectorAll('[data-tp-ov-horizon]').forEach((btn) => {
        btn.addEventListener('click', () => {
          previewHorizon = btn.getAttribute('data-tp-ov-horizon');
          render();
        });
      });
    }

    // Re-render Overview whenever route switches back to overview (so new Incident Reports appear immediately)
    document.addEventListener('tp:routechange', (e) => {
      if (e.detail && e.detail.route === 'overview') {
        render();
      }
    });

    render();
  }

  TrafficPulse.initOverviewDashboard = initOverviewDashboard;
})(window);
