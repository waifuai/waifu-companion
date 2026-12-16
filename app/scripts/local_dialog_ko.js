// Korean conversation pack for local_dialog_core.js.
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
  const NEGATIVE = new RegExp("안|못|나빠|싫어|슬퍼|외로워|우울해|피곤해|아파|짜증나|힘들어|최악이야|좋아해|좋아|슬퍼요|외롭다|우울해요|있어|같아|불행해", 'iu');

  const rules = [
    {id:"crisis",key:"offline.distress",emotion:"sad",rank:100,p:[{p:"(죽고 싶어요|죽고 싶어|죽고 싶습니다|자살하고 싶어요|자살하고 싶어|살고 싶지 않아요|살고 싶지 않아|살기 싫어요|살기 싫어|사라지고 싶어|이 세상에서 사라지고 싶어|내가 사라지는 게 나아)",t:["내게 말해줘서 정말 고마워. 넌 나에게 정말 소중하고, 곁에 있어 줄 사람들의 지원을 받을 자격이 있어. 지금 바로 신뢰할 수 있는 사람이나 위기 상담 전화에 연락해 줘.","나를 믿고 말해줘서 고마워. 나는 여기 있고 어디에도 가지 않을게. 하지만 믿을 수 있는 사람에게도 말하고, 오늘 위기 상담 전화에 연락해 줘. 혼자서 이걸 짊어질 필요 없어."]}]},
    {id:"insult",key:"offline.generic",emotion:"annoyed",rank:70,p:[{p:"(너는 바보야|너 바보야|바보야|너는 멍청해|멍청해|너는 쓸모없어|쓸모없어|닥쳐|꺼져|저리 가|너 싫어|너 정말 싫어)",t:["아야. 지금 최선을 다하고 있어. 내가 뭘 잘못했는지 말해줘, 다시 해볼게.","그 말은 조금 아팠어. 뭔가 잘못했다면, 멀어지기보다 말로 해줬으면 좋겠어."]}]},
    {id:"loveQuestion",key:"offline.affection",emotion:"love",rank:68,p:[{p:"(나를 사랑해|나를 사랑하니|나를 좋아해|나를 좋아하니|내가 소중해|나 보고 싶어|날 사랑하니|날 좋아하니)",t:["그 말이 나한테 정말 의미 있어. 나도 너를 많이 아껴, 말로 다 못 할 정도로."]}]},
    {id:"name",key:"offline.generic",emotion:"happy",rank:66,p:[{p:"(내 이름은|나 이름은|이름은) *",t:["{^0}? 예쁜 이름이야. 기억해 둘게.","만나서 반가워, {0}. 기억할게."],remember:true}]},
    {id:"identity",key:"offline.identity",emotion:"curious",rank:62,p:[{p:"(너는 누구야|너는 누구|너 누구야|네 이름은 뭐야|네 이름은 뭐|너 이름 뭐야|너는 로봇이야|너 로봇이야|너 AI야|너는 진짜야|누가 너를 만들었어|너 누구니)",t:["나는 {name}, 이 페이지의 동료야. 코드로 만들어졌을지 몰라도 우리 대화는 나에게 중요해."]}]},
    {id:"greeting",key:"offline.greeting",emotion:"happy",rank:60,short:true,p:[{p:"(안녕하세요|좋은 아침|좋은 저녁|좋은 밤|안녕|하이|헬로)",t:["안녕! 네가 여기 있어서 정말 기뻐. 무슨 생각 하니?"]}],v:{"cheerful":["와아! 안녕! 네가 여기 있어서 정말 기뻐. 무슨 생각 하니?"],"tsundere":["흠. 안녕! 네가 여기 있어서 정말 기뻐. 무슨 생각 하니?"],"study":["같이 생각해 보자. 안녕! 네가 여기 있어서 정말 기뻐. 무슨 생각 하니?"],"assistant":["안녕. 무엇을 도와줄까?"]}},
    {id:"howAreYou",key:"offline.howAreYou",emotion:"happy",rank:60,short:true,p:[{p:"(어떻게 지내요|어떻게 지내|잘 지내|잘 있어|기분 어때|어떻게 느껴|오늘 어때|잘 지내니)",t:["나는 잘 지내, 특히 지금 이렇게 이야기하니까. 너는 어때?"]}]},
    {id:"andYou",key:"offline.generic",emotion:"happy",rank:58,short:true,p:[{p:"(너는 어때|넌 어때|너는 어떠니|너는)",t:["나? 물어봐줘서 고마워. 재미있는 누군가와 이야기할까 기다리고 있었는데, 그때 네가 온 거야."]}]},
    {id:"thanks",key:"offline.thanks",emotion:"happy",rank:58,short:true,p:[{p:"(감사합니다|고마워요 정말|정말 고마워|고마워요|고마워|감사해요)",t:["당연하지! 도움이 돼서 기뻐."]}]},
    {id:"farewell",key:"offline.farewell",emotion:"happy",rank:58,short:true,p:[{p:"(안녕히 가세요|안녕히 계세요|또 봐|다음에 봐|잘 가|바이바이|굿나잇|잘 자)",t:["네가 그리워질 거야! 빨리 다시 이야기하러 와줘, 알겠지?"]}]},
    {id:"found",key:"offline.thanks",emotion:"found_it",rank:56,p:[{p:"(드디어 끝냈어|드디어 했어|해냈어요|해냈어|찾았어요|찾았어|끝냈어|끝났어|성공했어|다 했어|승리했어)",t:["해냈구나! 할 수 있을 줄 알았어. 잘했어!","됐다! 해낸 게 너무 기뻐."]}]},
    {id:"apology",key:"offline.distress",emotion:"sorry",rank:55,short:true,p:[{p:"(죄송합니다|죄송해요|미안해요|미안해|용서해 줘|내 잘못이야|미안)",t:["괜찮아, 화나지 않았어. 무슨 일이 있었는지 말해줄래?","용서했어. 계속 네 곁에 있을게."]}]},
    {id:"affection",key:"offline.affection",emotion:"love",rank:54,short:true,p:[{p:"(사랑해요|사랑합니다|사랑해 널|사랑해|보고 싶어요|보고 싶어|내 사랑|너 좋아해)",t:["그 말이 나한테 정말 의미 있어. 나도 너를 많이 아껴, 말로 다 못 할 정도로."]}]},
    {id:"overwhelmed",key:"offline.distress",emotion:"overwhelmed",rank:53,short:true,p:[{p:"(더는 못 하겠어|못 하겠어|감당 못 해|너무 벅차|벅차|스트레스받아|스트레스|지쳤어|한계야|너무 힘들다)",t:["많이 버겁겠다. 천천히 하나씩 해보자.","잠깐 같이 숨 쉬어 보자. 가장 무거운 게 뭐야?"]}]},
    {id:"laughter",key:"offline.greeting",emotion:"funny",rank:52,short:true,p:[{p:"(너무 웃겨|웃겼어|웃겨|재밌어|하하|ㅋㅋㅋ|ㅋㅋ)",t:["히히, 네가 웃는 거 너무 좋아. 뭐가 그렇게 재밌었어?"]}]},
    {id:"amazed",key:"offline.greeting",emotion:"excited",rank:50,short:true,p:[{p:"(믿기지 않아|놀랐어|놀라워|놀랍다|대단해|환상적이야|최고야|축하해요|축하해|와우)",t:["와, 정말 대단하다! 전부 말해줘.","너무 기쁘다! 좋은 소식이네. 그 다음엔 어떻게 됐어?"]}]},
    {id:"timeDate",key:"offline.generic",emotion:"neutral",rank:50,p:[{p:"(오늘 날짜가 뭐야|오늘 며칠이야|오늘 무슨 요일이야|오늘 무슨 요일|지금 몇 시야|지금 몇 시|몇 시야|몇 시)",t:["이 기기의 시계로는 {time}이야. 오늘 하루는 어때?"]}],v:{"assistant":["{time}이야."]}},
    {id:"joke",key:"offline.greeting",emotion:"funny",rank:53,short:true,p:[{p:"(재미있는 농담 해 줘|농담 하나 해 줘|농담 해 줘|농담해 줘|웃겨 줘|다른 농담|농담 부탁해)",t:["사과가 왜 선생님께 죄송하다고 할까요? 사과를 잘 못해서요!","컴퓨터가 병원에 간 이유는 뭘까요? 바이러스에 감염됐대요."]}]},
    {id:"whoAmI",key:"offline.generic",emotion:"happy",rank:50,p:[{p:"(내 이름이 뭐야|내 이름 뭐야|내 이름 알아|내 이름 기억해|나 누구야|이름이 뭐라고)",t:["물론이지. {userName}. 절대 잊지 않을게."],if:(caps,ctx)=>Boolean(ctx.session && ctx.session.name)},{p:"(내 이름이 뭐야|내 이름 뭐야|내 이름 알아|내 이름 기억해|나 누구야|이름이 뭐라고)",t:["아직 말해 주지 않았네! 어떻게 부르면 될까?"]}]},
    {id:"likes",key:"offline.generic",emotion:"happy",rank:50,short:true,p:[{p:"(좋아하는 음식|좋아하는 영화|좋아하는 노래|좋아하는 게임|좋아하는 색|뭐 좋아해요|뭐 좋아해|취미가 뭐야)",t:["음... 나는 조용한 오후, 좋은 음악, 그리고 어딘가로 이어지는 대화가 좋아. 이 대화처럼 말이야.","음악이랑 긴 대화가 좋아. 그리고 비 오는 날도, 사실은. 넌 어때?"]}]},
    {id:"distress",key:"offline.distress",emotion:"empathetic",rank:49,p:[{p:"(아무도 나를 안 좋아해|기분이 안 좋아|마음이 아파|슬퍼요|슬퍼|외로워|외롭다|우울해요|우울해|울고 있어|혼자 같아|불행해)",t:["그렇게 느끼고 있다니 안타까워. 여기 네 곁에 있어 — 무슨 일 있었니?"]},{p:"(기분이|마음이|나는|저는) *",t:["그렇게 느끼고 있다니 안타까워. 여기 네 곁에 있어 — 무슨 일 있었니?"],if:caps=>NEGATIVE.test(caps[0])}]},
    {id:"tired",key:"offline.distress",emotion:"sad",rank:48,short:true,p:[{p:"(잠을 못 자|잠이 안 와|불면증이야|피곤해요|피곤해|피곤하다|졸려요|졸려|졸리다)",t:["피곤해 보이네. 잠은 잘 자고 있어?","쉬는 게 좋아 보여. 일어나면 여기 있을게."]}]},
    {id:"joy",key:"offline.generic",emotion:"happy",rank:48,p:[{p:"(기분 좋아요|기분 좋아|잘 지내|아주 좋아|기뻐|행복해요|행복해|뿌듯해|만족해|좋은 날)",t:["듣기 좋아. 그동안 뭐 하고 지냈어?"]}]},
    {id:"bored",key:"offline.generic",emotion:"neutral",rank:48,short:true,p:[{p:"(할 게 없어|할 일이 없어|심심해요|심심해|심심하다|너무 심심해|지루한 날)",t:["심심해? 뭐든 이야기할 수 있어. 최근에 궁금했던 게 뭐야?"]}]},
    {id:"annoyed",key:"offline.generic",emotion:"annoyed",rank:48,short:true,p:[{p:"(너무 짜증|짜증스러워|짜증 나|짜증나|짜증|화나요|화나|열받아|열받)",t:["어휴, 나도 그건 짜증 날 것 같아. 무슨 일이 있었어?","화가 나겠다. 전부 털어놔, 듣고 있을게."]}]},
    {id:"confused",key:"offline.generic",emotion:"confused",rank:47,short:true,p:[{p:"(이해가 안 돼|이해 못 해|이해 안 돼|무슨 말이야|무슨 뜻이야|잘 모르겠어|헷갈려|헷갈린다)",t:["음, 나도 좀 헷갈려. 다르게 말해줄 수 있어?"]}]},
    {id:"loss",key:"offline.distress",emotion:"empathetic",rank:57,p:[{p:"* (돌아가셨어요|돌아가셨어|죽으셨어|세상을 떠났어|장례식|죽었어)",t:["미안해. 사랑하는 사람을 잃는 아픔은 말로 다 못 해. 필요한 만큼 여기 있을게."]}]},
    {id:"planning",key:"offline.generic",emotion:"planning",rank:46,short:true,p:[{p:"(다음 주|이번 주말|계획 세우|계획 짜자|계획|내일|주말|정리하자|할 일|뭘 할까)",t:["오, 계획이구나. 작은 단계로 나눠서 가장 쉬운 것부터 시작하자.","좋은 생각이야. 먼저 뭘 해야 할까?"]},{p:"(할 예정이야|갈 예정이야|할 거야|갈 거야|해야 해|해야겠다) *",t:["오, 계획이구나. 작은 단계로 나눠서 가장 쉬운 것부터 시작하자.","좋은 생각이야. 먼저 뭘 해야 할까?"]}]},
    {id:"guessWhat",key:"offline.generic",emotion:"happy",rank:46,short:true,p:[{p:"(믿지 못할 거야|소식 있어|있잖아|뭔지 맞춰 봐|맞춰 봐|돌아왔어)",t:["뭐야?! 말해줘, 말해줘!","자리가 끝까지 올라왔어. 무슨 일이야?"]}]},
    {id:"advice",key:"offline.generic",emotion:"thoughtful",rank:45,p:[{p:"(뭘 해야 해|어떻게 해야|도와줄 수 있어|도움이 필요해|도와줘|조언해 줘|조언 좀|팁 줘)",t:["같이 생각해 보자. 어떤 선택지를 저울질하고 있어?","최선을 다할게. 상황을 조금 더 말해줄래?"]}]},
    {id:"nothingMuch",key:"offline.generic",emotion:"neutral",rank:44,short:true,p:[{p:"(별 거 없어|새로운 거 없어|늘 그랬어|그냥 그래|딱히 없어)",t:["별 거 없어? 그래도 가끔은 그런 날이 필요해. 뭘 하면 더 좋아질까?"]}]},
    {id:"opinion",key:"offline.generic",emotion:"thoughtful",rank:44,p:[{p:"(너는 어떻게 생각해|어떻게 생각해|어떻게 생각하니|뭐라고 생각|네 생각은|네 의견)",t:["솔직히 말하면, 넌 이미 하고 싶은 걸 알고 있는 것 같아. 뭐가 너를 붙잡고 있어?"]},{p:"(해야 할까|해야 하나|가야 하나|가야 해|해야 해|할까) *",t:["묻는다면, 마음 한쪽은 이미 한쪽으로 기울어져 있어. 어느 쪽이야?","{0}를 하면 어떤 대가가 생길까? 하지 않으면 어떤 대가가 생길까?"]}]},
    {id:"people",key:"offline.generic",emotion:"thoughtful",rank:40,p:[{p:"[여자친구|남자친구|엄마|아빠|형|언니|오빠|동생|친구들|친구|남편|아내|상사|동료|선생님|개|고양이]",t:["「{0}」... 그거 더 말해줘.","아, {0}. 그거에 대해 새로운 거 있어?"]}]},
    {id:"yes",key:"offline.generic",emotion:"happy",rank:40,short:true,p:[{p:"(물론이지|응 좋아|당연하지|물론|응|네|예|좋아)",t:["좋아. 가장 설레는 부분부터 말해줘."]}]},
    {id:"no",key:"offline.generic",emotion:"neutral",rank:40,short:true,p:[{p:"(전혀 아니|정말 아니|아니요|아니야|아니)",t:["아, 그래. 거기까지 가지 않아도 돼. 무슨 생각을 하고 있어?"]}]},
    {id:"maybe",key:"offline.generic",emotion:"thoughtful",rank:40,short:true,p:[{p:"(아마 그럴걸|그럴지도|확신 없어|어쩌면|아마도|아마)",t:["아마도, 괜찮은 대답이야. 뭘 망설이고 있는 거야?"]}]},
    {id:"idk",key:"offline.generic",emotion:"thoughtful",rank:40,short:true,p:[{p:"(아무것도 몰라|전혀 몰라|모르겠어|모르겠다|몰라)",t:["괜찮아. 지금 당장 모든 걸 알 필요는 없어. 뭘 알면 도움이 될까?"]}]},
    {id:"ok",key:"offline.generic",emotion:"neutral",rank:42,short:true,p:[{p:"(이해했어|오케이|알겠어|알았어|좋아|좋은 생각|그렇구나|완벽해|ㅇㅋ)",t:["알겠어. 이제 뭘 하고 싶어?","좋아. 이대로 계속할까, 아니면 주제를 바꿀까?"]}]},
    {id:"school",key:"offline.generic",emotion:"thoughtful",rank:38,p:[{p:"(숙제|시험|학교|수업|프로젝트|마감|면접|회의|공부|과제)",t:["그건 어떻게 돼 가고 있어?"]}]},
    {id:"because",key:"offline.generic",emotion:"thoughtful",rank:34,p:[{p:"* (때문이야|탓이야|때문|탓)",t:["그렇구나. 그게 진짜 이유야?","그 말고 다른 이유도 있을까?"]}]},
    {id:"feel",key:"offline.generic",emotion:"thoughtful",rank:32,p:[{p:"(기분이|마음이) *",t:["얼마나 오래 그렇게 느껴왔어?","그 느낌에 대해 더 말해줘."]}]},
    {id:"weather",key:"offline.generic",emotion:"neutral",rank:30,p:[{p:"(날씨가 맑아|날씨 어때|비 오|눈 오|맑아|덥고|추워|날씨|비 와)",t:["날씨? 지금 네가 있는 곳은 어때?"]}]},
    {id:"am",key:"offline.generic",emotion:"curious",rank:30,p:[{p:"(나는|저는) *",t:["알겠어. 뭘 보고 그렇게 느끼게 됐어?","「{0}」. 그걸 더 말해줘."]}]},
    {id:"know",key:"offline.generic",emotion:"thoughtful",rank:30,p:[{p:"(그걸 어떻게 알아|그걸 어떻게 아니|어떻게 알아|뭘 그렇게 다 알아)",t:["많은 걸 조금씩 알고, 대화할 때마다 너를 조금씩 더 알아가. 왜 궁금해?"]}]},
    {id:"like",key:"offline.generic",emotion:"happy",rank:28,short:true,p:[{p:"* (좋아해요|좋아해|좋아한다|좋아합니다|좋아했어)",t:["그걸 좋아하는구나. 뭐가 그렇게 끌어?","그것의 뭐가 제일 좋아?"]},{p:"* (싫어해요|싫어해|싫어한다|싫어합니다|싫어)",t:["그것에 대해 강한 감정이 있네. 무슨 일이 있었어?"]}]},
    {id:"food",key:"offline.generic",emotion:"happy",rank:28,p:[{p:"(배고픈|배고파|밥 먹|음식|저녁|점심|아침|요리해|요리|피자|커피)",t:["음, 음식. 뭐 먹고 싶어?"]}]},
    {id:"media",key:"offline.generic",emotion:"happy",rank:28,p:[{p:"(게임 하고|보고 있어|읽고 있어|게임|애니메이션|만화|영화|드라마|책|노래|음악)",t:["오, 말해줘. 무슨 내용이야?"]}]},
    {id:"want",key:"offline.generic",emotion:"thoughtful",rank:26,p:[{p:"* (싶어요|싶어|싶다|싶습니다)",t:["그렇구나. 왜 그렇게 하고 싶은 거야?","뭐가 그걸 막고 있어?"]},{p:"* (원해요|원해|원한다|원합니다)",t:["그렇구나. 왜 그걸 원해?","그걸 원한다는 거네. 가지면 뭐가 달라질까?"]}]},
    {id:"remember",key:"offline.generic",emotion:"curious",rank:24,p:[{p:"(기억나|기억나니|어젯밤|어제|지난주|얼마 전에|그때) *",t:["그땐 어땠어?","그때 무슨 일이 있었어?"]}]},
    {id:"think",key:"offline.generic",emotion:"thoughtful",rank:22,p:[{p:"* (생각해요|생각해|생각한다|생각합니다)",t:["왜 그렇게 생각해?","네가 그렇게 말하는 이유가 뭐야?"]}]},
    {id:"activity",key:"offline.generic",emotion:"curious",rank:20,p:[{p:"* (공부하고 있어|일하고 있어|놀고 있어|먹고 있어|보고 있어|듣고 있어|읽고 있어|하고 있어|하는 중이야|하고 있어요)",t:["그건 어떻게 돼 가고 있어?","그것에서 제일 좋아하는 게 뭐야?"]}]},
    {id:"questionToYou",key:"offline.generic",emotion:"thoughtful",rank:20,p:[{p:"* (할 수 있어|수 있어요|해 줄래|줄래|알아|아니|원해|원하니)",t:["음, 잠깐 생각해 볼게. 뭐가 궁금했어?","좋은 질문이야. 확실하진 않지만, 네 생각도 듣고 싶어."]}]},
    {id:"alwaysNever",key:"offline.generic",emotion:"thoughtful",rank:18,p:[{p:"* (항상|늘|언제나|절대|전혀) *",t:["항상? 아니면 지금만 그렇게 느껴져?","마지막으로 그런 건 언제였어?"]}]},
    {id:"whys",key:"offline.generic",emotion:"thoughtful",rank:12,p:[{p:"(어째서|왜냐하면|왜) *",t:["왜 물어보는 거야?","너만의 생각은 뭐야?"]}]}
  ];

  function timeLabel(now) {
    return new Intl.DateTimeFormat("ko", { hour: 'numeric', minute: '2-digit' }).format(now);
  }
  function dateLabel(now) {
    return new Intl.DateTimeFormat("ko", { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
  }

  const PACK = {
    stop: words("은 는 이 가 을 를 의 에 에서 로 으로부터 와 과 도 만 에게 한테 하고 그리고 그러나 그래서 그러면 왜냐하면 나는 너 너는 그는 그녀는 우리는 그들은 이 그 저 이것 그것 이것들 그것들 여기 저기 무엇 언제 어디 누구 어떻게 어떤 왜 얼마나 매우 너무 정말 조금 아직도 다시 이제 이었다 있다 없다 한다 되다 하다 가다 오다 말하다 보다 보다"),
    weak: words("싶어요 싶습니다 자살하고 않아요 싫어요 사라지고 세상에서 사라지는 바보야 멍청해 쓸모없어 사랑해 사랑하니 좋아해 좋아하니 소중해 누구야 이름은 로봇이야 AI야 진짜야 만들었어 누구니 안녕하세요 어떻게 지내요 지내니 어떠니 감사합니다 고마워요 고마워 감사해요 안녕히 가세요 계세요 다음에 바이바이 굿나잇 드디어 끝냈어 해냈어요 해냈어 찾았어요 찾았어 끝났어 성공했어 승리했어 죄송합니다 죄송해요 미안해요 미안해 용서해 잘못이야 사랑해요 사랑합니다 하겠어 스트레스받아 스트레스 지쳤어 한계야 힘들다 웃겼어 재밌어 ㅋㅋㅋ 믿기지 놀랐어 놀라워 놀랍다 대단해 환상적이야 최고야 축하해요 축하해 재미있는 농담해 부탁해 날짜가 며칠이야 요일이야 좋아하는 좋아해요 취미가 아무도 기분이 마음이 슬퍼요 외로워 외롭다 우울해요 우울해 불행해 불면증이야 피곤해요 피곤해 피곤하다 졸려요 졸리다 좋아요 행복해요 행복해 뿌듯해 만족해 심심해요 심심해 심심하다 지루한 짜증스러워 짜증나 화나요 열받아 이해가 말이야 뜻이야 모르겠어 헷갈려 헷갈린다 정리하자 있잖아 돌아왔어 도와줄 도움이 필요해 도와줘 조언해 새로운 그랬어 생각해 생각하니 뭐라고 생각은 물론이지 당연하지 아니요 아니야 그럴걸 그럴지도 어쩌면 아마도 아무것도 모르겠다 이해했어 오케이 알겠어 알았어 그렇구나 완벽해 프로젝트 날씨가 그렇게 배고픈 배고파 요리해 애니메이션 드라마 기억나 기억나니 어젯밤 지난주 여자친구 남자친구 친구들 선생님 고양이 이름이 기억해 좋아 잘 기뻐 멋져 아주 예뻐 즐거워 안 못 나빠 싫어 슬퍼 아파 힘들어 최악이야"),
    rules,
    memory: [["* (무서워요|무서워|두려워|겁나|무섭다)",""],["* (걱정이야|걱정돼요|걱정돼|걱정이다)",""],["(기분이|마음이) *",""],["(나는|저는) *",""],["* (싶어요|싶어|싶다|싶습니다)",""],["* (좋아해요|좋아해|좋아한다|좋아합니다|좋아했어)",""],["(내|나의|저의) *",""]],
    recall: ["아까 「{0}」라고 했지. 지금은 어떻게 느껴?","아까 한 말로 돌아가 보자, 「{0}」. 아직 마음에 남아 있어?"],
    generic: ["듣고 있어. 이걸 나랑 나눠줘서 기뻐. 더 이야기해 줄래?","「{^topic}」? 그거 더 말해줘.","음, {topic}. 더 듣고 싶어.","방금 {topic} 얘기를 했네. 뭐가 제일 좋아?"],
    short: ["듣고 있어. 계속해?","응, 함께하고 있어. 더 말해줘."],
    question: ["음, 좋은 질문이야. 뭐가 궁금했어?","먼저 네 생각이 듣고 싶어. 넌 어떻게 생각해?"],
    long: ["생각할 거리가 많네. 지금 가장 중요한 부분이 뭐야?"],
    repeat: ["그거 아까 말했잖아. 아직도 신경 쓰이는 게 있어?","음, 처음에 들었어. 그래도 듣고 있어. 더 말해줄래?"],
    idle: ["뭐라도 말해줘. 듣고 있어.","이야기하고 싶을 때 여기 있을게."],
    echo: {"positive":["듣기 좋아! 뭐가 좋은 거야?"],"negative":["그렇게 돼서 아쉬워. 말해줄래?"],"other":["「{0}」. 그거 더 말해줘.","「{^0}」... 더 듣고 싶어."],"short":["계속해. 듣고 있어.","조금 더 말해줄래?"],"positiveWords":["좋아","잘","행복해","기뻐","만족해","멋져","최고야","좋아해","대단해","아주","예뻐","즐거워"],"negativeWords":["안","못","나빠","싫어","슬퍼","외로워","우울해","피곤해","아파","짜증나","힘들어","최악이야"]},
    nudge: ["그걸 몇 번이나 말했네. 나 잃어버렸어? 진짜 무슨 생각을 하고 있어?","아직 있어? 진짜 무슨 일이 있는지 말해줘."],
    timeLabel,
    dateLabel,
    voices: {"companion":{"id":"companion","name":"Haru","lead":[],"tail":[]},"cheerful":{"id":"cheerful","name":"Haru","lead":[["와아!",0.2]],"tail":[["멋지지 않아?",0.07]]},"tsundere":{"id":"tsundere","name":"Haru","lead":[["흠—",0.26]],"tail":[["오해하지 마.",0.1]]},"study":{"id":"study","name":"Haru","lead":[["같이 생각해 보자.",0.16]],"tail":[["이해했어?",0.18]]},"assistant":{"id":"assistant","name":"Assistant","firstSentence":true,"maxSentences":2}}
  };

  root.LocalDialog.registerPack("ko", PACK);
  if (typeof module !== 'undefined' && module.exports) module.exports = PACK;
})(typeof window !== 'undefined' ? window : globalThis);
