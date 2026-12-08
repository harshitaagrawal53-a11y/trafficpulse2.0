/* ==========================================================================
   TrafficPulse Core: Demonstration Data Store & LocalStorage Persistence
   Provides consistent, clearly labeled simulated traffic data and safe
   localStorage persistence for Stage 1 and future dashboard modules.
   ========================================================================== */

(function (global) {
  'use strict';

  const TrafficPulse = (global.TrafficPulse = global.TrafficPulse || {});

  const STORAGE_KEY_INCIDENTS = 'trafficpulse_incidents_v1';

  const DEMO_DATASET = {
    meta: {
      isSimulated: true,
      label: 'DEMONSTRATION MODE — SIMULATED DATA',
      disclaimer:
        'Demonstration mode using simulated corridor metrics. Live traffic feeds and operational AI models are not connected.',
      cityProfile: 'Metro Corridor Network (Demo)',
      monitoredSegments: 18,
    },
    corridors: [
      {
        id: 'north-ring',
        name: 'North Ring Expressway',
        code: 'NR-01',
        avgSpeedKmh: 48,
        freeFlowKmh: 75,
        congestionIndex: 0.42,
        status: 'Moderate',
        hourlyLoad: [34, 48, 66, 74, 58, 42],
        predictedRisk15: 46,
        predictedRisk30: 54,
        predictedRisk60: 61,
      },
      {
        id: 'harbor-arterial',
        name: 'Harbor Bridge Arterial',
        code: 'HB-04',
        avgSpeedKmh: 29,
        freeFlowKmh: 65,
        congestionIndex: 0.71,
        status: 'Elevated',
        hourlyLoad: [42, 61, 78, 84, 72, 65],
        predictedRisk15: 72,
        predictedRisk30: 79,
        predictedRisk60: 68,
      },
      {
        id: 'central-boulevard',
        name: 'Central Tech Boulevard',
        code: 'CT-09',
        avgSpeedKmh: 58,
        freeFlowKmh: 65,
        congestionIndex: 0.24,
        status: 'Flowing',
        hourlyLoad: [20, 28, 35, 39, 31, 24],
        predictedRisk15: 26,
        predictedRisk30: 31,
        predictedRisk60: 35,
      },
    ],
    routes: [
      {
        id: 'route-express',
        name: 'Expressway Bypass (Simulated)',
        corridorId: 'north-ring',
        distanceKm: 14.2,
        estMinutes: 19,
        delayRisk: 'Low',
      },
      {
        id: 'route-harbor',
        name: 'Harbor Arterial Direct (Simulated)',
        corridorId: 'harbor-arterial',
        distanceKm: 11.6,
        estMinutes: 26,
        delayRisk: 'Elevated',
      },
      {
        id: 'route-central',
        name: 'Central Boulevard Connector (Simulated)',
        corridorId: 'central-boulevard',
        distanceKm: 13.1,
        estMinutes: 17,
        delayRisk: 'Low',
      },
    ],
    simulations: {
      baseline: {
        label: 'Baseline Mobility Flow',
        throughputScore: 84,
        avgDelayMin: 6,
        bottleneckCount: 1,
        note: 'Nominal simulated signal timing across primary corridors.',
      },
      peak: {
        label: 'Evening Peak Demand (+35%)',
        throughputScore: 61,
        avgDelayMin: 16,
        bottleneckCount: 3,
        note: 'Simulated commuter surge stressing Harbor Bridge and North Ring merges.',
      },
      closure: {
        label: 'Single-Lane Maintenance Closure',
        throughputScore: 52,
        avgDelayMin: 22,
        bottleneckCount: 4,
        note: 'Simulated lane restriction requiring proactive diversion advisories.',
      },
    },
    seedIncidents: [
      {
        id: 'inc-demo-1',
        corridor: 'Harbor Bridge Arterial (HB-04)',
        type: 'Merge Bottleneck',
        severity: 'Medium',
        notes: 'Sample demonstration entry: lane merge compression near Ramp 4.',
        createdAt: 'Sample Dataset',
        isSeed: true,
      },
      {
        id: 'inc-demo-2',
        corridor: 'North Ring Expressway (NR-01)',
        type: 'Signal Timing Drift',
        severity: 'Low',
        notes: 'Sample demonstration entry: minor queue buildup at Eastbound junction.',
        createdAt: 'Sample Dataset',
        isSeed: true,
      },
    ],
  };

  function readStorage(key) {
    try {
      const raw = global.localStorage.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_err) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'Storage unavailable' };
    }
  }

  function getIncidents() {
    const saved = readStorage(STORAGE_KEY_INCIDENTS);
    if (Array.isArray(saved)) {
      return saved;
    }
    return DEMO_DATASET.seedIncidents.slice();
  }

  function addIncident(payload) {
    const existing = getIncidents();
    const entry = {
      id: `inc-${Date.now()}`,
      corridor: String(payload.corridor || '').trim(),
      type: String(payload.type || 'Traffic Disruption').trim(),
      severity: String(payload.severity || 'Medium').trim(),
      notes: String(payload.notes || '').trim(),
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSeed: false,
    };
    const next = [entry, ...existing];
    const result = writeStorage(STORAGE_KEY_INCIDENTS, next);
    return { ...result, incidents: next, entry };
  }

  function resetIncidents() {
    const seed = DEMO_DATASET.seedIncidents.slice();
    const result = writeStorage(STORAGE_KEY_INCIDENTS, seed);
    return { ...result, incidents: seed };
  }

  TrafficPulse.Store = {
    getDataset: () => DEMO_DATASET,
    getCorridors: () => DEMO_DATASET.corridors.slice(),
    getRoutes: () => DEMO_DATASET.routes.slice(),
    getSimulationPreset: (key) => DEMO_DATASET.simulations[key] || DEMO_DATASET.simulations.baseline,
    getIncidents,
    addIncident,
    resetIncidents,
  };
})(window);
