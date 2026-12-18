/**
 * decision_provider.js: bring-your-own decision model for Waifu Sprites.
 *
 * Optional small-choice calls (the sprite's expression, and the voice
 * language when the local guess is unsure) go straight from this browser to
 * the provider picked in Settings, with the user's own key. Nothing is
 * proxied and no key is ever sent anywhere else. With no provider enabled
 * (the default), Chat.askDecisions resolves null and the local behavior
 * stands, so this module can never delay or fail a reply.
 *
 * The three presets do not share one wire shape, which is why the provider
 * pick exists instead of free-form LLM-style fields:
 *  - TypeSafe Jev and SubQ Snap: POST {model, state, questions} to their
 *    /v1/systemone endpoint, Bearer auth; each question is
 *    {type:"choice", instructions, criteria:{optionId: description}} and each
 *    answer is {type:"choice", choice, probabilities, confidence}.
 *  - Google Gemini Decision: POST {model, input, questions} to the Decisions
 *    endpoint, x-goog-api-key auth; the same state rides as a JSON string
 *    under `input`, and answers use the same choice fields.
 *
 * Task instructions and option descriptions below are the app's contract for
 * sprites_emotion_v1 and sprites_tts_language_v1: change them only together
 * with the callers that consume their option ids (Sprites.EMOTIONS and the
 * voice table). Answers are validated strictly (complete probability map
 * over exactly the offered options, sum ~1 with hundredth-rounding
 * tolerance, chosen option is the maximum, confidence in [0,1]); an invalid
 * answer is dropped, never renormalized, and no confidence floor is applied
 * — thresholds calibrated on one provider do not transfer to another, so
 * callers apply any valid choice just as they did before.
 *
 * Configuration lives in Chat.settings (decisionEnabled, decisionProvider,
 * decisionKey, decisionModel, decisionBaseUrl, decisionCorsProxy) and is
 * saved with the rest of the settings in this browser. Empty model or
 * endpoint means the selected preset's pinned defaults.
 */
