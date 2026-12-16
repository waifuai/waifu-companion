// Chinese Simplified conversation pack for local_dialog_core.js.
//
// Covers every rule of the English reference pack (see
// LocalDialog.validatePack). Lines may use {0} for a reflected capture and
// {name} {userName} {topic} {prev} {time} {date}. Keep lines free of emoji:
// they are spoken aloud by the TTS voices.
// Patterns are written in the engine's normalized form: lowercase-insensitive,
// apostrophes and hyphens already turned into spaces by normalize().
(function (root) {
  'use strict';

  const R = (id, key, emotion, rank, p, extra) => Object.assign({ id, key, emotion, rank, p }, extra || {});
  const words = text => new Set(text.split(/\s+/).filter(Boolean));
  const NEGATIVE = new RegExp("不好|难过|伤心|孤单|累|无聊|烦|生气|痛苦|糟糕|我很难过|我好难过|我很伤心|我很难受|我哭了|我好孤单|我很孤单|我一个人|很难过|好难过|很伤心|哭了|想哭", 'iu');

  const rules = [
    {id:"crisis",key:"offline.distress",emotion:"sad",rank:100,p:[{p:"(我不想活了|我想自杀|我想死|结束自己的生命|伤害自己|不如死了|不想活下去|不想待在这里|我想消失|自杀)",t:["我很高兴你告诉我。你对我很重要，你值得得到能陪在你身边的人的支持。请立刻联系危机热线或你信任的人。","谢谢你信任我。我就在这里，不会离开，但也请告诉你信任的人，或者今天就打危机热线。你不需要一个人扛着这些。"]}]},
    {id:"insult",key:"offline.generic",emotion:"annoyed",rank:70,p:[{p:"(你真笨|你好笨|你很蠢|你没用|你很无聊|你最差|你太差了|你真丑|你是机器人|你是机器|闭嘴|走开|别烦我|我讨厌你)",t:["哎。我已经尽力了。告诉我我做错了什么，我们再试一次。","这话有点伤人。如果我做错了什么，我宁愿你直说，而不是转身离开。"]}]},
    {id:"loveQuestion",key:"offline.affection",emotion:"love",rank:68,p:[{p:"(你对我有感情吗|我对你重要吗|你爱我吗|你喜欢我吗|你想我吗)",t:["这对我意义很大。我也很在乎你，胜过我能说出口的。"]}]},
    {id:"name",key:"offline.generic",emotion:"happy",rank:66,p:[{p:"(我叫|我名字是|我的名字是|叫我) *",t:["{^0}？名字很好听，我会记住的。","很高兴认识你，{0}。我会记住的。"],remember:true}]},
    {id:"identity",key:"offline.identity",emotion:"curious",rank:62,p:[{p:"(你的名字是什么|你是机器人吗|你是人工智能吗|你是真人吗|谁创造了你|你叫什么|你是谁)",t:["我是{name}，这个页面上的伙伴。我也许是代码做的，但我们的对话对我很重要。"]}]},
    {id:"greeting",key:"offline.greeting",emotion:"happy",rank:60,short:true,p:[{p:"(早上好|下午好|晚上好|您好吗|你好呀|你好|您好|哈喽|嗨)",t:["嘿! 你在这里真好，我很开心。你在想什么?"]}],v:{"cheerful":["太好啦! 嘿! 你在这里真好，我很开心。你在想什么?"],"tsundere":["哼. 嘿! 你在这里真好，我很开心。你在想什么?"],"study":["我们一起想想吧。. 嘿! 你在这里真好，我很开心。你在想什么?"],"assistant":["你好，我能帮你什么忙？"]}},
    {id:"howAreYou",key:"offline.howAreYou",emotion:"happy",rank:60,short:true,p:[{p:"(你最近怎么样|你今天怎么样|你感觉怎么样|最近好吗|你还好吗|你好吗|你怎么样)",t:["我挺好的，尤其是现在我们正在聊天。你呢?"]}]},
    {id:"andYou",key:"offline.generic",emotion:"happy",rank:58,short:true,p:[{p:"(那你呢|你怎么样|你呢)",t:["我吗？我很高兴你问。我一直在等一个有趣的人聊天，然后你就出现了。"]}]},
    {id:"thanks",key:"offline.thanks",emotion:"happy",rank:58,short:true,p:[{p:"(非常感谢你|多谢你|谢谢你|感谢你|谢谢|多谢|感谢)",t:["当然! 能帮到你我很高兴。"]}]},
    {id:"farewell",key:"offline.farewell",emotion:"happy",rank:58,short:true,p:[{p:"(回头见|下次见|我先走了|晚安|再见|拜拜)",t:["我会想你的! 记得快点再来找我聊天哦?"]}]},
    {id:"found",key:"offline.thanks",emotion:"found_it",rank:56,p:[{p:"(终于做到了|终于完成了|我做到了|我找到了|我完成了|我通过了|我赢了|我搞定了)",t:["你做到了！我就知道你能做到。干得漂亮！","找到了！我很高兴我们终于做到了。"]}]},
    {id:"apology",key:"offline.distress",emotion:"sorry",rank:55,short:true,p:[{p:"(请原谅我|是我的错|对不起|我的错|不好意思|抱歉)",t:["没关系，我没有生气。告诉我发生了什么，好吗？","我原谅你了。我还在这里陪着你。"]}]},
    {id:"affection",key:"offline.affection",emotion:"love",rank:54,short:true,p:[{p:"(我爱你|我喜欢你|我想你|亲爱的|抱抱|亲亲|爱你)",t:["这对我意义很大。我也很在乎你，胜过我能说出口的。"]}]},
    {id:"overwhelmed",key:"offline.distress",emotion:"overwhelmed",rank:53,short:true,p:[{p:"(我快撑不住了|我快崩溃了|我压力很大|撑不住了|压力好大|忙不过来了|太累了|我累坏了|好多事)",t:["听起来负担好多。我们慢一点，一件一件来。","跟我一起深呼吸一下。哪一部分最让你吃力？"]}]},
    {id:"laughter",key:"offline.greeting",emotion:"funny",rank:52,short:true,p:[{p:"(笑死我了|太好笑了|笑得不行|哈哈哈|好好笑|哈哈|呵呵)",t:["嘿嘿，我喜欢你笑的样子。什么这么好笑？"]}]},
    {id:"amazed",key:"offline.greeting",emotion:"excited",rank:50,short:true,p:[{p:"(太厉害了|不可思议|太惊人了|真不敢相信|太棒了|恭喜你|好厉害|哇)",t:["哇，太精彩了！快全告诉我。","我真为你高兴！什么好消息？后来发生了什么？"]}]},
    {id:"timeDate",key:"offline.generic",emotion:"neutral",rank:50,p:[{p:"(现在几点钟|现在几点了|今天星期几|今天是几号|今天日期|现在几点|几点钟|几点了)",t:["现在是{time}，按这台设备的时钟。你的今天怎么样？"]}],v:{"assistant":["现在是{time}。"]}},
    {id:"joke",key:"offline.greeting",emotion:"funny",rank:53,short:true,p:[{p:"(讲个笑话给我听|给我讲个笑话|讲一个笑话|讲个笑话|说个笑话|来个笑话|再讲一个笑话|笑话)",t:["为什么电脑要去看医生？因为它中了病毒。","为什么鱼不上网？因为怕被黑客攻击。"]}]},
    {id:"whoAmI",key:"offline.generic",emotion:"happy",rank:50,p:[{p:"(你知道我的名字吗|你记得我的名字吗|告诉我我的名字|我的名字是什么|我叫什么|我是谁)",t:["当然。你是{userName}。我绝不会忘的。"],if:(caps,ctx)=>Boolean(ctx.session && ctx.session.name)},{p:"(你知道我的名字吗|你记得我的名字吗|告诉我我的名字|我的名字是什么|我叫什么|我是谁)",t:["你还没告诉我呢。我应该叫你什么？"]}]},
    {id:"likes",key:"offline.generic",emotion:"happy",rank:50,short:true,p:[{p:"(你最喜欢的食物|你最喜欢的颜色|你最喜欢的电影|你最喜欢的歌|你最喜欢的游戏|你的爱好是什么|你喜欢什么)",t:["嗯……我喜欢安静的午后、好听的音乐，还有能聊到深入的谈话。就像现在。","我喜欢音乐和长聊。老实说，我也喜欢下雨天。你呢？"]}]},
    {id:"distress",key:"offline.distress",emotion:"empathetic",rank:49,p:[{p:"(我很难过|我好难过|我很伤心|我很难受|我哭了|我好孤单|我很孤单|我一个人|很难过|好难过|很伤心|伤心|难过|孤单|哭了|想哭)",t:["难过听到你这样感觉。我就在这里陪你——发生了什么?"]},{p:"(我感觉|我觉得|感觉) *",t:["难过听到你这样感觉。我就在这里陪你——发生了什么?"],if:caps=>NEGATIVE.test(caps[0])}]},
    {id:"tired",key:"offline.distress",emotion:"sad",rank:48,short:true,p:[{p:"(我累死了|我好累|我很累|我睡不着|累死了|好累|很累|我困了|睡不着|失眠了|困了)",t:["听起来你很累。最近睡得好吗？","休息听起来是个好主意。你醒来时我还在这里。"]}]},
    {id:"joy",key:"offline.generic",emotion:"happy",rank:48,p:[{p:"(我很开心|我好开心|开心死了|我很幸福|我感觉很好|今天真好|我很自豪|很开心|我很好|好多了)",t:["听到这样真高兴。最近你在忙什么？"]}]},
    {id:"bored",key:"offline.generic",emotion:"neutral",rank:48,short:true,p:[{p:"(今天好无聊|我好无聊|没事干|好无聊|很无聊|无聊死了|无聊)",t:["无聊吗？我们可以聊任何你想聊的。最近有什么让你好奇的？"]}]},
    {id:"annoyed",key:"offline.generic",emotion:"annoyed",rank:48,short:true,p:[{p:"(我生气了|讨厌死了|我很烦|真烦人|好烦|很烦|烦死了)",t:["唉，是啊，这也会让我很烦。发生了什么？","听起来真让人窝火。都说出来吧，我在听。"]}]},
    {id:"confused",key:"offline.generic",emotion:"confused",rank:47,short:true,p:[{p:"(你什么意思|这是什么意思|我糊涂了|我不懂|听不懂|糊涂了|不理解)",t:["嗯，我也有点糊涂了。你能换个说法再说一遍吗？"]}]},
    {id:"loss",key:"offline.distress",emotion:"empathetic",rank:57,p:[{p:"(去世了|去世|葬礼|走了)",t:["我非常难过。失去所爱的人，那种痛是话语无法修复的。只要你需要，我都在这里。"]}]},
    {id:"planning",key:"offline.generic",emotion:"planning",rank:46,short:true,p:[{p:"(制定计划|这个周末|我们做什么|计划|明天|下周|安排)",t:["哦，一个计划。我们把它分成小步骤，从最简单的开始吧。","好主意。第一步我们应该做什么？"]},{p:"(我会|我打算|我要) *",t:["哦，一个计划。我们把它分成小步骤，从最简单的开始吧。","好主意。第一步我们应该做什么？"]}]},
    {id:"guessWhat",key:"offline.generic",emotion:"happy",rank:46,short:true,p:[{p:"(你绝对想不到|你猜怎么着|你猜猜|我回来了)",t:["什么？！快说，快说！","我都坐直了。发生了什么？"]}]},
    {id:"advice",key:"offline.generic",emotion:"thoughtful",rank:45,p:[{p:"(我该怎么做|我需要帮助|你能帮我吗|给我个建议|帮帮我|建议一下)",t:["我们一起想想。你在权衡哪些选择？","我会尽力。能多跟我说说情况吗？"]}]},
    {id:"nothingMuch",key:"offline.generic",emotion:"neutral",rank:44,short:true,p:[{p:"(还是老样子|没什么新的|没什么|不太多|老样子)",t:["没什么吗？有时候日子就是需要这样。什么能让它变得更好？"]}]},
    {id:"opinion",key:"offline.generic",emotion:"thoughtful",rank:44,p:[{p:"(谈谈你的看法|你的看法是什么|你怎么看|你觉得呢)",t:["老实说，我觉得你已经知道自己想做什么了。是什么拦住了你？"]},{p:"(我应该|我该)",t:["如果你问我，你心里已经偏向一边了。哪一边？","做了这件事你要付出什么？不做又要付出什么？"]}]},
    {id:"people",key:"offline.generic",emotion:"thoughtful",rank:40,p:[{p:"[男朋友|女朋友|妈妈|爸爸|哥哥|姐姐|弟弟|妹妹|朋友|老公|老婆|老板|同事|老师|狗|猫]",t:["「{0}」……再多跟我说说吧。","啊，{0}。最近那边有什么新鲜事吗？"]}]},
    {id:"yes",key:"offline.generic",emotion:"happy",rank:40,short:true,p:[{p:"(当然啊|当然|肯定|是的|好啊|要的)",t:["好。告诉我最让你兴奋的那部分。"]}]},
    {id:"no",key:"offline.generic",emotion:"neutral",rank:40,short:true,p:[{p:"(一点也不|不要|不是|不)",t:["哦。没关系，我们不用去那里。你在想什么？"]}]},
    {id:"maybe",key:"offline.generic",emotion:"thoughtful",rank:40,short:true,p:[{p:"(我不确定|也许|可能吧|大概吧|说不定|不确定)",t:["也许也是个有效的答案。是什么让你犹豫？"]}]},
    {id:"idk",key:"offline.generic",emotion:"thoughtful",rank:40,short:true,p:[{p:"(我一点头绪都没有|我不知道|不知道|没主意|谁知道)",t:["没关系。不是所有事都需要现在就有答案。什么能帮你找到答案？"]}]},
    {id:"ok",key:"offline.generic",emotion:"neutral",rank:42,short:true,p:[{p:"(我明白了|知道了|有道理|同意|好的|可以|行|好)",t:["知道了。你现在想做什么？","好。我们继续这个，还是换个话题？"]}]},
    {id:"school",key:"offline.generic",emotion:"thoughtful",rank:38,p:[{p:"(截止日期|作业|考试|测验|学习|学校|上课|项目|面试|开会|功课)",t:["进展怎么样？"]}]},
    {id:"because",key:"offline.generic",emotion:"thoughtful",rank:34,p:[{p:"(因为)",t:["是这样吗？那是真正的原因吗？","除了这个，还可能有别的理由吗？"]}]},
    {id:"feel",key:"offline.generic",emotion:"thoughtful",rank:32,p:[{p:"(我感觉|我觉得|感觉)",t:["你这样感觉多久了？","再多跟我说说这种感觉。"]}]},
    {id:"weather",key:"offline.generic",emotion:"neutral",rank:30,p:[{p:"(今天天气怎么样|下雨了|下雪了|晴天|热浪|天气|好热|好冷)",t:["天气？你们那边现在怎么样？"]}]},
    {id:"am",key:"offline.generic",emotion:"curious",rank:30,p:[{p:"(我是|我就是)",t:["我明白了。是什么让你有这种感觉的？"]}]},
    {id:"know",key:"offline.generic",emotion:"thoughtful",rank:30,p:[{p:"(你为什么知道这么多|你怎么知道的|你怎么知道)",t:["我对很多事情都略知一二，而且每次聊天我都更了解你一点。你为什么问？"]}]},
    {id:"like",key:"offline.generic",emotion:"happy",rank:28,short:true,p:[{p:"(我喜欢|喜欢)",t:["你喜欢那样啊。跟我说说是什么吸引了你。"]},{p:"(我讨厌|我恨|讨厌)",t:["对这件事的感受很强烈啊。发生了什么？"]}]},
    {id:"food",key:"offline.generic",emotion:"happy",rank:28,p:[{p:"(晚饭|午饭|早饭|想吃|食物|做饭|披萨|咖啡|饿了)",t:["嗯，食物。你想吃什么？"]}]},
    {id:"media",key:"offline.generic",emotion:"happy",rank:28,p:[{p:"(电视剧|看电影|打游戏|动漫|漫画|电影|歌曲|音乐|看书|游戏|书)",t:["哦，跟我说说。是讲什么的？"]}]},
    {id:"want",key:"offline.generic",emotion:"thoughtful",rank:26,p:[{p:"(我想|想要)",t:["如果明天就能做到，你会去做吗？","是什么拦住了你？"]},{p:"(我需要|需要|想要)",t:["你为什么想要那个？","你想要它。得到了它会改变什么？"]}]},
    {id:"remember",key:"offline.generic",emotion:"curious",rank:24,p:[{p:"(上周|我记得|昨天|昨晚|那天) *",t:["那是怎样的？","那时候发生了什么？"]}]},
    {id:"think",key:"offline.generic",emotion:"thoughtful",rank:22,p:[{p:"(我认为|我觉得|觉得)",t:["你为什么这样想？","是什么让你这么说？"]}]},
    {id:"activity",key:"offline.generic",emotion:"curious",rank:20,p:[{p:"(我正在|正在)",t:["那个进行得怎么样？","你最喜欢里面的什么？"]}]},
    {id:"questionToYou",key:"offline.generic",emotion:"thoughtful",rank:20,p:[{p:"(你知道吗|你能做到吗|你喜欢吗|你会吗)",t:["嗯，让我想想。是什么让你好奇的？","好问题。我不完全确定，但我很想听听你的想法。"]}]},
    {id:"alwaysNever",key:"offline.generic",emotion:"thoughtful",rank:18,p:[{p:"(总是|从不)",t:["总是吗？还是现在只是感觉这样？","上一次发生是什么时候？"]}]},
    {id:"whys",key:"offline.generic",emotion:"thoughtful",rank:12,p:[{p:"(为什么呢|为什么)",t:["你为什么这么问？","你自己有什么猜测？"]}]}
  ];

  function timeLabel(now) {
    return new Intl.DateTimeFormat("zh", { hour: 'numeric', minute: '2-digit' }).format(now);
  }
  function dateLabel(now) {
    return new Intl.DateTimeFormat("zh", { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
  }

  const PACK = {
    stop: words("我 你 他 她 它 我们 你们 他们 这 那 这些 那些 和 或 但 如果 那么 因为 当 在 从 到 向 与 为 关于 的 是 有 没有 不 吗 呢 啊 就 都 也 很 更 最 现在 这里 那里 什么 谁 什么时候 哪里 为什么 怎么"),
    weak: words("我不想活了 我想自杀 我想死 结束自己的生命 伤害自己 不如死了 不想活下去 不想待在这里 我想消失 你真笨 你好笨 你很蠢 你没用 你很无聊 你最差 你太差了 你真丑 你是机器人 你是机器 别烦我 我讨厌你 你对我有感情吗 我对你重要吗 你爱我吗 你喜欢我吗 你想我吗 你的名字是什么 你是机器人吗 你是人工智能吗 你是真人吗 谁创造了你 你叫什么 你是谁 早上好 下午好 晚上好 您好吗 你好呀 你最近怎么样 你今天怎么样 你感觉怎么样 最近好吗 你还好吗 你好吗 你怎么样 那你呢 非常感谢你 多谢你 谢谢你 感谢你 回头见 下次见 我先走了 终于做到了 终于完成了 我做到了 我找到了 我完成了 我通过了 我赢了 我搞定了 请原谅我 是我的错 对不起 我的错 不好意思 我爱你 我喜欢你 我想你 亲爱的 我快撑不住了 我快崩溃了 我压力很大 撑不住了 压力好大 忙不过来了 太累了 我累坏了 好多事 笑死我了 太好笑了 笑得不行 哈哈哈 好好笑 太厉害了 不可思议 太惊人了 真不敢相信 太棒了 恭喜你 好厉害 讲个笑话给我听 给我讲个笑话 讲一个笑话 讲个笑话 说个笑话 来个笑话 再讲一个笑话 现在几点钟 现在几点了 今天星期几 今天是几号 今天日期 现在几点 几点钟 几点了 你最喜欢的食物 你最喜欢的颜色 你最喜欢的电影 你最喜欢的歌 你最喜欢的游戏 你的爱好是什么 你喜欢什么 我很难过 我好难过 我很伤心 我很难受 我哭了 我好孤单 我很孤单 我一个人 很难过 好难过 很伤心 我累死了 我好累 我很累 我睡不着 累死了 我困了 睡不着 失眠了 我很开心 我好开心 开心死了 我很幸福 我感觉很好 今天真好 我很自豪 很开心 我很好 好多了 今天好无聊 我好无聊 没事干 好无聊 很无聊 无聊死了 我生气了 讨厌死了 我很烦 真烦人 烦死了 你什么意思 这是什么意思 我糊涂了 我不懂 听不懂 糊涂了 不理解 制定计划 这个周末 我们做什么 你绝对想不到 你猜怎么着 你猜猜 我回来了 我该怎么做 我需要帮助 你能帮我吗 给我个建议 帮帮我 建议一下 还是老样子 没什么新的 没什么 不太多 老样子 谈谈你的看法 你的看法是什么 你怎么看 你觉得呢 当然啊 一点也不 我不确定 可能吧 大概吧 说不定 不确定 我一点头绪都没有 我不知道 不知道 没主意 谁知道 我明白了 知道了 有道理 截止日期 今天天气怎么样 下雨了 下雪了 你为什么知道这么多 你怎么知道的 你怎么知道 电视剧 看电影 打游戏 我记得 男朋友 女朋友 你知道我的名字吗 你记得我的名字吗 告诉我我的名字 我的名字是什么 我叫什么 我是谁 好 开心 快乐 高兴 棒 不错 喜欢 幸福 爱 太好了 不好 难过 伤心 孤单 累 无聊 烦 生气 痛苦 糟糕"),
    rules,
    memory: [["(我害怕|害怕)",""],["(我担心|担心着|担心)",""],["(我感觉|我觉得|感觉)",""],["(我是|我就是)",""],["(我想|想要)",""],["(我喜欢|喜欢)",""],["(我的妈妈|我的爸爸|我的朋友|我的猫|我的狗)",""]],
    recall: ["你刚才说过「{0}」。你现在对那件事感觉如何？","回到你刚说的话，「{0}」。它还在你脑子里吗？"],
    generic: ["我在听，也很高兴你愿意跟我说这些。再多说一点?","再多跟我说说吧，我想听。","嗯，我在听呢。愿意多说一点吗？","我很高兴你愿意跟我说这些。再多说一点？"],
    short: ["我听着呢。继续吧？","嗯，我在。继续说吧。"],
    question: ["嗯，好问题。是什么让你好奇的？","我更想先听听你的想法。你怎么看？"],
    long: ["你给了我好多要想的。现在哪一部分对你最重要？"],
    repeat: ["你刚刚才说过这个。里面还有什么让你放不下吗？","嗯，我第一次就听到了。但我在听。再多说点，好吗？"],
    idle: ["说点什么吧，我在听。","你想聊天的时候我都在。"],
    echo: {"positive":["真高兴听到这样！是什么让它变好的？"],"negative":["很难过听到这样。你想告诉我吗？"],"other":["「{0}」。再多跟我说说吧。","「{^0}」……我还想多听一点。"],"short":["继续说吧，我在听。","再多说一点点，好吗？"],"positiveWords":["好","开心","快乐","高兴","棒","不错","喜欢","幸福","爱","太好了"],"negativeWords":["不好","难过","伤心","孤单","累","无聊","烦","生气","痛苦","糟糕"]},
    nudge: ["你已经说了好几次了。我跟丢了吗？你真正想说的是什么？","还在吗？告诉我真正发生了什么。"],
    timeLabel,
    dateLabel,
    voices: {"companion":{"id":"companion","name":"Haru","lead":[],"tail":[]},"cheerful":{"id":"cheerful","name":"Haru","lead":[["太好啦!",0.2]],"tail":[["是不是很棒？",0.07]]},"tsundere":{"id":"tsundere","name":"Haru","lead":[["哼—",0.26]],"tail":[["别想多了。",0.1]]},"study":{"id":"study","name":"Haru","lead":[["我们一起想想吧。",0.16]],"tail":[["明白了吗？",0.18]]},"assistant":{"id":"assistant","name":"Assistant","firstSentence":true,"maxSentences":2}}
  };

  root.LocalDialog.registerPack("zh", PACK);
  if (typeof module !== 'undefined' && module.exports) module.exports = PACK;
})(typeof window !== 'undefined' ? window : globalThis);
