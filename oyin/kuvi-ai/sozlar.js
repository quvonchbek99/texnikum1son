/*!
 * Kuvi so'zlari — Kuvi ishlatadigan va ishlatmaydigan so'zlar BITTA joyda.
 * Shu ro'yxat ulangan joylar: Kuvi AI (kuvi-ai.html, texnikum1son.uz), AI ustoz (ai-ustoz.html),
 * viktorina va sinf o'yinlaridagi Kuvi gaplari (ka-kuvi.js), «Tushunmadim?» yordamchisi (ka-tushun.js).
 *
 *  ===================== SO'ZLARNI SHU YERGA YOZING =====================
 *  maqtov    — to'g'ri javobda          erkalash — mehr bilan murojaat
 *  tegajoq   — xato qilganda aytiladigan HAZIL GAPLAR (laqabsiz, haqoratsiz — hech kimni kamsitmaydi)
 *  dalda     — xatodan keyin ruh berish  undov    — his-hayajon so'zlari
 *  gaplar    — Kuvi o'rni kelganda aytadigan tayyor gaplar
 *  taqiq     — Kuvi HECH QACHON aytmaydigan so'z va iboralar (bu so'z bor gap chiqmaydi)
 *  =======================================================================
 *  QAT'IY QOIDA (2026-12-08): Kuvi so'kinmaydi, o'quvchiga laqab qo'ymaydi, uni hayvon yoki sabzavotga o'xshatmaydi,
 *  «qasos olaman / qasos olamiz / o'ch olaman» demaydi. Bu faqat AI ga aytilgan qoida emas:
 *  KuviSoz.tozala(matn) — AI yozgan har qanday javobdan bunday so'zlarni chiqishdan OLDIN olib tashlaydi.
 *
 *  Saytda qo'shimcha so'zlar: kuvi-ai.html → «🗂 Kuvi so'zlari» (o'sha brauzerda saqlanadi).
 *  ES5 — eski telefonlarda ham ishlaydi.
 */
window.KUVI_SOZLAR = {
  v: "2026-12-17",
  maqtov: ["barakalla", "ofarin", "qoyil", "ajoyib", "zo'r", "yashavor", "mukammal", "a'lo", "daho", "bilimdon", "chempion", "aqlli", "chaqqon", "zehnli", "uddaburon"],
  erkalash: ["poponam", "jonim", "asalim", "yulduzim", "chempionim", "qo'zichog'im", "do'mbog'im", "akam", "ukam", "polvonim", "botirim", "opajon", "singlim", "kampirim", "malikam", "gulim", "toychog'im", "shunqorim", "do'stim",
    "shirinim", "oppog'im", "azizim", "qadrdonim", "quyoshim", "oltinim", "arslonim", "lochinim", "bahodirim", "bo'talog'im", "kenjatoyim", "zukkoginam", "aqlliginam", "bilimdonim", "ko'zim nuri", "mehribonim"],
  tegajoq: ["Voy-bo'y, bu safar shoshib qoldik-ku!", "Hay-hay, savolni oxirigacha o'qidikmi?", "Bu savol ayyor ekan — yana bir qaraylik!", "Miyani bir charxlab olamiz!", "Kalkulyatorim ham hayron qoldi!",
    "Oho, bu javob boshqa savolniki ekan!", "Shoshma-shoshma, bir nafas olib, qayta o'ylaymiz.", "Voy, simlarim chigallashib ketdi — birga yechamiz!", "Voy xumpar-ey, sal shoshib qolding-ku!"],
  dalda: ["xafa bo'lma", "hech qisi yo'q", "qo'rqma", "keyingisini topasan", "birga topamiz", "yana bir urin", "sen uddalaysan", "xato — bilimning birinchi qadami", "keyingisida albatta uddalaymiz"],
  undov: ["Voy!", "Voy-bo'y!", "Ha-ha!", "Hay-hay!", "Ey!", "Ana!", "Qarang-a!", "Ie!", "Oho!"],
  gaplar: ["Bu savol sizni yengdi... hozircha! Keyingisida albatta uddalaymiz.", "Xato — bilimning birinchi qadami, qani, yana bir urinib ko'ramiz!"],
  taqiq: ["qasos", "o'ch olamiz", "o'ch olaman", "o'ch olish", "jazolayman", "uraman", "o'ldiraman", "yo'q qilaman",
    "ahmoq", "jinni", "nodon", "befarosat", "la'nat", "tentak", "eshakvoy", "eshshakvoy", "eshshak", "eshak voy", "qovoq kalla", "tarvuz kalla", "qovun kalla", "oshqovoq kalla", "qovunjon",
    "laqma", "landovur", "mijg'ov", "uyquchi", "galvars", "kallavaram", "aqlsiz", "ovsar",
    "silly goose", "pumpkin head", "noodle brain", "sleepyhead", "тыковка", "растеряшка", "голова садовая", "дурак", "идиот"]
};

