/* ==========================================================================
   TrafficPulse Core: Reusable UI States (Light Theme)
   Loading, Empty, Error, and Demonstration Mode Banners
   ========================================================================== */

(function (global) {
  'use strict';

  const TrafficPulse = (global.TrafficPulse = global.TrafficPulse || {});

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderSimBanner(label, detail) {
    return `
      <div class="tp-sim-banner" role="note">
        <span class="tp-demo-badge">
          <span class="tp-demo-badge__dot" aria-hidden="true"></span>
          ${escapeHtml(label || 'DEMONSTRATION MODE — SIMULATED DATA')}
        </span>
        <span class="tp-sim-banner__text">
          ${escapeHtml(
            detail ||
              'Simulated demonstration values only — live traffic sensors and operational AI feeds are not connected.'
          )}
        </span>
      </div>
    `;
  }

  function renderLoading(message) {
    return `
      <div class="tp-state-box tp-state-box--loading" role="status" aria-live="polite">
        <div class="tp-spinner" aria-hidden="true"></div>
        <p class="tp-state-box__title">${escapeHtml(message || 'Loading module workspace...')}</p>
        <p class="tp-state-box__desc">Preparing simulated demonstration dataset and layout components.</p>
      </div>
    `;
  }

  function renderEmpty(title, description, actionLabel, actionAttr) {
    const actionBtn = actionLabel
      ? `<button type="button" class="tp-btn tp-btn--secondary tp-btn--sm" ${actionAttr || ''}>${escapeHtml(
          actionLabel
        )}</button>`
      : '';
    return `
      <div class="tp-state-box tp-state-box--empty">
        <p class="tp-state-box__title">${escapeHtml(title || 'No items available')}</p>
        <p class="tp-state-box__desc">${escapeHtml(
          description || 'Nothing to display for the current filter or selection.'
        )}</p>
        ${actionBtn}
      </div>
    `;
  }

  function renderError(title, description, retryAttr) {
    return `
      <div class="tp-state-box tp-state-box--error" role="alert">
        <p class="tp-state-box__title">${escapeHtml(title || 'Unable to load module state')}</p>
        <p class="tp-state-box__desc">${escapeHtml(
          description || 'An unexpected condition occurred while preparing this workspace.'
        )}</p>
        <button type="button" class="tp-btn tp-btn--secondary tp-btn--sm" ${retryAttr || ''}>
          Retry
        </button>
      </div>
    `;
  }

  TrafficPulse.UIStates = {
    escapeHtml,
    renderSimBanner,
    renderLoading,
    renderEmpty,
    renderError,
  };
})(window);
