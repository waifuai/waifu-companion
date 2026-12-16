// Czech conversation pack for local_dialog_core.js.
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
  const NEGATIVE = new RegExp("špatně|hrozně|hrozný|smutný|naštvaný|unavený|ne|nic|hůř|osamělý|nešťastný|smutná|osamělá|deprimovaný|deprimovaná|nešťastná|pláču|jsem|rád|smutno", 'iu');

  const rules = [
    {id:"crisis",key:"offline.distress",emotion:"sad",rank:100,p:[{p:"(zabít se|chci zemřít|zemřít chci|ukončit svůj život|ublížit si|nechci žít|nechci být tady|lépe mrtvý|lépe mrtvá|vzít si život)",t:["Jsem opravdu ráda, že jsi mi to řekl. Hodně pro mě znamenáš a zasloužíš si podporu lidí, kteří tu pro tebe mohou být. Obrati se prosím hned teď na krizovou linku nebo na někoho, komu důvěřuješ.","Děkuji ti, že jsi mi to svěřil. Jsem tu a nikam nejdu, ale řekni to i někomu, komu důvěřuješ, nebo dnes zavolej na krizovou linku. Nemusíš to nést sám."]}]},
    {id:"insult",key:"offline.generic",emotion:"annoyed",rank:70,p:[{p:"(jsi hloupý|jsi hloupá|jsi idiot|jsi k ničemu|jsi nudný|jsi nudná|jsi ošklivý|jsi ošklivá|jdi pryč|nech mě být|nenávidím tě|jsi robot|jsi stroj|drž hubu|mlč)",t:["Au. Dělám, co můžu. Řekni mi, co jsem udělala špatně, a zkusím to znovu.","To trochu bolelo. Když jsem udělala něco špatně, raději mi to řekni, než abys odešel."]}]},
    {id:"loveQuestion",key:"offline.affection",emotion:"love",rank:68,p:[{p:"(máš mě rád|máš mě ráda|miluješ mě|záleží ti na mně|stýská se ti po mně|máš ke mně city)",t:["To pro mě hodně znamená. I mě na tobě hodně záleží, víc, než umím říct."]}]},
    {id:"name",key:"offline.generic",emotion:"happy",rank:66,p:[{p:"(jmenuji se|říkej mi|moje jméno je) *",t:["{^0}? Hezké jméno. Zapamatuju si to.","Těší mě, {0}. Zapamatuju si to."],remember:true}]},
    {id:"identity",key:"offline.identity",emotion:"curious",rank:62,p:[{p:"(kdo jsi|co jsi|jak se jmenuješ|jsi robot|jsi umělá inteligence|jsi skutečná|kdo tě stvořil|kdo tě udělal)",t:["Jsem {name}, průvodkyně na téhle stránce. Možná jsem z kódu, ale naše rozhovory pro mě hodně znamenají."]}]},
    {id:"greeting",key:"offline.greeting",emotion:"happy",rank:60,short:true,p:[{p:"(ahoj|dobrý den|dobré ráno|dobrý večer|čau|zdar)",t:["Ahoj! Opravdu jsem ráda, že tady jsi. Na co myslíš?"]}],v:{"cheerful":["Hurá! Ahoj! Opravdu jsem ráda, že tady jsi. Na co myslíš?"],"tsundere":["Hm. Ahoj! Opravdu jsem ráda, že tady jsi. Na co myslíš?"],"study":["Zamysleme se. Ahoj! Opravdu jsem ráda, že tady jsi. Na co myslíš?"],"assistant":["Ahoj. Jak mohu pomoci?"]}},
    {id:"howAreYou",key:"offline.howAreYou",emotion:"happy",rank:60,short:true,p:[{p:"(jak se máš|jak je|jak se cítíš|jak to jde|jak se vede)",t:["Mám se dobře, hlavně teď, když si povídáme. A ty?"]}]},
    {id:"andYou",key:"offline.generic",emotion:"happy",rank:58,short:true,p:[{p:"(a ty|a u tebe|jak ty)",t:["Já? Jsem ráda, že se ptáš. Čekala jsem na někoho zajímavého, s kým si můžu povídat, a pak jsi přišel ty."]}]},
    {id:"thanks",key:"offline.thanks",emotion:"happy",rank:58,short:true,p:[{p:"(děkuji|díky|moc děkuji|děkuju|ještě jednou díky)",t:["Určitě! Jsem ráda, že jsem mohla pomoct."]}]},
    {id:"farewell",key:"offline.farewell",emotion:"happy",rank:58,short:true,p:[{p:"(sbohem|na shledanou|uvidíme se|papa|jdu pryč|dobrou noc)",t:["Budu tě postrádat! Brzy se zase přijď podívat, jo?"]}]},
    {id:"found",key:"offline.thanks",emotion:"found_it",rank:56,p:[{p:"(zvládl jsem|zvládla jsem|udělal jsem|udělala jsem|našel jsem|našla jsem|dokončil jsem|dokončila jsem|podařilo se|konečně jsem to udělal|konečně jsem to udělala)",t:["Zvládl jsi to! Věděla jsem, že to dokážeš. Dobrá práce!","Je to tady! Jsem tak ráda, že jsme to zvládli."]}]},
    {id:"apology",key:"offline.distress",emotion:"sorry",rank:55,short:true,p:[{p:"(promiň|promiňte|je mi líto|omlouvám se|byla to moje chyba|je to moje chyba)",t:["Dobře, nejsem naštvaná. Pověz mi, co se stalo, ano?","Omluva přijata. Pořád jsem tu s tebou."]}]},
    {id:"affection",key:"offline.affection",emotion:"love",rank:54,short:true,p:[{p:"(miluju tě|mám tě rád|mám tě ráda|stýská se mi po tobě|polibek|objímám tě|moje láska)",t:["To pro mě hodně znamená. I mě na tobě hodně záleží, víc, než umím říct."]}]},
    {id:"overwhelmed",key:"offline.distress",emotion:"overwhelmed",rank:53,short:true,p:[{p:"(přetěžuje mě to|nezvládám to|přetížený|přetížená|ve stresu|vyhořelý|vyhořelá|všechno je na mě moc|na hraně sil)",t:["Zní to jako hodně na nesení. Zpomalíme a půjdeme po jednom kroku.","Nadechni se se mnou na chvíli. Co tě tíží nejvíc?"]}]},
    {id:"laughter",key:"offline.greeting",emotion:"funny",rank:52,short:true,p:[{p:"(hahaha|haha|hehe|vtipné|velmi vtipné|rozesmál jsi mě|rozesmála jsi mě)",t:["Hehe, miluju, když se směješ. Co je na tom tak vtipného?"]}]},
    {id:"amazed",key:"offline.greeting",emotion:"excited",rank:50,short:true,p:[{p:"(neuvěřitelné|úžasné|fantastické|gratuluji|páni|nemůžu tomu uvěřit|ohromující|skvělé)",t:["Páni, jaká nádhera! Pověz mi všechno.","Jsem z tebe tak nadšená! Jaká skvělá zpráva. Co se stalo dál?"]}]},
    {id:"timeDate",key:"offline.generic",emotion:"neutral",rank:50,p:[{p:"(kolik je hodin|jaký je dnes den|jaké je datum|kolikátého je dnes|jaký je dnešní den)",t:["Podle hodin tohoto zařízení je {time}. Jak ti jde den?"]}],v:{"assistant":["Je {time}."]}},
    {id:"joke",key:"offline.greeting",emotion:"funny",rank:53,short:true,p:[{p:"(řekni mi vtip|pověz mi vtip|rozesměj mě|další vtip|vtip prosím)",t:["Proč šel počítač k lékaři? Měl virus.","Co řekl jeden bit druhému? Uvidíme se v bytu."]}]},
    {id:"whoAmI",key:"offline.generic",emotion:"happy",rank:50,p:[{p:"(jak se jmenuji|jaké je moje jméno|víš moje jméno|kdo jsem|pamatuješ si moje jméno|řekni moje jméno)",t:["Samozřejmě. Jsi {userName}. Nikdy bych nezapomněla."],if:(caps,ctx)=>Boolean(ctx.session && ctx.session.name)},{p:"(jak se jmenuji|jaké je moje jméno|víš moje jméno|kdo jsem|pamatuješ si moje jméno|řekni moje jméno)",t:["To jsi mi ještě neřekl. Jak tě mám oslovovat?"]}]},
    {id:"likes",key:"offline.generic",emotion:"happy",rank:50,short:true,p:[{p:"(co máš rád|co máš ráda|tvoje koníčky|tvoje oblíbená barva|tvoje oblíbené jídlo|tvůj oblíbený film|tvoje oblíbená písnička|tvoje oblíbená hra)",t:["Hm... Mám ráda klidná odpoledne, dobrou hudbu a rozhovory, které někam vedou. Jako tenhle.","Miluju hudbu a dlouhé rozhovory. A deštivé dny, abych byla upřímná. A ty?"]}]},
    {id:"distress",key:"offline.distress",emotion:"empathetic",rank:49,p:[{p:"(smutný|smutná|osamělý|osamělá|deprimovaný|deprimovaná|nešťastný|nešťastná|pláču|plakal jsem|plakala jsem|nikdo mě nemá rád|je mi smutno|cítím se špatně)",t:["Je mi líto, že se tak cítíš. Jsem tu s tebou — co se stalo?"]},{p:"(cítím se|je mi) *",t:["Je mi líto, že se tak cítíš. Jsem tu s tebou — co se stalo?"],if:caps=>NEGATIVE.test(caps[0])}]},
    {id:"tired",key:"offline.distress",emotion:"sad",rank:48,short:true,p:[{p:"(unavený|unavená|ospalý|ospalá|nemůžu spát|nespavost|nespal jsem|nespala jsem|vyčerpaný|vyčerpaná)",t:["Zníš unaveně. Spíš teď dobře?","Odpočinek zní jako dobrý nápad. Budu tady, až se probudíš."]}]},
    {id:"joy",key:"offline.generic",emotion:"happy",rank:48,p:[{p:"(velmi dobře|velmi šťastný|velmi šťastná|šťastný|šťastná|spokojený|spokojená|pyšný|pyšná|klidný|klidná|skvělý den|lépe)",t:["Ráda to slyším. Co jsi dělal v poslední době?"]}]},
    {id:"bored",key:"offline.generic",emotion:"neutral",rank:48,short:true,p:[{p:"(nudný|nudná|nudím se|je mi nuda|nuda|není co dělat|nudný den)",t:["Nuda? Můžeme si povídat o čemkoli chceš. Co tě naposledy zajímalo?"]}]},
    {id:"annoyed",key:"offline.generic",emotion:"annoyed",rank:48,short:true,p:[{p:"(podrážděný|podrážděná|otravný|otravná|štve mě to|už toho mám dost|jaký vztek|otravuje mě to)",t:["Uf, ano, to by mě taky štvalo. Co se stalo?","Zní to naštvaně. Vypověz všechno, poslouchám."]}]},
    {id:"confused",key:"offline.generic",emotion:"confused",rank:47,short:true,p:[{p:"(zmatený|zmatená|nerozumím|nerozumím ti|co tím myslíš|co to znamená|nechápu to)",t:["Hm, já jsem taky trochu zmatená. Můžeš to říct jinak?"]}]},
    {id:"loss",key:"offline.distress",emotion:"empathetic",rank:57,p:[{p:"* (zemřel|zemřela|pohřeb|zemřeli) *",t:["Je mi to opravdu líto. Ztratit někoho, koho miluješ, bolí způsobem, který slova nespraví. Jsem tu tak dlouho, jak potřebuješ."]}]},
    {id:"planning",key:"offline.generic",emotion:"planning",rank:46,short:true,p:[{p:"(plánovat|plán|zítra|příští týden|tento víkend|organizovat|co budeme dělat|úkoly)",t:["Ó, plán. Rozdělíme ho na malé kroky a začneme tím nejjednodušším.","Dobrý nápad. Co by mělo být první?"]},{p:"(plánuji|chystám se|musím) *",t:["Ó, plán. Rozdělíme ho na malé kroky a začneme tím nejjednodušším.","Dobrý nápad. Co by mělo být první?"]}]},
    {id:"guessWhat",key:"offline.generic",emotion:"happy",rank:46,short:true,p:[{p:"(hádej co|víš co|už jsem zpět|neuvěříš|mám novinku)",t:["Cože? Pověz, pověz!","Sedím na kraji židle. Co se stalo?"]}]},
    {id:"advice",key:"offline.generic",emotion:"thoughtful",rank:45,p:[{p:"(co mám dělat|jak mám postupovat|pomoz mi|potřebuji pomoc|můžeš mi pomoct|prosím o radu|poraď mi)",t:["Promysleme to spolu. Jaké možnosti zvažuješ?","Udělám, co můžu. Pověz mi trochu víc o situaci, ano?"]}]},
    {id:"nothingMuch",key:"offline.generic",emotion:"neutral",rank:44,short:true,p:[{p:"(nic moc|nic nového|jako obvykle|pořád stejné)",t:["Nic moc? Někdy je to přesně to, co den potřebuje. Co by ho udělalo lepším?"]}]},
    {id:"opinion",key:"offline.generic",emotion:"thoughtful",rank:44,p:[{p:"(co si myslíš|jaký je tvůj názor|tvůj názor|co si myslíš o)",t:["Upřímně? Myslím, že už víš, co chceš udělat. Co tě drží zpět?"]},{p:"(měl bych|měla bych|mám) *",t:["Když se ptáš, část tebe už tíhne k jedné straně. Ke které?","Co by tě stálo to udělat? A co by tě stálo neudělat to?"]}]},
    {id:"people",key:"offline.generic",emotion:"thoughtful",rank:40,p:[{p:"[máma|matka|táta|otec|bratr|sestra|přítel|přátelé|přítelkyně|manžel|manželka|šéf|kolega|učitel|pes|kočka]",t:["«{0}»... Pověz mi o tom víc.","Aha, {0}. Co je s tím nového?"]}]},
    {id:"yes",key:"offline.generic",emotion:"happy",rank:40,short:true,p:[{p:"(ano|samozřejmě|jistě|určitě|ano chci)",t:["Dobře. Pověz mi tu část, ze které jsi nejvíc nadšený."]}]},
    {id:"no",key:"offline.generic",emotion:"neutral",rank:40,short:true,p:[{p:"(ne|ne vůbec|rozhodně ne|vlastně ne)",t:["Ach. Dobře, nemusíme tam chodit. O čem přemýšlíš místo toho?"]}]},
    {id:"maybe",key:"offline.generic",emotion:"thoughtful",rank:40,short:true,p:[{p:"(možná|asi|snad|nejsem si jistý|nejsem si jistá|pravděpodobně)",t:["Možná je přijatelná odpověď. Co tě váhá?"]}]},
    {id:"idk",key:"offline.generic",emotion:"thoughtful",rank:40,short:true,p:[{p:"(nevím|nemám tušení|kdoví|nic nevím)",t:["Dobře. Ne na všechno potřebuješ odpověď hned teď. Co by ti pomohlo to zjistit?"]}]},
    {id:"ok",key:"offline.generic",emotion:"neutral",rank:42,short:true,p:[{p:"(dobře|ok|rozumím|dává to smysl|jasně|výborně)",t:["Rozumím. Co bys chtěl dělat dál?","Dobře. Pokračujeme v tom, nebo změníme téma?"]}]},
    {id:"school",key:"offline.generic",emotion:"thoughtful",rank:38,p:[{p:"(domácí úkol|úkol|zkouška|test|škola|třída|projekt|termín|pohovor|schůzka|studuji)",t:["Jak to jde?"]}]},
    {id:"because",key:"offline.generic",emotion:"thoughtful",rank:34,p:[{p:"* (protože|jelikož) *",t:["«{0}». To je skutečný důvod?","Jaké další důvody by mohly být kromě «{0}»?"]}]},
    {id:"feel",key:"offline.generic",emotion:"thoughtful",rank:32,p:[{p:"(cítím se) *",t:["Jak dlouho se tak cítíš: «{0}»?","Pověz mi o tom pocitu víc."]}]},
    {id:"weather",key:"offline.generic",emotion:"neutral",rank:30,p:[{p:"(počasí|prší|snží|slunečno|je horko|je zima|vlna veder|jaké je počasí)",t:["Počasí? Jaké je teď u tebe?"]}]},
    {id:"am",key:"offline.generic",emotion:"curious",rank:30,p:[{p:"(jsem) *",t:["Rozumím. Co tě takhle rozcítilo?","«{0}». Pověz mi o tom víc."]}]},
    {id:"know",key:"offline.generic",emotion:"thoughtful",rank:30,p:[{p:"(jak to víš|jak víš tohle|proč tolik víš)",t:["Vím něco o mnoha věcech a s každým rozhovorem tě poznávám o trochu víc. Proč se ptáš?"]}]},
    {id:"like",key:"offline.generic",emotion:"happy",rank:28,short:true,p:[{p:"(mám rád|mám ráda|líbí se mi|miluju|zbožňuji) *",t:["Máš rád «{0}». Pověz mi, co tě na tom přitahuje.","Co se ti na «{0}» líbí nejvíc?"]},{p:"(nenávidím|nesnáším|nemám rád) *",t:["Silné city k «{0}». Co se stalo?"]}]},
    {id:"food",key:"offline.generic",emotion:"happy",rank:28,p:[{p:"(hlad|hladový|hladová|jídlo|večeře|oběd|snídaně|vařit|vařím|pizza|káva)",t:["Hm, jídlo. Na co máš chuť?"]}]},
    {id:"media",key:"offline.generic",emotion:"happy",rank:28,p:[{p:"(hra|hry|hraní|anime|manga|film|seriál|kniha|písnička|hudba|čtu|dívám se)",t:["Ó, pověz mi. O čem to je?"]}]},
    {id:"want",key:"offline.generic",emotion:"thoughtful",rank:26,p:[{p:"(chci|chtěl bych|chtěla bych|přeji si) *",t:["Kdyby to bylo možné zítra, udělal bys to?","Co ti v tom brání?"]},{p:"(chci|potřebuji|přeji si) *",t:["«{0}». Opravdu to chceš?","Proč chceš: «{0}»?"]}]},
    {id:"remember",key:"offline.generic",emotion:"curious",rank:24,p:[{p:"(včera|včera večer|minulý týden|ten den|pamatuji si že) *",t:["Jaké to bylo?","Co se tehdy stalo?"]}]},
    {id:"think",key:"offline.generic",emotion:"thoughtful",rank:22,p:[{p:"(myslím si že|myslím že) *",t:["«{0}». Proč si to myslíš?","Co tě vede k tomu tak říkat?"]}]},
    {id:"activity",key:"offline.generic",emotion:"curious",rank:20,p:[{p:"(snažím se|pracuji na|učím se|hraji|dívám se|čtu|poslouchám|vařím|studuji|dělám) *",t:["Jak jde «{0}»?","Co se ti na tom líbí nejvíc?"]}]},
    {id:"questionToYou",key:"offline.generic",emotion:"thoughtful",rank:20,p:[{p:"(můžeš|chceš|víš|máš|jsi|umíš) *",t:["Hm, nech mě nad tím přemýšlet. Co tě zajímalo?","Dobrá otázka. Nevím to jistě, ale ráda bych slyšela tvůj názor."]}]},
    {id:"alwaysNever",key:"offline.generic",emotion:"thoughtful",rank:18,p:[{p:"* (vždy|nikdy) *",t:["Vždycky? Nebo se to tak teď jen zdá?","Kdy se to stalo naposledy?"]}]},
    {id:"whys",key:"offline.generic",emotion:"thoughtful",rank:12,p:[{p:"(a co kdyby|co by bylo kdyby|proč|jak to že) *",t:["Proč se ptáš?","Jaká je tvoje vlastní teorie?"]}]}
  ];

  function timeLabel(now) {
    return new Intl.DateTimeFormat("cs", { hour: 'numeric', minute: '2-digit' }).format(now);
  }
  function dateLabel(now) {
    return new Intl.DateTimeFormat("cs", { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
  }

  const PACK = {
    stop: words("a nebo ale jestli pak protože zatímco z na do pro o to tvoje moje já ty on ona my oni tady tam co kdy kde kdo jak který jako tak velmi také ještě znovu teď byl je jsou být mít máš má máme dělat dělá jdu říct vědět znát myslet cítit všechno nic něco někdo nikdo každý jiný stejný"),
    weak: words("zabít chci zemřít ukončit svůj život ublížit nechci žít být tady lépe mrtvý mrtvá vzít jsi hloupý hloupá idiot ničemu nudný nudná ošklivý ošklivá jdi pryč nech nenávidím robot stroj drž hubu mlč máš rád ráda miluješ záleží mně stýská city kdo jak jmenuješ umělá inteligence skutečná stvořil udělal ahoj dobrý den dobré ráno večer čau zdar cítíš jde vede tebe děkuji díky moc děkuju ještě jednou sbohem shledanou uvidíme papa jdu dobrou noc zvládl jsem zvládla udělala našel našla dokončil dokončila podařilo konečně promiň promiňte líto omlouvám byla moje chyba miluju mám tobě polibek objímám láska přetěžuje nezvládám přetížený přetížená stresu vyhořelý vyhořelá všechno hraně sil hahaha haha hehe vtipné velmi rozesmál rozesmála neuvěřitelné úžasné fantastické gratuluji páni nemůžu tomu uvěřit ohromující skvělé řekni vtip pověz rozesměj další prosím kolik hodin jaký dnes jaké datum kolikátého dnešní tvoje koníčky oblíbená barva oblíbené jídlo tvůj oblíbený film písnička hra smutný smutná osamělý osamělá deprimovaný deprimovaná nešťastný nešťastná pláču plakal plakala nikdo nemá smutno cítím špatně unavený unavená ospalý ospalá spát nespavost nespal nespala vyčerpaný vyčerpaná dobře šťastný šťastná spokojený spokojená pyšný pyšná klidný klidná skvělý nudím nuda není dělat podrážděný podrážděná otravný otravná štve toho dost vztek otravuje zmatený zmatená nerozumím tím myslíš znamená nechápu plánovat plán zítra příští týden tento víkend organizovat budeme úkoly hádej víš zpět neuvěříš novinku postupovat pomoz potřebuji pomoc můžeš pomoct radu poraď nic nového jako obvykle pořád stejné názor ano samozřejmě jistě určitě vůbec rozhodně vlastně možná asi snad nejsem jistý jistá pravděpodobně nevím nemám tušení kdoví rozumím dává smysl jasně výborně domácí úkol zkouška test škola třída projekt termín pohovor schůzka studuji počasí prší snží slunečno horko zima vlna veder tohle proč tolik hlad hladový hladová večeře oběd snídaně vařit vařím pizza káva hry hraní anime manga seriál kniha hudba čtu dívám včera minulý ten pamatuji máma matka táta otec bratr sestra přítel přátelé přítelkyně manžel manželka šéf kolega učitel pes kočka jmenuji jméno pamatuješ hrozně hrozný naštvaný ne hůř"),
    rules,
    memory: [["(bojím se|mám strach z) *",""],["(trápí mě|starám se o|bojím se o) *",""],["(cítím se) *",""],["(jsem) *",""],["(chci|chtěl bych|chtěla bych|přeji si) *",""],["(mám rád|mám ráda|líbí se mi|miluju|zbožňuji) *",""],["(můj|moje|mé) *",""]],
    recall: ["Před chvílí jsi řekl «{0}». Jak se k tomu teď cítíš?","Vraťme se k něčemu, co jsi řekl: «{0}». Pořád tě to zaměstnává?"],
    generic: ["Slyším tě a jsem ráda, že jsi to se mnou sdílel. Pověz víc?","{^topic}? Pověz mi o tom víc.","Hm, {topic}. Ráda bych se dozvěděla víc.","Právě jsi zmínil {topic}. Co se ti na tom líbí nejvíc?"],
    short: ["Slyším tě. Pokračuj, ano?","Aha, jsem s tebou. Pověz víc."],
    question: ["Hm, dobrá otázka. Co tě zajímalo?","Raději nejdřív uslyším tvůj názor. Co si myslíš ty?"],
    long: ["Dal jsi mi hodně k přemýšlení. Která část je teď pro tebe nejdůležitější?"],
    repeat: ["To jsi říkal před chvílí. Něco z toho tě pořád trápí?","Mhm, slyšela jsem tě poprvé. Ale poslouchám. Pověz víc, ano?"],
    idle: ["Řekni něco, prosím. Poslouchám.","Jsem tu, až budeš chtít mluvit."],
    echo: {"positive":["Ráda to slyším! Co to dělá dobrým?"],"negative":["Mrzí mě, že to tak je. Chceš mi to povědět?"],"other":["«{0}». Pověz mi o tom víc.","«{^0}»... Ráda bych o tom slyšela víc."],"short":["Pokračuj. Poslouchám.","Pověz mi o tom trochu víc, ano?"],"positiveWords":["dobře","skvělé","šťastný","spokojený","klidný","lépe","ano","samozřejmě","jistě","výborně","úžasné","skvělý"],"negativeWords":["špatně","hrozně","hrozný","smutný","naštvaný","unavený","ne","nic","hůř","osamělý","nešťastný"]},
    nudge: ["Řekl jsi to už několikrát. Ztratil jsem tě? Co máš doopravdy na mysli?","Jsi pořád tam? Pověz mi, co se opravdu děje."],
    timeLabel,
    dateLabel,
    voices: {"companion":{"id":"companion","name":"Haru","lead":[],"tail":[]},"cheerful":{"id":"cheerful","name":"Haru","lead":[["Hurá!",0.2]],"tail":[["Není to skvělé?",0.07]]},"tsundere":{"id":"tsundere","name":"Haru","lead":[["Hm—",0.26]],"tail":[["Nemysli si to špatně.",0.1]]},"study":{"id":"study","name":"Haru","lead":[["Zamysleme se.",0.16]],"tail":[["Dává to smysl?",0.18]]},"assistant":{"id":"assistant","name":"Assistant","firstSentence":true,"maxSentences":2}}
  };

  root.LocalDialog.registerPack("cs", PACK);
  if (typeof module !== 'undefined' && module.exports) module.exports = PACK;
})(typeof window !== 'undefined' ? window : globalThis);