(function () {
  "use strict";
  if (window.KuviSoz) return;
  var K = window.KUVI_SOZLAR, TUR = ["maqtov", "erkalash", "tegajoq", "dalda", "undov", "gaplar", "taqiq"];
  var LS = "ka.kuvi.soz";
  function qosh() { try { return JSON.parse(localStorage.getItem(LS) || "{}") || {}; } catch (e) { return {}; } }
  function uniq(a) { var o = [], s = {}; for (var i = 0; i < a.length; i++) { var w = String(a[i] || "").trim(), k = w.toLowerCase(); if (w && !s[k]) { s[k] = 1; o.push(w); } } return o; }

  /* ======================= QAT'IY FILTR ======================= */
  var APC = "\\u0027\\u2018\\u2019\\u02BB\\u02BC`\\u00B4";   // apostrof ko'rinishlari: ' ‘ ’ ʻ ʼ ` ´
  var AP = "[" + APC + "]";
  var KEYIN = "(?![a-z0-9" + APC + "])";                    // so'z shu yerda tugaydi (lotin)
  // qolipda  '  — apostrof bo'lishi ham, bo'lmasligi ham mumkin;  #  — apostrof bo'lishi shart («o'ch» ≠ «och»)
  function rx(src, fl) { return new RegExp(src.replace(/'/g, AP + "?").replace(/#/g, AP), fl || "gi"); }
  // 1) «qasos olaman / olamiz…», «o'ch olaman…» — faqat Kuvi yoki o'quvchi nomidan (1–2-shaxs, buyruq); «u qasos oldi» kabi tarixiy gapga tegilmaydi
  var QASOS = rx("\\b(?:shirin\\s+)?(?:qasos|o#ch)(?:i?(?:m|ng|miz|ngiz)?(?:ni)?)?\\s+ol(amiz|aman|aylik|ayin|ay|asan|asiz|adi|inglar|ing|gin|moqchi[a-z]*|sak|sam|ish\\s+(?:vaqti|payti)[a-z]*)?" + KEYIN);
  var QASOS2 = rx("\\bqasos\\s*(?:vaqti|payti)(\\s+keldi)?" + KEYIN), QASOS3 = rx("\\bqasos\\s*!+");
  var KR = "\\u0400-\\u04FF", OLD = "(^|[^" + KR + "])", SON = "(?![" + KR + "])";
  var QASOS_K = new RegExp(OLD + "(?:қасос|ўч)(?:и(?:м|нг|миз)?(?:ни)?)?\\s+ол(аман|амиз|айлик|ай|инг|гин)?" + SON, "gi"); // қасос оламан…
  var QASOS_R = new RegExp(OLD + "(?:я\\s+|мы\\s+)?(?:отомщу|отомстим)" + SON, "gi");                                  // отомщу, отомстим
  var QASOS_E = /\b(?:(?:get|take|have|taking|getting)\s+(?:my|our|your|sweet|some)?\s*revenge|revenge\s+time)\b/gi;
  // 2) har doim haqorat bo'ladigan laqablar — qayerda uchrasa ham olib tashlanadi
  // «eshak»ning barcha yozilishi: eshak, eshshak, eshhak, eshaak…
  var ESH = "e(?:s+h+)+a+k+";
  var LAQAB = ["qovoq\\s*kalla", "tarvuz\\s*kalla", "qovun\\s*kalla", "oshqovoq\\s*kalla", "sho'rva\\s*kalla", "bo'sh\\s*kalla", "kalla\\s*qovoq", ESH + "\\s*miya", "tovuq\\s*miya",
    ESH + "\\s*-?\\s*(?:voy|boy|toy|vachcha|jon)", "tentakvoy", "ahmoqvoy", "qovunjon", "oshqovoqcha", "oshqovoqvoy", "laqmajon", "laqmavoy", "mijg'ovvoy", "landovurvoy", "uyquchivoy",
    "galvars", "kallavaram", "kaltafahm", "esipast", "pandavaqi", "ovsar"];
  var LAQAB_RX = rx("\\b(?:" + LAQAB.join("|") + ")(lar)?(?:jon|voy|cha)?(?:im|ing|ingiz|imiz|ginam)?(?:jon)?(?:im)?" + KEYIN);
  var LAQAB_X = /\b(?:silly\s+goose|pumpkin\s*head|noodle\s*brain|sleepy\s*head|dumb\s*head|bird\s*brain)s?\b/gi;
  var LAQAB_R = new RegExp(OLD + "(?:тыковка|голова\\s+садовая|растеряшка|балда|балбес|тупица|бестолочь)" + SON, "gi"); // тыковка, голова садовая, растеряшка, балда, балбес, тупица, бестолочь
  var LAQAB_K = new RegExp(OLD + "(?:эш+ак\\s*-?\\s*(?:вой|бой|той|вачча|жон)[" + KR + "]*)" + SON, "gi"); // эшаквой, эшшаквой
  // 3) oddiy ma'nosi ham bor so'zlar (eshak — hayvon, qovun — poliz ekini, ahmoq — ertakdagi sifat): faqat ODAMGA QARATILGANDA olib tashlanadi
  var HAYVON = ESH + "|ho'kiz|mol|cho'chqa|to'ng'iz|maymun|it|tuya|qovun|tarvuz|oshqovoq|qovoq|sholg'om|turp";
  var SIFAT = "ahmoq|jinni|tentak|nodon|befarosat|laqma|landovur|mijg'ov|uyquchi|dangasa|yalqov|anqov|bekorchi|aqlsiz";
  var QAR = HAYVON + "|" + SIFAT;
  var UNDOV = "he+y|ey|hoy|voy|hay|eh|ie|obbo";
  var QOSH = "(lar)?(?:jon|voy|cha)?(?:im|ing|ginam)?(?:jon)?(?:im)?";
  var EY = "-\\s*(?:ey|a|ku|da|yu)" + KEYIN;
  var OXIR = "(?=\\s*(?:" + EY + "|[,!?.\\u2026;:\\)]|$))", QATTIQ = "(?=\\s*(?:" + EY + "|[!?]|$))";
  var QAR1 = rx("\\b(" + UNDOV + ")(,?\\s+)(?:" + QAR + ")" + QOSH + OXIR);                                           // «Ey oshqovoq,» «Voy qovun-ey»
  var QAR2a = rx("\\b(?:" + SIFAT + ")(?:(mi)(siz|san)|(siz|san)(mi|lar)?)(?:\\s*-\\s*(?:ku|a|da))?" + KEYIN);          // «ahmoqmisan», «tentaksiz»
  var QAR2b = rx("\\b(?:" + HAYVON + ")(?:(mi)(siz|san)|(san)(mi|lar)?)(?:\\s*-\\s*(?:ku|a|da))?" + KEYIN);             // «eshaksan» («qovunsiz» = qovuni yo'q — tegilmaydi)
  var QAR3 = rx("\\b(?:" + QAR + ")\\s+(ekansan|ekansiz|ekansizlar|bo'lma|bo'lmang|bo'lmanglar|bo'lib\\s+qolding|bo'lib\\s+qoldingiz|emasmisan)" + KEYIN);
  var KUCH = "(?:g'irt|haqiqiy|rosa|qip-qizil|bitta)\\s+";
  var QAR4a = rx("\\b(sen|san|siz|sizlar)\\s+(?:" + KUCH + ")?(?:" + SIFAT + ")" + QOSH + OXIR);                        // «sen tentak,»
  var QAR4b = rx("\\b(sen|san|siz|sizlar)\\s+(?:" + KUCH + "(?:" + HAYVON + ")" + QOSH + OXIR + "|(?:" + HAYVON + ")" + QOSH + QATTIQ + ")"); // «sen g'irt eshak», «sen eshak!»
  var QAR5 = rx("(^|[.!?\\u2026]\\s+|\\n\\s*)(?:" + SIFAT + ")" + QOSH + "(?=\\s*(?:" + EY + "|,[^.!?\\n]{0,80}[!?]|!))", "gim"); // gap boshida undov bilan: «Uyquchi, uyg'on!»
  var QAR6 = rx("\\b(?:" + QAR + ")(lar)?(?:im|ing|ginam|jon|jonim|voy)?(?=\\s*-\\s*ey" + KEYIN + ")");                     // «…-ey» — doim murojaat
  var QAR_E = /\byou(?:'re|\s+are)?\s+(?:so\s+|such\s+an?\s+|an?\s+|really\s+)?(?:stupid|dumb|idiot|moron|fool|silly|lazy|donkey|pumpkin)\b/gi;
  var QAR_R = new RegExp(OLD + "(ты|вы)\\s+(?:такой\\s+|такая\\s+|просто\\s+)?(?:дурак|дура|дурачок|идиот|дебил|осёл|осел|глупый|глупая|лентяй|соня|ворона)" + SON, "gi"); // ты дурак…
  // 4) so'kinish (o'zbek, rus, ingliz) — hech qanday holatda chiqmaydi
  var SOKISH = rx("\\b(?:jalab[a-z]*|qanjiq[a-z]*|haromzoda[a-z]*|haromi|qiztaloq|zantaloq|juvonmarg|go'rso'xta|padarla'nat[a-z]*|onangni\\s+em[a-z]*|enangni\\s+em[a-z]*|it\\s+emgan|jin\\s+ursin|" +
    "siktir[a-z]*|sikay[a-z]*|sikaman|sikib[a-z]*|qo'toq[a-z]*|ko#t(?:i|im|ing|ingga|ini|iga)?|dalba[a-z]*|gandon[a-z]*|pidor[a-z]*|pidar[a-z]*|xunasa|" +
    "blya[a-z]*|suka|suki|suchka[a-z]*|xuy[a-z]*|huy|pizd[a-z]*|yebat[a-z]*|yobani[a-z]*|mudak[a-z]*|zalupa[a-z]*|dolbo[yj]?ob[a-z]*|chmo|shalava[a-z]*|" +
    "fuck[a-z]*|shit|shitty|bullshit|bitch[a-z]*|asshole[a-z]*|bastard[a-z]*|dumbass[a-z]*|motherf[a-z]*|wtf)" + KEYIN);
  var SOKISH_R = new RegExp(OLD + "(?:бля[" + KR + "]*|сук[аи]|сучк[" + KR + "]*|ху[йеёяи][" + KR + "]*|пизд[" + KR + "]*|еб[аилу][" + KR + "]*|ёб[" + KR + "]*|муда[кч][" + KR + "]*|гандон[" + KR + "]*|пид[оа]р[" + KR + "]*|долбо[её]б[" + KR + "]*|залуп[" + KR + "]*|шлюх[" + KR + "]*|жалаб[" + KR + "]*|қанжиқ[" + KR + "]*|ҳаромзода[" + KR + "]*)" + SON, "gi");

  function bosh(orig, yangi) { return /^[A-ZЀ-Я]/.test(orig) ? yangi.charAt(0).toUpperCase() + yangi.slice(1) : yangi; }
  function dost(kop) { return kop ? "do'stlarim" : "do'stim"; }
  function adash(mi1, sh1, sh2, mi2) { var siz = /siz/i.test(sh1 || sh2 || ""); return (siz ? "adashdingiz" : "adashding") + (mi1 || /^mi$/i.test(mi2 || "") ? "mi" : ""); }
  // AI javobi (yoki tayyor gap) ichidan so'kinish, laqab va «qasos»ni olib tashlaydi. Matn o'zgarmagan bo'lsa — aynan o'zi qaytadi.
  function tozala(matn) {
    var t = String(matn == null ? "" : matn);
    if (t.length < 3) return t;
    t = t.replace(QASOS, function (m, q) { return bosh(m, "yana urinib ko'r" + (q || "")); })
      .replace(QASOS2, function (m, k) { return bosh(m, "yana urinish vaqti" + (k || "")); })
      .replace(QASOS3, function (m) { return bosh(m, "yana bir urinish!"); })
      .replace(QASOS_K, function (m, a, q) { return a + "яна уриниб кўр" + (q || ""); })
      .replace(QASOS_R, function (m, a) { return a + "попробуем ещё раз"; })
      .replace(QASOS_E, "try again");
    t = t.replace(SOKISH, "…").replace(SOKISH_R, function (m, a) { return a + "…"; });
    t = t.replace(LAQAB_RX, function (m, kop) { return bosh(m, dost(kop)); })
      .replace(LAQAB_X, function (m) { return bosh(m, "my friend"); })
      .replace(LAQAB_K, function (m, a) { return a + "дўстим"; })
      .replace(LAQAB_R, function (m, a) { return a + "дружок"; });
    t = t.replace(QAR1, function (m, u, b, kop) { return u + b + dost(kop); })
      .replace(QAR4a, function (m, s, kop) { return s + " " + dost(kop); })
      .replace(QAR4b, function (m, s, k1, k2) { return s + " " + dost(k1 || k2); })
      .replace(QAR3, function (m, f) { f = f.toLowerCase(); return bosh(m, /^bo.?lma/.test(f) ? "shoshma" + (/nglar$/.test(f) ? "nglar" : /ng$/.test(f) ? "ng" : "") : /siz/.test(f) ? "adashibsiz" : "adashibsan"); })
      .replace(QAR2a, function (m, a, b, c, d) { return bosh(m, adash(a, b, c, d)); })
      .replace(QAR2b, function (m, a, b, c, d) { return bosh(m, adash(a, b, c, d)); })
      .replace(QAR6, function (m, kop) { return bosh(m, dost(kop)); })
      .replace(QAR5, function (m, a, kop) { return a + bosh(m.slice(a.length), dost(kop)); })
      .replace(QAR_E, function (m) { return bosh(m, "you can do it"); })
      .replace(QAR_R, function (m, a, ty) { return a + ty + (/^в/i.test(ty) ? " справитесь" : " справишься"); });
    t = t.replace(/(^|[^a-z])he+y[,!]?\s+(do.?stim|do.?stlarim)/gi, function (m, a, d) { return a + d.charAt(0).toUpperCase() + d.slice(1); });
    return t;
  }
  // matnda filtr olib tashlaydigan narsa bormi (tayyor gaplarni saralash uchun)
  function yomonmi(matn) { var s = String(matn || ""); return !!s && tozala(s) !== s; }

  // ro'yxat: fayldagi + brauzerda qo'shilgan; brauzerda «o'chirilgan» deb belgilangan so'zlar chiqmaydi
  function royxat() {
    var q = qosh(), o = {}, del = (q.ochir || []).map(function (x) { return String(x).toLowerCase(); });
    TUR.forEach(function (t) {
      o[t] = uniq((K[t] || []).concat(q[t] || [])).filter(function (w) { return t === "taqiq" || del.indexOf(w.toLowerCase()) < 0; });
    });
    var tq = o.taqiq; // taqiq so'zi bor so'z/gap boshqa ro'yxatlarda ham chiqmaydi (brauzerda avval qo'shilgan laqablar ham)
    TUR.forEach(function (t) { if (t !== "taqiq") o[t] = o[t].filter(function (w) { return !taqiqmi(w, tq) && !yomonmi(w) && !yomonmi("Ey " + w + "!"); }); });
    return o;
  }
  function saqla(o) {
    var q = {}; TUR.concat(["ochir"]).forEach(function (t) { if (o && o[t] && o[t].length) q[t] = uniq(o[t]); });
    try { localStorage.setItem(LS, JSON.stringify(q)); } catch (e) {}
    return royxat();
  }
  function norm(s) { return String(s || "").toLowerCase().replace(/[‘’ʻʼ`´]/g, "'"); }
  // tayyor gap (viktorinadagi Kuvi gaplari) ichida taqiq so'z bormi — bor bo'lsa o'sha gap aytilmaydi
  function taqiqmi(matn, tq) {
    var m = norm(matn); tq = tq || royxat().taqiq;
    for (var i = 0; i < tq.length; i++) { var w = norm(tq[i]); if (w && m.indexOf(w) >= 0) return tq[i]; }
    return "";
  }
  // ro'yxatdan taqiqlangan gaplarni olib tashlaydi (tayyor gaplar uchun)
  function suz(arr) { var tq = royxat().taqiq; return (arr || []).filter(function (x) { return !taqiqmi(x, tq) && !yomonmi(x); }); }
  // AI uchun qoida matni — tizim (system) xabariga qo'shiladi. o.tegajoq === false bo'lsa hazil gaplar berilmaydi
  function qoida(o) {
    o = o || {}; var r = royxat(), q = function (a, n) { return a.slice(0, n || 40).map(function (w) { return "«" + w + "»"; }).join(", "); };
    var p = ["## Kuvi so'zlari (sayt egasi bergan ro'yxat)\nBu so'zlar Kuvi'ning ovozi — lekin me'yorida: bitta javobda ko'pi bilan bitta maqtov yoki erkalash so'zi va bitta undov; ketma-ket javoblarda bir xil so'zni takrorlama, har javobda ishlatish shart emas. Masala yechimi ichida emas, faqat boshida yoki oxirida. O'quvchi charchagan yoki xafa bo'lsa — maqtov va hazil o'rniga dalda."];
    if (r.maqtov.length) p.push("- Maqtov: " + q(r.maqtov) + ".");
    if (r.erkalash.length) p.push("- Erkalash: " + q(r.erkalash) + ".");
    if (o.tegajoq !== false && r.tegajoq.length) p.push("- Hazil (xato qilganda, har gal emas, keyin darhol dalda): faqat vaziyat yoki javob ustidan kul, o'quvchining o'zi ustidan emas. Shu ruhdagi gaplar: " + q(r.tegajoq, 10) + ".");
    if (r.dalda.length) p.push("- Dalda: " + q(r.dalda) + ".");
    if (r.undov.length) p.push("- Undovlar: " + q(r.undov, 15) + ".");
    if (r.gaplar.length) p.push("- O'rni kelganda shu ruhdagi gaplar: " + q(r.gaplar, 12) + ".");
    if (o.odob !== false) p.push(odob()); // o.odob === false — odob qoidasi tizim matnining boshida alohida berilgan
    else if (r.taqiq.length) p.push("- TAQIQ so'zlar (hech qachon ishlatma): " + q(r.taqiq, 60) + ".");
    return p.join("\n");
  }
  // 🚫 odob qoidasi — har qanday tizim matniga qo'shiladi (hazil yoqilgan-yoqilmaganidan qat'i nazar)
  function odob() {
    return "- QAT'IY TAQIQ (hazilda ham, o'quvchi o'zi so'rasa ham): 1) so'kinma, qo'pol va haqoratli so'z ishlatma; 2) o'quvchiga laqab qo'yma, uni hayvon, sabzavot yoki narsaga o'xshatma " +
      "(«qovoq kalla», «oshqovoq», «qovun», «eshak», «tentak», «ahmoq», «dangasa», «uyquchi» va shunga o'xshash so'zlar — mumkin emas; ingliz va rus tilida ham); " +
      "3) «qasos olaman», «qasos olamiz», «o'ch olaman» va shu ma'nodagi gaplarni aytma — o'rniga «yana urinib ko'ramiz», «keyingisida albatta uddalaymiz» de; " +
      "4) qo'rqitma, tahdid qilma. O'quvchi so'kinsa yoki so'kinishni so'rasa — xotirjam, hurmat bilan rad et va darsga qayt. Istisno: «xumpar» — faqat mehr bilan, o'quvchi topqirlik qilganda va kamdan-kam. Hazil faqat mehrli bo'lsin: vaziyat, javob yoki o'zing ustidan kul.";
  }
  window.KuviSoz = { turlar: TUR, royxat: royxat, saqla: saqla, qosh: qosh, taqiqmi: taqiqmi, suz: suz, qoida: qoida, odob: odob, tozala: tozala, yomonmi: yomonmi };
})();
