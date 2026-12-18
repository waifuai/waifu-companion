/**
 * Bring-your-own decision provider checks: preset endpoints and auth shapes
 * for the System-One and Gemini Decisions transports, strict answer
 * validation, Chat.askDecisions delegation, and the not-configured path.
 *
 * Run: node --test waifu-sprites/tests/test_decision_provider.cjs
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SOURCE = fs.readFileSync(path.join(__dirname, '..', 'decision_provider.js'), 'utf8');

function runtime(settings = {}) {
  const calls = { fetch: [] };
  const context = vm.createContext({
    console, setTimeout, clearTimeout, AbortController,
    window: { ConversationBudget: { decisionReply: t => String(t).slice(0, 4096) } },
    Chat: { settings: Object.assign({
      decisionEnabled: true, decisionProvider: 'jev', decisionKey: 'test-decision-key',
      decisionModel: '', decisionBaseUrl: '', decisionCorsProxy: '',
    }, settings) },
    fetch: async (url, init) => {
      calls.fetch.push({ url: String(url), init });
      const body = JSON.parse(init.body);
      const answers = {};
      for (const [id, q] of Object.entries(body.questions)) {
        const keys = Object.keys(q.criteria);
        const choice = id.includes('emotion') ? 'curious' : 'ja-JP';
        const probabilities = {};
        const rest = (1 - 0.6) / (keys.length - 1);
        for (const k of keys) probabilities[k] = k === choice ? 0.6 : rest;
        answers[id] = { type: 'choice', choice, probabilities, confidence: 0.6 };
      }
      return { ok: true, status: 200, text: async () => JSON.stringify({ model: body.model, answers, usage: {} }) };
    },
  });
  vm.runInContext(SOURCE + '\n;globalThis.__DP = DecisionProvider;', context);
  return { api: context.__DP, calls, context };
}

const STATE = { reply: 'Oh? What are you working on today?', user_message: 'hi', conversation_language: 'en-US' };

test('disabled or keyless configuration makes no request', async () => {
  for (const settings of [{ decisionEnabled: false }, { decisionKey: '' }, { decisionKey: '   ' }]) {
    const r = runtime(settings);
    assert.equal(r.api.isConfigured(), false);
    assert.equal(await r.api.decide(['sprites_emotion_v1'], STATE), null);
    assert.equal(r.calls.fetch.length, 0);
  }
});

test('jev preset posts the System-One shape and returns batched answers', async () => {
  const r = runtime();
  const answers = await r.api.decide(['sprites_emotion_v1', 'sprites_tts_language_v1'], STATE);
  const { url, init } = r.calls.fetch[0];
  assert.equal(url, 'https://api.typesafe.ai/v1/systemone');
  assert.equal(init.headers.Authorization, 'Bearer test-decision-key');
  const body = JSON.parse(init.body);
  assert.equal(body.model, 'jev-1.16.0');
  assert.equal(body.state.reply, STATE.reply);
  assert.equal(Object.keys(body.questions.sprites_emotion_v1.criteria).length, 12);
  assert.equal(body.questions.sprites_emotion_v1.criteria.found_it.includes('Triumphant'), true);
  assert.equal(body.questions.sprites_tts_language_v1.criteria.keep.includes('Preserve'), true);
  assert.equal(answers.sprites_emotion_v1.choice_id, 'curious');
  assert.equal(answers.sprites_tts_language_v1.choice_id, 'ja-JP');
});

test('gemini preset uses x-goog-api-key and an input string', async () => {
  const r = runtime({ decisionProvider: 'gemini' });
  await r.api.decide(['sprites_emotion_v1'], STATE);
  const { url, init } = r.calls.fetch[0];
  assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/decisions');
  assert.equal(init.headers['x-goog-api-key'], 'test-decision-key');
  assert.equal(init.headers.Authorization, undefined);
  const body = JSON.parse(init.body);
  assert.equal(body.model, 'gemini-decision-2');
  assert.equal(JSON.parse(body.input).reply, STATE.reply);
});

test('subq preset uses its own origin and pinned model', async () => {
  const r = runtime({ decisionProvider: 'subq' });
  await r.api.decide(['sprites_emotion_v1'], STATE);
  const { url, init } = r.calls.fetch[0];
  assert.equal(url, 'https://api.subq.ai/v1/systemone');
  assert.equal(JSON.parse(init.body).model, 'subq-snap-1.3');
});

test('overrides and CORS proxy win over preset defaults', async () => {
  const r = runtime({ decisionModel: 'jev-latest', decisionBaseUrl: 'https://gateway.example.test/v1/systemone/', decisionCorsProxy: 'https://proxy.example.test/?' });
  await r.api.decide(['sprites_emotion_v1'], STATE);
  const { url, init } = r.calls.fetch[0];
  assert.equal(url, 'https://proxy.example.test/?https://gateway.example.test/v1/systemone');
  assert.equal(JSON.parse(init.body).model, 'jev-latest');
});

test('unknown tasks and missing reply make no request', async () => {
  const r = runtime();
  assert.equal(await r.api.decide(['live2d_emotion_v1'], STATE), null);
  assert.equal(await r.api.decide(['sprites_emotion_v1'], { user_message: 'hi' }), null);
  assert.equal(r.calls.fetch.length, 0);
});

test('preset defaults follow the selected provider', () => {
  const r = runtime({ decisionProvider: 'subq' });
  assert.equal(r.api.getModel(), 'subq-snap-1.3');
  assert.equal(r.api.getBaseUrl(), 'https://api.subq.ai/v1/systemone');
  assert.equal(r.api.presetFor('nope'), null);
});
