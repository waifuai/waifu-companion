// Conversation engine (local_dialog_core.js + local_dialog_en.js) as used by
// the Waifu Sprites local fallback engine. This file is kept byte-identical
// in homepage-sprites (waifu-companion) and waifu-sprites
// (waifuai.github.io); the parity test below enforces that.
// Run from this folder with `node --test "tests/*.cjs"`.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');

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
  // The homepage copy keeps i18n/ beside itself; the published app loads the
  // site-root bundle at ../i18n/. Resolve whichever layout this copy uses.
  const prompts = ['i18n/chat_prompts.js', '../i18n/chat_prompts.js']
    .map(rel => path.join(root, rel)).find(file => fs.existsSync(file));
  vm.runInContext(fs.readFileSync(prompts, 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'prompt_translations.js'), 'utf8'), ctx);
  // Core first, then every language pack, as the page loads them.
  const dialogFiles = fs.readdirSync(root)
    .filter(f => f.startsWith('local_dialog_') && f.endsWith('.js'))
    .sort((a, b) => (a.includes('core') ? -1 : b.includes('core') ? 1 : a.localeCompare(b)));
  for (const f of dialogFiles) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'local_fallback_engine.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'chat.js'), 'utf8') + '\nthis.chat = Chat;', ctx);
  ctx.WaifuI18n = { locale };
  return { chat: ctx.chat, ctx, store, engine: ctx.window.LocalFallbackEngine };
}

test('the local engine can reach every one of the twelve sprite emotions', () => {
  const { engine, ctx } = client();
  assert.deepEqual([...engine.EMOTIONS], [...ctx.Sprites.EMOTIONS]);
  assert.equal(engine.EMOTIONS.length, 12);
  const samples = {
    happy: 'hello there', funny: 'that joke is hilarious', empathetic: 'I am sad',
    curious: 'how are you?', confused: 'I am confused', amazed: 'that is amazing',
    sorry: 'I am sorry', found_it: 'I finally did it', annoyed: 'this is annoying',
    overwhelmed: 'I feel overwhelmed', planning: 'let us plan tomorrow', love: 'I love you',
  };
  const seen = new Set(Object.entries(samples).map(([emotion, text]) => {
    const result = engine.getResponse(text, 'English', 'aurora');
    assert.equal(result.emotion, emotion, text);
    assert.ok(result.reply.length > 0, text);
    assert.equal(result.isFallback, true, text);
    assert.equal(result.engine, 'local-dialog-v4', text);
    return result.emotion;
  }));
  assert.deepEqual([...seen].sort(), [...ctx.Sprites.EMOTIONS].sort());
  // (spread above puts vm-realm arrays into this realm for deepStrictEqual)
});

test("'how are you' maps to the curious sprite, not a plain greeting", () => {
  const { engine } = client();
  const result = engine.getResponse('how are you?', 'English', 'aurora');
  assert.equal(result.intent, 'howAreYou');
  assert.equal(result.emotion, 'curious');
  assert.equal(result.pattern, 'offline.howAreYou');
});

test('five built-in personas, with custom sharing the companion voice', () => {
  const { engine } = client();
  assert.deepEqual([...engine.PERSONAS], ['aurora', 'tsundere', 'study', 'assistant', 'custom']);
  // Switching persona starts a fresh conversation, so each one answers the greeting.
  const replies = Object.fromEntries(engine.PERSONAS.map(p =>
    [p, engine.getResponse('hello', 'English', p)]));
  for (const result of Object.values(replies)) {
    assert.equal(result.intent, 'greeting', result.persona);
    assert.equal(result.engine, 'local-dialog-v4', result.persona);
    assert.equal(result.emotion, 'happy', result.persona);
  }
  assert.match(replies.aurora.reply, /glad you're here|hear from you again|hoping you'd come talk/i);
  assert.match(replies.tsundere.reply, /Hmph|wrong idea/);
  assert.match(replies.study.reply, /focus/i);
  assert.equal(replies.assistant.reply, 'Hello. How can I help?');
  assert.equal(replies.custom.reply, replies.aurora.reply);
  assert.equal(new Set(Object.values(replies).map(r => r.reply)).size, 4);
  const identity = engine.getResponse('who are you', 'English', 'study').reply;
  assert.match(identity, /study buddy/i);
  assert.doesNotMatch(identity, /Haru|Aurora/);
  assert.match(engine.getResponse('who are you', 'English', 'aurora').reply, /Aurora/);
});

test('English turns reflect the visitor and remember their name', () => {
  const { engine } = client();
  const [pilot] = [engine.getResponse('I want to be a pilot', 'English', 'aurora')];
  assert.match(pilot.reply, /be a pilot/);
  engine.getResponse('my name is Alex', 'English', 'aurora');
  const asked = engine.getResponse('what is my name', 'English', 'aurora');
  assert.match(asked.reply, /Alex/);
  assert.doesNotMatch(asked.reply, /[{}]/);
  // A lone word after a greeting is read as the answer to the greeting's
  // implicit question (fresh session, as in the main-app test).
  const fresh = client().engine;
  fresh.getResponse('hello', 'English', 'aurora');
  const answer = fresh.getResponse('spiders', 'English', 'aurora');
  assert.match(answer.reply, /spiders/i);
});

