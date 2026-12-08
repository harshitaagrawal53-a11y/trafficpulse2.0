/* ==========================================================================
   TrafficPulse Voice Assistant: bilingual, demo-data-only browser audio UI
   ========================================================================== */

(function (global) {
  'use strict';

  const TrafficPulse = (global.TrafficPulse = global.TrafficPulse || {});
  const Core = TrafficPulse.AudioCore;

  const COPY = {
    en: {
      title: 'TrafficPulse Voice',
      demo: 'Demo assistant · no AI service connected',
      language: 'Spoken language',
      auto: 'Auto (detect report)',
      english: 'English',
      hindi: 'हिंदी · Hindi',
      voice: 'Speech voice',
      play: 'Play',
      pause: 'Pause',
      paused: 'Playback paused.',
      speaking: 'Speaking.',
      resume: 'Resume',
      stop: 'Stop',
      summary: 'Play demo summary',
      alert: 'Hear one simulated alert',
      alerts: 'Spoken traffic alerts',
      question: 'Ask about the demonstration data',
      placeholder: 'Try “Which corridor has the highest risk?”',
      ask: 'Ask',
      welcome:
        'TrafficPulse demonstration summary. Three sample corridors are monitored. Harbor Bridge Arterial has the highest simulated 30-minute congestion risk.',
      noQuestion: 'Enter a question about the demonstration data.',
      saved: 'Demo preference saved.',
      alertSaved: 'Spoken alert setting saved.',
      storageWarning: 'This preference could not be saved in browser storage.',
      reportMissing: 'That report is no longer available. Refresh the incident list and try again.',
      emptyReport: 'There is no report text to read.',
      alertHeard: 'This simulated alert was already played in this session.',
      alertPlayed: 'This simulated alert has been played once in this session.',
      stopped: 'Playback stopped after navigation.',
      unsupported: 'Speech synthesis is unavailable in this browser.',
      missingVoice: (locale) =>
        `No installed ${locale} voice was listed; the browser will be asked for that language.`,
      usingVoice: (voice) => `Using ${voice}.`,
      reportPrefix: 'Demonstration incident report.',
      reportType: 'Incident',
      reportCorridor: 'Corridor',
      reportSeverity: 'Severity',
      reportNotes: 'Observation',
    },
    hi: {
      title: 'TrafficPulse वॉइस',
      demo: 'डेमो सहायक · कोई AI सेवा जुड़ी नहीं है',
      language: 'बोलने की भाषा',
      auto: 'Auto · स्वतः (रिपोर्ट पहचानें)',
      english: 'अंग्रेज़ी',
      hindi: 'हिन्दी',
      voice: 'वॉइस',
      play: 'चलाएँ',
      pause: 'रोकें',
      paused: 'ऑडियो रोक दिया गया।',
      speaking: 'ऑडियो चल रहा है।',
      resume: 'जारी रखें',
      stop: 'बंद करें',
      summary: 'डेमो सारांश सुनें',
      alert: 'सिम्युलेटेड अलर्ट सुनें',
      alerts: 'बोले जाने वाले ट्रैफ़िक अलर्ट',
      question: 'डेमो डेटा के बारे में पूछें',
      placeholder: 'उदाहरण: किस कॉरिडोर का जोखिम सबसे अधिक है?',
      ask: 'पूछें',
      welcome:
        'TrafficPulse प्रदर्शन सारांश। तीन नमूना कॉरिडोर की निगरानी की जा रही है। Harbor Bridge Arterial में अगले 30 मिनट का सिम्युलेटेड जाम जोखिम सबसे अधिक है।',
      noQuestion: 'डेमो डेटा के बारे में कोई प्रश्न लिखें।',
      saved: 'डेमो भाषा प्राथमिकता सहेजी गई।',
      alertSaved: 'वॉइस अलर्ट सेटिंग सहेजी गई।',
      storageWarning: 'यह प्राथमिकता ब्राउज़र स्टोरेज में सहेजी नहीं जा सकी।',
      reportMissing: 'यह रिपोर्ट अब उपलब्ध नहीं है। घटना सूची ताज़ा करके फिर से प्रयास करें।',
      emptyReport: 'पढ़ने के लिए रिपोर्ट का कोई पाठ नहीं है।',
      alertHeard: 'यह सिम्युलेटेड अलर्ट इस सत्र में पहले ही चलाया जा चुका है।',
      alertPlayed: 'यह सिम्युलेटेड अलर्ट इस सत्र में एक बार चलाया जा चुका है।',
      stopped: 'पेज बदलने पर ऑडियो रोक दिया गया।',
      unsupported: 'इस ब्राउज़र में टेक्स्ट-टू-स्पीच उपलब्ध नहीं है।',
      missingVoice: (locale) =>
        `${locale} वॉइस उपलब्ध नहीं मिली; ब्राउज़र से उसी भाषा में बोलने का अनुरोध किया जाएगा।`,
      usingVoice: (voice) => `${voice} वॉइस उपयोग में है।`,
      reportPrefix: 'डेमो घटना रिपोर्ट।',
      reportType: 'घटना',
      reportCorridor: 'कॉरिडोर',
      reportSeverity: 'गंभीरता',
      reportNotes: 'विवरण',
    },
  };

  let sessionPreference = null;

  function getPreference() {
    return sessionPreference == null ? Core.readPreference() : sessionPreference;
  }

  function getUiLanguage() {
    return Core.resolveLanguage(getPreference(), '', global.navigator && global.navigator.language);
  }

  function getCopy() {
    return COPY[getUiLanguage()];
  }

  function renderAssistantAnswer(question, language) {
    const Store = TrafficPulse.Store;
    const query = String(question || '').toLocaleLowerCase();
    const corridors = Store.getCorridors();
    const namedCorridor = corridors.find((corridor) =>
      [corridor.name, corridor.code, corridor.id].some((name) =>
        query.includes(String(name).toLocaleLowerCase())
      )
    );
    const isHindi = language === 'hi';
    const disclaimer = isHindi
      ? 'ये सभी मान केवल सिम्युलेटेड डेमो डेटा हैं।'
      : 'These values are simulated demonstration data only.';

    if (namedCorridor) {
      const risk = namedCorridor.predictedRisk30;
      const status = namedCorridor.status;
      return isHindi
        ? `${namedCorridor.name} (${namedCorridor.code}) की डेमो स्थिति ${status} है, औसत गति ${namedCorridor.avgSpeedKmh} km/h और अगले 30 मिनट का जोखिम ${risk}% है। ${disclaimer}`
        : `${namedCorridor.name} (${namedCorridor.code}) is ${status}, averaging ${namedCorridor.avgSpeedKmh} km/h, with a simulated 30-minute risk of ${risk}%. ${disclaimer}`;
    }

    if (/\b(route|fastest|shortest)\b|मार्ग|रूट|तेज़/i.test(query)) {
      const fastest = Store.getRoutes().sort((a, b) => a.estMinutes - b.estMinutes)[0];
      return isHindi
        ? `डेमो डेटा में सबसे तेज़ मार्ग ${fastest.name} है: अनुमानित ${fastest.estMinutes} मिनट और ${fastest.distanceKm} km। ${disclaimer}`
        : `The fastest route in the demo data is ${fastest.name}, estimated at ${fastest.estMinutes} minutes over ${fastest.distanceKm} km. ${disclaimer}`;
    }

    if (/\b(incident|report)\b|घटना|रिपोर्ट/i.test(query)) {
      const count = Store.getIncidents().length;
      return isHindi
        ? `ब्राउज़र में ${count} डेमो या स्थानीय घटना रिपोर्ट उपलब्ध हैं। ${disclaimer}`
        : `${count} demonstration or locally saved incident reports are available in this browser. ${disclaimer}`;
    }

    if (/\b(risk|prediction|forecast)\b|जोखिम|अनुमान|पूर्वानुमान/i.test(query)) {
      const highest = corridors.reduce((a, b) =>
        b.predictedRisk30 > a.predictedRisk30 ? b : a
      );
      return isHindi
        ? `${highest.name} का डेमो 30-मिनट जोखिम सबसे अधिक, ${highest.predictedRisk30}% है। ${disclaimer}`
        : `${highest.name} has the highest simulated 30-minute risk at ${highest.predictedRisk30}%. ${disclaimer}`;
    }

    if (!String(question || '').trim()) return getCopy().noQuestion;
    const names = corridors.map((corridor) => corridor.name).join(', ');
    return isHindi
      ? `मैं केवल उपलब्ध डेमो कॉरिडोर (${names}), जोखिम, मार्ग और रिपोर्ट के बारे में उत्तर दे सकता हूँ। कोई लाइव ट्रैफ़िक फ़ीड या AI सेवा जुड़ी नहीं है।`
      : `I can answer only from the available demo corridors (${names}), risk scores, routes, and reports. No live traffic feed or AI service is connected.`;
  }

  function formatIncident(item, language) {
    const copy = COPY[language];
    const values = [
      copy.reportPrefix,
      `${copy.reportType}: ${item.type}.`,
      `${copy.reportCorridor}: ${item.corridor}.`,
      `${copy.reportSeverity}: ${item.severity}.`,
    ];
    if (item.notes) values.push(`${copy.reportNotes}: ${item.notes}.`);
    return values.join(' ');
  }

  function initVoiceAssistant() {
    if (!Core || !TrafficPulse.Store || !document.body) return;

    const host = document.createElement('div');
    host.className = 'tp-voice-assistant';
    host.innerHTML = `
      <section class="tp-voice-panel" data-tp-voice-panel hidden aria-label="TrafficPulse voice assistant">
        <div class="tp-voice-panel__head">
          <div>
            <h2 class="tp-h3" data-tp-voice-title></h2>
            <p class="tp-voice-panel__demo" data-tp-voice-demo></p>
          </div>
          <button type="button" class="tp-voice-panel__close" data-tp-voice-close aria-label="Close voice assistant">×</button>
        </div>
        <div class="tp-voice-panel__settings">
          <label class="tp-field-label" for="tp-voice-language" data-tp-voice-language-label></label>
          <select class="tp-select" id="tp-voice-language" data-tp-voice-language>
            <option value="auto" data-tp-option="auto"></option>
            <option value="en" data-tp-option="english"></option>
            <option value="hi" data-tp-option="hindi"></option>
          </select>
          <p class="tp-voice-panel__status" data-tp-voice-status role="status" aria-live="polite"></p>
        </div>
        <div class="tp-voice-controls" role="group" aria-label="Speech playback controls">
          <button type="button" class="tp-btn tp-btn--secondary tp-btn--sm" data-tp-voice-play></button>
          <button type="button" class="tp-btn tp-btn--secondary tp-btn--sm" data-tp-voice-pause></button>
          <button type="button" class="tp-btn tp-btn--secondary tp-btn--sm" data-tp-voice-resume></button>
          <button type="button" class="tp-btn tp-btn--secondary tp-btn--sm" data-tp-voice-stop></button>
        </div>
        <button type="button" class="tp-btn tp-btn--soft tp-btn--sm tp-voice-panel__summary" data-tp-voice-summary></button>
        <form class="tp-voice-question" data-tp-voice-form>
          <label class="tp-field-label" for="tp-voice-question" data-tp-voice-question-label></label>
          <div class="tp-voice-question__row">
            <input id="tp-voice-question" class="tp-input" data-tp-voice-input type="text" autocomplete="off">
            <button type="submit" class="tp-btn tp-btn--primary tp-btn--sm" data-tp-voice-ask></button>
          </div>
        </form>
        <p class="tp-voice-answer" data-tp-voice-answer aria-live="polite"></p>
        <label class="tp-voice-alert-setting">
          <input type="checkbox" data-tp-voice-alerts>
          <span data-tp-voice-alerts-label></span>
        </label>
        <button type="button" class="tp-btn tp-btn--secondary tp-btn--sm tp-voice-panel__alert" data-tp-voice-alert></button>
      </section>
      <button type="button" class="tp-voice-launcher" data-tp-voice-toggle aria-expanded="false" aria-controls="tp-voice-panel">
        <span class="tp-voice-launcher__icon" aria-hidden="true">◖</span>
        <span data-tp-voice-launcher-label></span>
      </button>
    `;
    document.body.appendChild(host);

    const panel = host.querySelector('[data-tp-voice-panel]');
    panel.id = 'tp-voice-panel';
    const toggleButton = host.querySelector('[data-tp-voice-toggle]');
    const languageSelect = host.querySelector('[data-tp-voice-language]');
    const status = host.querySelector('[data-tp-voice-status]');
    const answer = host.querySelector('[data-tp-voice-answer]');
    const alertButton = host.querySelector('[data-tp-voice-alert]');
    const alertSetting = host.querySelector('[data-tp-voice-alerts]');
    const deduper = Core.createAlertDeduper();
    const preference = Core.readPreference();
    sessionPreference = preference;
    languageSelect.value = preference;
    alertSetting.checked = Core.readAlertsEnabled();

    let latestPlayback = {
      id: 'welcome',
      text: getCopy().welcome,
      language: Core.resolveLanguage(preference, getCopy().welcome),
      label: 'TrafficPulse demo summary',
    };
    let player = null;
    player = Core.createSpeechController({
      onChange(change) {
        const copy = getCopy();
        const activePlayback = player && player.getCurrent();
        const preferredLocale = Core.localeForLanguage(
          Core.resolveLanguage(
            getPreference(),
            '',
            global.navigator && global.navigator.language
          )
        );
        const voiceStatus = player
          ? player.getVoiceStatus(activePlayback ? activePlayback.locale : preferredLocale)
          : change.voiceStatus;
        if (change.error) {
          status.textContent =
            change.error === 'There is no report text to read.'
              ? copy.emptyReport
              : change.error === 'Speech synthesis is unavailable in this browser.'
              ? copy.unsupported
              : change.error;
        } else if (voiceStatus && !voiceStatus.available) {
          status.textContent = copy.unsupported;
        } else if (voiceStatus && voiceStatus.fallback) {
          status.textContent = copy.missingVoice(voiceStatus.locale || 'requested');
        } else if (voiceStatus && voiceStatus.voice) {
          status.textContent = copy.usingVoice(`${voiceStatus.voice.name} (${voiceStatus.voice.lang})`);
        } else if (change.state === 'paused') {
          status.textContent = copy.paused;
        } else if (change.state === 'speaking') {
          status.textContent = copy.speaking;
        } else {
          status.textContent = copy.voice;
        }
        host.dataset.audioState = change.state;
        host.querySelector('[data-tp-voice-play]').disabled =
          !player || !player.isSupported() || change.state === 'speaking' || change.state === 'paused';
        host.querySelector('[data-tp-voice-pause]').disabled = change.state !== 'speaking';
        host.querySelector('[data-tp-voice-resume]').disabled = change.state !== 'paused';
        host.querySelector('[data-tp-voice-stop]').disabled = change.state === 'idle';
        document.querySelectorAll('[data-tp-play-report]').forEach((button) => {
          const current = player && player.getCurrent();
          const isCurrent = current && current.id === button.dataset.tpPlayReport;
          button.textContent = isCurrent && change.state === 'paused' ? 'Resume report · रिपोर्ट जारी रखें' : 'Play report · रिपोर्ट सुनें';
          button.setAttribute('aria-pressed', String(Boolean(isCurrent && change.state === 'speaking')));
        });
        document.dispatchEvent(new CustomEvent('tp:audiochange', { detail: change }));
      },
    });

    function updateLabels() {
      const copy = getCopy();
      host.lang = getUiLanguage();
      host.querySelector('[data-tp-voice-title]').textContent = copy.title;
      host.querySelector('[data-tp-voice-demo]').textContent = copy.demo;
      host.querySelector('[data-tp-voice-language-label]').textContent = copy.language;
      host.querySelector('[data-tp-option="auto"]').textContent = copy.auto;
      host.querySelector('[data-tp-option="english"]').textContent = copy.english;
      host.querySelector('[data-tp-option="hindi"]').textContent = copy.hindi;
      host.querySelector('[data-tp-voice-play]').textContent = copy.play;
      host.querySelector('[data-tp-voice-pause]').textContent = copy.pause;
      host.querySelector('[data-tp-voice-resume]').textContent = copy.resume;
      host.querySelector('[data-tp-voice-stop]').textContent = copy.stop;
      host.querySelector('[data-tp-voice-summary]').textContent = copy.summary;
      host.querySelector('[data-tp-voice-question-label]').textContent = copy.question;
      host.querySelector('[data-tp-voice-input]').placeholder = copy.placeholder;
      host.querySelector('[data-tp-voice-ask]').textContent = copy.ask;
      host.querySelector('[data-tp-voice-alert]').textContent = copy.alert;
      host.querySelector('[data-tp-voice-alerts-label]').textContent = copy.alerts;
      host.querySelector('[data-tp-voice-launcher-label]').textContent =
        getUiLanguage() === 'hi' ? 'वॉइस सहायक' : 'Voice assistant';
      if (!answer.textContent) status.textContent = copy.voice;
      if (latestPlayback.id === 'welcome') {
        latestPlayback = {
          ...latestPlayback,
          text: copy.welcome,
          language: Core.resolveLanguage(
            getPreference(),
            copy.welcome,
            global.navigator && global.navigator.language
          ),
        };
      }
    }

    function speak(text, details) {
      const selectedLanguage =
        details && (details.language === 'hi' || details.language === 'en')
          ? details.language
          : Core.resolveLanguage(
              getPreference(),
              text,
              global.navigator && global.navigator.language
            );
      const playback = {
        ...details,
        text,
        language: selectedLanguage,
      };
      latestPlayback = {
        id: playback.id,
        text: playback.text,
        language: playback.language,
        label: playback.label || '',
        locale: Core.localeForLanguage(playback.language),
      };
      return player.play(text, playback);
    }

    toggleButton.addEventListener('click', () => {
      const opening = panel.hidden;
      panel.hidden = !opening;
      toggleButton.setAttribute('aria-expanded', String(opening));
      if (opening) host.querySelector('[data-tp-voice-input]').focus();
    });

    host.querySelector('[data-tp-voice-close]').addEventListener('click', () => {
      panel.hidden = true;
      toggleButton.setAttribute('aria-expanded', 'false');
      toggleButton.focus();
    });

    languageSelect.addEventListener('change', () => {
      const result = Core.writePreference(languageSelect.value);
      sessionPreference = result.preference;
      updateLabels();
      if (player.getState() !== 'idle') player.stop();
      latestPlayback.language = Core.resolveLanguage(
        getPreference(),
        latestPlayback.text,
        global.navigator && global.navigator.language
      );
      latestPlayback.locale = Core.localeForLanguage(latestPlayback.language);
      status.textContent = result.ok ? getCopy().saved : getCopy().storageWarning;
    });

    alertSetting.addEventListener('change', () => {
      const result = Core.writeAlertsEnabled(alertSetting.checked);
      alertSetting.checked = result.enabled;
      alertButton.disabled = !result.enabled || !player.isSupported();
      status.textContent = result.ok ? getCopy().alertSaved : getCopy().storageWarning;
    });

    host.querySelector('[data-tp-voice-play]').addEventListener('click', () => {
      latestPlayback.language = Core.resolveLanguage(
        getPreference(),
        latestPlayback.text,
        global.navigator && global.navigator.language
      );
      latestPlayback.locale = Core.localeForLanguage(latestPlayback.language);
      player.play(latestPlayback.text, latestPlayback);
    });
    host.querySelector('[data-tp-voice-pause]').addEventListener('click', () => player.pause());
    host.querySelector('[data-tp-voice-resume]').addEventListener('click', () => player.resume());
    host.querySelector('[data-tp-voice-stop]').addEventListener('click', () => player.stop());
    host.querySelector('[data-tp-voice-summary]').addEventListener('click', () => {
      const copy = getCopy();
      speak(copy.welcome, { id: 'demo-summary', label: copy.summary });
    });

    host.querySelector('[data-tp-voice-form]').addEventListener('submit', (event) => {
      event.preventDefault();
      const input = host.querySelector('[data-tp-voice-input]');
      const question = input.value.trim();
      if (!question) {
        answer.textContent = getCopy().noQuestion;
        return;
      }
      const language = Core.detectLanguage(question);
      const reply = renderAssistantAnswer(question, language);
      answer.textContent = reply;
      answer.lang = language;
      speak(reply, { id: 'assistant-answer', label: getCopy().title, language });
    });

    alertButton.addEventListener('click', () => {
      const corridors = TrafficPulse.Store.getCorridors();
      const corridor = corridors.reduce((a, b) =>
        b.predictedRisk30 > a.predictedRisk30 ? b : a
      );
      const alertId = `simulated-alert:${corridor.id}:${corridor.predictedRisk30}`;
      const language = Core.resolveLanguage(
        getPreference(),
        '',
        global.navigator && global.navigator.language
      );
      const text =
        language === 'hi'
          ? `सिम्युलेटेड ट्रैफ़िक अलर्ट। ${corridor.name} पर अगले 30 मिनट में जाम जोखिम ${corridor.predictedRisk30}% है। यह केवल डेमो डेटा है।`
          : `Simulated traffic alert. ${corridor.name} has a ${corridor.predictedRisk30}% congestion risk over the next 30 minutes. This is demonstration data only.`;
      const announced = deduper.announce(alertId, () =>
        speak(text, { id: alertId, label: getCopy().alert })
      );
      if (announced) {
        alertButton.disabled = true;
        status.textContent = getCopy().alertPlayed;
      } else {
        const alreadyPlayed = deduper.has(alertId);
        if (alreadyPlayed) alertButton.disabled = true;
        status.textContent = alreadyPlayed ? getCopy().alertHeard : getCopy().unsupported;
      }
    });

    document.addEventListener('click', (event) => {
      const button = event.target.closest('[data-tp-play-report]');
      if (!button) return;
      const item = TrafficPulse.Store.getIncidents().find(
        (incident) => String(incident.id) === button.dataset.tpPlayReport
      );
      if (!item) {
        status.textContent = getCopy().reportMissing;
        return;
      }
      const textToSpeak = formatIncident(
        item,
        Core.resolveLanguage(
          getPreference(),
          [item.type, item.corridor, item.severity, item.notes].join(' '),
          global.navigator && global.navigator.language
        )
      );
      const selectedLanguage = Core.resolveLanguage(
        getPreference(),
        [item.type, item.corridor, item.severity, item.notes].join(' '),
        global.navigator && global.navigator.language
      );
      const details = {
        id: button.dataset.tpPlayReport,
        label: item.type,
        language: selectedLanguage,
      };
      const current = player.getCurrent();
      if (current && current.id === details.id) {
        player.toggle(textToSpeak, details);
      } else {
        speak(textToSpeak, details);
      }
    });

    let currentRoute = String(global.location.hash || '#overview').slice(1) || 'overview';
    document.addEventListener('tp:routechange', (event) => {
      const nextRoute = event.detail && event.detail.route;
      if (nextRoute && nextRoute !== currentRoute && player.getState() !== 'idle') {
        player.stop();
        status.textContent = getCopy().stopped;
      }
      currentRoute = nextRoute || currentRoute;
    });
    global.addEventListener('pagehide', () => player.destroy(), { once: true });

    updateLabels();
    player.refreshVoices();
    alertButton.disabled = !alertSetting.checked || !player.isSupported();
  }

  TrafficPulse.initVoiceAssistant = initVoiceAssistant;
  TrafficPulse.VoiceAssistant = { formatIncident, renderAssistantAnswer };
})(window);
