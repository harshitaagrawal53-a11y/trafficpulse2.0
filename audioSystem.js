/* ==========================================================================
   TrafficPulse Audio Core: language preferences and browser speech controls
   ========================================================================== */

(function (global) {
  'use strict';

  const TrafficPulse = (global.TrafficPulse = global.TrafficPulse || {});
  const PREFERENCE_KEY = 'trafficpulse_language_v1';
  const ALERT_PREFERENCE_KEY = 'trafficpulse_voice_alerts_v1';
  const VALID_PREFERENCES = ['auto', 'en', 'hi'];

  function normalizePreference(value) {
    return VALID_PREFERENCES.includes(value) ? value : 'auto';
  }

  function readPreference(storage) {
    try {
      return normalizePreference((storage || global.localStorage).getItem(PREFERENCE_KEY));
    } catch (_err) {
      return 'auto';
    }
  }

  function writePreference(value, storage) {
    const preference = normalizePreference(value);
    try {
      (storage || global.localStorage).setItem(PREFERENCE_KEY, preference);
      return { ok: true, preference };
    } catch (err) {
      return {
        ok: false,
        preference,
        error: err && err.message ? err.message : 'Storage unavailable',
      };
    }
  }

  function readAlertsEnabled(storage) {
    try {
      return (storage || global.localStorage).getItem(ALERT_PREFERENCE_KEY) === 'true';
    } catch (_err) {
      return false;
    }
  }

  function writeAlertsEnabled(value, storage) {
    const enabled = Boolean(value);
    try {
      (storage || global.localStorage).setItem(ALERT_PREFERENCE_KEY, String(enabled));
      return { ok: true, enabled };
    } catch (err) {
      return {
        ok: false,
        enabled,
        error: err && err.message ? err.message : 'Storage unavailable',
      };
    }
  }

  function detectLanguage(text) {
    return /[\u0900-\u097F]/.test(String(text || '')) ? 'hi' : 'en';
  }

  function resolveLanguage(preference, text, browserLanguage) {
    const normalized = normalizePreference(preference);
    if (normalized !== 'auto') return normalized;
    if (String(text || '').trim()) return detectLanguage(text);
    return /^hi(?:-|$)/i.test(String(browserLanguage || '')) ? 'hi' : 'en';
  }

  function localeForLanguage(language) {
    return language === 'hi' ? 'hi-IN' : 'en-IN';
  }

  function selectVoice(voices, locale) {
    const family = String(locale || '').split('-')[0].toLowerCase();
    const candidates = Array.isArray(voices)
      ? voices.filter((voice) => String(voice.lang || '').toLowerCase().split('-')[0] === family)
      : [];
    if (!candidates.length) return null;

    const exact = candidates.find(
      (voice) => String(voice.lang || '').toLowerCase() === String(locale || '').toLowerCase()
    );
    if (exact) return exact;

    const preferredLocales =
      family === 'hi' ? ['hi-in'] : ['en-in', 'en-us', 'en-gb', 'en-au', 'en-ca'];
    for (const preferred of preferredLocales) {
      const match = candidates.find(
        (voice) => String(voice.lang || '').toLowerCase() === preferred
      );
      if (match) return match;
    }
    return candidates[0];
  }

  function createAlertDeduper() {
    const announced = new Set();
    return {
      announce(id, action) {
        const key = String(id);
        if (announced.has(key)) return false;
        if (action() === false) return false;
        announced.add(key);
        return true;
      },
      has(id) {
        return announced.has(String(id));
      },
    };
  }

  function createSpeechController(options) {
    const config = options || {};
    const synthesis = Object.prototype.hasOwnProperty.call(config, 'synthesis')
      ? config.synthesis
      : global.speechSynthesis;
    const Utterance =
      Object.prototype.hasOwnProperty.call(config, 'Utterance')
        ? config.Utterance
        : global.SpeechSynthesisUtterance;
    const onChange = typeof config.onChange === 'function' ? config.onChange : function () {};
    let voices = [];
    let state = 'idle';
    let current = null;
    let generation = 0;
    let assignedVoiceHandler = false;

    function refreshVoices() {
      if (!synthesis || typeof synthesis.getVoices !== 'function') {
        voices = [];
      } else {
        voices = synthesis.getVoices() || [];
      }
      onChange({ state, current, voiceStatus: getVoiceStatus() });
      return voices.slice();
    }

    function getVoiceStatus(locale) {
      if (!synthesis || typeof synthesis.speak !== 'function' || typeof Utterance !== 'function') {
        return {
          available: false,
          fallback: false,
          locale: null,
          message: 'Speech synthesis is unavailable.',
        };
      }
      const targetLocale = locale || (current && current.locale) || 'en-IN';
      const voice = selectVoice(voices, targetLocale);
      return voice
        ? {
            available: true,
            fallback: false,
            locale: targetLocale,
            voice,
            message: `Using ${voice.name} (${voice.lang}).`,
          }
        : {
            available: true,
            fallback: true,
            locale: targetLocale,
            voice: null,
            message: `No ${targetLocale} voice was listed; requesting that language from the browser.`,
          };
    }

    function publish(extra) {
      onChange({
        state,
        current,
        voiceStatus: getVoiceStatus(),
        ...(extra || {}),
      });
    }

    function play(text, details) {
      const content = String(text || '').trim();
      if (!content) {
        publish({ error: 'There is no report text to read.' });
        return false;
      }
      if (!synthesis || typeof synthesis.speak !== 'function' || typeof Utterance !== 'function') {
        publish({ error: 'Speech synthesis is unavailable in this browser.' });
        return false;
      }

      const metadata = details || {};
      const language = metadata.language === 'hi' ? 'hi' : 'en';
      const locale = localeForLanguage(language);
      const id = metadata.id == null ? `speech-${Date.now()}` : String(metadata.id);

      if (current && current.id === id && (state === 'speaking' || state === 'paused')) return true;
      stop();
      const token = ++generation;
      try {
        const utterance = new Utterance(content);
        const voice = selectVoice(voices, locale);
        utterance.lang = locale;
        utterance.rate = 1;
        if (voice) utterance.voice = voice;

        current = { id, text: content, label: metadata.label || '', language, locale, utterance };
        state = 'speaking';
        utterance.onstart = () => {
          if (token !== generation) return;
          state = 'speaking';
          publish();
        };
        utterance.onend = () => {
          if (token !== generation) return;
          state = 'idle';
          current = null;
          publish();
        };
        utterance.onerror = (event) => {
          if (token !== generation) return;
          state = 'error';
          publish({ error: event && event.error ? `Speech failed: ${event.error}.` : 'Speech failed.' });
        };
        synthesis.speak(utterance);
        publish();
        return true;
      } catch (err) {
        state = 'error';
        current = null;
        publish({
          error: err && err.message ? `Speech failed: ${err.message}` : 'Speech failed.',
        });
        return false;
      }
    }

    function pause() {
      if (state !== 'speaking' || !synthesis || typeof synthesis.pause !== 'function') return false;
      synthesis.pause();
      state = 'paused';
      publish();
      return true;
    }

    function resume() {
      if (state !== 'paused' || !synthesis || typeof synthesis.resume !== 'function') return false;
      synthesis.resume();
      state = 'speaking';
      publish();
      return true;
    }

    function stop() {
      generation += 1;
      if (
        state !== 'idle' &&
        synthesis &&
        typeof synthesis.cancel === 'function'
      ) {
        synthesis.cancel();
      }
      state = 'idle';
      current = null;
      publish();
      return true;
    }

    function toggle(text, details) {
      const id = details && details.id != null ? String(details.id) : '';
      if (current && current.id === id) {
        if (state === 'paused') return resume();
        if (state === 'speaking') return pause();
      }
      return play(text, details);
    }

    function destroy() {
      if (synthesis && typeof synthesis.removeEventListener === 'function') {
        synthesis.removeEventListener('voiceschanged', refreshVoices);
      }
      if (assignedVoiceHandler && synthesis.onvoiceschanged === refreshVoices) {
        synthesis.onvoiceschanged = null;
      }
      stop();
    }

    refreshVoices();
    if (synthesis && typeof synthesis.addEventListener === 'function') {
      synthesis.addEventListener('voiceschanged', refreshVoices);
    } else if (synthesis) {
      synthesis.onvoiceschanged = refreshVoices;
      assignedVoiceHandler = true;
    }

    return {
      getCurrent: () => current,
      getState: () => state,
      getVoiceStatus,
      isSupported: () =>
        Boolean(synthesis && typeof synthesis.speak === 'function' && typeof Utterance === 'function'),
      pause,
      play,
      refreshVoices,
      resume,
      stop,
      toggle,
      destroy,
    };
  }

  TrafficPulse.AudioCore = {
    ALERT_PREFERENCE_KEY,
    PREFERENCE_KEY,
    createAlertDeduper,
    createSpeechController,
    detectLanguage,
    localeForLanguage,
    normalizePreference,
    readAlertsEnabled,
    readPreference,
    resolveLanguage,
    selectVoice,
    writeAlertsEnabled,
    writePreference,
  };
})(window);
