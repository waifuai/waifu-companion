/**
 * Bring-your-own decision provider checks: preset endpoints and auth shapes
 * for the System-One and Gemini Decisions transports, strict answer
 * validation, state clipping, and the not-configured no-request path.
 *
 * Run: node --test app/tests/test_decision_provider.cjs
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const read = rel => readFileSync(path.join(ROOT, rel), 'utf8');

function runtime(config = {}) {
  const calls = { fetch: [], logs: [] };
  const window = { ConversationBudget: { decisionReply: (t) => String(t).slice(0, 4096) } };
  const context = vm.createContext({
    window, console, setTimeout, clearTimeout, AbortController,
    debugLog: (m) => calls.logs.push(String(m)),
    AppStorage: { getItem: () => null },
    fetch: async (url, init) => {
      calls.fetch.push({ url: String(url), init });
      const body = JSON.parse(init.body);
      const answers = {};
      for (const [id, q] of Object.entries(body.questions)) {
        const keys = Object.keys(q.criteria);
        const choice = id.includes('emotion') ? keys[0] : 'ja-JP';
        const probabilities = {};
        const rest = (1 - 0.6) / (keys.length - 1);
        for (const k of keys) probabilities[k] = k === choice ? 0.6 : rest;
        answers[id] = { type: 'choice', choice, probabilities, confidence: 0.6 };
      }
      return { ok: true, status: 200, text: async () => JSON.stringify({ model: body.model, answers, usage: {} }) };
    },
  });
  vm.runInContext(read('scripts/decision_provider.js'), context);
  Object.assign(window, {
    useDecisionModel: true,
    decisionProvider: 'jev',
    decisionApiKey: 'test-decision-key',
    decisionModel: '',
    decisionBaseUrl: '',
    decisionCorsProxy: '',
  }, config);
  return { window, api: window.DecisionProviderAPI, calls };
}

const EMOTION_STATE = { reply: 'Yay, I am so happy to hear that!', user_message: 'hi', recent_context: [{ role: 'user', text: 'hi' }] };

test('not configured resolves null and makes no request', async () => {
  const r = runtime({ useDecisionModel: false });
  assert.equal(r.api.isConfigured(), false);
  assert.equal(await r.api.decide(['live2d_emotion_v1'], EMOTION_STATE), null);
  assert.equal(r.calls.fetch.length, 0);
});

test('enabled without a key makes no request', async () => {
  const r = runtime({ decisionApiKey: '' });
  assert.equal(r.api.isConfigured(), false);
  assert.equal(await r.api.decide(['live2d_emotion_v1'], EMOTION_STATE), null);
  assert.equal(r.calls.fetch.length, 0);
});

test('jev preset posts the System-One shape with Bearer auth and returns both answers', async () => {
  const r = runtime();
  const answers = await r.api.decide(['live2d_emotion_v1', 'live2d_tts_language_v1'], { ...EMOTION_STATE, conversation_language: 'en-US' });
  assert.equal(r.calls.fetch.length, 1);
  const { url, init } = r.calls.fetch[0];
  assert.equal(url, 'https://api.typesafe.ai/v1/systemone');
  assert.equal(init.headers.Authorization, 'Bearer test-decision-key');
  const body = JSON.parse(init.body);
  assert.equal(body.model, 'jev-1.16.0');
  assert.equal(body.state.reply, EMOTION_STATE.reply);
  assert.equal(body.state.conversation_language, 'en-US');
  assert.deepEqual(Object.keys(body.state).sort(), ['conversation_language', 'recent_context', 'reply', 'user_message']);
  assert.deepEqual(Object.keys(body.questions.live2d_emotion_v1.criteria), ['happy', 'sad', 'surprised', 'thoughtful', 'excited', 'neutral']);
  assert.equal(body.questions.live2d_tts_language_v1.criteria.keep.includes('Preserve'), true);
  assert.equal(answers.live2d_emotion_v1.choice_id, 'happy');
  assert.equal(answers.live2d_tts_language_v1.choice_id, 'ja-JP');
  assert.ok(!r.calls.logs.join('\n').includes('test-decision-key'), 'logs must never contain the key');
});

test('gemini preset uses x-goog-api-key and sends the state as an input string', async () => {
  const r = runtime({ decisionProvider: 'gemini' });
  const answers = await r.api.decide(['live2d_emotion_v1'], EMOTION_STATE);
  const { url, init } = r.calls.fetch[0];
  assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/decisions');
  assert.equal(init.headers['x-goog-api-key'], 'test-decision-key');
  assert.equal(init.headers.Authorization, undefined);
  const body = JSON.parse(init.body);
  assert.equal(body.model, 'gemini-decision-2');
  assert.equal(body.state, undefined);
  assert.equal(JSON.parse(body.input).reply, EMOTION_STATE.reply);
  assert.equal(answers.live2d_emotion_v1.choice_id, 'happy');
});

test('subq preset posts to its own System-One origin with its pinned model', async () => {
  const r = runtime({ decisionProvider: 'subq' });
  await r.api.decide(['live2d_emotion_v1'], EMOTION_STATE);
  const { url, init } = r.calls.fetch[0];
  assert.equal(url, 'https://api.subq.ai/v1/systemone');
  assert.equal(init.headers.Authorization, 'Bearer test-decision-key');
  assert.equal(JSON.parse(init.body).model, 'subq-snap-1.3');
});

test('model and base URL overrides win over the preset defaults', async () => {
  const r = runtime({ decisionModel: 'jev-latest', decisionBaseUrl: 'https://gateway.example.test/v1/systemone/' });
  await r.api.decide(['live2d_emotion_v1'], EMOTION_STATE);
  const { url, init } = r.calls.fetch[0];
  assert.equal(url, 'https://gateway.example.test/v1/systemone');
  assert.equal(JSON.parse(init.body).model, 'jev-latest');
});

test('CORS proxy prefixes the endpoint url', async () => {
  const r = runtime({ decisionCorsProxy: 'https://proxy.example.test/?' });
  await r.api.decide(['live2d_emotion_v1'], EMOTION_STATE);
  assert.equal(r.calls.fetch[0].url, 'https://proxy.example.test/?https://api.typesafe.ai/v1/systemone');
});

test('unknown tasks and missing required state make no request', async () => {
  const r = runtime();
  assert.equal(await r.api.decide(['nope_v1'], EMOTION_STATE), null);
  assert.equal(await r.api.decide(['live2d_emotion_v1'], { user_message: 'hi' }), null);
  assert.equal(await r.api.decide([], EMOTION_STATE), null);
  assert.equal(r.calls.fetch.length, 0);
});

test('long replies are clipped and undeclared fields dropped', async () => {
  const r = runtime();
  await r.api.decide(['live2d_emotion_v1'], { reply: 'x'.repeat(9000), secret_field: 'drop me', user_message: 'y'.repeat(900) });
  const body = JSON.parse(r.calls.fetch[0].init.body);
  assert.ok(body.state.reply.length <= 4096);
  assert.equal(body.state.user_message.length, 300);
  assert.equal(body.state.secret_field, undefined);
});

test('an answer whose probabilities do not sum to one is dropped', async () => {
  const r = runtime();
  r.window.fetch = undefined; // (context fetch is fixed; swap via calls below)
  const api = r.api;
  // Re-run with a fetch that returns a broken distribution.
  const calls = [];
  const ctxFetch = async (url, init) => {
    calls.push(url);
    return { ok: true, status: 200, text: async () => JSON.stringify({ answers: { live2d_emotion_v1: { type: 'choice', choice: 'happy', confidence: 0.5, probabilities: { happy: 0.2, sad: 0.1, surprised: 0.05, thoughtful: 0.05, excited: 0.05, neutral: 0.05 } } } }) };
  };
  // The module captured the context fetch at load time; load a fresh runtime
  // is overkill — instead validate through a fresh vm with the broken fetch.
  const window2 = { ConversationBudget: { decisionReply: t => String(t) } };
  const context2 = vm.createContext({ window: window2, console, setTimeout, clearTimeout, AbortController, debugLog() {}, AppStorage: { getItem: () => null }, fetch: ctxFetch });
  vm.runInContext(read('scripts/decision_provider.js'), context2);
  Object.assign(window2, { useDecisionModel: true, decisionProvider: 'jev', decisionApiKey: 'k' });
  assert.equal(await window2.DecisionProviderAPI.decide(['live2d_emotion_v1'], EMOTION_STATE), null);
  assert.equal(calls.length, 1);
  assert.equal(typeof api.decide, 'function');
});

test('a non-ok HTTP status resolves null', async () => {
  const window2 = { ConversationBudget: { decisionReply: t => String(t) } };
  const context2 = vm.createContext({
    window: window2, console, setTimeout, clearTimeout, AbortController, debugLog() {},
    AppStorage: { getItem: () => null },
    fetch: async () => ({ ok: false, status: 402, text: async () => '{}' }),
  });
  vm.runInContext(read('scripts/decision_provider.js'), context2);
  Object.assign(window2, { useDecisionModel: true, decisionProvider: 'subq', decisionApiKey: 'k' });
  assert.equal(await window2.DecisionProviderAPI.decide(['live2d_emotion_v1'], EMOTION_STATE), null);
});

test('preset defaults follow the selected provider', () => {
  const r = runtime({ decisionProvider: 'gemini' });
  assert.equal(r.api.getModel(), 'gemini-decision-2');
  assert.equal(r.api.getBaseUrl(), 'https://generativelanguage.googleapis.com/v1beta/decisions');
  assert.equal(r.api.presetFor('nope'), null);
  assert.equal(r.api.presetFor('subq').model, 'subq-snap-1.3');
});