const DecisionProvider = (() => {
  const SPRITES_EMOTION_OPTIONS = {
    happy: 'Pleased, warm, cheerful or positively engaged in this reply.',
    funny: 'Joking, teasing, being witty or playful.',
    empathetic: 'Comforting, caring, responding to the user\'s feelings or hardship.',
    curious: 'Asking, wondering, interested in learning more.',
    confused: 'Puzzled, did not understand, needs clarification.',
    amazed: 'Awed, impressed, astonished by something impressive.',
    sorry: 'Apologizing or expressing regret about something the companion did or failed to do.',
    found_it: 'Triumphant: just found, worked out or discovered the answer/thing.',
    annoyed: 'Mildly irritated, exasperated or put out.',
    overwhelmed: 'Swamped, too much at once, stressed by volume.',
    planning: 'Organizing, laying out steps or a plan of action.',
    love: 'Affectionate, loving, romantically warm toward the user.',
  };

  const SPRITES_TTS_LANGUAGE_OPTIONS = {
    'en-US': 'English as spoken in the US (Latin script).',
    'en-GB': 'English as spoken in the UK (Latin script).',
    'en-AU': 'English as spoken in Australia (Latin script).',
    'ja-JP': 'Japanese (kana and kanji).',
    'ko-KR': 'Korean (hangul).',
    'es-ES': 'European Spanish (Latin script).',
    'es-MX': 'Mexican Spanish (Latin script).',
    'fr-FR': 'French (Latin script).',
    'de-DE': 'German (Latin script).',
    'pt-BR': 'Brazilian Portuguese (Latin script).',
    'id-ID': 'Indonesian/Malay (Latin script).',
    keep: 'Preserve the established conversation language: the reply is in that language, or its language cannot be determined confidently.',
  };

  const EMOTION_INSTRUCTIONS =
    'Choose the expression the COMPANION is conveying in its reply text, not the user\'s mood. ' +
    'The user\'s feelings in `recent_context` or `user_message` may justify a sympathetic or warm label, ' +
    'but the output must describe the companion\'s own tone in `reply`. Sarcasm, roleplay actions in ' +
    'asterisks, and keywords that contradict the overall tone must be judged by meaning, not matched literally. ';

  const LANGUAGE_INSTRUCTIONS =
    'Use `spoken_reply` when present, otherwise the completed `reply`, as the primary speech evidence. Ignore action spans, image descriptions and URLs that are not spoken. Choose the language ' +
    '`reply` is actually written in, from the options only. Quoted foreign words and names do not change the ' +
    'reply\'s language; judge the dominant language of the whole text, including mixed-script text. Read ' +
    '`recent_context` for an explicit user request to switch language, and `conversation_language` for the ' +
    'established language. Choose `keep` when `reply` is in `conversation_language`, when no option matches ' +
    'confidently, or when the text is too short or ambiguous to decide.';

  const TASKS = {
    sprites_emotion_v1: {
      instructions: EMOTION_INSTRUCTIONS + 'Choose the single best-fitting expression from the listed options, even when several expressions are plausible.',
      options: SPRITES_EMOTION_OPTIONS,
      stateSpec: {
        reply: { type: 'string', maxChars: 4096, required: true },
        recent_context: { type: 'entries', maxEntries: 4, maxChars: 300 },
        user_message: { type: 'string', maxChars: 300 },
      },
    },
    sprites_tts_language_v1: {
      instructions: LANGUAGE_INSTRUCTIONS,
      options: SPRITES_TTS_LANGUAGE_OPTIONS,
      stateSpec: {
        reply: { type: 'string', maxChars: 4096, required: true },
        spoken_reply: { type: 'string', maxChars: 4096 },
        recent_context: { type: 'entries', maxEntries: 4, maxChars: 300 },
        conversation_language: { type: 'string', maxChars: 12 },
      },
    },
  };

  const PRESETS = {
    jev: { label: 'TypeSafe Jev', transport: 'systemone', endpoint: 'https://api.typesafe.ai/v1/systemone', model: 'jev-1.16.0' },
    gemini: { label: 'Google Gemini Decision', transport: 'gemini', endpoint: 'https://generativelanguage.googleapis.com/v1beta/decisions', model: 'gemini-decision-2' },
    subq: { label: 'SubQ Snap', transport: 'systemone', endpoint: 'https://api.subq.ai/v1/systemone', model: 'subq-snap-1.3' },
  };

  const TIMEOUT_MS = 5000;
  const MAX_RESPONSE_CHARS = 1048576;

  function settings() {
    return typeof Chat !== 'undefined' && Chat && Chat.settings ? Chat.settings : {};
  }

  function clipReplyText(text) {
    const budget = typeof ConversationBudget !== 'undefined' ? window.ConversationBudget : null;
    if (budget && typeof budget.decisionReply === 'function') return budget.decisionReply(text);
    return String(text ?? '').slice(0, 4096);
  }

  function clipEntry(entry, maxChars) {
    if (!entry) return null;
    if (typeof entry === 'string') return entry.slice(0, maxChars);
    const out = {};
    if (typeof entry.role === 'string') out.role = entry.role.slice(0, 12);
    if (typeof entry.text === 'string') out.text = entry.text.slice(0, maxChars);
    return out.role || out.text ? out : null;
  }

  // Keep only the fields the requested tasks declare, clipped to their specs.
  // Returns null when a required field is missing, so no request is made.
  function clipState(taskIds, rawState) {
    const raw = rawState && typeof rawState === 'object' ? rawState : {};
    const state = {};
    for (const taskId of taskIds) {
      for (const [field, spec] of Object.entries(TASKS[taskId].stateSpec)) {
        const value = raw[field];
        if (value === undefined || value === null || value === '') {
          if (spec.required) return null;
          continue;
        }
        if (spec.type === 'entries') {
          if (!Array.isArray(value)) return null;
          state[field] = value.slice(-spec.maxEntries).map(e => clipEntry(e, spec.maxChars)).filter(Boolean);
        } else if (field === 'reply' || field === 'spoken_reply') {
          if (typeof value !== 'string') return null;
          state[field] = clipReplyText(value);
        } else {
          if (typeof value !== 'string') return null;
          state[field] = value.slice(0, spec.maxChars);
        }
      }
    }
    return state;
  }

  function finiteUnit(value) {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1 ? value : null;
  }

  // One strict choice-answer check. Returns the normalized answer or null.
  function validateAnswer(rawAnswer, options) {
    if (!rawAnswer || typeof rawAnswer !== 'object' || Array.isArray(rawAnswer)) return null;
    if (rawAnswer.type !== undefined && rawAnswer.type !== 'choice') return null;
    const chosen = rawAnswer.choice;
    if (typeof chosen !== 'string' || !Object.prototype.hasOwnProperty.call(options, chosen)) return null;
    const probabilities = rawAnswer.probabilities;
    if (!probabilities || typeof probabilities !== 'object' || Array.isArray(probabilities)) return null;
    const keys = Object.keys(options);
    if (Object.keys(probabilities).length !== keys.length) return null;
    const values = [];
    for (const key of keys) {
      const value = finiteUnit(probabilities[key]);
      if (value === null) return null;
      values.push(value);
    }
    let confidence = null;
    if (rawAnswer.confidence !== undefined) {
      confidence = finiteUnit(rawAnswer.confidence);
      if (confidence === null) return null;
    }
    let sum = 0;
    for (const value of values) sum += value;
    const delta = Math.abs(sum - 1);
    const quantized = values.every(v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-7);
    if (delta > .002 && (!quantized || delta > keys.length * .005 + .00001)) return null;
    if (probabilities[chosen] + .0001 < Math.max(...values)) return null;
    const answer = { choice_id: chosen, probabilities: { ...probabilities } };
    if (confidence !== null) answer.confidence = confidence;
    return answer;
  }

  function presetFor(providerId) {
    return PRESETS[String(providerId || '')] || null;
  }

  function getProviderId() {
    const id = String(settings().decisionProvider || 'jev');
    return PRESETS[id] ? id : 'jev';
  }

  function getApiKey() {
    return String(settings().decisionKey || '').trim();
  }

  function getModel() {
    const preset = PRESETS[getProviderId()];
    return String(settings().decisionModel || '').trim() || preset.model;
  }

  function getBaseUrl() {
    const preset = PRESETS[getProviderId()];
    const saved = String(settings().decisionBaseUrl || '').trim().replace(/\/+$/, '');
    return saved || preset.endpoint;
  }

  function getCorsProxy() {
    return String(settings().decisionCorsProxy || '').trim();
  }

  function getEndpointUrl() {
    const url = getBaseUrl();
    const proxy = getCorsProxy();
    return proxy ? `${proxy}${url}` : url;
  }

  function isConfigured() {
    return Boolean(settings().decisionEnabled && PRESETS[getProviderId()] && getApiKey());
  }

  // Asks the user's decision provider to make the named choices over the
  // shared state. Resolves { <task>: {choice_id, confidence, probabilities} }
  // with only the answers that validated, or null when no provider is
  // configured, the request fails, or no answer is usable — callers keep
  // their local behavior on null. Never throws, and never logs request
  // state, response bodies or credentials.
  async function decide(tasks, state, options = {}) {
    try {
      if (!isConfigured()) return null;
      if (options.signal?.aborted || (options.valid && !options.valid())) return null;
      const taskIds = Array.isArray(tasks) ? tasks.filter(id => TASKS[id]) : [];
      if (!taskIds.length || taskIds.length !== (Array.isArray(tasks) ? tasks.length : 0)) return null;
      const clipped = clipState(taskIds, state);
      if (!clipped) return null;

      const preset = PRESETS[getProviderId()];
      const questions = {};
      for (const taskId of taskIds) {
        const task = TASKS[taskId];
        questions[taskId] = { type: 'choice', instructions: task.instructions, criteria: task.options };
      }
      const model = getModel();
      const isGemini = preset.transport === 'gemini';
      const body = isGemini
        ? { model, input: JSON.stringify(clipped), questions }
        : { model, state: clipped, questions };
      const headers = isGemini
        ? { 'Content-Type': 'application/json', 'x-goog-api-key': getApiKey() }
        : { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getApiKey()}` };

      const controller = new AbortController();
      const onCallerAbort = () => controller.abort();
      if (options.signal) {
        if (options.signal.aborted) return null;
        options.signal.addEventListener('abort', onCallerAbort, { once: true });
      }
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      let response;
      try {
        response = await fetch(getEndpointUrl(), {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
          signal: controller.signal,
          redirect: 'manual',
        });
      } catch (e) {
        return null;
      } finally {
        clearTimeout(timer);
        if (options.signal) options.signal.removeEventListener('abort', onCallerAbort);
      }
      if (!response.ok) return null;
      const text = await response.text();
      if (!text || text.length > MAX_RESPONSE_CHARS) return null;
      let data;
      try { data = JSON.parse(text); } catch (e) { return null; }
      if (!data || typeof data !== 'object' || !data.answers || typeof data.answers !== 'object') return null;

      const answers = {};
      for (const taskId of taskIds) {
        const answer = validateAnswer(data.answers[taskId], TASKS[taskId].options);
        if (answer) answers[taskId] = answer;
      }
      return Object.keys(answers).length ? answers : null;
    } catch (e) {
      return null;
    }
  }

  return { PRESETS, TASKS, presetFor, getProviderId, getApiKey, getModel, getBaseUrl, getCorsProxy, getEndpointUrl, isConfigured, decide };
})();
