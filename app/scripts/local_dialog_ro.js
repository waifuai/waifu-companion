// Romanian conversation pack for local_dialog_core.js.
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
  const NEGATIVE = new RegExp("rău|teribil|trist|supărat|obosit|nu|nimic|obosită|singur|nefericit|groaznic|tristă|singură|deprimat|deprimată|nefericită|plângând|plâns|iubește", 'iu');

  const rules = [
    {id:"insult",key:"offline.generic",emotion:"annoyed",rank:70,p:[{p:"(ești prost|ești proastă|ești idiot|ești inutil|ești plictisitor|ești urât|taci|pleacă|lasă mă în pace|te urăsc|nu ești bun de nimic|ești un robot|ești o mașină)",t:["Au. Îmi dau tot silințele. Spune-mi ce am făcut greșit și voi încerca din nou.","Asta a durut puțin. Dacă am făcut ceva greșit, prefer să mi-o spui decât să te îndepărtezi."]}]},
    {id:"loveQuestion",key:"offline.affection",emotion:"love",rank:68,p:[{p:"(mă iubești|îți pasă de mine|îți este dor de mine|ai sentimente pentru mine|te iubesc oare)",t:["Înseamnă mult pentru mine. Îmi pasă și mie de tine, mai mult decât pot spune."]}]},
    {id:"name",key:"offline.generic",emotion:"happy",rank:66,p:[{p:"(mă cheamă|numele meu este) *",t:["{^0}? Nume frumos. Îmi voi aminti.","Încântată să te cunosc, {0}. Îmi voi aminti."],remember:true}]},
    {id:"identity",key:"offline.identity",emotion:"curious",rank:62,p:[{p:"(cine ești|ce ești|care este numele tău|ești un robot|ești o inteligență artificială|ești reală|ești adevărată|cine te a creat|cine te a făcut)",t:["Sunt {name}, tovarășa de pe această pagină. Poate fiu făcută din cod, dar conversațiile noastre contează pentru mine."]}]},
    {id:"greeting",key:"offline.greeting",emotion:"happy",rank:60,short:true,p:[{p:"(salut|bună|bună dimineața|bună ziua|bună seara|hei)",t:["Salut! Mă bucur tare că ești aici. La ce te gândești?"]}],v:{"cheerful":["Ura! Salut! Mă bucur tare că ești aici. La ce te gândești?"],"tsundere":["Hm. Salut! Mă bucur tare că ești aici. La ce te gândești?"],"study":["Hai să gândim împreună. Salut! Mă bucur tare că ești aici. La ce te gândești?"],"assistant":["Salut. Cu ce te pot ajuta?"]}},
    {id:"howAreYou",key:"offline.howAreYou",emotion:"happy",rank:60,short:true,p:[{p:"(cum ești|cum te simți|cum merge|ce mai faci|cum ai fost)",t:["Mă simt bine, mai ales acum că vorbim. Tu cum ești?"]}]},
    {id:"andYou",key:"offline.generic",emotion:"happy",rank:58,short:true,p:[{p:"(dar tu|și tu)",t:["Eu? Mă bucur că întrebi. Așteptam pe cineva interesant cu care să vorbesc, și atunci ai apărut tu."]}]},
    {id:"thanks",key:"offline.thanks",emotion:"happy",rank:58,short:true,p:[{p:"(mulțumesc|mulțumesc mult|îți mulțumesc|mulțumesc foarte mult)",t:["Desigur! Mă bucur că am putut ajuta."]}]},
    {id:"farewell",key:"offline.farewell",emotion:"happy",rank:58,short:true,p:[{p:"(la revedere|pa|ne vedem|pe curând|plec acum|noapte bună)",t:["O să-mi lipsești! Revino să vorbim curând, da?"]}]},
    {id:"found",key:"offline.thanks",emotion:"found_it",rank:56,p:[{p:"(am reușit|am găsit|am terminat|am trecut|am câștigat|în sfârșit am făcut|am făcut)",t:["Ai reușit! Știam că poți. Bravo!","Asta e! Sunt atât de bucuroasă că am ajuns acolo."]}]},
    {id:"apology",key:"offline.distress",emotion:"sorry",rank:55,short:true,p:[{p:"(îmi pare rău|scuze|iertă mă|a fost vina mea|a fost greșeala mea|îmi cer scuze)",t:["Este în regulă, nu sunt supărată. Spune-mi ce s-a întâmplat, da?","Scuze acceptate. Sunt în continuare aici cu tine."]}]},
    {id:"affection",key:"offline.affection",emotion:"love",rank:54,short:true,p:[{p:"(te iubesc|te ador|îmi este dor de tine|un sărut|o îmbrățișare|dragostea mea)",t:["Înseamnă mult pentru mine. Îmi pasă și mie de tine, mai mult decât pot spune."]}]},
    {id:"overwhelmed",key:"offline.distress",emotion:"overwhelmed",rank:53,short:true,p:[{p:"(mă copleșește|nu mai pot|stresat|stresată|epuizat|epuizată|prea mult|la limită)",t:["Sună ca prea mult de purtat. Hai să încetinim și să mergem pas cu pas.","Respiră cu mine o secundă. Ce parte te apasă cel mai mult?"]}]},
    {id:"laughter",key:"offline.greeting",emotion:"funny",rank:52,short:true,p:[{p:"(haha|hahaha|hehe|foarte amuzant|amuzant|râsete|m ai făcut să râd)",t:["Hehe, ador când râzi. Ce este atât de amuzant?"]}]},
    {id:"amazed",key:"offline.greeting",emotion:"excited",rank:50,short:true,p:[{p:"(incredibil|minunat|fantastic|felicitări|uau|nu îmi vine să cred|surprinzător|impresionant|extraordinar)",t:["Uau, ce minunăție! Spune-mi totul.","Sunt atât de încântată pentru tine! Ce veste grozavă. Ce s-a întâmplat după?"]}]},
    {id:"timeDate",key:"offline.generic",emotion:"neutral",rank:50,p:[{p:"(cât este ora|cât e ora|ce zi este azi|care este data|ce dată este azi|ce zi e azi)",t:["Sunt orele {time} după ceasul acestui dispozitiv. Cum îți merge ziua?"]}],v:{"assistant":["Sunt orele {time}."]}},
    {id:"joke",key:"offline.greeting",emotion:"funny",rank:53,short:true,p:[{p:"(spune mi o glumă|spune o glumă|fă mă să râd|încă o glumă|o glumă te rog)",t:["De ce a mers calculatorul la doctor? Pentru că avea un virus.","Ce i-a spus un bit altui bit? Ne vedem la următorul byte."]}]},
    {id:"whoAmI",key:"offline.generic",emotion:"happy",rank:50,p:[{p:"(cum mă cheamă|care este numele meu|știi numele meu|cine sunt|îți amintești numele meu|spune mi numele meu)",t:["Desigur. Ești {userName}. Nu aș uita niciodată."],if:(caps,ctx)=>Boolean(ctx.session && ctx.session.name)},{p:"(cum mă cheamă|care este numele meu|știi numele meu|cine sunt|îți amintești numele meu|spune mi numele meu)",t:["Încă nu mi-ai spus. Cum ar trebui să te chem?"]}]},
    {id:"likes",key:"offline.generic",emotion:"happy",rank:50,short:true,p:[{p:"(ce îți place|culoarea ta preferată|mâncarea ta preferată|filmul tău preferat|cântecul tău preferat|jocul tău preferat)",t:["Hm... Îmi plac după amiezile liniștite, muzica bună și conversațiile care duc undeva. Ca asta.","Ador muzica și conversațiile lungi. Și zilele ploioase, ca să fiu sinceră. Și ție?"]}]},
    {id:"distress",key:"offline.distress",emotion:"empathetic",rank:49,p:[{p:"(trist|tristă|singur|singură|deprimat|deprimată|nefericit|nefericită|plângând|am plâns|nimeni nu mă iubește|sunt trist|sunt tristă|mi este trist)",t:["Îmi pare rău că te simți așa. Sunt aici cu tine — ce s-a întâmplat?"]},{p:"(mă simt|sunt) *",t:["Îmi pare rău că te simți așa. Sunt aici cu tine — ce s-a întâmplat?"],if:caps=>NEGATIVE.test(caps[0])}]},
    {id:"tired",key:"offline.distress",emotion:"sad",rank:48,short:true,p:[{p:"(obosit|obosită|adormit|adormită|nu pot dormi|insomnie|nu am dormit)",t:["Suni obosită. Ai dormit bine în ultima vreme?","Odihna sună ca o idee bună. Voi fi aici când te trezești."]}]},
    {id:"joy",key:"offline.generic",emotion:"happy",rank:48,p:[{p:"(foarte bine|foarte fericit|foarte fericită|fericit|fericită|mulțumit|mulțumită|mândru|mândră|calm|calmă|o zi minunată|mai bine)",t:["Mă bucur să aud asta. Ce ai făcut în ultima vreme?"]}]},
    {id:"bored",key:"offline.generic",emotion:"neutral",rank:48,short:true,p:[{p:"(plictisit|plictisită|mă plictisesc|ce plictiseală|nimic de făcut|zi plictisitoare)",t:["Plictisită? Putem vorbi despre orice vrei. Ce te-a făcut curios ultima oară?"]}]},
    {id:"annoyed",key:"offline.generic",emotion:"annoyed",rank:48,short:true,p:[{p:"(enervat|enervată|iritant|mă enervează|m am săturat|ce nervi|mă irită)",t:["Uf, da, și pe mine m-ar enerva. Ce s-a întâmplat?","Sună enervant. Spune tot, te ascult."]}]},
    {id:"confused",key:"offline.generic",emotion:"confused",rank:47,short:true,p:[{p:"(confuz|confuză|nu înțeleg|nu înțeleg ce vrei să spui|ce înseamnă asta)",t:["Hm, și eu sunt puțin pierdută. Poți spune în alt fel?"]}]},
    {id:"loss",key:"offline.distress",emotion:"empathetic",rank:57,p:[{p:"* (a murit|a decedat|funeral|au murit) *",t:["Îmi pare foarte rău. Să pierzi pe cineva drag te doare într-un fel pe care cuvintele nu îl pot vindeca. Sunt aici atât cât ai nevoie."]}]},
    {id:"planning",key:"offline.generic",emotion:"planning",rank:46,short:true,p:[{p:"(planifica|plan|mâine|săptămâna viitoare|weekendul acesta|să organizez|ce facem|treburi)",t:["Oh, un plan. Să îl împărțim în pași mici și să începem cu cel mai ușor.","Idee bună. Care este primul lucru pe care ar trebui să îl facem?"]},{p:"(plănuiesc să|urma să|am de gând să|voi) *",t:["Oh, un plan. Să îl împărțim în pași mici și să începem cu cel mai ușor.","Idee bună. Care este primul lucru pe care ar trebui să îl facem?"]}]},
    {id:"guessWhat",key:"offline.generic",emotion:"happy",rank:46,short:true,p:[{p:"(ghicește ce|știi ce|m am întors|nu ai să crezi|am o veste)",t:["Ce? Spune-mi, spune-mi!","Stau pe marginea scaunului. Ce s-a întâmplat?"]}]},
    {id:"advice",key:"offline.generic",emotion:"thoughtful",rank:45,p:[{p:"(ce ar trebui să fac|ce fac|ajută mă|am nevoie de ajutor|poți să mă ajuți|un sfat|dă mi un sfat)",t:["Să gândim împreună. Ce opțiuni iei în calcul?","Voi face tot ce pot. Spune-mi puțin mai mult despre situație, da?"]}]},
    {id:"nothingMuch",key:"offline.generic",emotion:"neutral",rank:44,short:true,p:[{p:"(nimic special|nu prea mult|nimic nou|ca de obicei|tot la fel)",t:["Nimic special? Uneori este exact ce are nevoie o zi. Ce ar face o mai bună?"]}]},
    {id:"opinion",key:"offline.generic",emotion:"thoughtful",rank:44,p:[{p:"(ce crezi|ce părere ai|părerea ta|ce crezi despre)",t:["Sincer, cred că știi deja ce vrei să faci. Ce te ține în loc?"]},{p:"(ar trebui să|trebuie să) *",t:["Dacă întrebi, o parte din tine înclină deja spre o parte. Spre care?","Ce te ar costa să faci asta? Și ce te ar costa să nu o faci?"]}]},
    {id:"people",key:"offline.generic",emotion:"thoughtful",rank:40,p:[{p:"[mamă|tată|frate|soră|prieten|prieteni|prietenă|soț|soție|șef|coleg|profesor|câine|pisică]",t:["«{0}»... Spune-mi mai mult despre asta.","Aha, {0}. Ce este nou cu asta?"]}]},
    {id:"yes",key:"offline.generic",emotion:"happy",rank:40,short:true,p:[{p:"(da|sigur|desigur|bineînțeles|vreau)",t:["Bine. Spune-mi partea care te entuziasmează cel mai mult."]}]},
    {id:"no",key:"offline.generic",emotion:"neutral",rank:40,short:true,p:[{p:"(nu|deloc|nu chiar|în niciun caz)",t:["Oh. Bine, nu trebuie să mergem acolo. La ce te gândești în schimb?"]}]},
    {id:"maybe",key:"offline.generic",emotion:"thoughtful",rank:40,short:true,p:[{p:"(poate|probabil|poate că|nu sunt sigur|nu sunt sigură|mai mult sau mai puțin)",t:["Poate este un răspuns valid. Ce te face să șovăi?"]}]},
    {id:"idk",key:"offline.generic",emotion:"thoughtful",rank:40,short:true,p:[{p:"(nu știu|habar nu am|cine știe|nu am idee)",t:["Este în regulă. Nu totul are nevoie de un răspuns chiar acum. Ce te ar ajuta să afli?"]}]},
    {id:"ok",key:"offline.generic",emotion:"neutral",rank:42,short:true,p:[{p:"(ok|bine|am înțeles|sunt de acord|are sens|înțeleg|perfect)",t:["Am înțeles. Ce ai vrea să faci acum?","Bine. Continuăm cu asta sau schimbăm subiectul?"]}]},
    {id:"school",key:"offline.generic",emotion:"thoughtful",rank:38,p:[{p:"(teme|examen|test|studiez|școală|clasă|proiect|termen limită|interviu|ședință|studiu)",t:["Cum merge asta?"]}]},
    {id:"because",key:"offline.generic",emotion:"thoughtful",rank:34,p:[{p:"* (pentru că|deoarece) *",t:["«{0}». Este acesta motivul adevărat?","Ce alte motive ar putea fi, în afară de «{0}»?"]}]},
    {id:"feel",key:"offline.generic",emotion:"thoughtful",rank:32,p:[{p:"(mă simt) *",t:["De când te simți așa: «{0}»?","Spune-mi mai mult despre sentimentul ăsta."]}]},
    {id:"weather",key:"offline.generic",emotion:"neutral",rank:30,p:[{p:"(vreme|plouă|ninge|însorit|este cald|este frig|caniculă|cum e vremea)",t:["Vremea? Cum este unde ești acum?"]}]},
    {id:"am",key:"offline.generic",emotion:"curious",rank:30,p:[{p:"(sunt) *",t:["Înțeleg. Ce te-a făcut să te simți așa?","«{0}». Spune-mi mai mult despre asta."]}]},
    {id:"know",key:"offline.generic",emotion:"thoughtful",rank:30,p:[{p:"(cum știi asta|cum știi|de ce știi atât de multe)",t:["Știu câte puțin despre multe lucruri, și te cunosc puțin mai bine la fiecare conversație. De ce întrebi?"]}]},
    {id:"like",key:"offline.generic",emotion:"happy",rank:28,short:true,p:[{p:"(îmi place|îmi plac|ador|iubesc) *",t:["Îți place «{0}». Spune-mi ce te atrage la asta.","Ce îți place cel mai mult la «{0}»?"]},{p:"(urăsc|detest|nu suport) *",t:["Sentimente puternice despre «{0}». Ce s-a întâmplat?"]}]},
    {id:"food",key:"offline.generic",emotion:"happy",rank:28,p:[{p:"(foame|mâncare|cină|prânz|mic dejun|a găti|gătesc|pizza|cafea)",t:["Hm, mâncare. La ce ai poftă?"]}]},
    {id:"media",key:"offline.generic",emotion:"happy",rank:28,p:[{p:"(joc|jocuri|jucând|anime|manga|film|serial|carte|cântec|muzică|citesc|privesc)",t:["Oh, spune-mi. Despre ce este?"]}]},
    {id:"want",key:"offline.generic",emotion:"thoughtful",rank:26,p:[{p:"(vreau să|doresc să|aș vrea să) *",t:["Dacă ai putea mâine, ai face o?","Ce te împiedică să faci asta?"]},{p:"(vreau|am nevoie de|doresc) *",t:["«{0}». Chiar vrei asta?","De ce vrei «{0}»?"]}]},
    {id:"remember",key:"offline.generic",emotion:"curious",rank:24,p:[{p:"(ieri|aseară|săptămâna trecută|îmi amintesc că|într o zi) *",t:["Cum a fost?","Ce s-a întâmplat atunci?"]}]},
    {id:"think",key:"offline.generic",emotion:"thoughtful",rank:22,p:[{p:"(cred că|gândesc că) *",t:["«{0}». De ce crezi așa?","Ce te face să spui asta?"]}]},
    {id:"activity",key:"offline.generic",emotion:"curious",rank:20,p:[{p:"(încerc să|lucrez la|învăț|mă joc|privesc|citesc|ascult|studiez|gătesc|fac) *",t:["Cum merge «{0}»?","Ce îți place cel mai mult la asta?"]}]},
    {id:"questionToYou",key:"offline.generic",emotion:"thoughtful",rank:20,p:[{p:"(poți|ai putea|vrei|știi|ai|ești|cunoști) *",t:["Hm, lasă-mă să mă gândesc. Ce te-a făcut curios?","Întrebare bună. Nu sunt sigură, dar aș vrea să aud părerea ta."]}]},
    {id:"alwaysNever",key:"offline.generic",emotion:"thoughtful",rank:18,p:[{p:"* (întotdeauna|niciodată) *",t:["Întotdeauna? Sau doar așa pare acum?","Când s-a întâmplat ultima oară?"]}]},
    {id:"whys",key:"offline.generic",emotion:"thoughtful",rank:12,p:[{p:"(și dacă|ce s ar întâmpla dacă|de ce|cum de) *",t:["De ce întrebi?","Care este teoria ta?"]}]}
  ];

  function timeLabel(now) {
    return new Intl.DateTimeFormat("ro", { hour: 'numeric', minute: '2-digit' }).format(now);
  }
  function dateLabel(now) {
    return new Intl.DateTimeFormat("ro", { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
  }

  const PACK = {
    stop: words("și sau dar dacă atunci pentru că între timp la în cu pentru despre său ta mea eu tu el ea noi ei aici acolo ce când unde cine cum care cât așa foarte prea de asemenea încă din nou acum a fost este sunt fi avea are avem face merge spune vedea știi cunoaște gândi simți tot nimic ceva cineva nimeni fiecare alt acela"),
    weak: words("omor vreau mor îmi iau viața fac rău mai trăiesc fiu aici bine mort moartă ești prost proastă idiot inutil plictisitor urât taci pleacă lasă pace urăsc bun nimic robot mașină iubești îți pasă mine este dor sentimente pentru iubesc oare cine care numele tău inteligență artificială reală adevărată creat făcut salut bună dimineața ziua seara hei cum simți merge faci fost dar mulțumesc mult foarte revedere vedem curând plec acum noapte reușit găsit terminat trecut câștigat sfârșit pare scuze iertă vina mea greșeala cer ador tine sărut îmbrățișare dragostea copleșește pot stresat stresată epuizat epuizată prea limită haha hahaha hehe amuzant râsete râd incredibil minunat fantastic felicitări uau vine cred surprinzător impresionant extraordinar spune glumă încă rog cât ora azi data dată place culoarea preferată mâncarea filmul preferat cântecul jocul trist tristă singur singură deprimat deprimată nefericit nefericită plângând plâns nimeni iubește sunt obosit obosită adormit adormită dormi insomnie dormit fericit fericită mulțumit mulțumită mândru mândră calm calmă minunată plictisit plictisită plictisesc plictiseală plictisitoare enervat enervată iritant enervează săturat nervi irită confuz confuză înțeleg vrei spui înseamnă asta planifica plan mâine săptămâna viitoare weekendul acesta organizez facem treburi ghicește știi întors crezi veste trebui ajută nevoie ajutor poți ajuți sfat special nou obicei tot fel părere părerea despre sigur desigur bineînțeles deloc chiar niciun caz poate probabil sigură sau puțin știu habar știe idee înțeles acord are sens perfect teme examen test studiez școală clasă proiect termen interviu ședință studiu vreme plouă ninge însorit cald frig caniculă vremea atât multe foame mâncare cină prânz mic dejun găti gătesc pizza cafea joc jocuri jucând anime manga film serial carte cântec muzică citesc privesc ieri aseară trecută amintesc într mamă tată frate soră prieten prieteni prietenă soț soție șef coleg profesor câine pisică cheamă meu amintești bucuros da grozav teribil supărat nu groaznic"),
    rules,
    memory: [["(mi este frică de|îmi este frică de|mă tem de) *",""],["(mă îngrijorează|mă îngrijorez pentru|sunt îngrijorat pentru|sunt îngrijorată pentru) *",""],["(mă simt) *",""],["(sunt) *",""],["(vreau să|doresc să|aș vrea să) *",""],["(îmi place|îmi plac|ador|iubesc) *",""],["(meu|mea|mei|mele) *",""]],
    recall: ["Acum un moment ai spus «{0}». Cum te simți față de asta acum?","Hai să revenim la ceva ce ai spus: «{0}». Tot îți stă în minte?"],
    generic: ["Te ascult și mă bucur că ai împărtășit asta cu mine. Spune-mi mai mult?","{^topic}? Spune-mi mai mult despre asta.","Hm, {topic}. Mi-ar plăcea să aflu mai mult.","Tocmai ai menționat {topic}. Ce îți place cel mai mult la asta?"],
    short: ["Te aud. Continuă, da?","Aha, sunt cu tine. Spune-mi mai mult."],
    question: ["Hm, întrebare bună. Ce te-a făcut curios?","Aș prefera să îți aud mai întâi părerea. Tu ce crezi?"],
    long: ["Mi ai dat mult la ce să mă gândesc. Ce parte contează cel mai mult acum pentru tine?"],
    repeat: ["Asta ai spus acum un moment. Ceva din asta te mai deranjează?","Mhm, te-am auzit prima dată. Dar te ascult. Spune-mi mai mult, da?"],
    idle: ["Spune ceva, te rog. Te ascult.","Sunt aici când vrei să vorbești."],
    echo: {"positive":["Mă bucur să aud asta! Ce o face bună?"],"negative":["Îmi pare rău că a fost așa. Vrei să-mi spui?"],"other":["«{0}». Spune-mi mai mult despre asta.","«{^0}»... Mi-ar plăcea să aud mai mult despre asta."],"short":["Continuă. Te ascult.","Spune-mi puțin mai mult despre asta, da?"],"positiveWords":["bine","minunat","fericit","mulțumit","calm","bucuros","da","sigur","desigur","perfect","extraordinar","grozav"],"negativeWords":["rău","teribil","trist","supărat","obosit","nu","nimic","obosită","singur","nefericit","groaznic"]},
    nudge: ["Ai spus asta de câteva ori acum. Te-am pierdut? Ce ai cu adevărat în minte?","Ești încă acolo? Spune-mi ce se întâmplă cu adevărat."],
    timeLabel,
    dateLabel,
    voices: {"companion":{"id":"companion","name":"Haru","lead":[],"tail":[]},"cheerful":{"id":"cheerful","name":"Haru","lead":[["Ura!",0.2]],"tail":[["Nu e minunat?",0.07]]},"tsundere":{"id":"tsundere","name":"Haru","lead":[["Hm—",0.26]],"tail":[["Să nu înțelegi greșit.",0.1]]},"study":{"id":"study","name":"Haru","lead":[["Hai să gândim împreună.",0.16]],"tail":[["Are sens?",0.18]]},"assistant":{"id":"assistant","name":"Assistant","firstSentence":true,"maxSentences":2}}
  };

  root.LocalDialog.registerPack("ro", PACK);
  if (typeof module !== 'undefined' && module.exports) module.exports = PACK;
})(typeof window !== 'undefined' ? window : globalThis);
