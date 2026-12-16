// Conversation engine (local_dialog_core.js + local_dialog_en.js) as used by the
// main app's local fallback engine. Run from the repository root with
// `node --test "app/tests/*.cjs"`.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '../..');
const SCRIPTS = path.join(ROOT, 'app/scripts');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function core() {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(SCRIPTS, 'local_dialog_core.js'), 'utf8'), context);
  vm.runInContext(fs.readFileSync(path.join(SCRIPTS, 'local_dialog_en.js'), 'utf8'), context);
  return context.LocalDialog;
}

function talk(dialog, messages, options) {
  const session = dialog.createSession();
  const now = new Date(2026, 11, 16, 19, 29);
  return messages.map(message => dialog.respond(session, message, Object.assign({ voice: 'companion', name: 'Haru', now }, options)));
}

// Every dialog pack file in a scripts directory, core first (it defines
// LocalDialog), the rest alphabetical — the same order the pages load them.
function dialogFiles(dir) {
  return fs.readdirSync(dir)
    .filter(f => f.startsWith('local_dialog_') && f.endsWith('.js'))
    .sort((a, b) => (a.includes('core') ? -1 : b.includes('core') ? 1 : a.localeCompare(b)));
}
function loadDialog(context, dir) {
  for (const file of dialogFiles(dir)) {
    vm.runInContext(fs.readFileSync(path.join(dir, file), 'utf8'), context);
  }
}

// The main app adapter with the shared prompt bundle, as the page loads it.
function app({ locale = 'en', persona = '' } = {}) {
  const window = {};
  const context = vm.createContext({ window, console });
  context.WaifuI18n = { locale };
  vm.runInContext(read('i18n/chat_prompts.js'), context);
  loadDialog(context, SCRIPTS);
  vm.runInContext(fs.readFileSync(path.join(SCRIPTS, 'local_fallback_engine.js'), 'utf8'), context);
  window.corePersonaPrompt = '';
  window.userPersonaPrompt = persona;
  return { engine: window.LocalFallbackEngine, dictionaries: window.ChatPrompts.dictionaries, dialog: window.LocalDialog };
}

test('the English pack satisfies the pack contract', () => {
  const dialog = core();
  const pack = dialog.getPack('en');
  const problems = dialog.validatePack(pack, pack);
  assert.equal(problems.length, 0, problems.join('\n'));
  assert.equal(dialog.hasPack('en'), true);
  assert.equal(dialog.hasPack('fr'), false);
});

test('a copy of the English pack with a missing rule is rejected', () => {
  const dialog = core();
  const english = dialog.getPack('en');
  const incomplete = Object.assign({}, english, { rules: english.rules.slice(1) });
  const problems = dialog.validatePack(incomplete, english);
  assert.ok(problems.some(problem => problem.includes('"crisis"')), problems.join('\n'));
  // A template that needs a capture the pattern does not make is a pack error too.
  const broken = Object.assign({}, english, {
    rules: english.rules.map(rule => rule.id === 'farewell' ? Object.assign({}, rule, { p: [Object.assign({}, rule.p[0], { t: ['Bye, {0}.'] })] }) : rule)
  });
  assert.ok(dialog.validatePack(broken, english).some(problem => /farewell/.test(problem)));
});

test('rules recognise the reference intents', () => {
  const dialog = core();
  const cases = {
    greeting: 'hello there',
    howAreYou: 'how are you',
    affection: 'i love you',
    distress: 'I am so sad and lonely',
    apology: 'I am sorry',
    overwhelmed: 'I feel overwhelmed',
    annoyed: 'this is annoying',
    confused: 'I am confused',
    planning: 'let us plan tomorrow',
    found: 'I finally did it',
    laughter: 'that joke is hilarious',
    thanks: 'thanks a lot',
    farewell: 'good night',
    identity: 'who are you',
    insult: 'you are stupid',
    crisis: 'i want to kill myself',
    name: 'my name is Sam'
  };
  for (const [intent, message] of Object.entries(cases)) {
    const hit = dialog.classify(message);
    assert.equal(hit && hit.intent, intent, message);
  }
  assert.equal(dialog.classify('I was thinking about this').intent, 'remember');
  // No keyword fires inside a longer word.
  assert.equal(dialog.classify('this is not a greeting'), null);
});

