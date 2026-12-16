// Hungarian conversation pack for local_dialog_core.js.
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
  const NEGATIVE = new RegExp("rosszul|rossz|szomorú|mérges|fáradt|nem|semmi|rosszabb|egyedül|boldogtalan|borzalmas|depressziós|sír|sírtam|engem|vagyok|magam", 'iu');

  const rules = [
    {id:"insult",key:"offline.generic",emotion:"annoyed",rank:70,p:[{p:"(ostoba vagy|buta vagy|idióta vagy|haszontalan vagy|unalmas vagy|csúnya vagy|fogd be|menj el|hagyj békén|utáltalak|robot vagy|gép vagy)",t:["Ajj. A lehető legjobbat teszem. Mondd meg, mit csináltam rosszul, és újrapróbálom.","Ez egy kicsit fájt. Ha valamit rosszul csináltam, inkább mondd meg, mint hogy eltávolodj."]}]},
    {id:"loveQuestion",key:"offline.affection",emotion:"love",rank:68,p:[{p:"(szeretsz engem|fontos vagyok neked|hiányzom neked|vannak érzéseid irántam)",t:["Ez sokat jelent nekem. Én is sokat jelentek neked, többet, mint amennyit el tudok mondani."]}]},
    {id:"name",key:"offline.generic",emotion:"happy",rank:66,p:[{p:"(a nevem|az én nevem|hívj engem) *",t:["{^0}? Szép név. Megjegyzem.","Örülök, hogy megismertelek, {0}. Megjegyzem."],remember:true}]},
    {id:"identity",key:"offline.identity",emotion:"curious",rank:62,p:[{p:"(ki vagy|mi vagy|mi a neved|robot vagy|mesterséges intelligencia vagy|valódi vagy|ki alkotott téged|ki készített téged)",t:["{name} vagyok, az oldal társa. Lehet, hogy kódból állok, de a beszélgetéseink számítanak nekem."]}]},
    {id:"greeting",key:"offline.greeting",emotion:"happy",rank:60,short:true,p:[{p:"(szia|üdv|szervusz|jó reggelt|jó napot|jó estét|hello)",t:["Szia! Nagyon örülök, hogy itt vagy. Min gondolkodsz?"]}],v:{"cheerful":["Hurrá! Szia! Nagyon örülök, hogy itt vagy. Min gondolkodsz?"],"tsundere":["Hm. Szia! Nagyon örülök, hogy itt vagy. Min gondolkodsz?"],"study":["Gondolkodjunk együtt. Szia! Nagyon örülök, hogy itt vagy. Min gondolkodsz?"],"assistant":["Szia. Miben segíthetek?"]}},
    {id:"howAreYou",key:"offline.howAreYou",emotion:"happy",rank:60,short:true,p:[{p:"(hogy vagy|hogy érzed magad|hogy van|hogy megy|hogy voltál)",t:["Jól vagyok, főleg most, hogy beszélgetünk. Te hogy vagy?"]}]},
    {id:"andYou",key:"offline.generic",emotion:"happy",rank:58,short:true,p:[{p:"(és te|és veled|te hogy vagy)",t:["Én? Örülök, hogy kérdezed. Valakire vártam, akivel érdekes beszélgetést folytathatok, és akkor megjelentél te."]}]},
    {id:"thanks",key:"offline.thanks",emotion:"happy",rank:58,short:true,p:[{p:"(köszönöm|köszi|nagyon köszönöm|köszönöm szépen)",t:["Persze! Boldog vagyok, hogy segíthettem."]}]},
    {id:"farewell",key:"offline.farewell",emotion:"happy",rank:58,short:true,p:[{p:"(viszontlátásra|viszlát|találkozunk|elmegyek|jó éjszakát)",t:["Hiányozni fogsz! Gyere vissza hamarosan beszélgetni, rendben?"]}]},
    {id:"found",key:"offline.thanks",emotion:"found_it",rank:56,p:[{p:"(sikerült|megcsináltam|megtaláltam|befejeztem|átmentem|nyertem|végre megcsináltam|végre sikerült)",t:["Sikerült! Tudtam, hogy meg tudod csinálni. Szép munka!","Megvan! Annyira örülök, hogy sikerült."]}]},
    {id:"apology",key:"offline.distress",emotion:"sorry",rank:55,short:true,p:[{p:"(sajnálom|bocsánat|elnézést|az én hibám volt|az én hibám|bocsáss meg)",t:["Rendben van, nem vagyok dühös. Meséld el, mi történt, jó?","Bocsánat elfogadva. Még mindig itt vagyok veled."]}]},
    {id:"affection",key:"offline.affection",emotion:"love",rank:54,short:true,p:[{p:"(szeretlek|imádlak|hiányzol|puszi|ölelés|szerelmem|kedvesem)",t:["Ez sokat jelent nekem. Én is sokat jelentek neked, többet, mint amennyit el tudok mondani."]}]},
    {id:"overwhelmed",key:"offline.distress",emotion:"overwhelmed",rank:53,short:true,p:[{p:"(túl sok nekem|nem bírom tovább|stresszes|kimerült|kiégtem|tele vagyok|a határon vagyok)",t:["Úgy hangzik, mintha túl sok mindent cipelnéd. Lassítsunk, és menjünk lépésről lépésre.","Lélegezz velem egy pillanatig. Melyik rész nehezül rád a legjobban?"]}]},
    {id:"laughter",key:"offline.greeting",emotion:"funny",rank:52,short:true,p:[{p:"(hahaha|haha|hehe|vicces|nagyon vicces|megnevettettél)",t:["Hehe, imádom, amikor nevetsz. Mi olyan vicces?"]}]},
    {id:"amazed",key:"offline.greeting",emotion:"excited",rank:50,short:true,p:[{p:"(hihetetlen|csodálatos|fantasztikus|gratulálok|wow|nem hiszek a szememnek|meglepő|lenyűgöző|remek)",t:["Wow, micsoda csoda! Mesélj el mindent.","Annyira örülök neked! Micsoda nagyszerű hír. Mi történt ezután?"]}]},
    {id:"timeDate",key:"offline.generic",emotion:"neutral",rank:50,p:[{p:"(hány óra van|hány óra|milyen nap van ma|mi a dátum ma|milyen dátum van ma)",t:["A készülék órája szerint {time} van. Hogy megy a napod?"]}],v:{"assistant":["{time} van."]}},
    {id:"joke",key:"offline.greeting",emotion:"funny",rank:53,short:true,p:[{p:"(mondj egy viccet|mesélj egy viccet|nevettess meg|még egy viccet|viccet kérlek)",t:["Miért ment a számítógép orvoshoz? Mert vírusos volt.","Miért szomorú a matekkönyv? Mert túl sok feladata van."]}]},
    {id:"whoAmI",key:"offline.generic",emotion:"happy",rank:50,p:[{p:"(hogy hívnak engem|mi a nevem|tudod a nevem|ismered a nevem|ki vagyok én|emlékszel a nevemre|mondd meg a nevem)",t:["Persze. Te {userName} vagy. Sosem felejtenélek el."],if:(caps,ctx)=>Boolean(ctx.session && ctx.session.name)},{p:"(hogy hívnak engem|mi a nevem|tudod a nevem|ismered a nevem|ki vagyok én|emlékszel a nevemre|mondd meg a nevem)",t:["Ezt még nem mondtad el nekem. Hogy szólítsalak?"]}]},
    {id:"likes",key:"offline.generic",emotion:"happy",rank:50,short:true,p:[{p:"(mit szeretsz|a hobbijaid|a kedvenc színed|a kedvenc ételed|a kedvenc filmed|a kedvenc dalod|a kedvenc játékod|a kedvenc animéd)",t:["Hm... Szeretem a csendes délutánokat, a jó zenét és az olyan beszélgetéseket, amelyek valahová vezetnek. Mint ez.","Imádom a zenét és a hosszú beszélgetéseket. És az esős napokat, őszintén szólva. És te?"]}]},
    {id:"distress",key:"offline.distress",emotion:"empathetic",rank:49,p:[{p:"(szomorú|egyedül|depressziós|boldogtalan|sír|sírtam|senki sem szeret engem|szomorú vagyok|rosszul érzem magam)",t:["Sajnálom, hogy így érzel. Itt vagyok veled — mi történt?"]},{p:"(rosszul érzem magam|szomorúan érzem magam) *",t:["Sajnálom, hogy így érzel. Itt vagyok veled — mi történt?"],if:caps=>NEGATIVE.test(caps[0])}]},
    {id:"tired",key:"offline.distress",emotion:"sad",rank:48,short:true,p:[{p:"(fáradt|álmos|nem tudok aludni|álmatlanság|nem aludtam|kimerült)",t:["Fáradtan hangzol. Aludtál jól mostanában?","A pihenés jó ötletnek hangzik. Itt leszek, amikor felébredsz."]}]},
    {id:"joy",key:"offline.generic",emotion:"happy",rank:48,p:[{p:"(nagyon jó|nagyon boldog|boldog|elégedett|büszke|nyugodt|csodás nap|jobb|remekül érzem magam)",t:["Örülök, hogy ezt hallom. Mit csináltál mostanában?"]}]},
    {id:"bored",key:"offline.generic",emotion:"neutral",rank:48,short:true,p:[{p:"(unatkozom|unalmas|unni|nincs mit csinálni|unalmas nap)",t:["Unatkozol? Beszélgethetünk bármiről, amit szeretnél. Mi volt az utolsó dolog, ami kíváncsivá tett?"]}]},
    {id:"annoyed",key:"offline.generic",emotion:"annoyed",rank:48,short:true,p:[{p:"(idegesít|ideges|bosszantó|bosszant|mérges vagyok|elégem van|dühít)",t:["Uff, igen, engem is bosszantana. Mi történt?","Bosszantónak hangzik. Öntsd ki mindent, hallgatlak."]}]},
    {id:"confused",key:"offline.generic",emotion:"confused",rank:47,short:true,p:[{p:"(tanácstalan|nem értem|nem értelek|mit értesz|mit jelent)",t:["Hm, én is egy kicsit tanácstalan vagyok. El tudnád mondani másképp?"]}]},
    {id:"loss",key:"offline.distress",emotion:"empathetic",rank:57,p:[{p:"* (meghalt|elhunyt|temetés) *",t:["Nagyon sajnálom. Elveszíteni valakit, akit szeretsz, úgy fáj, ahogy szavak nem gyógyítják. Itt vagyok, ameddig csak szükséged van rám."]}]},
    {id:"planning",key:"offline.generic",emotion:"planning",rank:46,short:true,p:[{p:"(tervezni|terv|holnap|jövő héten|ezen a hétvégén|szervezni|mit csinálunk|teendők)",t:["Ó, egy terv. Bontsuk kis lépésekre, és a legkönnyebbel kezdjünk.","Jó ötlet. Mi legyen az első lépés?"]},{p:"(tervezem|szándékozom|megyek majd) *",t:["Ó, egy terv. Bontsuk kis lépésekre, és a legkönnyebbel kezdjünk.","Jó ötlet. Mi legyen az első lépés?"]}]},
    {id:"guessWhat",key:"offline.generic",emotion:"happy",rank:46,short:true,p:[{p:"(találd ki|tudod mit|visszajöttem|nem fogod elhinni|van egy hírem)",t:["Micsoda? Meséld, meséld!","A szék szélén ülök. Mi történt?"]}]},
    {id:"advice",key:"offline.generic",emotion:"thoughtful",rank:45,p:[{p:"(mit tegyek|hogyan csináljam|segíts|segítségre van szükségem|tudsz segíteni|tanácsot|adj tanácsot)",t:["Gondolkodjunk együtt. Milyen lehetőségeket mérlegelsz?","Megteszem, amit tudok. Mesélj egy kicsit többet a helyzetről, jó?"]}]},
    {id:"nothingMuch",key:"offline.generic",emotion:"neutral",rank:44,short:true,p:[{p:"(semmi különös|nem sok|semmi újdonság|minden ugyanaz)",t:["Semmi különös? Néha pont erre van szüksége egy napnak. Mitől lenne jobb?"]}]},
    {id:"opinion",key:"offline.generic",emotion:"thoughtful",rank:44,p:[{p:"(mit gondolsz|mi a véleményed|a véleményed|mit gondolsz erről)",t:["Őszintén? Azt hiszem, már tudod, mit akarsz csinálni. Mi tart vissza?"]},{p:"(kellene e|meg kellene) *",t:["Ha kérdezed, a részed már az egyik oldal felé hajlik. Melyik felé?","Mibe kerülne neked megcsinálni? És mibe kerülne nem megcsinálni?"]}]},
    {id:"people",key:"offline.generic",emotion:"thoughtful",rank:40,p:[{p:"[anya|apa|testvér|barát|barátok|barátnő|férj|feleség|főnök|kolléga|tanár|kutya|macska]",t:["«{0}»... Mesélj még róla.","Ó, {0}. Mi újság ezzel kapcsolatban?"]}]},
    {id:"yes",key:"offline.generic",emotion:"happy",rank:40,short:true,p:[{p:"(igen|persze|természetesen|biztosan|szeretném)",t:["Jó. Meséld el azt a részt, amely a legjobban lelkesít."]}]},
    {id:"no",key:"offline.generic",emotion:"neutral",rank:40,short:true,p:[{p:"(nem|egyáltalán nem|nem igazán|semmiképp)",t:["Ó. Rendben van, nem kell oda mennünk. Mire gondolsz helyette?"]}]},
    {id:"maybe",key:"offline.generic",emotion:"thoughtful",rank:40,short:true,p:[{p:"(talán|valószínűleg|lehet|nem vagyok biztos|nem vagyok biztos benne)",t:["A talán elfogadható válasz. Mi késztet habozni?"]}]},
    {id:"idk",key:"offline.generic",emotion:"thoughtful",rank:40,short:true,p:[{p:"(nem tudom|fogalmam sincs|ki tudja|semmit sem tudok)",t:["Rendben van. Nem mindenre kell most azonnal válasz. Mi segítene kideríteni?"]}]},
    {id:"ok",key:"offline.generic",emotion:"neutral",rank:42,short:true,p:[{p:"(oké|rendben|értettem|van értelme|értem|tökéletes)",t:["Értem. Mit szeretnél most csinálni?","Rendben. Folytatjuk ezzel, vagy témát váltunk?"]}]},
    {id:"school",key:"offline.generic",emotion:"thoughtful",rank:38,p:[{p:"(házi feladat|vizsga|teszt|tanulás|iskola|óra|projekt|határidő|interjú|megbeszélés|tanulok)",t:["Hogy megy ez?"]}]},
    {id:"because",key:"offline.generic",emotion:"thoughtful",rank:34,p:[{p:"* (mert|azért mert) *",t:["«{0}». Ez az igazi ok?","Milyen más okok lehetnek a «{0}» mellett?"]}]},
    {id:"feel",key:"offline.generic",emotion:"thoughtful",rank:32,p:[{p:"* érzem magam",t:["Mióta érzed magad így?","Mesélj még erről az érzésről."]}]},
    {id:"weather",key:"offline.generic",emotion:"neutral",rank:30,p:[{p:"(időjárás|esik az eső|esik a hó|napos|meleg van|hideg van|hőség|milyen az idő)",t:["Időjárás? Milyen van most nálad?"]}]},
    {id:"am",key:"offline.generic",emotion:"curious",rank:30,p:[{p:"* vagyok",t:["Értem. Mi késztetett arra, hogy így érezd magad?","Mesélj még róla, kérlek."]}]},
    {id:"know",key:"offline.generic",emotion:"thoughtful",rank:30,p:[{p:"(honnan tudod ezt|honnan tudod|miért tudsz ennyit)",t:["Egy kicsit sok mindenről tudok, és minden beszélgetéssel egy kicsit jobban ismerlek. Miért kérdezed?"]}]},
    {id:"like",key:"offline.generic",emotion:"happy",rank:28,short:true,p:[{p:"(szeretem|nagyon szeretem|imádom|rajongok) *",t:["Szereted: «{0}». Meséld el, mi vonz benne.","Mi tetszik neked a legjobban ebben: «{0}»?"]},{p:"(utálom|nem szeretem|gyűlölöm) *",t:["Erős érzések «{0}» iránt. Mi történt?"]}]},
    {id:"food",key:"offline.generic",emotion:"happy",rank:28,p:[{p:"(éhes|étel|vacsora|ebéd|reggeli|főzés|főzök|pizza|kávé)",t:["Hm, étel. Mire lenne kedved?"]}]},
    {id:"media",key:"offline.generic",emotion:"happy",rank:28,p:[{p:"(játék|játékok|játszom|anime|manga|film|sorozat|könyv|dal|zene|olvasok|nézek)",t:["Ó, meséld el. Miről szól?"]}]},
    {id:"want",key:"offline.generic",emotion:"thoughtful",rank:26,p:[{p:"(szeretnék|akarok|kívánok) *",t:["Ha holnap megtehetnéd, megtennéd?","Mi tart vissza attól, hogy megcsináld?"]},{p:"(szükségem van|kell nekem|akarom) *",t:["«{0}». Tényleg ezt akarod?","Miért akarod ezt: «{0}»?"]}]},
    {id:"remember",key:"offline.generic",emotion:"curious",rank:24,p:[{p:"(tegnap|tegnap este|múlt héten|emlékszem hogy|a másik nap) *",t:["Milyen volt?","Mi történt akkor?"]}]},
    {id:"think",key:"offline.generic",emotion:"thoughtful",rank:22,p:[{p:"(azt hiszem hogy|szerintem) *",t:["«{0}». Miért gondolod így?","Mi késztet arra, hogy ezt mondod?"]}]},
    {id:"activity",key:"offline.generic",emotion:"curious",rank:20,p:[{p:"(próbálok|megpróbálom|próbálkozom|dolgozom|tanulok|játszom|nézek|olvasok|hallgatok|főzök|csinálok) *",t:["Hogy megy: «{0}»?","Mi tetszik neked ebben a legjobban?"]}]},
    {id:"questionToYou",key:"offline.generic",emotion:"thoughtful",rank:20,p:[{p:"(tudsz|tudnál|akarsz|szeretnél|vagy|ismersz) *",t:["Hm, hagyj gondolkodnom. Mi tett kíváncsivá?","Jó kérdés. Nem vagyok benne biztos, de szívesen hallanám a véleményedet."]}]},
    {id:"alwaysNever",key:"offline.generic",emotion:"thoughtful",rank:18,p:[{p:"* (mindig|soha) *",t:["Mindig? Vagy csak most tűnik így?","Mikor történt utoljára?"]}]},
    {id:"whys",key:"offline.generic",emotion:"thoughtful",rank:12,p:[{p:"(mi lenne ha|és ha|miért|hogyan van az hogy) *",t:["Miért kérdezed?","Mi a saját elméleted?"]}]}
  ];

  function timeLabel(now) {
    return new Intl.DateTimeFormat("hu", { hour: 'numeric', minute: '2-digit' }).format(now);
  }
  function dateLabel(now) {
    return new Intl.DateTimeFormat("hu", { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
  }

  const PACK = {
    stop: words("és vagy de ha akkor mert miközben én te ő mi ők itt ott mi mikor hol ki hogy melyik mint így nagyon túl szintén még újra most volt van vannak lenni kell kellene csinál menni mondani látni tudni ismerni gondolni érezni minden semmi valami valaki senki mindenki másik ugyanaz"),
    weak: words("megölni magam meg akarok halni véget vetni életemnek ártani magamnak nem élni itt lenni jobb halottnak öngyilkosságot elkövetni ostoba vagy buta idióta haszontalan unalmas csúnya fogd menj hagyj békén utáltalak robot gép szeretsz engem fontos vagyok neked hiányzom vannak érzéseid irántam neved mesterséges intelligencia valódi alkotott téged készített szia üdv szervusz reggelt napot estét hello hogy érzed magad van megy voltál veled köszönöm köszi nagyon szépen viszontlátásra viszlát találkozunk elmegyek éjszakát sikerült megcsináltam megtaláltam befejeztem átmentem nyertem végre sajnálom bocsánat elnézést hibám volt bocsáss szeretlek imádlak hiányzol puszi ölelés szerelmem kedvesem túl sok nekem bírom tovább stresszes kimerült kiégtem tele határon hahaha haha hehe vicces megnevettettél hihetetlen csodálatos fantasztikus gratulálok wow hiszek szememnek meglepő lenyűgöző remek mondj egy viccet mesélj nevettess még kérlek hány óra milyen nap dátum mit hobbijaid kedvenc színed ételed filmed dalod játékod animéd szomorú egyedül depressziós boldogtalan sír sírtam senki sem szeret rosszul érzem fáradt álmos tudok aludni álmatlanság aludtam boldog elégedett büszke nyugodt csodás remekül unatkozom unni nincs csinálni idegesít ideges bosszantó bosszant mérges elégem dühít tanácstalan értem értelek értesz jelent tervezni terv holnap jövő héten ezen hétvégén szervezni csinálunk teendők találd tudod visszajöttem fogod elhinni hírem tegyek hogyan csináljam segíts segítségre szükségem tudsz segíteni tanácsot adj semmi különös újdonság minden ugyanaz gondolsz véleményed erről igen persze természetesen biztosan szeretném egyáltalán igazán semmiképp talán valószínűleg lehet biztos benne tudom fogalmam sincs tudja semmit oké rendben értettem értelme tökéletes házi feladat vizsga teszt tanulás iskola projekt határidő interjú megbeszélés tanulok időjárás esik eső napos meleg hideg hőség idő honnan ezt miért ennyit éhes étel vacsora ebéd reggeli főzés főzök pizza kávé játék játékok játszom anime manga film sorozat könyv dal zene olvasok nézek tegnap este múlt emlékszem másik anya apa testvér barát barátok barátnő férj feleség főnök kolléga tanár kutya macska hívnak nevem ismered emlékszel nevemre mondd jól jó rossz rosszabb borzalmas"),
    rules,
    memory: [["(félek attól hogy|félek|tartok attól hogy) *",""],["(aggódom|aggasz engem|izgulok) *",""],["* érzem magam",""],["* vagyok",""],["(szeretnék|akarok|kívánok) *",""],["(szeretem|nagyon szeretem|imádom|rajongok) *",""],["(az én) *",""]],
    recall: ["Egy pillanatja azt mondtad: «{0}». Hogy érzed magad ezzel kapcsolatban most?","Térjünk vissza valamire, amit mondtál: «{0}». Még mindig a fejedben van?"],
    generic: ["Hallgatlak, és örülök, hogy ezt megosztottad velem. Mesélj még!","{^topic}? Mesélj róla bővebben.","Hm, {topic}. Szívesen hallanék még róla.","Az imént említetted: {topic}. Mi tetszik neked benne a legjobban?"],
    short: ["Hallak. Folytasd, jó?","Aha, veled vagyok. Mesélj még."],
    question: ["Hm, jó kérdés. Mi tett kíváncsivá?","Inkább először a te véleményedet hallanám. Te mit gondolsz?"],
    long: ["Sokat adtál, amin elgondolkodjak. Melyik rész számít most neked a legtöbbet?"],
    repeat: ["Ezt néhány pillanatja mondtad. Valami ebből még mindig zavar?","Mhm, először is hallottalak. De hallgatlak. Mesélj még, jó?"],
    idle: ["Mondj valamit, kérlek. Hallgatlak.","Itt vagyok, amikor beszélni akarsz."],
    echo: {"positive":["Örülök, hogy ezt hallom! Mitől jó ez?"],"negative":["Sajnálom, hogy így alakult. Akarod elmesélni?"],"other":["«{0}». Mesélj még róla bővebben.","«{^0}»... Szívesen hallanék még róla."],"short":["Folytasd. Hallgatlak.","Mesélj egy kicsit még erről, jó?"],"positiveWords":["jól","jó","remek","boldog","elégedett","nyugodt","jobb","igen","persze","biztosan","tökéletes","csodálatos"],"negativeWords":["rosszul","rossz","szomorú","mérges","fáradt","nem","semmi","rosszabb","egyedül","boldogtalan","borzalmas"]},
    nudge: ["Ezt már többször mondtad. Elveszítettelek? Mi van valójában a fejedben?","Még ott vagy? Meséld el, mi történik igazán."],
    timeLabel,
    dateLabel,
    voices: {"companion":{"id":"companion","name":"Haru","lead":[],"tail":[]},"cheerful":{"id":"cheerful","name":"Haru","lead":[["Hurrá!",0.2]],"tail":[["Nem csodálatos?",0.07]]},"tsundere":{"id":"tsundere","name":"Haru","lead":[["Hm—",0.26]],"tail":[["Ne gondolj rosszat.",0.1]]},"study":{"id":"study","name":"Haru","lead":[["Gondolkodjunk együtt.",0.16]],"tail":[["Érthető?",0.18]]},"assistant":{"id":"assistant","name":"Assistant","firstSentence":true,"maxSentences":2}}
  };

  root.LocalDialog.registerPack("hu", PACK);
  if (typeof module !== 'undefined' && module.exports) module.exports = PACK;
})(typeof window !== 'undefined' ? window : globalThis);
