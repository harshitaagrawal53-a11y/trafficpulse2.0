/* ==========================================================================
   TrafficPulse Modules: Sub-Workspace Foundation Shells (Light Theme)
   Connects Live Traffic, AI Predictions, Incident Reports,
   Route Intelligence, and Traffic Simulation to Store & UIStates.
   ========================================================================== */

(function (global) {
  'use strict';

  const TrafficPulse = (global.TrafficPulse = global.TrafficPulse || {});

  function getCore() {
    return {
      Store: TrafficPulse.Store,
      UI: TrafficPulse.UIStates,
    };
  }

  function renderDataChart(corridors) {
    const labels = ['06:00', '09:00', '12:00', '15:00', '18:00', '21:00'];
    const barGroupWidth = 76;
    const baseY = 148;
    const maxHeight = 104;

    const bars = labels
      .map((label, idx) => {
        const avg = Math.round(
          corridors.reduce((acc, c) => acc + (c.hourlyLoad[idx] || 0), 0) / corridors.length
        );
        const barH = Math.max(10, Math.round((avg / 100) * maxHeight));
        const x = 44 + idx * barGroupWidth;
        const y = baseY - barH;
        return `
          <g>
            <rect x="${x}" y="${y}" width="34" height="${barH}" rx="6" fill="url(#tpLightBarSub)" stroke="#087F8C" stroke-opacity="0.35" stroke-width="1"/>
            <text x="${x + 17}" y="${y - 7}" text-anchor="middle" fill="#173B57" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600">${avg}%</text>
            <text x="${x + 17}" y="168" text-anchor="middle" fill="#6C8599" font-family="JetBrains Mono, monospace" font-size="11">${label}</text>
          </g>
        `;
      })
      .join('');

    return `
      <svg viewBox="0 0 520 182" width="100%" height="182" role="img" aria-label="Simulated hourly corridor load chart">
        <defs>
          <linearGradient id="tpLightBarSub" x1="0%" y1="0%" x2="0%" y2="100%">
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

  /* ------------------------------------------------------------------------
     1. Live Traffic Module Foundation
     ------------------------------------------------------------------------ */
  function initLiveTraffic() {
    const mount = document.querySelector('[data-tp-module="live-traffic"]');
    if (!mount) return;

    const { Store, UI } = getCore();
    const dataset = Store.getDataset();
    let selectedCorridor = 'all';
    let viewState = 'ready';

    function render() {
      const corridors = Store.getCorridors();
      const activeList =
        selectedCorridor === 'all'
          ? corridors
          : corridors.filter((c) => c.id === selectedCorridor);

      let bodyHtml = '';
      if (viewState === 'loading') {
        bodyHtml = UI.renderLoading('Loading Live Traffic module...');
      } else if (viewState === 'empty') {
        bodyHtml = UI.renderEmpty(
          'No Corridor Telemetry Selected',
          'Empty state demonstration. Restore sample corridors to inspect the layout.',
          'Restore Demo Corridors',
          'data-tp-dash-reset'
        );
      } else if (viewState === 'error') {
        bodyHtml = UI.renderError(
          'Simulated Telemetry Feed Unavailable',
          'Error state demonstration. Live sensors are not connected; retry to load demonstration metrics.',
          'data-tp-dash-reset'
        );
      } else {
        const avgSpeed = Math.round(
          activeList.reduce((sum, c) => sum + c.avgSpeedKmh, 0) / activeList.length
        );
        const avgLoad = Math.round(
          (activeList.reduce((sum, c) => sum + c.congestionIndex, 0) / activeList.length) * 100
        );

        bodyHtml = `
          <div class="tp-kpi-row">
            <article class="tp-card tp-summary-card">
              <span class="tp-summary-card__label">Corridors Monitored (Demo)</span>
              <strong class="tp-summary-card__value">${activeList.length}</strong>
            </article>
            <article class="tp-card tp-summary-card">
              <span class="tp-summary-card__label">Sample Avg Speed</span>
              <strong class="tp-summary-card__value">${avgSpeed} km/h</strong>
            </article>
            <article class="tp-card tp-summary-card">
              <span class="tp-summary-card__label">Simulated Load Index</span>
              <strong class="tp-summary-card__value">${avgLoad}%</strong>
            </article>
          </div>

          <div class="tp-workspace-grid">
            <div class="tp-card tp-panel-card">
              <div class="tp-panel-card__head">
                <h3 class="tp-h3">Hourly Corridor Load (Simulated)</h3>
                <span class="tp-chip">Data-Driven SVG</span>
              </div>
              ${renderDataChart(activeList)}
            </div>

            <div class="tp-card tp-panel-card">
              <div class="tp-panel-card__head">
                <h3 class="tp-h3">Corridor Network Status</h3>
                <span class="tp-chip">${UI.escapeHtml(dataset.meta.cityProfile)}</span>
              </div>
              <div class="tp-list">
                ${activeList
                  .map(
                    (c) => `
                  <div class="tp-list-row">
                    <div>
                      <span class="tp-list-row__code">${UI.escapeHtml(c.code)}</span>
                      <strong class="tp-list-row__title">${UI.escapeHtml(c.name)}</strong>
                    </div>
                    <span class="tp-status-pill">${UI.escapeHtml(c.status)} · ${c.avgSpeedKmh} km/h</span>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
          </div>
        `;
      }

      mount.innerHTML = `
        ${UI.renderSimBanner(dataset.meta.label, dataset.meta.disclaimer)}
        <div class="tp-toolbar">
          <div class="tp-toolbar__group">
            <label for="tp-dash-corridor" class="tp-field-label">Corridor Filter</label>
            <select id="tp-dash-corridor" class="tp-select" data-tp-dash-select>
              <option value="all" ${selectedCorridor === 'all' ? 'selected' : ''}>All Demo Corridors</option>
              ${corridors
                .map(
                  (c) =>
                    `<option value="${UI.escapeHtml(c.id)}" ${
                      selectedCorridor === c.id ? 'selected' : ''
                    }>${UI.escapeHtml(c.name)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="tp-toolbar__group" role="group" aria-label="UI Foundation States">
            <span class="tp-field-label">UI State</span>
            <div class="tp-tab-group">
              <button type="button" class="tp-tab-btn ${viewState === 'ready' ? 'is-active' : ''}" data-tp-dash-state="ready">Ready</button>
              <button type="button" class="tp-tab-btn ${viewState === 'loading' ? 'is-active' : ''}" data-tp-dash-state="loading">Loading</button>
              <button type="button" class="tp-tab-btn ${viewState === 'empty' ? 'is-active' : ''}" data-tp-dash-state="empty">Empty</button>
              <button type="button" class="tp-tab-btn ${viewState === 'error' ? 'is-active' : ''}" data-tp-dash-state="error">Error</button>
            </div>
          </div>
        </div>
        ${bodyHtml}
      `;

      const select = mount.querySelector('[data-tp-dash-select]');
      if (select) {
        select.addEventListener('change', (e) => {
          selectedCorridor = e.target.value;
          viewState = 'ready';
          render();
        });
      }

      mount.querySelectorAll('[data-tp-dash-state]').forEach((btn) => {
        btn.addEventListener('click', () => {
          viewState = btn.getAttribute('data-tp-dash-state');
          render();
        });
      });

      const resetBtn = mount.querySelector('[data-tp-dash-reset]');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          viewState = 'ready';
          selectedCorridor = 'all';
          render();
        });
      }
    }

    render();
  }

  /* ------------------------------------------------------------------------
     2. AI Predictions Module Foundation
     ------------------------------------------------------------------------ */
  function initPredictionsModule() {
    const mount = document.querySelector('[data-tp-module="ai-predictions"]');
    if (!mount) return;

    const { Store, UI } = getCore();
    const corridors = Store.getCorridors();
    let corridorId = corridors[0].id;
    let horizon = '30';

    function render() {
      const corridor = corridors.find((c) => c.id === corridorId) || corridors[0];
      const riskMap = {
        '15': corridor.predictedRisk15,
        '30': corridor.predictedRisk30,
        '60': corridor.predictedRisk60,
      };
      const riskPct = riskMap[horizon] || corridor.predictedRisk30;
      const riskLevel =
        riskPct >= 70 ? 'High Disruption Risk' : riskPct >= 45 ? 'Moderate Buildup' : 'Low Congestion Risk';

      mount.innerHTML = `
        ${UI.renderSimBanner(
          'DEMONSTRATION MODE — SIMULATED DATA',
          'Prototype prediction values only; external ML forecasting pipelines are not connected in Stage 1.'
        )}
        <div class="tp-toolbar">
          <div class="tp-toolbar__group">
            <label for="tp-pred-corridor" class="tp-field-label">Target Corridor</label>
            <select id="tp-pred-corridor" class="tp-select" data-tp-pred-select>
              ${corridors
                .map(
                  (c) =>
                    `<option value="${UI.escapeHtml(c.id)}" ${
                      c.id === corridorId ? 'selected' : ''
                    }>${UI.escapeHtml(c.name)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="tp-toolbar__group" role="group" aria-label="Forecast Horizon">
            <span class="tp-field-label">Horizon</span>
            <div class="tp-tab-group">
              <button type="button" class="tp-tab-btn ${horizon === '15' ? 'is-active' : ''}" data-tp-horizon="15">+15m</button>
              <button type="button" class="tp-tab-btn ${horizon === '30' ? 'is-active' : ''}" data-tp-horizon="30">+30m</button>
              <button type="button" class="tp-tab-btn ${horizon === '60' ? 'is-active' : ''}" data-tp-horizon="60">+60m</button>
            </div>
          </div>
        </div>

        <div class="tp-workspace-grid">
          <div class="tp-card tp-panel-card">
            <div class="tp-panel-card__head">
              <h3 class="tp-h3">${UI.escapeHtml(corridor.name)} · +${horizon}m Outlook</h3>
              <span class="tp-chip">${riskLevel}</span>
            </div>
            <div class="tp-meter">
              <div class="tp-meter__meta">
                <span>Simulated Congestion Risk</span>
                <strong>${riskPct}%</strong>
              </div>
              <div class="tp-meter__track">
                <div class="tp-meter__fill" style="width: ${riskPct}%"></div>
              </div>
            </div>
            <p class="tp-body">
              Projected across +15m (${corridor.predictedRisk15}%), +30m (${corridor.predictedRisk30}%), and +60m (${corridor.predictedRisk60}%) intervals from the sample dataset.
            </p>
          </div>

          <div class="tp-card tp-panel-card">
            <div class="tp-panel-card__head">
              <h3 class="tp-h3">Stage 2+ Model Extension Slot</h3>
              <span class="tp-chip">Module Ready</span>
            </div>
            <p class="tp-body">
              Reserved for multi-corridor spatiotemporal model comparisons, confidence intervals, and explainable feature attribution.
            </p>
          </div>
        </div>
      `;

      mount.querySelector('[data-tp-pred-select]').addEventListener('change', (e) => {
        corridorId = e.target.value;
        render();
      });

      mount.querySelectorAll('[data-tp-horizon]').forEach((btn) => {
        btn.addEventListener('click', () => {
          horizon = btn.getAttribute('data-tp-horizon');
          render();
        });
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     3. Incident Reports Module Foundation (LocalStorage Persistent)
     ------------------------------------------------------------------------ */
  function initIncidentsModule() {
    const mount = document.querySelector('[data-tp-module="incident-reports"]');
    if (!mount) return;

    const { Store, UI } = getCore();
    const corridors = Store.getCorridors();
    let feedback = '';

    function render() {
      const incidents = Store.getIncidents();

      mount.innerHTML = `
        ${UI.renderSimBanner(
          'DEMONSTRATION MODE — LOCALSTORAGE PERSISTENCE',
          'Reports submitted here are saved persistently in browser localStorage for demonstration.'
        )}
        <div class="tp-workspace-grid">
          <form class="tp-card tp-panel-card tp-form" data-tp-incident-form>
            <div class="tp-panel-card__head">
              <h3 class="tp-h3">Submit Incident Report</h3>
              <span class="tp-chip">LocalStorage</span>
            </div>
            <div class="tp-form__row">
              <label class="tp-field-label" for="tp-inc-corridor">Corridor</label>
              <select id="tp-inc-corridor" name="corridor" class="tp-select" required>
                ${corridors
                  .map(
                    (c) =>
                      `<option value="${UI.escapeHtml(c.name)} (${UI.escapeHtml(c.code)})">${UI.escapeHtml(
                        c.name
                      )}</option>`
                  )
                  .join('')}
              </select>
            </div>
            <div class="tp-form__split">
              <div class="tp-form__row">
                <label class="tp-field-label" for="tp-inc-type">Incident Type</label>
                <select id="tp-inc-type" name="type" class="tp-select">
                  <option value="Merge Bottleneck">Merge Bottleneck</option>
                  <option value="Lane Obstruction">Lane Obstruction</option>
                  <option value="Signal Timing Issue">Signal Timing Issue</option>
                  <option value="Weather Slowdown">Weather Slowdown</option>
                </select>
              </div>
              <div class="tp-form__row">
                <label class="tp-field-label" for="tp-inc-severity">Severity</label>
                <select id="tp-inc-severity" name="severity" class="tp-select">
                  <option value="Low">Low</option>
                  <option value="Medium" selected>Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>
            <div class="tp-form__row">
              <label class="tp-field-label" for="tp-inc-notes">Observation Notes</label>
              <textarea id="tp-inc-notes" name="notes" class="tp-input" rows="3" placeholder="Describe observed disruption or bottleneck..." required></textarea>
            </div>
            <div class="tp-form__actions">
              <button type="submit" class="tp-btn tp-btn--primary tp-btn--sm">Save Report</button>
              <button type="button" class="tp-btn tp-btn--secondary tp-btn--sm" data-tp-inc-reset>Reset Sample List</button>
            </div>
            ${feedback ? `<p class="tp-form__feedback" role="status">${UI.escapeHtml(feedback)}</p>` : ''}
          </form>

          <div class="tp-card tp-panel-card">
            <div class="tp-panel-card__head">
              <h3 class="tp-h3">Reported Incidents (${incidents.length})</h3>
              <span class="tp-chip">Persistent List</span>
            </div>
            ${
              incidents.length === 0
                ? UI.renderEmpty('No Incidents Logged', 'Submit a report on the left to test local persistence.')
                : `<div class="tp-list">
                    ${incidents
                      .map(
                        (item) => `
                      <article class="tp-list-row" style="display: block;">
                        <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem;">
                          <strong class="tp-list-row__title">${UI.escapeHtml(item.type)}</strong>
                          <span class="tp-status-pill">${UI.escapeHtml(item.severity)}</span>
                        </div>
                        <span class="tp-list-row__meta">${UI.escapeHtml(item.corridor)} · ${UI.escapeHtml(item.createdAt)}</span>
                        <p class="tp-list-row__notes">${UI.escapeHtml(item.notes)}</p>
                        <button type="button" class="tp-btn tp-btn--secondary tp-btn--sm tp-report-play" data-tp-play-report="${UI.escapeHtml(
                          String(item.id)
                        )}" aria-label="Play this report in Hindi or English">
                          Play report · रिपोर्ट सुनें
                        </button>
                      </article>
                    `
                      )
                      .join('')}
                  </div>`
            }
          </div>
        </div>
      `;

      const form = mount.querySelector('[data-tp-incident-form]');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = new FormData(form);
        const res = Store.addIncident({
          corridor: data.get('corridor'),
          type: data.get('type'),
          severity: data.get('severity'),
          notes: data.get('notes'),
        });
        feedback = res.ok
          ? 'Report saved to browser localStorage.'
          : `Could not persist to localStorage: ${res.error}`;
        render();
      });

      mount.querySelector('[data-tp-inc-reset]').addEventListener('click', () => {
        Store.resetIncidents();
        feedback = 'Restored default sample incident entries.';
        render();
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     4. Route Intelligence Module Foundation
     ------------------------------------------------------------------------ */
  function initRoutesModule() {
    const mount = document.querySelector('[data-tp-module="route-intelligence"]');
    if (!mount) return;

    const { Store, UI } = getCore();
    let sortBy = 'time';

    function render() {
      const routes = Store.getRoutes().sort((a, b) =>
        sortBy === 'distance' ? a.distanceKm - b.distanceKm : a.estMinutes - b.estMinutes
      );

      mount.innerHTML = `
        ${UI.renderSimBanner(
          'DEMONSTRATION MODE — SIMULATED ROUTES',
          'Route comparisons are calculated from the static demonstration dataset for Stage 1 foundation testing.'
        )}
        <div class="tp-toolbar">
          <div class="tp-toolbar__group" role="group" aria-label="Sort Routes">
            <span class="tp-field-label">Optimize By</span>
            <div class="tp-tab-group">
              <button type="button" class="tp-tab-btn ${sortBy === 'time' ? 'is-active' : ''}" data-tp-route-sort="time">Fastest Est. Time</button>
              <button type="button" class="tp-tab-btn ${sortBy === 'distance' ? 'is-active' : ''}" data-tp-route-sort="distance">Shortest Distance</button>
            </div>
          </div>
        </div>
        <div class="tp-route-grid">
          ${routes
            .map(
              (r, idx) => `
            <article class="tp-card tp-panel-card">
              <div class="tp-panel-card__head">
                <span class="tp-chip">${idx === 0 ? 'Recommended (Demo)' : `Option 0${idx + 1}`}</span>
                <span class="tp-status-pill">${UI.escapeHtml(r.delayRisk)} Risk</span>
              </div>
              <h3 class="tp-h3">${UI.escapeHtml(r.name)}</h3>
              <div class="tp-route-metrics">
                <div><span>Est. Travel</span><strong>${r.estMinutes} min</strong></div>
                <div><span>Distance</span><strong>${r.distanceKm} km</strong></div>
              </div>
            </article>
          `
            )
            .join('')}
        </div>
      `;

      mount.querySelectorAll('[data-tp-route-sort]').forEach((btn) => {
        btn.addEventListener('click', () => {
          sortBy = btn.getAttribute('data-tp-route-sort');
          render();
        });
      });
    }

    render();
  }

  /* ------------------------------------------------------------------------
     5. Traffic Simulation Module Foundation
     ------------------------------------------------------------------------ */
  function initSimulationModule() {
    const mount = document.querySelector('[data-tp-module="traffic-simulation"]');
    if (!mount) return;

    const { Store, UI } = getCore();
    let scenarioKey = 'baseline';

    function render() {
      const sim = Store.getSimulationPreset(scenarioKey);

      mount.innerHTML = `
        ${UI.renderSimBanner(
          'DEMONSTRATION MODE — SIMULATED SCENARIOS',
          'Interactive scenario controls update demonstration outcomes without external traffic feeds.'
        )}
        <div class="tp-toolbar">
          <div class="tp-toolbar__group" role="group" aria-label="Simulation Scenarios">
            <span class="tp-field-label">Scenario Preset</span>
            <div class="tp-tab-group">
              <button type="button" class="tp-tab-btn ${scenarioKey === 'baseline' ? 'is-active' : ''}" data-tp-sim="baseline">Baseline</button>
              <button type="button" class="tp-tab-btn ${scenarioKey === 'peak' ? 'is-active' : ''}" data-tp-sim="peak">Peak Demand</button>
              <button type="button" class="tp-tab-btn ${scenarioKey === 'closure' ? 'is-active' : ''}" data-tp-sim="closure">Lane Closure</button>
            </div>
          </div>
        </div>
        <div class="tp-kpi-row">
          <article class="tp-card tp-summary-card">
            <span class="tp-summary-card__label">Scenario</span>
            <strong class="tp-summary-card__value" style="font-size: 1.15rem;">${UI.escapeHtml(sim.label)}</strong>
          </article>
          <article class="tp-card tp-summary-card">
            <span class="tp-summary-card__label">Simulated Throughput</span>
            <strong class="tp-summary-card__value">${sim.throughputScore} / 100</strong>
          </article>
          <article class="tp-card tp-summary-card">
            <span class="tp-summary-card__label">Simulated Avg Delay</span>
            <strong class="tp-summary-card__value">+${sim.avgDelayMin} min</strong>
          </article>
        </div>
        <div class="tp-card tp-panel-card">
          <div class="tp-panel-card__head">
            <h3 class="tp-h3">Scenario Notes (${sim.bottleneckCount} Active Bottlenecks in Demo)</h3>
            <span class="tp-chip">Foundation Ready</span>
          </div>
          <p class="tp-body">${UI.escapeHtml(sim.note)}</p>
        </div>
      `;

      mount.querySelectorAll('[data-tp-sim]').forEach((btn) => {
        btn.addEventListener('click', () => {
          scenarioKey = btn.getAttribute('data-tp-sim');
          render();
        });
      });
    }

    render();
  }

  function initAllModules() {
    initLiveTraffic();
    initPredictionsModule();
    initIncidentsModule();
    initRoutesModule();
    initSimulationModule();
  }

  TrafficPulse.initModules = initAllModules;
})(window);