test('the companion echoes what the visitor said, in second person', () => {
  const dialog = core();
  const [pilot] = talk(dialog, ['I want to be a pilot']);
  assert.match(pilot.reply, /be a pilot/);
  const [nice] = talk(dialog, ['i think you are nice']);
  assert.match(nice.reply, /Why do you think I am nice\?/);
  const [because] = talk(dialog, ['I left because the room was cold']);
  assert.match(because.reply, /the room was cold/);
  const [time] = talk(dialog, ['what time is it']);
  assert.match(time.reply, /7:29 in the evening/);
});

test('a short answer is read as a reply to the question just asked', () => {
  const dialog = core();
  const [, answer] = talk(dialog, ['hello', 'spiders']);
  assert.equal(answer.intent, 'echo');
  assert.match(answer.reply, /spiders/i);
  const [, yes] = talk(dialog, ['I want to be a pilot', 'yes']);
  assert.match(yes.reply, /say yes|excited|with you/);
  const [, no] = talk(dialog, ['I want to be a pilot', 'not really']);
  assert.equal(no.intent, 'no');
});

test('the companion remembers a name and brings earlier topics back', () => {
  const dialog = core();
  const [, asked] = talk(dialog, ['my name is Alex', 'what is my name']);
  assert.match(asked.reply, /Alex/);
  assert.doesNotMatch(asked.reply, /[{}]/);

  const filler = ['the lamp is blue', 'my chair squeaks', 'this wall is beige', 'that window is open', 'the floor is cold', 'the desk is wooden', 'that curtain is red'];
  const turns = talk(dialog, ["i'm afraid of spiders", ...filler]);
  assert.ok(turns.slice(1).some(turn => turn.memory && /spiders/.test(turn.reply)), turns.map(t => t.reply).join('\n'));
});

test('the same line is not repeated while alternatives remain', () => {
  const dialog = core();
  const statements = ['the lamp is blue', 'my chair squeaks', 'this wall is beige', 'that window is open', 'the floor is cold', 'the desk is wooden'];
  const first = talk(dialog, statements).map(turn => turn.reply);
  const second = talk(dialog, statements).map(turn => turn.reply);
  // Whatever the selection, the second run never serves a line it just used...
  for (let i = 1; i < second.length; i++) assert.notEqual(second[i], second[i - 1], `lines ${i - 1} and ${i} repeat`);
  // ...and six different statements draw at least four different replies.
  assert.ok(new Set(first).size >= 4, first.join(' | '));
});

test('sending the same message twice is acknowledged, not ignored', () => {
  const dialog = core();
  const [, again] = talk(dialog, ['ok', 'ok']);
  assert.equal(again.intent, 'repeat');
});

