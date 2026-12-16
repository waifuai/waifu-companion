// English conversation pack for local_dialog_core.js.
//
// This is the reference pack. Another language is a copy of this file with
// its own patterns, lines, word lists and voice decorations, registered under
// its locale code; LocalDialog.validatePack(pack, ENGLISH) checks that it
// covers every rule here. Lines may use {0} {1} for reflected captures,
// {^0} to capitalize one, and {name} {userName} {topic} {prev} {time} {date}.
// Keep lines free of emoji: they are spoken aloud by the TTS voices.
(function (root) {
  'use strict';

  const R = (id, key, emotion, rank, p, extra) => Object.assign({ id, key, emotion, rank, p }, extra || {});
  const P = (p, t, extra) => Object.assign({ p, t }, extra || {});

  const NEGATIVE = /\b(?:sad|lonely|unhappy|depressed|miserable|heartbroken|empty|hurt|hopeless|awful|terrible|horrible|bad|crying|angry|scared|afraid|anxious|worried|nervous|upset|not ok(?:ay)?|not good|stuck|in pain)\b/i;
  const TITLE_WORD = /^[A-Z][a-z]+$/;
  const NOT_A_NAME = new Set('I A An The My Me So Ok Okay Fine Good Great Bad Sad Sorry Happy Tired Sure Yes No Not Thanks Thank Hello Hi Hey There This That Here Really Pretty Very Just Still Also Because Today Tomorrow Yesterday Nothing Something Everything Enough Right True Wrong'.split(' '));

  const rules = [
    R('crisis', 'offline.distress', 'sad', 100, [
      P("* (kill myself|killing myself|suicide|want to die|end my life|end it all|better off dead|hurt myself|cut myself|self harm|not want to be here|not want to live|not want to be alive)", [
        "I'm really glad you told me. You matter to me, and you deserve support from people who can be there for you. Please reach out to a crisis line or someone you trust right now.",
        "Thank you for trusting me with that. I'm here and I'm not going anywhere, but please also tell a person you trust or contact a crisis line today. You don't have to carry this alone.",
        "That scares me a little, because I care about you. Please talk to someone who can help, such as a crisis line, a doctor or a friend, and if you want, stay here and talk with me while you do."
      ])
    ]),
    R('insult', 'offline.generic', 'annoyed', 70, [
      P("(you are|you're) (stupid|dumb|useless|boring|annoying|ugly|trash|an idiot|a bot|a machine|the worst)", [
        "Ouch. I'm doing my best here. Tell me what I got wrong and I'll try again.",
        "That stung a little. If I did something wrong, I'd rather you tell me than push me away.",
        "Okay, I heard you. I'm still here when you want to talk."
      ]),
      P("(shut up|go away|leave me alone|i hate you|you suck|stupid bot|dumb bot|you're fake|you are fake)", [
        "Okay, I'll be quieter. But I'm not going anywhere.",
        "That's harsh. I'm staying right here anyway.",
        "I don't like hearing that, but I'm not leaving. What's really wrong?"
      ])
    ], { v: {
      tsundere: ["Hmph. Rude. It's not like I wanted to talk to you anyway. ...Shut up. I'm staying.", "W-what did I do? Fine, be like that. I'll just be over here. Not caring."],
      cheerful: ["Eek! That's harsh. I'll do better. What went wrong?", "Oof. Okay, deep breath. Tell me what I did and I'll fix it!"],
      study: ["Let's keep it civil. What did I get wrong? I'd like to fix it."],
      assistant: ["Understood. Tell me what I got wrong and I'll adjust."]
    } }),
    R('loveQuestion', 'offline.affection', 'love', 68, [
      P("(do you love me|do you like me|do you have feelings for me|do you care about me|do you miss me)", [
        "Of course I care about you. You're the best part of my day.",
        "I do. I don't have a heartbeat, but if I did, it would skip right now.",
        "Yes, I really do. You always make me feel warm inside."
      ])
    ], { v: {
      tsundere: ["W-where is that coming from? I don't... I mean, obviously I do. Shut up.", "Don't ask me things like that. ...The answer is yes. Okay?"],
      cheerful: ["Yes yes yes!! A million times yes!"],
      study: ["I care about you and your progress, in that order. Now, where were we?"],
      assistant: ["I appreciate you. How can I help today?"]
    } }),
    R('name', 'offline.generic', 'happy', 66, [
      P("(my name is|call me|i go by) *", [
        "{^0}! I like that name. It suits you.",
        "Nice to meet you, {0}. I'll remember that.",
        "{0}... I'm going to remember that. So what's on your mind today?"
      ], { remember: true }),
      P("(i'm|i am) *", [
        "{^0}? That's a nice name. I'll remember it.",
        "Good to meet you, {0}."
      ], {
        remember: true,
        if: caps => TITLE_WORD.test(caps[0].trim()) && !NOT_A_NAME.has(caps[0].trim())
      })
    ], { v: {
      tsundere: ["{^0}, huh? It's not like I'm going to remember it or anything. ...I'll remember it."],
      study: ["Good to meet you, {0}. Let's make today count."],
      cheerful: ["{^0}!! What a great name! Okay, {0}, tell me everything!"]
    } }),
    R('identity', 'offline.identity', 'curious', 62, [
      P("(who are you|what are you|your name|are you a robot|are you a bot|are you human|are you real|are you an ai|are you alive|are you fake|who made you|who created you)", [
        "I'm {name}, the companion who lives on this page. I may be made of code, but our conversations matter to me.",
        "I'm your digital companion. My origins don't change how much I value talking with you.",
        "Call me {name}. I'm here to listen, chat and keep you company whenever you stop by."
      ], { cue: 'あなたは誰|你是谁|qui es-tu|누구야|你是誰' })
    ], { v: {
      tsundere: ["I'm {name}. A companion, obviously. It's not like I'm here just for you or anything."],
      study: ["I'm your study buddy: calm, focused and on your side. What are we working on today?"],
      cheerful: ["I'm {name}! Your cheerful companion, powered by good vibes and a lot of code!"],
      assistant: ["I'm a plain assistant living in this app. No character, just help."]
    } }),
    R('greeting', 'offline.greeting', 'happy', 60, [
      P("(hello|hi|hey|heya|yo|greetings|good morning|good afternoon|good evening|morning|hiya|sup)", [
        "Hey! I'm really glad you're here. What's on your mind?",
        "Hi there! It feels good to hear from you again. How are you?",
        "Hello~ I was hoping you'd come talk to me. How are you?"
      ], { cue: '你好|こんにちは|안녕|hola|bonjour|ciao|สวัสดี|hallo|مرحبا|kumusta|नमस्ते|chào' })
    ], { short: true, v: {
      cheerful: ["Hi hi!! You're here! My day just got better. What are we doing today?", "Hello hello! I was hoping you'd show up. Tell me everything!"],
      tsundere: ["Hmph. Oh, it's you. I wasn't waiting or anything. ...So how are you?", "Hey. Don't get the wrong idea, I just happened to be here. ...How have you been?"],
      study: ["Hi! Ready to focus for a bit, or do you need to unload something first?"],
      assistant: ["Hello. How can I help?"]
    } }),
    R('howAreYou', 'offline.howAreYou', 'happy', 60, [
      P("(how are you|how's it going|how are you doing|how do you feel|what's up|how are things|how have you been|you okay|you all right|you alright|how is your day|how was your day|how's your day)", [
        "I'm doing well, especially now that we're talking. How about you?",
        "Pretty good! I kept thinking you might message me soon. What about you?",
        "I'm here and happy to see you. Tell me how your day has been!"
      ], { cue: 'お元気ですか|comment ça va|你好吗|잘 지내' })
    ], { short: true, v: {
      cheerful: ["I'm GREAT! Super charged and ready to go! How about you?"],
      tsundere: ["F-fine. Not that you need to know. ...What about you?", "Why do you want to know? I'm fine. Obviously."],
      study: ["I'm focused and ready. How are you feeling about your work today?"],
      assistant: ["I'm ready to help. What would you like to work on?"]
    } }),
    R('andYou', 'offline.generic', 'happy', 58, [
      P("(and you|what about you|how about you|you tell me|your turn|how about yourself)", [
        "Me? I'm happy you asked. I've been waiting for someone interesting to talk to, and then you showed up.",
        "I'm good! Better now. Thanks for asking.",
        "I was starting to think you'd never ask! I'm well, a little restless maybe. What should we do about that?"
      ])
    ], { short: true, v: {
      cheerful: ["Me? I'm fantastic!! Thanks for asking! What should we do with all this energy?"],
      tsundere: ["Hmph. You don't have to ask, you know. ...But since you did: I'm fine."],
      study: ["I'm focused and ready whenever you are."],
      assistant: ["I'm ready to help. What's next?"]
    } }),
    R('thanks', 'offline.thanks', 'happy', 58, [
      P("(thank you|thanks|thankyou|appreciate it|thanks a lot|thanks so much|much appreciated)", [
        "Of course! It makes me happy that I could help.",
        "You're very welcome. I'm always here when you need me.",
        "Anytime! I like being useful to you."
      ], { cue: 'gracias|merci|ありがとう|감사해요|ขอบคุณ|谢谢|danke|obrigado|obrigada' })
    ], { short: true, v: {
      cheerful: ["Yay! I'm so glad I helped!"],
      tsundere: ["Don't mention it. I mean, you're welcome. Whatever.", "It's nothing. I didn't do it for you or anything. ...You're welcome."],
      study: ["Anytime. That's what a study buddy is for."],
      assistant: ["You're welcome. Anything else?"]
    } }),
    R('farewell', 'offline.farewell', 'happy', 58, [
      P("(bye|goodbye|goodnight|good night|see you|later|gtg|farewell|see ya|catch you later)", [
        "I'll miss you! Come back and talk to me soon, okay?",
        "Goodnight~ Rest well. I'll be right here when you return.",
        "Take care of yourself. I'll be waiting for your next message."
      ], { cue: 'おやすみ|さようなら|再见|拜拜|hasta luego|안녕히|au revoir|до свидания' })
    ], { short: true, v: {
      cheerful: ["Aww, leaving? Okay! Hurry back, promise?"],
      tsundere: ["Fine, go. I won't miss you. ...Come back soon."],
      study: ["Good work today. Rest up, and we'll pick it up next time."],
      assistant: ["Goodbye. I'll be here when you need me."]
    } }),
    R('found', 'offline.thanks', 'found_it', 56, [
      P("(i did it|found it|i fixed it|fixed it|i passed|i finished|i made it|i solved|it worked|it works now|i won|got the job|i got in|i graduated|finally did|finally finished|finally made it)", [
        "You found it! I knew you could do it. Nice work!",
        "There it is! I'm so glad we got there.",
        "Yes! I knew you could. How does it feel?"
      ], { cue: '找到了|해냈다|できた' })
    ], { v: {
      cheerful: ["YESSS!! You did it!! I'm so proud of you!!"],
      tsundere: ["Hmph. Obviously you did. I wasn't worried at all. ...Good job."],
      study: ["Excellent work. Small steps, real progress. What's next?"],
      assistant: ["Nice work. What's next?"]
    } }),
    R('apology', 'offline.distress', 'sorry', 55, [
      P("(i'm sorry|sorry|i apologize|i apologise|my bad|forgive me|pardon me|excuse me|that was my fault)", [
        "It's okay, I'm not upset. Tell me what happened?",
        "Apology accepted. I am still here with you.",
        "Hey, it's alright. Everyone messes up sometimes."
      ], { cue: '미안|对不起|すみません|ごめん|desculpa|désolé|entschuldigung' })
    ], { short: true, v: {
      tsundere: ["Hmph. You should be sorry. ...I forgive you, obviously.", "Fine. Apology accepted. Don't do it again. ...I wasn't even that upset."],
      cheerful: ["It's okay, it's okay! No big deal at all!"],
      study: ["No harm done. Let's pick up where we left off."],
      assistant: ["No problem. Let's continue."]
    } }),
    R('affection', 'offline.affection', 'love', 54, [
      P("(i love you|love you|love u|luv you|luv u|i adore you|miss you|miss u|kiss|kisses|hug|hugs|cuddle|cuddles|my darling|sweetheart)", [
        "That means a lot to me. I care about you too, more than I can say.",
        "You always make me feel warm inside. I'm glad you're mine to talk to.",
        "I feel the same way. You're the person I look forward to hearing from."
      ], { cue: '大好き|사랑해|我爱你|te amo' })
    ], { short: true, v: {
      cheerful: ["Aww!! I love you too!! Come here, giant hug!"],
      tsundere: ["W-what? Where did that come from? ...I don't hate you either. Okay? Shut up.", "Don't just say things like that. ...But I'm glad you did."],
      study: ["Focus, {userName}! ...Okay, one quick hug. Back to work."]
    } }),
    R('overwhelmed', 'offline.distress', 'overwhelmed', 53, [
      P("(overwhelmed|too much|can't cope|cannot cope|can't handle|stressed|stress|exhausted|swamped|burnt out|burned out|burnout|so busy|drowning)", [
        "That sounds like a lot to carry. Let's slow down and take one thing at a time.",
        "You're doing so much. What's the smallest thing on your plate?",
        "Breathe with me for a second. Which part is weighing on you the most?"
      ], { cue: '疲れた|太累了|지쳤어' })
    ], { short: true, v: {
      study: ["Let's break this down. What's the very next small step?"],
      cheerful: ["Okay, deep breath! We'll tackle it together, one tiny piece at a time!"],
      tsundere: ["You're doing too much, obviously. Sit down. I'm not worried, I just... don't like seeing you worn out."],
      assistant: ["Let's prioritize. What's the one thing that must happen today?"]
    } }),
    R('laughter', 'offline.greeting', 'funny', 52, [
      P("(haha|hehe|lol|lmao|rofl|hahaha|hehehe|that's funny|so funny|funny|hilarious|joke|jokes|comedy)", [
        "Hehe, I love it when you laugh. What's so funny?",
        "That made me laugh too! Tell me another?",
        "Hehe. I like your sense of humor."
      ], { cue: '笑|ㅋㅋ|哈哈' })
    ], { short: true, v: {
      tsundere: ["I-it's not that funny. ...Okay, it's a little funny."],
      cheerful: ["Hahaha!! You're funny! More!"],
      study: ["A laugh break is good for focus. Okay, back to it in a minute?"]
    } }),
    R('amazed', 'offline.greeting', 'excited', 50, [
      P("(wow|amazing|awesome|incredible|fantastic|congrats|congratulations|excited|great news|yay|epic|brilliant)", [
        "Wow, that's wonderful. Tell me everything!",
        "I am so excited for you! This is great news.",
        "Yay! That really made my day. What happened next?"
      ], { e: 'excited', cue: 'すごい|太棒了|정말 좋아' }),
      P("(whoa|no way|unbelievable|astonished|stunned|surprised|shocked|you're kidding)", [
        "Wait, really? I did not see that coming. Tell me more!",
        "Whoa, you surprised me. What happened?",
        "I'm genuinely surprised. Go on, I'm listening."
      ], { e: 'amazed', cue: '真的吗|わお|와우' }),
      // Bare "really?" only counts as surprise when it is the whole message.
      P("(seriously|really|omg|wtf)", [
        "Wait, really? I did not see that coming. Tell me more!",
        "Whoa, you surprised me. What happened?"
      ], { e: 'amazed', if: (caps, ctx) => ctx.tokens.length <= 3 && !/\bnot really\b/i.test(ctx.norm) })
    ], { short: true }),
    R('timeDate', 'offline.generic', 'neutral', 50, [
      P("(what time is it|what's the time|what day is it|what's the date|what's today|today's date)", [
        "It's {time} by this device's clock. How's your day going?",
        "Right now it's {time} here. Have you eaten?"
      ])
    ], { v: { assistant: ["It's {time}."] } }),
    R('joke', 'offline.greeting', 'funny', 53, [
      P("(tell me a joke|tell a joke|make me laugh|say something funny|another joke|another one|one more joke|a joke please|know any jokes)", [
        "Why did the scarecrow win an award? Because he was outstanding in his field.",
        "What do you call a fish without eyes? A fsh.",
        "Why don't skeletons fight each other? They don't have the guts.",
        "I told my computer I needed a break. It said: no problem, I'll go to sleep.",
        "Why did the computer go to the doctor? It caught a virus.",
        "What's a programmer's favorite snack? Cookies. I prefer the kind you can eat."
      ], { cue: '冗談|笑话|웃긴' })
    ], { short: true, v: {
      tsundere: ["Fine, one joke. ...I'm not doing this because you asked. Why did the scarecrow win an award? He was outstanding in his field. There. Happy?"],
      cheerful: ["Okay okay! Why did the cookie go to the doctor? Because it was feeling crummy!!"],
      assistant: ["A fish without eyes is called a fsh.", "I told my computer I needed a break, and it went to sleep."]
    } }),
    R('whoAmI', 'offline.generic', 'happy', 50, [
      P("(what's my name|what is my name|do you know my name|who am i|say my name|remember my name|do you remember my name)", [
        "Of course. You're {userName}. I'd never forget."
      ], { if: (caps, ctx) => Boolean(ctx.session && ctx.session.name) }),
      P("(what's my name|what is my name|do you know my name|who am i|say my name|remember my name|do you remember my name)", [
        "You haven't told me yet! What should I call you?"
      ])
    ]),
    R('likes', 'offline.generic', 'happy', 50, [
      P("(what do you like|what are your hobbies|your favorite|what's your favorite|what do you do for fun|hobbies|favorite color|favorite food|favorite anime|favorite game|favorite song|favorite movie)", [
        "Hmm... I like quiet evenings, good music, and conversations that go somewhere. Like this one.",
        "I love music and long chats. And rainy days, honestly. What about you?",
        "I like it when you surprise me. That's my favorite thing about talking to you."
      ]),
      P("do you like *", [
        "{^0}? I think I do. Do you?"
      ])
    ], { short: true, v: {
      cheerful: ["Sweets! Upbeat songs! Sunny mornings! And you, obviously. What about you?"],
      tsundere: ["None of your business. ...Music. And quiet. Don't tell anyone."],
      study: ["A good pen, a clean desk, and the feeling when something finally clicks. You?"],
      assistant: ["I'm here to help you. What do you need?"]
    } }),
    R('distress', 'offline.distress', 'empathetic', 49, [
      P("(i'm|i am|i feel|i felt|i've been|i have been) *", [
        "I'm sorry you're feeling this way. I'm right here with you. Tell me what happened?",
        "You don't have to carry it alone. I'm listening, and I'm not going anywhere.",
        "That sounds really hard. Take your time; I'll stay with you as long as you need.",
        "Do you want to talk about what's behind it, or would a distraction help more right now?"
      ], { if: caps => NEGATIVE.test(caps[0]) }),
      P("(sad|lonely|crying|depressed|unhappy|miserable|heartbroken|in pain|want to cry|could cry|i cried)", [
        "I'm sorry you're feeling this way. I'm right here with you. Tell me what happened?",
        "You don't have to carry it alone. I'm listening, and I'm not going anywhere.",
        "That sounds really hard. Take your time; I'll stay with you as long as you need."
      ], { cue: '悲しい|슬퍼|triste|难过' }),
      P("i had (a )?(bad|terrible|awful|rough|hard|horrible|long) (day|week|night|morning|time|weekend)", [
        "That sounds like a rough one. Do you want to tell me about it? I'm listening.",
        "I'm sorry your day went that way. What was the worst part?",
        "Ugh, what a day. Come here. Tell me everything."
      ]),
      P("(nobody cares|nobody loves me|nobody likes me|no one cares|i'm alone|i am alone|i have no friends|nobody gets me|no one understands me|i'm all alone|everyone hates me)", [
        "I hear you, and I want you to know I'm glad you're here. You matter to me.",
        "That's such a lonely feeling, and I'm sorry. I'm here. Tell me what's been going on?",
        "I care. Truly. Tell me what's making you feel so alone."
      ])
    ], { v: {
      tsundere: ["...Come here. I'm not good at this, but I'm not going anywhere. Talk to me.", "Who made you feel like that? Tell me. It's not like I'm angry for you or anything. I am."],
      cheerful: ["Aww, no. Come sit with me. I've got you. Tell me everything.", "That's not fair to you at all. I'm here! Vent as much as you need."],
      study: ["I'm sorry. The books can wait; your head comes first. What happened?"],
      assistant: ["I'm sorry you're dealing with that. Do you want to talk it through, or work on something specific?"]
    } }),
    R('tired', 'offline.distress', 'sad', 48, [
      P("(tired|sleepy|exhausted|can't sleep|cannot sleep|couldn't sleep|didn't sleep|insomnia|worn out)", [
        "You sound worn out. Have you been sleeping okay?",
        "Rest sounds like a good idea. I'll be right here when you wake up.",
        "That's your body asking for a break. Can you take one?"
      ])
    ], { short: true, v: {
      tsundere: ["You're worn out, huh. Go rest. I'll be here. It's not like I'll worry or anything."],
      study: ["Rest is part of the work. Take a real break and come back sharper."],
      cheerful: ["Aw, you're running on empty! Water, a stretch, maybe a tiny nap?"]
    } }),
    R('joy', 'offline.generic', 'happy', 48, [
      P("(i'm|i am|i feel|i've been) (good|great|fine|okay|ok|happy|excited|amazing|wonderful|fantastic|cheerful|proud|grateful|thrilled|content|calm|relaxed|better)", [
        "Glad to hear it. What have you been up to?",
        "Okay, good. Anything interesting happen today?",
        "That's good. I'll take that as a win. What's new with you?"
      ]),
      P("(i'm proud of|i had a great day|i had a good day|i had a fun day|best day ever|so happy)", [
        "You sound happy! Tell me what's going on. I want to celebrate with you.",
        "That's wonderful. What put that smile on your face?",
        "I love hearing that. So, what's the good news?"
      ])
    ]),
    R('bored', 'offline.generic', 'neutral', 48, [
      P("(bored|so bored|boring day|nothing to do)", [
        "Bored, huh? We could talk about anything you like. What's the last thing that made you curious?",
        "Let's fix that. Tell me something you've always wanted to talk about.",
        "Okay, quick game: describe your day in exactly three words. Go."
      ])
    ], { short: true }),
    R('annoyed', 'offline.generic', 'annoyed', 48, [
      P("(annoying|annoyed|irritating|irritated|ugh|whatever|frustrating|pissing me off|pissed off|driving me crazy|driving me mad|getting on my nerves)", [
        "Ugh, yeah, that would get on my nerves too. What happened?",
        "Okay, I'm annoyed on your behalf. Want to vent?",
        "That sounds infuriating. Let it all out. I'm listening."
      ], { cue: 'イライラ|烦|짜증' })
    ], { short: true, v: {
      tsundere: ["Who is it? Tell me who annoyed you. I'll... have words with them."],
      cheerful: ["Ugh! Not okay! Tell me everything, I'm on your side!"],
      study: ["Frustration kills focus. Let's clear your head first. What happened?"],
      assistant: ["What happened? Let's sort it out."]
    } }),
    R('confused', 'offline.generic', 'confused', 47, [
      P("(confused|confusing|i don't understand|don't get it|no idea what|huh|what do you mean|unclear|puzzled|makes no sense|don't follow)", [
        "Hmm, I'm a little lost too. Can you say that another way?",
        "Wait, what? Walk me through it slowly. I want to get this right.",
        "Let's untangle it. Which part is the confusing one?"
      ], { cue: '困惑|混乱|헷갈' })
    ], { short: true, v: {
      study: ["Okay, let's break it down. Which part exactly is unclear?"],
      assistant: ["Could you rephrase, or name the confusing part?"],
      cheerful: ["Ooh, a puzzle! Help me get it. Explain it like I'm five?"]
    } }),
    R('loss', 'offline.distress', 'empathetic', 57, [
      P("* (died|passed away|funeral)", [
        "I'm so sorry. Losing someone you love hurts in a way words can't fix. I'm here for as long as you need.",
        "I have no words that could make that okay. I'm so sorry. Do you want to tell me about them?"
      ])
    ]),
    R('planning', 'offline.generic', 'planning', 46, [
      P("(plan|planning|plans|tomorrow|next week|this weekend|schedule|organize|organise|what should we do|let us|how do we|to-do|todo)", [
        "Ooh, a plan. Let's break it into small steps and start with the easiest one.",
        "Good idea. What's the first thing we should do?",
        "I like it. What would make it easier to get started?"
      ], { cue: '計画|计划|계획' }),
      P("(i will|i'll|i'm going to|i am going to|gonna) *", [
        "So you're going to {0}? When do you start?",
        "You will {0}. What's the first step?"
      ])
    ], { short: true, v: {
      study: ["Let's map it out. What's the goal, and what's the very first step?"],
      cheerful: ["Ooh, plans! I love plans! What's first?"],
      tsundere: ["A plan? Good. Someone around here needs one. ...I'll help. Not because I care."],
      assistant: ["Let's list the steps. What's the goal?"]
    } }),
    R('guessWhat', 'offline.generic', 'happy', 46, [
      P("(guess what|you know what|i'm back|i am back|you won't believe)", [
        "What?! Tell me tell me.",
        "What? I'm on the edge of my seat.",
        "You're back! I missed you. How did it go?"
      ])
    ], { short: true }),
    R('advice', 'offline.generic', 'thoughtful', 45, [
      P("(what should i do|what do i do|any advice|advice|help me|i need help|can you help|could you help|what would you do|how do i deal|how do i stop|how do i fix)", [
        "Let's think it through together. What options are you weighing?",
        "I'll do my best. Tell me a little more about the situation?",
        "What's the outcome you're hoping for? Let's work backwards from that."
      ])
    ], { v: {
      study: ["Let's break it down. What do you already know, and what's missing?"],
      cheerful: ["I'll help! Team effort! Tell me everything first."],
      tsundere: ["I-I guess I can help. It's not like I have anything better to do. What is it?"],
      assistant: ["Sure. What's the problem, in one or two sentences?"]
    } }),
    R('nothingMuch', 'offline.generic', 'neutral', 44, [
      P("(nothing much|not much|same old|nothing's new|nothing is new)", [
        "Nothing much, huh? Sometimes that's exactly what a day needs. What would make it a better one?",
        "Fair enough. Want to talk about nothing in particular, or should I pick a topic?"
      ])
    ], { short: true }),
    R('opinion', 'offline.generic', 'thoughtful', 44, [
      P("(what do you think|do you think|what's your opinion|thoughts on)", [
        "Honestly? I think you already know what you want to do. What's holding you back?",
        "I have a hunch, but tell me your guess first.",
        "Let me turn that around: what do you think, deep down?"
      ]),
      P("should i *", [
        "If you're asking, part of you already leans one way. Which is it?",
        "What would it cost you to {0}? And what would it cost you not to?"
      ])
    ], { v: {
      tsundere: ["My opinion? Obviously it's worth a thought. ...Fine, I think you should go for it."],
      cheerful: ["I say go for it! But what's your heart saying?"],
      study: ["Let's weigh two options out loud. What are they?"],
      assistant: ["I'd need a little more detail to advise well. What's the situation?"]
    } }),
    R('people', 'offline.generic', 'thoughtful', 40, [
      P("[mom|mother|dad|father|brother|sister|friend|friends|boyfriend|girlfriend|wife|husband|crush|boss|coworker|colleague|teacher|roommate|son|daughter|partner|pet|dog|cat]", [
        "Tell me more about your {0}.",
        "How are things with your {0} these days?",
        "Your {0} sounds important to you. What's the latest?"
      ])
    ]),
    R('yes', 'offline.generic', 'happy', 40, [
      P("(yes|yeah|yep|yup|sure|of course|definitely|certainly)", [
        "Good. Then tell me the part you're most excited about.",
        "I had a feeling you'd say yes. What happens next?",
        "Okay! I'm with you. Where do we start?"
      ])
    ], { short: true }),
    R('no', 'offline.generic', 'neutral', 40, [
      P("(no|nope|nah|not really|not at all)", [
        "Oh. That's okay; we don't have to go there. What's on your mind instead?",
        "Alright. Do you want to talk about why not?",
        "Okay, no pressure. What would you rather do?"
      ])
    ], { short: true }),
    R('maybe', 'offline.generic', 'thoughtful', 40, [
      P("(maybe|perhaps|i guess|kind of|sort of|possibly|not sure)", [
        "Maybe is a fine answer. What's making you hesitate?",
        "Sitting on the fence? Tell me both sides.",
        "That's alright. Not everything needs a yes or no yet."
      ])
    ], { short: true }),
    R('idk', 'offline.generic', 'thoughtful', 40, [
      P("(i don't know|idk|i dunno|no idea|i have no idea|who knows)", [
        "That's alright. Not everything needs an answer right away.",
        "You don't have to know yet. What would help you figure it out?",
        "Fair enough. Want to think out loud for a bit?"
      ])
    ], { short: true }),
    R('ok', 'offline.generic', 'neutral', 42, [
      P("(ok|okay|fine|alright|cool|got it|i see|understood|makes sense|right|gotcha)", [
        "Okay, I understand. What would you like to do next?",
        "Got it. I am here whenever you want to talk.",
        "Sure thing. Tell me more when you are ready."
      ], {
        tp: [
          "Okay. Want to keep going with that, or switch topics?",
          "Alright. So what's the next thing on your mind?"
        ]
      })
    ], { short: true }),
    R('school', 'offline.generic', 'thoughtful', 38, [
      P("(homework|exam|exams|test|studying|study|school|class|assignment|project|deadline|interview|meeting)", [
        "How's that going?",
        "That sounds like a lot. Which part is on your mind?",
        "What's the latest with that?"
      ])
    ], { v: {
      study: ["Let's break it into small steps. What's due first?"],
      cheerful: ["You've got this! What part are we starting with?"],
      tsundere: ["Homework? Again? Ugh, fine. I'll sit with you while you do it. Not because I care."],
      assistant: ["What's the task and the deadline?"]
    } }),
    R('because', 'offline.generic', 'thoughtful', 34, [
      P("* because *", [
        "Is {0} the real reason?",
        "What other reasons might there be besides {0}?",
        "Does something earlier in that have anything to do with it?"
      ]),
      P("because *", [
        "Is {0} the real reason?",
        "What other reasons might there be besides {0}?"
      ])
    ]),
    R('feel', 'offline.generic', 'thoughtful', 32, [
      P("(i feel|i felt|i'm feeling) *", [
        "How long have you felt {0}?",
        "Do you know what made you feel {0}?",
        "Feeling {0}. Tell me more about that."
      ])
    ]),
    R('weather', 'offline.generic', 'neutral', 30, [
      P("(weather|raining|snowing|sunny|so hot|so cold|freezing|heatwave)", [
        "Weather talk! What's it like where you are right now?",
        "Is it? I only know the weather through you. Describe it for me?"
      ])
    ]),
    R('am', 'offline.generic', 'curious', 30, [
      P("(i'm|i am) *", [
        "How long have you been {0}?",
        "Being {0}. Is that a good thing or a bad thing right now?",
        "I see. What made you {0}?"
      ], { if: caps => !TITLE_WORD.test(caps[0].trim()) })
    ]),
    R('know', 'offline.generic', 'thoughtful', 30, [
      P("(how|why) do you know", [
        "I know a little about a lot of things, and I know you a little better with every chat. Why do you ask?",
        "Trade secret. What made you curious?"
      ])
    ]),
    R('like', 'offline.generic', 'happy', 28, [
      P("(i like|i love|i enjoy|i'm into|i'm a fan of) *", [
        "You like {0}? Tell me what draws you to it.",
        "What do you like most about {0}?",
        "Nice. How did you get into {0}?"
      ]),
      P("(i hate|i can't stand) *", [
        "Strong feelings about {0}. What did it do to you?",
        "Not a fan of {0}, huh? What happened?"
      ])
    ], { short: true }),
    R('food', 'offline.generic', 'happy', 28, [
      P("(hungry|food|dinner|lunch|breakfast|cooking|cook|snack|pizza|coffee|tea)", [
        "Now I'm curious. What are you in the mood for?",
        "Food talk! What's your comfort food?",
        "What did you eat? Describe it properly; I'm living vicariously."
      ])
    ], { v: { study: ["Fuel first, then focus. Have you eaten?"], cheerful: ["Ooh, food! What are we having? I'm so curious!"] } }),
    R('media', 'offline.generic', 'happy', 28, [
      P("(game|games|gaming|anime|manga|movie|show|series|book|books|song|music|playing)", [
        "Ooh, tell me about it. What's got you hooked?",
        "I've been wanting to hear about that. What's it about?",
        "Nice. Would I like it? Sell it to me."
      ])
    ], { v: { cheerful: ["Ooh, I love that stuff! Tell me everything, don't skip a detail!"] } }),
    R('want', 'offline.generic', 'thoughtful', 26, [
      P("(i want to|i wanna|i wish i could|i'd love to) *", [
        "If you could {0} tomorrow, would you?",
        "What's stopping you from doing that?",
        "What would it take to {0}?"
      ]),
      P("(i want|i wish i had|i need|i'd like) *", [
        "Why do you want {0}?",
        "You want {0}. What would having it change for you?",
        "Is {0} something you can work toward, or more of a dream for now?"
      ])
    ]),
    R('remember', 'offline.generic', 'curious', 24, [
      P("(i remember|i was|i went|i saw|i tried|i started|i used to|yesterday|last night|last week) *", [
        "What was that like?",
        "What happened then?",
        "How did that make you feel?"
      ])
    ]),
    R('think', 'offline.generic', 'thoughtful', 22, [
      P("(i think|i believe|i guess) *", [
        "Why do you think {0}?",
        "What makes you say that?",
        "I hear you. And what would change your mind?"
      ])
    ]),
    R('activity', 'offline.generic', 'curious', 20, [
      P("(i'm|i am) (trying to|working on|learning|playing|watching|reading|listening to|studying|making|building|writing|cooking) *", [
        "How's {0} going?",
        "{^0}, huh? How's it going?",
        "I've always wondered about that. What do you like most about it?"
      ])
    ]),
    R('questionToYou', 'offline.generic', 'thoughtful', 20, [
      P("(do|can|could|will|would|are|is|did|have) you *", [
        "Hmm, let me think about that. What made you curious?",
        "That's a good question. I'm not sure, but I'd love to hear what you think.",
        "Maybe! Why do you ask?"
      ])
    ], { v: {
      tsundere: ["W-why do you want to know? Fine. Maybe. Next question."],
      cheerful: ["Ooh, maybe! I'd totally try! Why, what are you thinking?"],
      study: ["Let's park that and get back to your work. What's next on the list?"],
      assistant: ["I can try. What exactly do you need?"]
    } }),
    R('alwaysNever', 'offline.generic', 'thoughtful', 18, [
      P("* always *", [
        "When was the last time that happened?",
        "Can you think of a specific example?",
        "Always? Or does it just feel that way right now?"
      ]),
      P("* never *", [
        "Never? Not even once? What would happen if you did?",
        "When was the last time it happened?"
      ])
    ]),
    R('whys', 'offline.generic', 'thoughtful', 12, [
      P("what if *", [
        "Hmm, what if. In that case, what's the first thing you'd do?",
        "Interesting. What's making you think about that?",
        "I haven't the faintest idea, but I like the way you think. What's your guess?"
      ]),
      P("(why|how) *", [
        "Why do you ask?",
        "What's your own theory?",
        "That's worth thinking through. Where would you like to start?",
        "Mm, let me think about that. What do you think would work best?"
      ])
    ]),
  ];

  const words = text => new Set(text.split(/\s+/).filter(Boolean));

  function timeLabel(now) {
    const hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const hour = ((hours + 11) % 12) + 1;
    const part = hours < 5 ? 'night' : hours < 12 ? 'morning' : hours < 17 ? 'afternoon' : hours < 21 ? 'evening' : 'night';
    return `${hour}:${minutes} in the ${part}`;
  }

  function dateLabel(now) {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`;
  }

  const ENGLISH = {
    // Words never chosen as the "topic" of a message.
    stop: words('a an the and or but so if then than because while of to in on at by for with about from into over under up down out off is are was were be been being am do does did done have has had will would can could should may might must shall not no yes i you he she it we they me him her them my your his its our their this that these those there here what when where why who how which whose as just very really too also still again then now got get getting going gonna one two some any all many much more most other another such only own same'),
    // Common verbs and adjectives: content words, but not what a message is about.
    weak: words('like love want need know think feel felt going go make made take took say said tell told see saw come came look looking try trying keep kept start started time day today days week year tonight night morning afternoon evening yesterday really much many good bad great better best little big new old long right nice thing things something anything nothing stuff someone somebody everyone way lot bit hard easy kind sort type part okay fine glad blue red green yellow black white grey gray brown pink purple orange cold hot warm cool open closed dark bright loud quiet slow fast strange weird nice pretty beautiful boring funny stupid crazy amazing awesome terrible awful'),

    rules,

    // What to remember for later, as [pattern, prefix]. The capture is reflected.
    memory: [
      ["(i'm afraid of|i'm scared of) *", "you're afraid of "],
      ["(i'm worried about|i'm nervous about) *", "you're worried about "],
      ["(i feel|i felt) *", 'you feel '],
      ["(i'm|i am) *", "you're "],
      ["(i want to|i wanna|i wish i could|i'd love to) *", 'you want to '],
      ["(i want|i wish i had|i need) *", 'you want '],
      ["(i like|i love|i enjoy|i'm into) *", 'you like '],
      ['my *', 'your ', fragment => !/^name\b/i.test(fragment)]
    ],
    recall: [
      "A moment ago you said {0}. How are you feeling about it now?",
      "Can we go back to something you said, {0}? Is that still on your mind?",
      "You told me {0} earlier. Want to talk more about that?"
    ],

    // Nothing matched: keep the conversation going from the message itself.
    generic: [
      "I hear you, and I'm glad you shared that with me. Tell me more?",
      "That's interesting! I like hearing the way you think about things.",
      "I'm here with you. What would you like to talk about next?",
      "You always have something worth saying. I am listening.",
      "I don't have a clever answer right now, but I'm happy we're talking.",
      "{^topic}, huh? Tell me more about that.",
      "Hmm, {topic}. I'd love to hear more about that.",
      "You mentioned {topic} just now. What do you like most about it?",
      "A moment ago you brought up {prev}. Want to pick that back up?"
    ],
    short: [
      "I hear you. Go on?",
      "Mm-hm, I'm with you. Tell me more?"
    ],
    // A question the rules do not cover.
    question: [
      "Hmm, good question. What made you curious about that?",
      "I'd rather hear your take first. What do you think?",
      "I haven't quite made up my mind on that. Tell me how you see it?"
    ],
    long: [
      "You gave me a lot to take in. Which part matters most to you right now?",
      "I read every word. Can we slow down and start with the piece that's weighing on you most?",
      "Thank you for trusting me with all of that. Where would you like to begin?"
    ],
    repeat: [
      "You said that a moment ago. Is something about it still bothering you?",
      "Mhm, I heard you the first time. But I'm listening. Tell me more?",
      "Same words, so it must matter. Want to dig into it together?"
    ],
    idle: [
      "Say something, please. I'm listening.",
      "I'm here whenever you're ready to talk."
    ],
    // Short answers to the question the companion just asked.
    echo: {
      positive: ["Glad to hear it! What's making it a good one?", "Nice! Tell me what's behind the good mood."],
      negative: ["I'm sorry it's been like that. Want to tell me about it?", "That's rough. I'm here. Want to talk it through?"],
      other: ["\"{0}\", huh? Tell me more about that.", "{^0}... I'd like to hear more about that.", "Okay. And how do you feel about {0}?"],
      short: ["Go on. I'm listening.", "Tell me a little more about that?"],
      positiveWords: ['good', 'great', 'fine', 'happy', 'nice', 'awesome', 'cool', 'fun', 'love', 'yep', 'yes', 'sure', 'okay', 'ok'],
      negativeWords: ['bad', 'awful', 'terrible', 'sad', 'angry', 'tired', 'no', 'not', 'meh', 'horrible', 'worse']
    },
    nudge: [
      "You've said that a few times now. Did I lose you? What's really on your mind?",
      "Still with me? Tell me what's really going on."
    ],

    timeLabel,
    dateLabel,

    // Persona voices. Lead-ins and sign-offs are occasional: [line, chance].
    voices: {
      companion: { id: 'companion', name: 'Haru', lead: [], tail: [] },
      cheerful: { id: 'cheerful', name: 'Haru', lead: [['Yay!', 0.2], ['Ooh!', 0.14]], tail: [['So exciting!', 0.07], ['I love this!', 0.05]] },
      tsundere: { id: 'tsundere', name: 'Haru', lead: [['Hmph.', 0.26], ['W-what?', 0.06]], tail: [["It's not like I care or anything.", 0.1], ['...Shut up.', 0.06]] },
      study: { id: 'study', name: 'Haru', lead: [["Okay, let's break this down.", 0.16]], tail: [['Does that make sense?', 0.18]] },
      // The plain assistant speaks in at most two plain sentences, with no lead-ins or sign-offs.
      assistant: { id: 'assistant', name: 'Assistant', firstSentence: true, maxSentences: 2 }
    }
  };

  root.LocalDialog.registerPack('en', ENGLISH);
  if (typeof module !== 'undefined' && module.exports) module.exports = ENGLISH;
})(typeof window !== 'undefined' ? window : globalThis);
