/*!
 * Kuvi so'zlari — Kuvi ishlatadigan va ishlatmaydigan so'zlar BITTA joyda.
 * Shu ro'yxat ulangan joylar: Kuvi AI (kuvi-ai.html, texnikum1son.uz), AI ustoz (ai-ustoz.html),
 * viktorina va sinf o'yinlaridagi Kuvi gaplari (ka-kuvi.js).
 *
 *  ===================== SO'ZLARNI SHU YERGA YOZING =====================
 *  maqtov    — to'g'ri javobda          erkalash — mehr bilan murojaat
 *  tegajoq   — xato qilganda hazil (faqat o'quvchiga, sozlamada yoqilgan bo'lsa)
 *  dalda     — xatodan keyin ruh berish  undov    — his-hayajon so'zlari
 *  gaplar    — Kuvi o'rni kelganda aytadigan tayyor gaplar
 *  taqiq     — Kuvi HECH QACHON aytmaydigan so'z va iboralar (bu so'z bor gap chiqmaydi)
 *  =======================================================================
 *  Saytda qo'shimcha so'zlar: kuvi-ai.html → «🗂 Kuvi so'zlari» (o'sha brauzerda saqlanadi).
 *  ES5 — eski telefonlarda ham ishlaydi.
 */
window.KUVI_SOZLAR = {
  v: "2026-12-03",
  maqtov: ["barakalla", "ofarin", "qoyil", "ajoyib", "zo'r", "yashavor", "mukammal", "a'lo", "daho", "bilimdon", "chempion", "aqlli", "chaqqon", "zehnli", "uddaburon"],
  erkalash: ["poponam", "jonim", "asalim", "yulduzim", "chempionim", "qo'zichog'im", "do'mbog'im", "akam", "ukam", "polvonim", "botirim", "opajon", "singlim", "kampirim", "malikam", "gulim", "toychog'im", "shunqorim"],
  tegajoq: ["qovoq kalla", "oshqovoq", "qovun", "tarvuz kalla", "xumpar", "eshakvoy", "tentakvoy", "uyquchi", "qovunjon", "laqma", "mijg'ov", "landovur"],
  dalda: ["xafa bo'lma", "hech qisi yo'q", "qo'rqma", "keyingisini topasan", "birga topamiz", "yana bir urin", "sen uddalaysan", "xato — bilimning birinchi qadami", "keyingisida albatta yutamiz"],
  undov: ["Voy!", "Voy-bo'y!", "Ha-ha!", "Hay-hay!", "Ey!", "Ana!", "Qarang-a!", "Ie!", "Oho!"],
  gaplar: ["Bu savol sizni yengdi... hozircha! Keyingisida albatta yutamiz.", "Xato — bilimning birinchi qadami, qani, yana bir urinib ko'ramiz!"],
  taqiq: ["qasos", "o'ch olamiz", "o'ch olaman", "o'ch olish", "jazolayman", "uraman", "o'ldiraman", "yo'q qilaman", "ahmoq", "jinni", "nodon", "befarosat", "la'nat"]
};

(function () {
  "use strict";
  if (window.KuviSoz) return;
  var K = window.KUVI_SOZLAR, TUR = ["maqtov", "erkalash", "tegajoq", "dalda", "undov", "gaplar", "taqiq"];
  var LS = "ka.kuvi.soz";
  function qosh() { try { return JSON.parse(localStorage.getItem(LS) || "{}") || {}; } catch (e) { return {}; } }
  function uniq(a) { var o = [], s = {}; for (var i = 0; i < a.length; i++) { var w = String(a[i] || "").trim(), k = w.toLowerCase(); if (w && !s[k]) { s[k] = 1; o.push(w); } } return o; }
  // ro'yxat: fayldagi + brauzerda qo'shilgan; brauzerda «o'chirilgan» deb belgilangan so'zlar chiqmaydi
  function royxat() {
    var q = qosh(), o = {}, del = (q.ochir || []).map(function (x) { return String(x).toLowerCase(); });
    TUR.forEach(function (t) {
      o[t] = uniq((K[t] || []).concat(q[t] || [])).filter(function (w) { return t === "taqiq" || del.indexOf(w.toLowerCase()) < 0; });
    });
    var tq = o.taqiq; // taqiq so'zi bor so'z/gap boshqa ro'yxatlarda ham chiqmaydi
    TUR.forEach(function (t) { if (t !== "taqiq") o[t] = o[t].filter(function (w) { return !taqiqmi(w, tq); }); });
    return o;
  }
  function saqla(o) {
    var q = {}; TUR.concat(["ochir"]).forEach(function (t) { if (o && o[t] && o[t].length) q[t] = uniq(o[t]); });
    try { localStorage.setItem(LS, JSON.stringify(q)); } catch (e) {}
    return royxat();
  }
  function norm(s) { return String(s || "").toLowerCase().replace(/[‘’ʻʼ`´]/g, "'"); }
  function taqiqmi(matn, tq) {
    var m = norm(matn); tq = tq || royxat().taqiq;
    for (var i = 0; i < tq.length; i++) { var w = norm(tq[i]); if (w && m.indexOf(w) >= 0) return tq[i]; }
    return "";
  }
  // ro'yxatdan taqiqlangan gaplarni olib tashlaydi (tayyor gaplar uchun)
  function suz(arr) { var tq = royxat().taqiq; return (arr || []).filter(function (x) { return !taqiqmi(x, tq); }); }
  // AI uchun qoida matni — tizim (system) xabariga qo'shiladi. o.tegajoq === false bo'lsa tegajoq so'zlar berilmaydi
  function qoida(o) {
    o = o || {}; var r = royxat(), q = function (a, n) { return a.slice(0, n || 40).map(function (w) { return "«" + w + "»"; }).join(", "); };
    var p = ["## Kuvi so'zlari (sayt egasi bergan ro'yxat — shulardan foydalan)"];
    if (r.maqtov.length) p.push("- Maqtov: " + q(r.maqtov) + ".");
    if (r.erkalash.length) p.push("- Erkalash: " + q(r.erkalash) + ".");
    if (o.tegajoq !== false && r.tegajoq.length) p.push("- Tegajoq (faqat o'quvchiga, mehr bilan, har gal emas, keyin darhol dalda): " + q(r.tegajoq) + ".");
    if (r.dalda.length) p.push("- Dalda: " + q(r.dalda) + ".");
    if (r.undov.length) p.push("- Undovlar: " + q(r.undov, 15) + ".");
    if (r.gaplar.length) p.push("- O'rni kelganda shu ruhdagi gaplar: " + q(r.gaplar, 12) + ".");
    if (r.taqiq.length) p.push("- TAQIQ — bu so'z va iboralarni hech qachon, hech qanday shaklda (hazilda ham) ishlatma: " + q(r.taqiq, 60) + ". Ularning o'rniga do'stona, dalda beruvchi so'z ishlat (masalan «keyingisida albatta yutamiz»).");
    return p.join("\n");
  }
  window.KuviSoz = { turlar: TUR, royxat: royxat, saqla: saqla, qosh: qosh, taqiqmi: taqiqmi, suz: suz, qoida: qoida };
})();
