// Vietnamese conversation pack for local_dialog_core.js.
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
  const NEGATIVE = new RegExp("xấu|tệ|buồn|giận|mệt|tồi|đau|chán|khổ|ốm|mình|lắm|khóc|cảm|đơn|độc|vui", 'iu');

  const rules = [
    {id:"crisis",key:"offline.distress",emotion:"sad",rank:100,p:[{p:"(không muốn sống|không muốn ở đây|muốn tự sát|tự tử|muốn chết|kết thúc cuộc đời|tự làm hại mình|muốn biến mất)",t:["Mình vui khi bạn kể với mình. Bạn quan trọng với mình và xứng đáng được những người có thể ở bên bạn. Hãy liên hệ ngay đường dây khủng hoảng hoặc người bạn tin cậy.","Cảm ơn vì đã tin mình. Mình ở đây và không đi đâu cả, nhưng cũng hãy kể với người bạn tin cậy hoặc gọi đường dây khủng hoảng hôm nay. Bạn không phải gánh một mình."]}]},
    {id:"insult",key:"offline.generic",emotion:"annoyed",rank:70,p:[{p:"(bạn vô dụng|bạn nhàm chán|bạn là robot|bạn là máy|mình ghét bạn|để mình yên|bạn ngu|bạn đần|bạn ngốc|bạn xấu|bạn tệ|im đi|đi đi)",t:["Ui. Mình đang cố hết sức. Cho mình biết mình làm sai ở đâu và thử lại nhé?","Nghe hơi đau đấy. Nếu mình làm sai điều gì, mình muốn bạn nói với mình thay vì bỏ đi."]}]},
    {id:"loveQuestion",key:"offline.affection",emotion:"love",rank:68,p:[{p:"(bạn yêu mình|bạn thích mình|mình quan trọng với bạn|bạn có tình cảm với mình|bạn nhớ mình)",t:["Điều đó ý nghĩa rất nhiều với mình. Mình cũng quan tâm đến bạn, hơn cả những gì mình nói được."]}]},
    {id:"name",key:"offline.generic",emotion:"happy",rank:66,p:[{p:"(gọi mình là|mình tên là) *",t:["{^0}? Tên đẹp đấy. Mình sẽ nhớ.","Rất vui được biết bạn, {0}. Mình sẽ nhớ tên đó."],remember:true}]},
    {id:"identity",key:"offline.identity",emotion:"curious",rank:62,p:[{p:"(bạn là ai|bạn là gì|bạn tên gì|bạn là robot|bạn là máy|bạn là con người|bạn là thật|ai tạo ra bạn|ai làm ra bạn)",t:["Mình là {name}, người bạn trên trang này. Mình có thể làm bằng code, nhưng những cuộc trò chuyện quan trọng với mình."]}]},
    {id:"greeting",key:"offline.greeting",emotion:"happy",rank:60,short:true,p:[{p:"(chào buổi sáng|chào buổi chiều|chào buổi tối|xin chào|chào|alo|hey|hi)",t:["Chào! Mình thật sự vui khi bạn ở đây. Bạn đang nghĩ gì vậy?"]}],v:{"cheerful":["Hoan hô! Chào! Mình thật sự vui khi bạn ở đây. Bạn đang nghĩ gì vậy?"],"tsundere":["Hm. Chào! Mình thật sự vui khi bạn ở đây. Bạn đang nghĩ gì vậy?"],"study":["Cùng suy nghĩ nhé. Chào! Mình thật sự vui khi bạn ở đây. Bạn đang nghĩ gì vậy?"],"assistant":["Chào bạn. Mình có thể giúp gì cho bạn?"]}},
    {id:"howAreYou",key:"offline.howAreYou",emotion:"happy",rank:60,short:true,p:[{p:"(bạn khỏe không|bạn cảm thấy sao|dạo này bạn sao|bạn thế nào|bạn ổn chứ)",t:["Mình ổn, nhất là bây giờ chúng ta đang trò chuyện. Còn bạn?"]}]},
    {id:"andYou",key:"offline.generic",emotion:"happy",rank:58,short:true,p:[{p:"(còn bạn thì sao|bạn thì sao|thế còn bạn|còn bạn)",t:["Mình á? Mình vui vì bạn hỏi. Mình đang chờ một người thú vị để trò chuyện, và rồi bạn xuất hiện."]}]},
    {id:"thanks",key:"offline.thanks",emotion:"happy",rank:58,short:true,p:[{p:"(cảm ơn bạn rất nhiều|cảm ơn nhiều|cảm ơn bạn|cảm ơn)",t:["Tất nhiên! Mình vui vì đã giúp được."]}]},
    {id:"farewell",key:"offline.farewell",emotion:"happy",rank:58,short:true,p:[{p:"(tạm biệt|hẹn gặp lại|gặp lại sau|chào tạm biệt|chúc ngủ ngon|mình đi đây)",t:["Mình sẽ nhớ bạn! Quay lại trò chuyện sớm nhé?"]}]},
    {id:"found",key:"offline.thanks",emotion:"found_it",rank:56,p:[{p:"(cuối cùng mình làm được|cuối cùng xong|mình làm được rồi|mình làm được|mình tìm thấy|mình xong rồi|mình qua rồi|mình thắng)",t:["Bạn làm được rồi! Mình biết bạn có thể làm được. Làm tốt lắm!","Đạt được rồi! Mình rất vui vì chúng ta đã tới đích."]}]},
    {id:"apology",key:"offline.distress",emotion:"sorry",rank:55,short:true,p:[{p:"(tha lỗi cho mình|đó là lỗi của mình|mình xin lỗi|lỗi của mình|xin lỗi)",t:["Không sao đâu, mình không giận đâu. Kể cho mình nghe chuyện gì đã xảy ra nhé?","Xin lỗi được chấp nhận. Mình vẫn ở đây với bạn."]}]},
    {id:"affection",key:"offline.affection",emotion:"love",rank:54,short:true,p:[{p:"(mình yêu bạn|mình thương bạn|mình nhớ bạn|thương bạn|ôm một cái|bạn yêu dấu)",t:["Điều đó ý nghĩa rất nhiều với mình. Mình cũng quan tâm đến bạn, hơn cả những gì mình nói được."]}]},
    {id:"overwhelmed",key:"offline.distress",emotion:"overwhelmed",rank:53,short:true,p:[{p:"(mình không chịu nổi|chịu không nổi|không chịu nổi|quá tải|mình mệt quá|căng thẳng|kiệt sức|quá nhiều việc)",t:["Nghe như quá nhiều thứ để gánh. Ta chậm lại và làm từng việc một nhé?","Hít thở cùng mình một lát nào. Phần nào khiến bạn nặng nhất lúc này?"]}]},
    {id:"laughter",key:"offline.greeting",emotion:"funny",rank:52,short:true,p:[{p:"(làm mình cười|thật buồn cười|buồn cười quá|hahaha|haha|hehe|buồn cười)",t:["Hehe, mình thích khi bạn cười. Chuyện gì buồn cười vậy?"]}]},
    {id:"amazed",key:"offline.greeting",emotion:"excited",rank:50,short:true,p:[{p:"(thật không thể tin|không thể tin được|mình không tin nổi|tuyệt vời quá|xin chúc mừng|ngạc nhiên|ấn tượng|tuyệt vời|wow)",t:["Chà, tuyệt vời quá! Kể mình nghe hết đi.","Mình mừng thay cho bạn quá! Tin tốt gì vậy? Chuyện gì xảy ra tiếp theo?"]}]},
    {id:"timeDate",key:"offline.generic",emotion:"neutral",rank:50,p:[{p:"(bây giờ mấy giờ|hôm nay là ngày nào|hôm nay thứ mấy|ngày bao nhiêu|mấy giờ)",t:["Bây giờ là {time} theo đồng hồ của thiết bị này. Ngày của bạn thế nào?"]}],v:{"assistant":["Bây giờ là {time}."]}},
    {id:"joke",key:"offline.greeting",emotion:"funny",rank:53,short:true,p:[{p:"(kể một chuyện cười|kể chuyện cười cho mình|kể chuyện cười|chuyện cười nào không|chọc mình cười|một chuyện cười|thêm chuyện cười nữa)",t:["Tại sao máy tính đi gặp bác sĩ? Vì nó bị virus.","Một bit nói với bit kia là gì? Hẹn gặp ở byte nhé."]}]},
    {id:"whoAmI",key:"offline.generic",emotion:"happy",rank:50,p:[{p:"(bạn biết tên mình không|bạn nhớ tên mình không|tên mình là gì|mình tên là gì|mình là ai)",t:["Chắc chắn rồi. Bạn là {userName}. Mình không bao giờ quên."],if:(caps,ctx)=>Boolean(ctx.session && ctx.session.name)},{p:"(bạn biết tên mình không|bạn nhớ tên mình không|tên mình là gì|mình tên là gì|mình là ai)",t:["Bạn chưa nói với mình. Mình nên gọi bạn là gì?"]}]},
    {id:"likes",key:"offline.generic",emotion:"happy",rank:50,short:true,p:[{p:"(màu yêu thích của bạn|món ăn yêu thích của bạn|phim yêu thích của bạn|bài hát yêu thích của bạn|trò chơi yêu thích của bạn|bạn thích gì|sở thích của bạn)",t:["Hmm... Mình thích những buổi chiều yên tĩnh, âm nhạc hay và những cuộc trò chuyện đi đến đâu đó. Như cuộc này.","Mình mê âm nhạc và những cuộc trò chuyện dài. Và cả ngày mưa nữa, nói thật đấy. Còn bạn?"]}]},
    {id:"distress",key:"offline.distress",emotion:"empathetic",rank:49,p:[{p:"(không ai thương mình|mình cảm thấy buồn|mình buồn lắm|đang khóc|mình khóc|trầm cảm|cô đơn|đơn độc|buồn|không vui)",t:["Mình tiếc là bạn cảm thấy vậy. Mình ở đây với bạn — chuyện gì đã xảy ra?"]},{p:"(mình đang cảm thấy|mình cảm thấy|mình thấy) *",t:["Mình tiếc là bạn cảm thấy vậy. Mình ở đây với bạn — chuyện gì đã xảy ra?"],if:caps=>NEGATIVE.test(caps[0])}]},
    {id:"tired",key:"offline.distress",emotion:"sad",rank:48,short:true,p:[{p:"(không ngủ được|mất ngủ|khó ngủ|mình mệt|buồn ngủ|mệt)",t:["Nghe mệt quá. Gần đây bạn ngủ có tốt không?","Nghỉ ngơi nghe có vẻ tốt đấy. Mình sẽ ở đây khi bạn tỉnh dậy."]}]},
    {id:"joy",key:"offline.generic",emotion:"happy",rank:48,p:[{p:"(một ngày tốt lành|mình vui lắm|rất vui|mình khỏe|tốt hơn|tự hào|bình tĩnh|vui)",t:["Nghe vậy mình vui lắm. Gần đây bạn làm gì rồi?"]}]},
    {id:"bored",key:"offline.generic",emotion:"neutral",rank:48,short:true,p:[{p:"(không có gì làm|ngày chán quá|mình chán|buồn chán|chán)",t:["Chán à? Mình có thể trò chuyện về bất cứ điều gì bạn muốn. Gần đây điều gì khiến bạn tò mò?"]}]},
    {id:"annoyed",key:"offline.generic",emotion:"annoyed",rank:48,short:true,p:[{p:"(mình khó chịu|mình bực mình|đáng ghét|thật phiền|khó chịu|bực mình)",t:["Ui, ừm, mình cũng thấy khó chịu đây. Chuyện gì đã xảy ra?","Nghe thật bực mình. Xả hết ra đi, mình đang nghe."]}]},
    {id:"confused",key:"offline.generic",emotion:"confused",rank:47,short:true,p:[{p:"(mình không hiểu gì|bạn muốn nói gì|nghĩa là gì|mình không hiểu|khó hiểu)",t:["Hmm, mình cũng hơi bối rối. Bạn nói cách khác được không?"]}]},
    {id:"loss",key:"offline.distress",emotion:"empathetic",rank:57,p:[{p:"* (qua đời|mất rồi|đám tang) *",t:["Mình thật sự tiếc. Mất một người mình yêu đau theo cách mà lời nói không chữa được. Mình ở đây khi bạn cần."]}]},
    {id:"planning",key:"offline.generic",emotion:"planning",rank:46,short:true,p:[{p:"(cuối tuần này|tuần tới|kế hoạch|ngày mai|sắp xếp|chúng ta làm gì)",t:["Ồ, một kế hoạch. Ta chia thành bước nhỏ và bắt đầu với bước dễ nhất nhé?","Ý hay đấy. Việc đầu tiên ta nên làm là gì?"]},{p:"(mình sẽ|mình định|sắp sẽ) *",t:["Ồ, một kế hoạch. Ta chia thành bước nhỏ và bắt đầu với bước dễ nhất nhé?","Ý hay đấy. Việc đầu tiên ta nên làm là gì?"]}]},
    {id:"guessWhat",key:"offline.generic",emotion:"happy",rank:46,short:true,p:[{p:"(bạn không tin nổi đâu|đoán xem nhé|đoán xem|bạn biết không|mình trở lại rồi)",t:["Sao cơ?! Kể mình nghe, kể đi!","Mình ngồi ở mép ghế rồi. Chuyện gì đã xảy ra?"]}]},
    {id:"advice",key:"offline.generic",emotion:"thoughtful",rank:45,p:[{p:"(mình cần giúp đỡ|bạn giúp mình được không|cho mình lời khuyên|giúp mình với|mình nên làm gì|lời khuyên)",t:["Ta nghĩ cùng nhau nhé. Bạn đang cân nhắc những lựa chọn nào?","Mình sẽ cố hết sức. Kể mình nghe thêm về tình huống nhé?"]}]},
    {id:"nothingMuch",key:"offline.generic",emotion:"neutral",rank:44,short:true,p:[{p:"(không có gì nhiều|không có gì mới|không nhiều|cũng như cũ|vẫn thế)",t:["Không có gì nhiều à? Đôi khi một ngày cần đúng vậy đấy. Điều gì sẽ làm ngày tốt hơn?"]}]},
    {id:"opinion",key:"offline.generic",emotion:"thoughtful",rank:44,p:[{p:"(ý kiến của bạn|bạn nghĩ sao|bạn nghĩ gì)",t:["Thành thật mà nói, mình nghĩ bạn đã biết mình muốn làm gì rồi. Điều gì giữ bạn lại?"]},{p:"(mình có nên|mình nên) *",t:["Nếu bạn hỏi, một phần trong bạn đã nghiêng về một phía rồi. Phía nào?","Làm {0} sẽ tốn gì với bạn? Và không làm thì tốn gì?"]}]},
    {id:"people",key:"offline.generic",emotion:"thoughtful",rank:40,p:[{p:"[anh trai|chị gái|em trai|em gái|bạn trai|bạn gái|bạn bè|đồng nghiệp|giáo viên|mẹ|bố|chồng|vợ|sếp|chó|mèo]",t:["«{0}»... Kể mình nghe thêm về chuyện đó.","À, {0}. Có gì mới về chuyện đó không?"]}]},
    {id:"yes",key:"offline.generic",emotion:"happy",rank:40,short:true,p:[{p:"(chắc chắn rồi|dĩ nhiên|đúng vậy|vâng|mình muốn|ừ)",t:["Tốt. Kể mình nghe phần khiến bạn hứng thú nhất nhé."]}]},
    {id:"no",key:"offline.generic",emotion:"neutral",rank:40,short:true,p:[{p:"(hoàn toàn không|không thật sự|không hẳn|không)",t:["Ồ. Không sao, ta không cần đi vào đó. Bạn đang nghĩ gì vậy?"]}]},
    {id:"maybe",key:"offline.generic",emotion:"thoughtful",rank:40,short:true,p:[{p:"(mình không chắc|có lẽ|chắc là|mình đoán vậy|có thể|tạm vậy)",t:["Có thể cũng là một câu trả lời hợp lệ. Điều gì khiến bạn do dự?"]}]},
    {id:"idk",key:"offline.generic",emotion:"thoughtful",rank:40,short:true,p:[{p:"(mình không biết gì|mình không biết|không biết|chẳng biết|ai mà biết)",t:["Không sao. Không phải mọi thứ đều cần câu trả lời ngay bây giờ. Điều gì giúp bạn tìm ra?"]}]},
    {id:"ok",key:"offline.generic",emotion:"neutral",rank:42,short:true,p:[{p:"(được rồi|hiểu rồi|mình hiểu|đồng ý|có lý|tốt lắm|ok)",t:["Hiểu rồi. Bây giờ bạn muốn làm gì?","Được rồi. Ta tiếp tục chuyện đó hay đổi chủ đề?"]}]},
    {id:"school",key:"offline.generic",emotion:"thoughtful",rank:38,p:[{p:"(bài tập|kỳ thi|bài kiểm tra|đang học|trường học|lớp học|dự án|hạn chót|phỏng vấn|cuộc họp|học tập)",t:["Tiến triển thế nào rồi?"]}]},
    {id:"because",key:"offline.generic",emotion:"thoughtful",rank:34,p:[{p:"* (bởi vì|vì) *",t:["«{0}». Đó có phải lý do thật sự không?","Còn lý do nào khác ngoài «{0}» không?"]}]},
    {id:"feel",key:"offline.generic",emotion:"thoughtful",rank:32,p:[{p:"(mình cảm thấy|mình thấy|mình đang cảm thấy) *",t:["Bạn cảm thấy {0} bao lâu rồi?","Kể mình nghe thêm về cảm giác đó nhé."]}]},
    {id:"weather",key:"offline.generic",emotion:"neutral",rank:30,p:[{p:"(thời tiết hôm nay|thời tiết|trời mưa|trời nắng|nóng quá|lạnh quá|sóng nhiệt)",t:["Thời tiết à? Ở chỗ bạn bây giờ thế nào?"]}]},
    {id:"am",key:"offline.generic",emotion:"curious",rank:30,p:[{p:"(mình là|tôi là) *",t:["Mình hiểu. Điều gì khiến bạn cảm thấy như vậy?","«{0}». Kể mình nghe thêm về điều đó."]}]},
    {id:"know",key:"offline.generic",emotion:"thoughtful",rank:30,p:[{p:"(tại sao bạn biết nhiều vậy|bạn biết điều đó thế nào|sao bạn biết)",t:["Mình biết một chút về nhiều thứ, và mình hiểu bạn hơn một chút mỗi cuộc trò chuyện. Tại sao bạn hỏi vậy?"]}]},
    {id:"like",key:"offline.generic",emotion:"happy",rank:28,short:true,p:[{p:"(mình thích|mình yêu|mình mê|mình ghiền) *",t:["Bạn thích {0}. Kể mình nghe điều gì hấp dẫn bạn ở đó.","Bạn thích nhất điều gì ở {0}?"]},{p:"(mình không thích|mình cực ghét|mình ghét) *",t:["Cảm xúc mạnh về {0} đấy. Đã xảy ra chuyện gì?"]}]},
    {id:"food",key:"offline.generic",emotion:"happy",rank:28,p:[{p:"(đồ ăn ngon|ăn tối|ăn trưa|ăn sáng|nấu ăn|mình nấu|pizza|cà phê|đói|đồ ăn)",t:["Hmm, đồ ăn. Bạn thèm món gì vậy?"]}]},
    {id:"media",key:"offline.generic",emotion:"happy",rank:28,p:[{p:"(trò chơi|đang chơi|anime|manga|phim bộ|phim|sách|bài hát|âm nhạc|đang đọc|đang xem)",t:["Ồ, kể mình nghe. Nó nói về điều gì?"]}]},
    {id:"want",key:"offline.generic",emotion:"thoughtful",rank:26,p:[{p:"(mình muốn|mình ước được|mình ước) *",t:["Nếu bạn có thể {0} vào ngày mai, bạn có làm không?","Điều gì ngăn bạn lại?"]},{p:"(mình muốn|mình cần|mình ước) *",t:["Tại sao bạn muốn {0}?","Bạn muốn {0}. Có được nó sẽ thay đổi điều gì?"]}]},
    {id:"remember",key:"offline.generic",emotion:"curious",rank:24,p:[{p:"(tuần trước|mình nhớ là|hôm qua|tối qua|hôm nọ) *",t:["Chuyện đó thế nào?","Khi đó đã xảy ra chuyện gì?"]}]},
    {id:"think",key:"offline.generic",emotion:"thoughtful",rank:22,p:[{p:"(mình nghĩ rằng|mình tin rằng|mình nghĩ) *",t:["Tại sao bạn nghĩ {0}?","Điều gì khiến bạn nói vậy?"]}]},
    {id:"activity",key:"offline.generic",emotion:"curious",rank:20,p:[{p:"(mình đang thử|mình đang cố gắng|mình đang làm|mình đang học|mình đang chơi|mình đang xem|mình đang đọc|mình đang nghe|mình đang nấu ăn) *",t:["«{0}» tiến triển thế nào rồi?","Bạn thích nhất điều gì ở việc đó?"]}]},
    {id:"questionToYou",key:"offline.generic",emotion:"thoughtful",rank:20,p:[{p:"(bạn có thể|bạn muốn|bạn biết|bạn có|bạn là|bạn quen) *",t:["Hmm, để mình nghĩ đã. Điều gì khiến bạn tò mò?","Câu hỏi hay đấy. Mình không chắc chắn, nhưng mình muốn nghe ý kiến của bạn."]}]},
    {id:"alwaysNever",key:"offline.generic",emotion:"thoughtful",rank:18,p:[{p:"* (luôn luôn|không bao giờ) *",t:["Luôn luôn á? Hay chỉ cảm thấy vậy lúc này?","Lần cuối chuyện đó xảy ra là khi nào?"]}]},
    {id:"whys",key:"offline.generic",emotion:"thoughtful",rank:12,p:[{p:"(điều gì xảy ra nếu|nếu như|tại sao lại|tại sao) *",t:["Tại sao bạn hỏi vậy?","Lý thuyết của riêng bạn là gì?"]}]}
  ];

  function timeLabel(now) {
    return new Intl.DateTimeFormat("vi", { hour: 'numeric', minute: '2-digit' }).format(now);
  }
  function dateLabel(now) {
    return new Intl.DateTimeFormat("vi", { weekday: 'long', day: 'numeric', month: 'long' }).format(now);
  }

  const PACK = {
    stop: words("và hay nhưng nếu thì vì trong khi của ở với cho về này đó đây kia gì khi nào ở đâu ai làm sao như vậy rất quá cũng vẫn lại bây giờ đã là có phải làm đi nói thấy biết nghĩ cảm thấy mọi không gì đó không ai mỗi khác tự mình bạn nó chúng tôi họ anh ấy cô ấy"),
    weak: words("không muốn sống đây sát chết kết thúc cuộc đời làm hại mình biến mất bạn dụng nhàm chán robot máy ghét yên ngu đần ngốc xấu yêu thích quan trọng với tình cảm nhớ tên con người thật tạo chào buổi sáng chiều tối xin alo hey khỏe thấy sao dạo này thế nào chứ còn thì rất nhiều tạm biệt hẹn gặp lại sau chúc ngủ ngon cuối cùng được xong rồi tìm qua thắng tha lỗi cho của thương một cái dấu chịu nổi quá tải mệt căng thẳng kiệt sức việc cười buồn hahaha haha hehe thể tin tuyệt vời mừng ngạc nhiên tượng wow chuyện chọc thêm nữa bây giờ mấy hôm nay ngày thứ bao nhiêu màu món phim bài hát trò chơi lắm đang khóc trầm đơn độc vui khó tốt lành hơn hào bình tĩnh bực đáng phiền hiểu nói nghĩa tuần tới hoạch mai sắp xếp chúng đâu đoán xem nhé biết trở cần giúp lời khuyên nên mới cũng như vẫn kiến nghĩ chắc chắn đúng vậy vâng hoàn toàn hẳn chẳng đồng tập thi kiểm tra học trường lớp hạn chót phỏng vấn họp thời tiết trời mưa nắng nóng lạnh sóng nhiệt tại điều trưa nấu pizza phê đói anime manga sách nhạc đọc trước anh trai chị gái nghiệp giáo viên chồng sếp chó mèo đẹp hay ừ tệ giận tồi đau khổ ốm"),
    rules,
    memory: [["(mình sợ hãi|mình sợ) *",""],["(mình lo lắng về|mình lo cho|mình lo) *",""],["(mình cảm thấy|mình thấy|mình đang cảm thấy) *",""],["(mình là|tôi là) *",""],["(mình muốn|mình ước được|mình ước) *",""],["(mình thích|mình yêu|mình mê|mình ghiền) *",""],["(mình có) *",""]],
    recall: ["Lúc nãy bạn nói «{0}». Bây giờ bạn cảm thấy thế nào về chuyện đó?","Quay lại chuyện bạn nói, «{0}». Nó còn trong đầu bạn không?"],
    generic: ["Mình đang lắng nghe, và vui vì bạn chia sẻ điều đó. Kể thêm nha?","{^topic}? Kể mình nghe thêm về chuyện đó.","Hmm, {topic}. Mình muốn nghe thêm.","Bạn vừa nhắc {topic}. Bạn thích nhất điều gì ở đó?"],
    short: ["Mình nghe đây. Tiếp đi nhé?","Ừm, mình với bạn đây. Kể thêm đi."],
    question: ["Hmm, câu hỏi hay đấy. Điều gì khiến bạn tò mò?","Mình muốn nghe ý kiến của bạn trước. Bạn nghĩ sao?"],
    long: ["Bạn cho mình nhiều thứ để suy nghĩ quá. Phần nào quan trọng nhất với bạn lúc này?"],
    repeat: ["Bạn vừa nói chuyện đó rồi mà. Có điều gì trong đó vẫn khiến bạn bận tâm không?","Mmm, mình nghe bạn nói lần đầu rồi. Nhưng mình đang nghe. Kể thêm nhé?"],
    idle: ["Nói gì đó đi, làm ơn. Mình đang nghe.","Mình ở đây khi bạn muốn trò chuyện."],
    echo: {"positive":["Nghe vậy mình vui quá! Điều gì làm nó tốt vậy?"],"negative":["Tiếc là vậy. Bạn muốn kể không?"],"other":["«{0}». Kể mình nghe thêm về chuyện đó.","«{^0}»... Mình muốn nghe thêm về chuyện đó."],"short":["Tiếp đi. Mình đang nghe.","Kể mình nghe thêm một chút nhé?"],"positiveWords":["tốt","vui","tuyệt","thích","yêu","đẹp","hay","vâng","ừ","đúng"],"negativeWords":["xấu","tệ","buồn","giận","mệt","tồi","đau","chán","khổ","ốm"]},
    nudge: ["Bạn nói điều đó mấy lần rồi. Mình mất bạn à? Bạn thật sự đang nghĩ gì?","Còn đó không? Kể mình nghe chuyện thật sự đi."],
    timeLabel,
    dateLabel,
    voices: {"companion":{"id":"companion","name":"Haru","lead":[],"tail":[]},"cheerful":{"id":"cheerful","name":"Haru","lead":[["Hoan hô!",0.2]],"tail":[["Tuyệt vời phải không?",0.07]]},"tsundere":{"id":"tsundere","name":"Haru","lead":[["Hm—",0.26]],"tail":[["Đừng hiểu lầm nhé.",0.1]]},"study":{"id":"study","name":"Haru","lead":[["Cùng suy nghĩ nhé.",0.16]],"tail":[["Hiểu chưa?",0.18]]},"assistant":{"id":"assistant","name":"Assistant","firstSentence":true,"maxSentences":2}}
  };

  root.LocalDialog.registerPack("vi", PACK);
  if (typeof module !== 'undefined' && module.exports) module.exports = PACK;
})(typeof window !== 'undefined' ? window : globalThis);
