const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
// The homepage copy keeps i18n/ beside itself; the published waifu-sprites
// app loads the site-root bundle at ../i18n/. Resolve whichever layout this
// copy uses (this file is byte-identical in both trees).
const i18nAt = rel => ['i18n/' + rel, '../i18n/' + rel]
  .map(r => path.join(root, r)).find(p => fs.existsSync(p));
const locales = path.join(root, fs.existsSync(path.join(root, 'i18n/locales')) ? 'i18n/locales' : '../i18n/locales');

function client(locale = 'en') {
  const store = new Map();
  const ctx = vm.createContext({
    window: {}, navigator: {}, crypto: require('node:crypto').webcrypto,
    AbortController, TextEncoder, TextDecoder, TypeError,
    Sprites: { EMOTIONS: ['happy', 'funny', 'empathetic', 'curious', 'confused', 'amazed', 'sorry', 'found_it', 'annoyed', 'overwhelmed', 'planning', 'love'], detectEmotion: () => null },
    Pictures: { CHAT_RULE: '', forget() {} },
    setTimeout, clearTimeout,
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) },
  });
  ctx.window.ConversationBudget = require('../context_budget.js');
  vm.runInContext(fs.readFileSync(i18nAt('chat_prompts.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'prompt_translations.js'), 'utf8'), ctx);
  // Core first, then every language pack, as the page loads them.
  const dialogFiles = fs.readdirSync(root)
    .filter(f => f.startsWith('local_dialog_') && f.endsWith('.js'))
    .sort((a, b) => (a.includes('core') ? -1 : b.includes('core') ? 1 : a.localeCompare(b)));
  for (const f of dialogFiles) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'local_fallback_engine.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'chat.js'), 'utf8') + '\nthis.chat = Chat;', ctx);
  ctx.WaifuI18n = { locale };
  return { chat: ctx.chat, ctx, store };
}

test('default provider is the local built-in engine, with no endpoint configured', () => {
  const { chat } = client();
  assert.equal(chat.settings.provider, 'cloud');
  assert.equal(chat.PROVIDERS.cloud.name, 'Built-in local replies');
  assert.throws(() => chat.buildRequest([{ role: 'user', content: 'hi' }], 'chat', true, 600), /no endpoint/);
});

test('a local greeting turn completes with an emotion and text and no fetch', async () => {
  const { chat, ctx } = client();
  let requests = 0;
  ctx.fetch = async () => { requests++; throw Error('unexpected request'); };
  const events = [];
  await chat.send('hello there', {
    onEmotion: e => events.push(['emotion', e]),
    onText: t => events.push(['text', t]),
    onDone: m => events.push(['done', m]),
  });
  assert.equal(requests, 0);
  assert.equal(chat.messages.length, 2);
  assert.equal(chat.messages[1].status, 'completed');
  assert.ok(chat.messages[1].content.length > 0);
  assert.equal(chat.messages[1].emotion, 'happy');
  assert.deepEqual(events.map(e => e[0]), ['emotion', 'text', 'done']);
});

test('a local turn in French replies in French when the bundle is loaded', async () => {
  const { chat } = client('fr');
  chat.settings.language = 'French';
  await chat.send('bonjour', {});
  assert.ok(chat.messages[1].content.length > 0);
  assert.notEqual(chat.messages[1].content, 'bonjour');
});

test('local ambient turns are excluded from canned replies', async () => {
  const { chat, ctx } = client();
  let requests = 0;
  ctx.fetch = async () => { requests++; throw Error('unexpected request'); };
  const owner = chat.beginTurn('be spontaneous', { ambient: true });
  await chat.send('be spontaneous', {}, { owner });
  assert.equal(requests, 0);
});

test('no local network calls for summary, titles or transliteration', async () => {
  const { chat, ctx } = client();
  let requests = 0;
  ctx.fetch = async () => { requests++; throw Error('unexpected request'); };
  assert.equal(await chat.summarize(true), false);
  assert.equal(await chat.generateTitle(chat.convId), null);
  assert.equal(chat.settings.provider, 'cloud');
  assert.equal(requests, 0);
});

test('the local engine can reach every sprite emotion', () => {
  const { ctx } = client();
  const engine = ctx.window.LocalFallbackEngine;
  assert.deepEqual(engine.EMOTIONS.length, 12);
  const samples = {
    happy: 'hello there', funny: 'that joke is hilarious', empathetic: 'I am sad',
    curious: 'how are you?', confused: 'I am confused', amazed: 'that is amazing',
    sorry: 'I am sorry', found_it: 'I finally did it', annoyed: 'this is annoying',
    overwhelmed: 'I feel overwhelmed', planning: 'let us plan tomorrow', love: 'I love you',
  };
  const seen = new Set(Object.entries(samples).map(([emotion, text]) => {
    const result = engine.getResponse(text, 'English', 'aurora');
    assert.equal(result.emotion, emotion, text);
    assert.ok(result.reply.length > 0);
    assert.equal(result.isFallback, true);
    return result.emotion;
  }));
  assert.deepEqual([...seen].sort(), [...engine.EMOTIONS].sort());
});

test('each built-in persona gives the same intent a distinct voice', () => {
  const { ctx } = client();
  const engine = ctx.window.LocalFallbackEngine;
  // Switching persona starts a fresh conversation, so each one answers the greeting.
  const replies = Object.fromEntries(engine.PERSONAS.map(p =>
    [p, engine.getResponse('hello', 'English', p)]));
  for (const result of Object.values(replies)) {
    assert.equal(result.intent, 'greeting', result.persona);
    assert.equal(result.engine, 'local-dialog-v4');
  }
  assert.match(replies.aurora.reply, /glad you're here|hear from you again|hoping you'd come talk/i);
  assert.match(replies.tsundere.reply, /Hmph|wrong idea/);
  assert.match(replies.study.reply, /focus/i);
  assert.equal(replies.assistant.reply, 'Hello. How can I help?');
  assert.equal(replies.custom.reply, replies.aurora.reply);
  assert.equal(new Set(Object.values(replies).map(r => r.reply)).size, 4);
  const identity = engine.getResponse('who are you', 'English', 'study').reply;
  assert.match(identity, /study buddy/i);
  assert.doesNotMatch(identity, /Haru/);
  assert.match(engine.getResponse('who are you', 'English', 'aurora').reply, /Aurora/);
});

test('local replies use the reply language pack, including persona voice', () => {
  const { ctx } = client('fr');
  const engine = ctx.window.LocalFallbackEngine;
  // French answers come from the fr dialog pack (its greeting line is the
  // dictionary's), and the tsundere/study greeting voices carry the pack's
  // persona flair lead-ins.
  const aurora = engine.getResponse('bonjour', 'French', 'aurora');
  assert.match(aurora.reply, /^Salut/);
  assert.equal(aurora.intent, 'greeting');
  assert.equal(aurora.pattern, 'offline.greeting');
  assert.equal(aurora.engine, 'local-dialog-v4');
  assert.match(engine.getResponse('bonjour', 'French', 'tsundere').reply, /^Hum/);
  assert.match(engine.getResponse('bonjour', 'French', 'study').reply, /^Réfléchissons/);
});

test('locale strings no longer promise cloud inference or pictures', () => {
  for (const file of fs.readdirSync(locales).filter(f => f.endsWith('.js'))) {
    const src = fs.readFileSync(path.join(locales, file), 'utf8');
    for (const key of ['provider.cloud.name', 'settings.providerNoteCloud', 'settings.providerNoteOwn']) {
      const line = src.split('\n').find(l => l.includes("'" + key + "'"));
      assert.ok(line, file + ' missing ' + key);
      assert.doesNotMatch(line, /WaifuAI Cloud|Pictures are drawn/i, file + ' ' + key);
    }
  }
});