test('insults never get a scolding reply in any persona voice, and there is no crisis rule', () => {
  const { engine, ctx } = client();
  // The self-harm (crisis) dialog option was removed from every pack.
  assert.equal(ctx.window.LocalDialog.getPack('en').rules.some(rule => rule.id === 'crisis'), false);
  assert.notEqual(engine.getResponse('i want to kill myself', 'English', 'aurora').intent, 'crisis');
  for (const persona of engine.PERSONAS) {
    const insult = engine.getResponse('you are stupid', 'English', persona);
    assert.equal(insult.intent, 'insult', persona);
    assert.doesNotMatch(insult.reply, /stupid|idiot|hate you|shut up, you/i, persona);
  }
});

test('replies are finished sentences: no leaked placeholders, no emoji, chat-sized', () => {
  const { engine } = client();
  const samples = ['hi', 'hello there', 'I am so sad and lonely', 'no way, really?',
    'why do you think that happens?', 'wow, amazing news!', 'ok', 'yes', 'no', 'maybe',
    'my name is Sam', 'what is my name', 'i want to be a pilot', 'tell me a joke',
    'what time is it', 'you are stupid', 'i want to kill myself', 'how are you',
    'i love you', 'bye', 'i feel overwhelmed', 'this is annoying', 'i am confused',
    'let us plan tomorrow', 'i finally did it', 'i am sorry', 'who are you', ''];
  for (const persona of engine.PERSONAS) {
    engine.reset();
    for (const text of samples) {
      const reply = engine.getResponse(text, 'English', persona).reply;
      assert.ok(reply.length > 0, `empty reply for ${JSON.stringify(text)} (${persona})`);
      assert.doesNotMatch(reply, /[{}]/, reply);
      assert.doesNotMatch(reply, /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u, reply);
      assert.ok(reply.length <= 320, reply);
      assert.ok(!/%\{|%\w+\}/.test(reply), reply);
    }
  }
});

test('French answers through the French pack with persona voices', () => {
  const { engine } = client('fr');
  const aurora = engine.getResponse('bonjour', 'French', 'aurora');
  assert.match(aurora.reply, /^Salut/);
  assert.equal(aurora.intent, 'greeting');
  assert.equal(aurora.pattern, 'offline.greeting');
  assert.equal(aurora.engine, 'local-dialog-v4');
  assert.match(engine.getResponse('bonjour', 'French', 'tsundere').reply, /^Hum/);
  assert.match(engine.getResponse('bonjour', 'French', 'study').reply, /^Réfléchissons/);
  assert.doesNotMatch(engine.getResponse('bonjour', 'French', 'aurora').reply, /[{}]/);
});

test('a persona switch, an explicit reset, and a new conversation all start fresh', () => {
  const { engine, chat } = client();
  engine.getResponse('my name is Alex', 'English', 'aurora');
  assert.match(engine.getResponse('what is my name', 'English', 'aurora').reply, /Alex/);

  // Switching persona starts the new character with no carried-over memory.
  assert.doesNotMatch(engine.getResponse('what is my name', 'English', 'study').reply, /Alex/);

  engine.getResponse('my name is Alex', 'English', 'aurora');
  engine.reset();
  assert.doesNotMatch(engine.getResponse('what is my name', 'English', 'aurora').reply, /Alex/);

  // Chat.newConversation() (the New Chat / clear-all path) resets it too.
  engine.getResponse('my name is Alex', 'English', 'aurora');
  assert.match(engine.getResponse('what is my name', 'English', 'aurora').reply, /Alex/);
  chat.newConversation();
  assert.doesNotMatch(engine.getResponse('what is my name', 'English', 'aurora').reply, /Alex/);
});

test('the shared engine files are byte-identical in the other Sprites copy', () => {
  // The two published copies live in sibling repos on this machine; where the
  // sibling checkout is absent (an isolated clone) there is nothing to compare.
  const candidates = [
    '../../../gwai2/waifuai.github.io/waifu-sprites',
    '../../../gwai/waifu-companion/homepage-sprites'
  ];
  const self = path.resolve(root).toLowerCase();
  const other = candidates
    .map(rel => path.resolve(root, rel))
    .find(dir => dir.toLowerCase() !== self && fs.existsSync(path.join(dir, 'local_dialog_en.js')));
  if (!other) return;
  const dialogFiles = fs.readdirSync(root)
    .filter(f => f.startsWith('local_dialog_') && f.endsWith('.js'))
    .sort();
  assert.deepEqual(
    fs.readdirSync(other).filter(f => f.startsWith('local_dialog_') && f.endsWith('.js')).sort(),
    dialogFiles, 'dialog file sets differ between the two Sprites copies');
  for (const file of [...dialogFiles, 'local_fallback_engine.js', 'tests/test_dialog_engine.cjs', 'tests/test_local_only.cjs']) {
    assert.equal(
      fs.readFileSync(path.join(root, file), 'utf8'),
      fs.readFileSync(path.join(other, file), 'utf8'),
      `${file} differs between the two Sprites copies (${other})`);
  }
});
