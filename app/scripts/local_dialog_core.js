// Conversation engine for the local (no-network) chat replies.
//
// The public inference service is retired, so every default chat turn is
// answered on the client. The previous engine matched one keyword to one of
// three canned lines. This core follows the ELIZA / Dr. Sbaitso loop instead:
//
//   * ranked rules with decomposition patterns ("* because *") and reassembly
//     templates ("Is {1} the real reason?"),
//   * reflection, so the companion echoes the user's words back in second
//     person ("I am worried about my exam" -> "you are worried about your
//     exam"),
//   * short-term memory (ELIZA's MEMORY list): "i'm afraid of spiders" is
//     remembered and brought up again a few turns later,
//   * a pending question: short answers such as "yes", "not really" or a lone
//     word are answered in the context of the question just asked,
//   * no-repeat tracking, so the same line is not served twice close together,
//   * persona voices: a rule can carry its own lines per voice, and each voice
//     adds occasional (not constant) lead-ins and sign-offs.
//
// All text lives in language "packs" registered with registerPack(code, pack).
// Each pack is one file (local_dialog_en.js is the reference pack), and
// validatePack lists what a pack must contain. Until a pack exists for a
// locale, the app adapters keep their existing localized one-line replies.
// Nothing here uses the network.
(function (root) {
  'use strict';

  const VERSION = 'local-dialog-v4';
  // Letters, numbers AND combining marks (\p{M}): Indic/Thai vowel signs are
  // marks, and stripping them would skeletonize those scripts (and break
  // name capture and text echoes in them).
  const EDGE = '\\p{L}\\p{N}\\p{M}';
  const VOICE_IDS = ['companion', 'cheerful', 'tsundere', 'study', 'assistant'];
  const TITLE_WORD = /^[A-Z][a-z]+$/;
  const INTERJECTIONS = new Set(['hmph', 'hey', 'hi', 'hello', 'wow', 'ouch', 'hehe', 'whoa', 'wait', 'ugh', 'okay', 'ok', 'ooh', 'aww', 'yay', 'w-what', 'what', 'hmm', 'eek', 'oof', 'hahaha', 'nope', 'yes']);

  // ---------------------------------------------------------------------------
  // Pattern mini-language. A source is whitespace-separated segments:
  //   *          wildcard; captures the text. A leading * is a free prefix.
  //   word       literal word
  //   a|b|c      alternatives for one word
  //   (a b|c d)  multi-word alternatives as one unit
  //   [a b|c d]  the same, captured as {0}
  //   (x y)?     optional unit
  // Words are letter-anchored, so "hi" never fires inside "this".
  // ---------------------------------------------------------------------------
  const escapeLiteral = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const cache = new Map();

  function compile(source) {
    if (cache.has(source)) return cache.get(source);
    // Segments are whitespace-separated, except inside a ( ) or [ ] unit.
    const segs = String(source).trim().match(/\([^)]*\)|\[[^\]]*\]|\S+/g) || [];
    let body = '';
    let groups = 0;
    segs.forEach((seg, i) => {
      const last = i === segs.length - 1;
      let piece = '';
      let gap = i > 0 ? '\\s+' : '';
      if (seg === '*') {
        if (i === 0) piece = '(?:.+?\\s+)?';
        else { groups++; piece = last ? '(.+)' : '(.+?)'; }
      } else if (seg[0] === '(' || seg[0] === '[') {
        const optional = /\)\?$/.test(seg);
        const inner = seg.slice(1, optional ? -2 : -1);
        const alternatives = inner.split('|').map(alt => alt.trim().split(/\s+/).map(escapeLiteral).join('\\s+'));
        if (seg[0] === '[') { groups++; piece = `(${alternatives.join('|')})`; }
        else if (optional) { piece = `(?:\\s+(?:${alternatives.join('|')}))?`; gap = ''; }
        else piece = `(?:${alternatives.join('|')})`;
      } else if (seg.includes('|')) {
        piece = `(?:${seg.split('|').map(escapeLiteral).join('|')})`;
      } else piece = escapeLiteral(seg);
      body += gap + piece;
    });
    const prefix = segs[0] === '*' ? '' : `(?<![${EDGE}])`;
    const suffix = segs[segs.length - 1] === '*' ? '' : `(?![${EDGE}])`;
    const compiled = { regex: new RegExp(prefix + body + suffix, 'iu'), groups };
    cache.set(source, compiled);
    return compiled;
  }

  // ---------------------------------------------------------------------------
  // Text preparation
  // ---------------------------------------------------------------------------
  function normalize(text) {
    return String(text || '')
      .replace(/[\u2019\u2018]/g, "'")
      .replace(/\bcan'?t\b/gi, 'cannot').replace(/\bwon'?t\b/gi, 'will not')
      .replace(/\bshan'?t\b/gi, 'shall not').replace(/\bain'?t\b/gi, 'is not')
      .replace(/\blet'?s\b/gi, 'let us')
      .replace(/n't\b/gi, ' not').replace(/'re\b/gi, ' are').replace(/'ve\b/gi, ' have')
      .replace(/'ll\b/gi, ' will').replace(/'d\b/gi, ' would').replace(/'m\b/gi, ' am')
      .replace(/'s\b/gi, ' is')
      .replace(new RegExp(`[^${EDGE}\\s]`, 'gu'), ' ')
      .replace(/\s+/g, ' ').trim();
  }

  // Swap the speaker: "i was worried about my exam" -> "you were worried about your exam".
  const REFLECTIONS = {
    i: 'you', me: 'you', my: 'your', mine: 'yours', myself: 'yourself',
    we: 'you', our: 'your', ours: 'yours', us: 'you',
    you: 'me', your: 'my', yours: 'mine', yourself: 'myself'
  };
  // Swap the speaker: "i was worried about my exam" -> "you were worried about
  // your exam", and "you are nice" -> "i am nice". "you" becomes "i" when it is
  // the subject of the clause and "me" when it is the object.
  const SUBJECT_VERBS = new Set('are were will would can could should shall may might must do does did have had am want need think feel like love hate know mean say said remember try tried go went seem look sound keep always never really wish'.split(' '));
  function reflect(fragment) {
    const words = String(fragment).split(' ');
    return words.map((word, i) => {
      const low = word.toLowerCase();
      const previous = i > 0 ? words[i - 1].toLowerCase() : '';
      const next = i < words.length - 1 ? words[i + 1].toLowerCase().replace(/[^a-z']/g, '') : '';
      if (low === 'am') return 'are';
      if (low === 'was') return previous === 'i' ? 'were' : word;
      if (low === 'were') return previous === 'you' ? 'was' : word;
      if (low === 'are') return previous === 'you' ? 'am' : word;
      if (low === 'you' && SUBJECT_VERBS.has(next)) return 'I';
      return REFLECTIONS[low] || word;
    }).join(' ');
  }

  // Trim filler in front of the part worth echoing back.
  function clean(fragment) {
    return String(fragment || '')
      .replace(/^(?:well|um|uh|erm|hmm|oh|ah|so)[\s,]+/i, '')
      .replace(/^(?:that|i think|i feel like|i guess|i suppose)\s+/i, '')
      .replace(/\s+/g, ' ').trim();
  }

  function hash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  const roll = value => value / 4294967296;

  const isWord = new RegExp(`^[${EDGE}]{4,}$`, 'u');
  // The most salient content word of a message, used for "tell me more about X".
  function topicOf(normalized, pack) {
    let best = '';
    for (const word of normalized.split(' ')) {
      if (!isWord.test(word)) continue;
      const low = word.toLowerCase();
      if (pack.stop.has(low) || pack.weak.has(low)) continue;
      if (word.length >= best.length) best = word;
    }
    return best;
  }

  // ---------------------------------------------------------------------------
  // Packs
  // ---------------------------------------------------------------------------
  const packs = new Map();
  function registerPack(code, pack) { packs.set(String(code).toLowerCase(), pack); return pack; }
  function hasPack(code) { return packs.has(String(code || '').toLowerCase()); }
  function getPack(code) { return packs.get(String(code || '').toLowerCase()) || packs.get('en') || null; }

  // Lists everything a pack needs before the engine will trust it. `base` is
  // the reference pack whose rule ids the new pack must cover.
  function validatePack(pack, base) {
    const problems = [];
    const need = (cond, message) => { if (!cond) problems.push(message); };
    const sections = ['memory', 'recall', 'generic', 'question', 'long', 'repeat', 'idle', 'nudge'];
    sections.forEach(name => need(Array.isArray(pack[name]) && pack[name].length > 0, `missing list "${name}"`));
    need(pack.stop && pack.stop.has && pack.stop.size > 0, 'missing "stop" word set');
    need(pack.weak && pack.weak.has && pack.weak.size > 0, 'missing "weak" word set');
    need(typeof pack.timeLabel === 'function', 'missing "timeLabel(now)"');
    need(typeof pack.dateLabel === 'function', 'missing "dateLabel(now)"');
    need(pack.echo && ['positive', 'negative', 'other', 'short'].every(k => Array.isArray(pack.echo[k]) && pack.echo[k].length), 'missing "echo" lists');
    need(pack.echo && ['positiveWords', 'negativeWords'].every(k => Array.isArray(pack.echo[k]) && pack.echo[k].length), 'missing "echo" word lists');
    need(pack.voices && VOICE_IDS.every(id => pack.voices[id]), `voices must define ${VOICE_IDS.join(', ')}`);
    const ids = new Set();
    need(Array.isArray(pack.rules) && pack.rules.length > 0, 'missing rules');
    (pack.rules || []).forEach(rule => {
      const tag = `rule "${rule.id}"`;
      need(rule.id && !ids.has(rule.id), `${tag}: missing or duplicate id`);
      if (rule.id) ids.add(rule.id);
      need(typeof rule.key === 'string' && rule.key.startsWith('offline.'), `${tag}: key must be an offline.* key`);
      need(typeof rule.emotion === 'string', `${tag}: missing emotion`);
      need(Number.isFinite(rule.rank), `${tag}: missing rank`);
      need(Array.isArray(rule.p) && rule.p.length > 0, `${tag}: no patterns`);
      (rule.p || []).forEach((pattern, index) => {
        const label = `${tag}[${index}]`;
        need(typeof pattern.p === 'string' && pattern.p.trim().length > 0, `${label}: missing source`);
        let compiled = null;
        try { compiled = compile(pattern.p); } catch (e) { problems.push(`${label}: invalid source (${e.message})`); }
        need(Array.isArray(pattern.t) && pattern.t.length > 0, `${label}: no templates`);
        (pattern.t || []).forEach(template => {
          const out = fillTemplate(template, { caps: compiled ? new Array(compiled.groups).fill('x') : [] , topic: 'x', prev: 'x', name: 'x', userName: 'x', time: 'x', date: 'x' });
          need(out !== null, `${label}: template "${template}" needs a value its pattern does not capture`);
        });
        if (pattern.cue) need((pattern.t || []).some(t => !/\{\d/.test(t)), `${label}: cue match needs a template without a capture`);
      });
      if (rule.v) {
        Object.keys(rule.v).forEach(voice => {
          need(VOICE_IDS.includes(voice), `${tag}: unknown voice "${voice}"`);
          const list = rule.v[voice];
          const lists = Array.isArray(list) ? [list] : Object.values(list || {});
          need(lists.length > 0 && lists.every(l => Array.isArray(l) && l.length > 0), `${tag}: voice "${voice}" has no lines`);
        });
      }
    });
    if (base) (base.rules || []).forEach(rule => need(ids.has(rule.id), `missing rule "${rule.id}"`));
    return problems;
  }

  // ---------------------------------------------------------------------------
  // Matching
  // ---------------------------------------------------------------------------
  // Returns { rule, index, caps, viaCue } for the best rule, or null.
  function match(pack, norm, ctx) {
    if (!norm) return null;
    const hits = [];
    for (const rule of pack.rules) {
      if (rule.needs === 'pending' && !(ctx.session && ctx.session.pending)) continue;
      let cueHit = null;
      for (let index = 0; index < rule.p.length; index++) {
        const pattern = rule.p[index];
        const found = compile(pattern.p).regex.exec(norm);
        if (found) {
          const caps = found.slice(1);
          if (pattern.if && !pattern.if(caps, ctx)) continue;
          hits.push({ rule, index, caps, viaCue: false });
          cueHit = null;
          break;
        }
        if (pattern.cue && !cueHit && new RegExp(`(?<![${EDGE}])(?:${pattern.cue})(?![${EDGE}])`, 'u').test(norm)) {
          cueHit = { rule, index, caps: [], viaCue: true };
        }
      }
      if (cueHit) hits.push(cueHit);
    }
    // A "short" social rule (greeting, thanks...) yields to a rule about the
    // substance of the message, but only when that substance is specific
    // (rank 38+) or the message is long enough to hold both.
    const substantive = hits.some(hit => !hit.rule.short && hit.rule.rank >= 38);
    const long = ctx.tokens && ctx.tokens.length > 6;
    if (substantive || long) {
      for (const hit of hits) if (hit.rule.short) hit.dropped = true;
    }
    let best = null;
    for (const hit of hits) {
      if (hit.dropped) continue;
      if (!best || hit.rule.rank > best.rule.rank) best = hit;
    }
    return best;
  }

  function classify(text) {
    const norm = normalize(text);
    const hit = match(getPack(null), norm, { norm, tokens: norm.split(' '), session: null });
    if (!hit) return null;
    return { intent: hit.rule.id, key: hit.rule.key, emotion: hit.rule.p[hit.index].e || hit.rule.emotion, viaCue: hit.viaCue };
  }

  // ---------------------------------------------------------------------------
  // Template filling
  // ---------------------------------------------------------------------------
  // Returns the finished line, or null when a placeholder has no value.
  function fillTemplate(template, values) {
    let complete = true;
    const out = String(template).replace(/\{(\^?)(\d+|[a-zA-Z]+)\}/g, (all, caret, name) => {
      let value;
      if (/^\d+$/.test(name)) {
        const raw = values.caps[Number(name)];
        // A memory entry is { prefix, fragment }: the prefix is already in the
        // second person and must not be reflected again.
        value = raw && typeof raw === 'object' ? raw.prefix + reflect(clean(raw.fragment))
          : raw == null ? '' : reflect(clean(raw));
      } else value = values[name];
      if (value == null || value === '') { complete = false; return ''; }
      value = String(value);
      return caret ? value.charAt(0).toUpperCase() + value.slice(1) : value;
    });
    return complete ? out : null;
  }

  function pickLine(lines, values, session, seed) {
    const filled = lines.map(line => fillTemplate(line, values)).filter(Boolean);
    if (!filled.length) return '';
    const fresh = filled.filter(line => !session.recent.includes(line));
    const list = fresh.length ? fresh : filled;
    return list[hash(String(seed)) % list.length];
  }

  // ---------------------------------------------------------------------------
  // Memory (ELIZA's MEMORY list)
  // ---------------------------------------------------------------------------
  // Memory entries are [pattern, prefix, optional guard]. Only the raw fragment
  // is stored; it is reflected when a recall line is filled.
  const NOT_MEMORY = new Set(['crisis', 'name', 'identity', 'apology', 'thanks', 'farewell']);
  function remember(pack, session, norm, hit) {
    if (hit && NOT_MEMORY.has(hit.rule.id)) return;
    for (const [source, prefix, guard] of pack.memory) {
      const found = compile(source).regex.exec(norm);
      if (!found) continue;
      const fragment = clean(found[1]);
      // Too short, or a single name: not worth bringing up later.
      if (fragment.length < 4 || TITLE_WORD.test(fragment)) return;
      if (guard && !guard(fragment, norm)) continue;
      if (session.memory.some(entry => entry.prefix + entry.fragment === prefix + fragment)) return;
      session.memory.push({ prefix, fragment, turn: session.turn });
      if (session.memory.length > 8) session.memory.shift();
      return;
    }
  }

  // Something said at least three turns ago comes back when nothing else fits,
  // and only on about half of those turns so it does not take over the chat.
  function recallable(session, seed) {
    if (roll(hash(`recall|${seed}`)) < 0.5) return null;
    return session.memory.find(entry => !entry.recalled && entry.turn <= session.turn - 3) || null;
  }

  // ---------------------------------------------------------------------------
  // Session
  // ---------------------------------------------------------------------------
  function createSession() {
    return { turn: 0, lastUser: '', lastIntent: '', streak: 0, recent: [], memory: [], name: '', pending: null };
  }

  // Adds the voice's occasional lead-in and sign-off. Never two questions in a
  // row, never a lead-in on a line that already opens with a reaction, and no
  // sign-off after a joke, a farewell or something serious.
  const NO_TAIL = new Set(['joke', 'crisis', 'farewell', 'distress', 'loss']);
  const NO_LEAD = new Set(['crisis', 'distress', 'loss', 'farewell']);
  function decorate(voice, reply, seed, intent) {
    const first = (reply.replace(/^[\s.~-]+/, '').split(' ')[0] || '').toLowerCase().replace(/[^a-z-]/g, '');
    let out = reply;
    if (!INTERJECTIONS.has(first) && !NO_LEAD.has(intent)) {
      for (let i = 0; i < (voice.lead || []).length; i++) {
        if (roll(hash(`lead|${seed}|${i}`)) < voice.lead[i][1]) { out = `${voice.lead[i][0]} ${out}`; break; }
      }
    }
    for (let i = 0; i < (NO_TAIL.has(intent) ? [] : voice.tail || []).length; i++) {
      const [text, chance] = voice.tail[i];
      if (roll(hash(`tail|${seed}|${i}`)) >= chance) continue;
      if (/[?？]$/.test(out) && /[?？]$/.test(text)) break;
      if (out.includes(text)) break;
      out = `${out} ${text}`;
      break;
    }
    return out;
  }

  // Tidies spacing without touching an intentional "..." pause.
  function finalize(reply) {
    let out = String(reply).replace(/\s+/g, ' ')
      .replace(/\s+([,;!?])(?![.!?,;?])/g, '$1')
      .replace(/\s+\.(\s|$)/g, '.$1').trim();
    if (!/[.!?。！？~]$/.test(out)) out += '.';
    return out.charAt(0).toUpperCase() + out.slice(1);
  }

  // Keeps the first N sentences (default 1), so a clipped line never ends mid-sentence.
  function firstSentences(text, count) {
    const parts = String(text).match(/[^.!?…。！？]+[.!?…。！？]+|[^.!?…。！？]+$/g) || [String(text)];
    return parts.slice(0, count || 1).join('').trim();
  }
  const firstSentence = text => firstSentences(text, 1);

  // Answers one user message. options: { voice, name, pack, now }.
  function respond(session, message, options) {
    const opts = options || {};
    const pack = getPack(opts.pack);
    if (!pack) return null;
    const voice = pack.voices[opts.voice] || pack.voices.companion;
    session.turn += 1;
    const raw = String(message || '');
    const norm = normalize(raw);
    const tokens = norm ? norm.split(' ') : [];
    const repeated = Boolean(norm) && norm === session.lastUser;
    const ctx = { norm, tokens, session, options: opts, pack };
    const seed = hash(`${session.turn}|${norm}|${opts.voice || ''}`);
    const hit = norm && !repeated ? match(pack, norm, ctx) : null;

    remember(pack, session, norm, hit);
    const stored = hit && hit.rule.p[hit.index].remember;
    if (stored && hit.caps[0]) session.name = hit.caps[0].trim().charAt(0).toUpperCase() + hit.caps[0].trim().slice(1);

    const now = opts.now || new Date();
    const values = {
      caps: hit ? hit.caps : [],
      name: opts.name || voice.name || 'Haru',
      userName: session.name,
      topic: topicOf(norm, pack),
      prev: session.pending && session.pending.topic,
      time: pack.timeLabel(now),
      date: pack.dateLabel(now)
    };

    let lines;
    let key = 'offline.generic';
    let emotion = 'neutral';
    let intent = 'generic';
    let usedMemory = false;

    if (!norm) { lines = pack.idle; intent = 'idle'; }
    else if (repeated) { lines = pack.repeat; intent = 'repeat'; emotion = 'thoughtful'; }
    else if (hit) {
      const { rule, index } = hit;
      const pattern = rule.p[index];
      lines = pattern.t;
      if (ctx.session.pending && pattern.tp && pattern.tp.length) lines = lines.concat(pattern.tp);
      const override = rule.v && rule.v[voice.id];
      if (override) {
        const list = Array.isArray(override) ? override : override[index];
        if (list && list.length) lines = list;
      }
      key = rule.key; emotion = pattern.e || rule.emotion; intent = rule.id;
    } else {
      const isQuestion = /[?？]/.test(raw);
      const short = tokens.length <= 3;
      const memory = short && session.pending ? null : recallable(session, seed);
      if (memory) {
        memory.recalled = true;
        values.caps = [memory];
        lines = pack.recall; intent = 'recall'; emotion = 'curious'; usedMemory = true;
      } else if (isQuestion) { lines = pack.question; intent = 'question'; emotion = 'thoughtful'; }
      else if (tokens.length >= 45) { lines = pack.long; intent = 'long'; emotion = 'thoughtful'; }
      else if (short && session.pending) {
        // A short answer to the question just asked.
        const lows = tokens.map(token => token.toLowerCase());
        lines = lows.some(token => pack.echo.positiveWords.includes(token)) ? pack.echo.positive
          : lows.some(token => pack.echo.negativeWords.includes(token)) ? pack.echo.negative
            : tokens.length <= 2 ? pack.echo.other : pack.echo.short;
        if (lines === pack.echo.other) values.caps = [norm.toLowerCase()];
        intent = 'echo'; emotion = 'neutral';
      } else { lines = short ? pack.short : pack.generic; intent = 'generic'; }
    }

    let reply = pickLine(lines, values, session, `${seed}|${intent}`);
    // A cue hit (non-English keyword) only allows lines without captures.
    if (!reply && hit) reply = pickLine(hit.rule.p[hit.index].t.filter(line => !/\{\d/.test(line)), values, session, `${seed}|cue`);
    if (!reply) reply = pickLine(pack.generic, values, session, `${seed}|last`);

    const streak = intent === session.lastIntent ? session.streak + 1 : 1;
    if (streak >= 3 && pack.nudge && !/crisis|distress|recall/.test(intent) && roll(hash(`nudge${seed}`)) < 0.5) {
      reply += ' ' + pickLine(pack.nudge, values, session, `${seed}|n`);
    }

    reply = finalize(voice.firstSentence ? firstSentences(reply, voice.maxSentences) : decorate(voice, reply, seed, intent));
    if (reply.length > 320) reply = finalize(firstSentence(reply));

    session.lastUser = norm;
    session.lastIntent = intent;
    session.streak = streak;
    session.recent.push(reply);
    if (session.recent.length > 8) session.recent.shift();
    session.pending = /[?？]/.test(reply) ? { intent, topic: values.topic } : null;

    return { reply, emotion, key, intent, memory: usedMemory };
  }

  const api = {
    VERSION, VOICE_IDS, createSession, registerPack, hasPack, getPack, validatePack,
    classify, respond, normalize, reflect, compile
  };
  root.LocalDialog = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