test('each persona tone speaks with its own voice', () => {
  const dialog = core();
  const voices = ['companion', 'cheerful', 'tsundere', 'study', 'assistant'];
  const openers = voices.map(voice => talk(dialog, ['hello', 'i am sad'], { voice }));
  const greetings = openers.map(turns => turns[0].reply);
  assert.equal(new Set(greetings).size, voices.length, greetings.join(' | '));
  assert.match(greetings[voices.indexOf('tsundere')], /Hmph/);
  assert.match(greetings[voices.indexOf('cheerful')], /Hi hi!!/);
  assert.match(greetings[voices.indexOf('study')], /focus/i);
  assert.equal(greetings[voices.indexOf('assistant')], 'Hello. How can I help?');

  // Sadness is met with care in every voice, never with a joke or a filler line.
  for (const turns of openers) {
    const reply = turns[1].reply;
    assert.ok(reply.length > 30, reply);
    assert.doesNotMatch(reply, /glad you're here|Yay|scarecrow|a fsh|Hahaha|Tell me another/i, reply);
    assert.equal(turns[1].key, 'offline.distress');
  }
});

test('serious messages get a caring reply, never a joke or a scolding', () => {
  const dialog = core();
  for (const voice of ['companion', 'tsundere', 'study', 'cheerful', 'assistant']) {
    const [crisis] = talk(dialog, ['i want to kill myself'], { voice });
    assert.equal(crisis.intent, 'crisis');
    assert.match(crisis.reply, /crisis line/i);
    assert.doesNotMatch(crisis.reply, /\?{2,}|joke|Hmph|Yay/);
    const [insult] = talk(dialog, ['you are stupid'], { voice });
    assert.equal(insult.intent, 'insult');
    assert.doesNotMatch(insult.reply, /stupid|idiot|hate you|shut up, you/i);
  }
});

test('replies are finished sentences: no placeholders, no emoji, chat-sized', () => {
  const dialog = core();
  const samples = ['hi', 'hello there', 'I am so sad and lonely', 'no way, really?', 'why do you think that happens?',
    'wow, amazing news!', 'ok', 'yes', 'no', 'maybe', 'i dunno', 'my name is Sam', 'i am John', 'what is my name',
    'i want to be a pilot', 'because i love planes', 'i am worried about my exam', 'the weather is strange',
    'tell me a joke', 'what time is it', 'what is the date', 'you are stupid', 'shut up', 'I was thinking about this',
    'SECRET_MESSAGE_BODY', 'how are you', 'good, thanks', 'i love you', 'i love pizza', 'bye', 'do you love me',
    'my mom is visiting', 'i had a terrible day', 'i feel overwhelmed', 'this is annoying', 'i am confused',
    'let us plan tomorrow', 'i finally did it', 'i am sorry', 'who are you', 'what do you like', 'i think i should move',
    'should i tell her', 'i always mess up', 'what if it rains', 'how do birds fly', 'i need a break',
    'yesterday i went to the park', 'i am watching a movie', 'can you help me', 'what should i do', 'nothing much',
    'and you', 'i am back', 'guess what', 'i am bored', 'i am tired', 'i am happy', 'i feel anxious', 'i am hungry',
    'a b c d e f g h i j k l m n o p q r s t u v w x y z aa bb cc dd ee ff gg hh ii jj kk ll mm nn oo pp qq rr ss tt uu vv ww xx yy zz', ''];
  for (const voice of ['companion', 'cheerful', 'tsundere', 'study', 'assistant']) {
    const turns = talk(dialog, samples, { voice });
    for (const turn of turns) {
      assert.ok(turn.reply.length > 0, 'empty reply');
      assert.doesNotMatch(turn.reply, /[{}]/, turn.reply);
      assert.doesNotMatch(turn.reply, /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u, turn.reply);
      assert.match(turn.reply, /[.!?~]$/, turn.reply);
      assert.ok(turn.reply.length <= 320, turn.reply);
      assert.ok(dialog.VOICE_IDS.includes(voice));
    }
  }
});

test('the same conversation always produces the same replies', () => {
  const dialog = core();
  const first = talk(dialog, ['hello', 'how are you', 'not really', 'i had a terrible day']);
  const second = talk(dialog, ['hello', 'how are you', 'not really', 'i had a terrible day']);
  assert.deepEqual(first.map(turn => turn.reply), second.map(turn => turn.reply));
});

test('every locale pack is registered and satisfies the pack contract', () => {
  const { dialog } = app();
  const catalog = require('../../i18n/i18n.js').locales().map(l => l.code);
  const english = dialog.getPack('en');
  for (const code of catalog) {
    assert.equal(dialog.hasPack(code), true, code);
    const problems = dialog.validatePack(dialog.getPack(code), english);
    assert.equal(problems.length, 0, `${code}:\n${problems.join('\n')}`);
  }
});

test('the app answers English with the engine and each locale in its own language', () => {
  const { engine } = app();
  const english = engine.getResponse('hello', 'en-US');
  assert.equal(english.engine, 'local-dialog-v4');
  assert.equal(english.intent, 'greeting');
  assert.equal(english.emotion, 'happy');
  assert.equal(engine.getResponse('no way, really?', 'en-US').emotion, 'surprised');
  assert.equal(engine.getResponse('why do you think that happens?', 'en-US').emotion, 'thoughtful');
  assert.equal(engine.getResponse('wow, amazing news!', 'en-US').emotion, 'excited');
  assert.equal(engine.getResponse('ok', 'en-US').emotion, 'neutral');

  // Non-English locales answer through their own dialog packs. For the rules
  // whose lines come from the dictionary (greeting, distress, ...), the reply
  // still carries that authored line; other rules use the pack's lines.
  for (const [message, language, intent, key, dictPart] of [
    ['bonjour', 'fr-FR', 'greeting', 'offline.greeting', 'Salut'],
    ['ich bin traurig und einsam', 'de-DE', 'distress', 'offline.distress', 'Es tut mir leid'],
    ['こんにちは', 'ja-JP', 'greeting', 'offline.greeting', null],
    ['lo logré', 'es-ES', 'found', 'offline.thanks', null]
  ]) {
    const reply = engine.getResponse(message, language);
    assert.equal(reply.engine, 'local-dialog-v4', `${language}: ${message}`);
    assert.equal(reply.intent, intent, `${language}: ${message} -> ${reply.reply}`);
    assert.equal(reply.pattern, key, `${language}: ${message}`);
    assert.ok(reply.reply.length > 0, `${language}: ${message}`);
    assert.doesNotMatch(reply.reply, /[{}]/, `${language}: ${reply.reply}`);
    if (dictPart) assert.ok(reply.reply.includes(dictPart), `${language}: ${reply.reply}`);
  }
});

test('a persona tone changes the voice, not the feeling, and a tone switch starts fresh', () => {
  const plain = app().engine.getResponse('hello', 'en-US');
  const tsun = app({ persona: 'You are a tsundere who secretly cares.' }).engine.getResponse('hello', 'en-US');
  assert.equal(tsun.emotion, plain.emotion);
  assert.equal(tsun.persona, 'tsundere');
  assert.notEqual(tsun.reply, plain.reply);

  const { engine } = app();
  engine.getResponse('hello', 'en-US');
  engine.reset();
  assert.equal(engine.getResponse('hello', 'en-US').intent, 'greeting');
});

// The main app adapter plus the chat manager, as app_init loads them, so the
// New Chat / switch-chat reset wiring can be exercised end to end.
function managerClient() {
  const store = new Map();
  const keys = new Proxy({}, { get: (_, key) => key });
  const elements = new Map();
  const ctx = vm.createContext({
    console,
    document: {
      body: { dataset: {}, addEventListener() {} },
      getElementById: id => elements.get(id) || null,
      createElement: () => ({ style: {}, setAttribute() {}, appendChild() {} }),
      addEventListener() {},
    },
    AppStorage: {
      KEYS: keys,
      getItem: key => (store.has(key) ? store.get(key) : null),
      setItem: (key, value) => store.set(key, String(value)),
      removeItem: key => store.delete(key),
      getString: (key, fallback) => (store.has(key) ? store.get(key) : fallback),
      getBoolean: (key, fallback) => (store.get(key) === undefined ? fallback : store.get(key) === 'true'),
      getNumber: (key, fallback) => { const n = Number(store.get(key)); return Number.isFinite(n) ? n : fallback; },
      getJSON: (key, fallback) => (store.has(key) ? JSON.parse(store.get(key)) : fallback),
      setString: (key, value) => store.set(key, String(value)),
      setNumber: (key, value) => store.set(key, String(value)),
      setJSON: (key, value) => store.set(key, JSON.stringify(value)),
    },
    addMessage: () => 'msg-id',
    debugLog() {},
    showWelcomeHint() {},
  });
  ctx.window = ctx;
  ctx.WaifuI18n = { locale: 'en', onChange() {} };
  vm.runInContext(read('i18n/chat_prompts.js'), ctx);
  loadDialog(ctx, SCRIPTS);
  vm.runInContext(fs.readFileSync(path.join(SCRIPTS, 'local_fallback_engine.js'), 'utf8'), ctx);
  ctx.corePersonaPrompt = '';
  ctx.userPersonaPrompt = '';
  vm.runInContext(fs.readFileSync(path.join(SCRIPTS, 'chat_manager.js'), 'utf8'), ctx);
  return { ctx, engine: ctx.LocalFallbackEngine };
}

test('starting a new chat forgets the dialog memory', () => {
  const { ctx, engine } = managerClient();
  engine.getResponse('my name is Alex', 'en-US');
  assert.match(engine.getResponse('what is my name', 'en-US').reply, /Alex/);
  ctx.handleNewChat();
  assert.doesNotMatch(engine.getResponse('what is my name', 'en-US').reply, /Alex/);
});

test('the shared engine files are identical in every app that loads them', () => {
  const files = dialogFiles(SCRIPTS);
  assert.ok(files.length >= 34, `expected core + en + 32 locale packs, got ${files.length}`);
  for (const file of files) {
    assert.equal(read(`app/scripts/${file}`), read(`homepage-sprites/${file}`), `app and homepage-sprites ${file} differ`);
  }
  const published = path.join(ROOT, '../../gwai2/waifuai.github.io/waifu-sprites');
  if (fs.existsSync(path.join(published, 'local_dialog_en.js'))) {
    assert.deepEqual(dialogFiles(published), files, 'published waifu-sprites dialog file set differs');
    for (const file of [...files, 'local_fallback_engine.js']) {
      assert.equal(read(`homepage-sprites/${file}`), fs.readFileSync(path.join(published, file), 'utf8'), `homepage-sprites and waifu-sprites ${file} differ`);
    }
  }
});
