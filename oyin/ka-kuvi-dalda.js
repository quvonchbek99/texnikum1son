/*! Kuvonch Academy — Kuvi dalda beradi (o'yinlar uchun umumiy modul)
 *  Xato qilinganda — dalda, pand-nasihat, maqol; ketma-ket to'g'ri javob, daraja, boss va o'yin oxirida — maqtov.
 *  Hamma gaplar Kuvi ovoz kutubxonasida (ovoz/k/) oldindan yozilgan: internet sekin bo'lsa ham, Azure limitisiz,
 *  bir marta yuklangan ovoz brauzer keshida qoladi va keyingi safar o'zidan aytiladi.
 *  Yangi gap qo'shsangiz: avval tools/ovoz-kutubxona/gen-edge.py dagi DALDA ro'yxatiga yozib, skriptni ishga tushiring.
 *
 *  API: KuviDalda.ayt(tur, {mood, joy: "top" — ekran tepasida}) — tur: start | xato | maslahat | togri | seriya3 | seriya5 | seriya10 | dUp | dDown |
 *       boss | bossYut | vaqt | yakunA | yakunB | yakunC
 *       KuviDalda.on() / KuviDalda.yoq(bool) — ovozni yoqish/o'chirish (localStorage "kav.kuvi")
 */
(function () {
  "use strict";
  if (window.KuviDalda) return;
  var me = document.currentScript && document.currentScript.src, base = me ? me.replace(/[^\/]*(\?.*)?$/, "") : "/";

  // [gap, kayfiyat] — kayfiyat Kuvi yuzi va ovoz ohangi uchun
  var GAP = {
    start: [["Qani, boshladik!", "happy"], ["Omad, chempionim!", "happy"], ["Men senga ishonaman!", "love"], ["Diqqat bilan o'yna, men yoningdaman!", "happy"]],
    xato: [
      ["Hech qisi yo'q!", "love"], ["Qo'rqma, xato — bilimning birinchi qadami!", "love"], ["Xato qilmagan odam o'rganmaydi.", "love"],
      ["Har bir xato seni to'g'ri javobga bir qadam yaqinlashtiradi.", "love"], ["Bir xato — hali mag'lubiyat emas.", "love"],
      ["Kayfiyatni tushirma, sen uddalaysan!", "love"], ["Hammasi joyida, keyingisi seniki!", "happy"], ["Chuqur nafas ol, keyin qaytadan hisobla.", "love"],
      ["Yechimga bir nazar tashla.", "think"], ["Yaqin qolding!", "love"], ["Bu safar chiqmadi, lekin sen albatta uddalaysan!", "love"],
      ["Men senga ishonaman!", "love"], ["Xatoni ko'rib olding — endi u seni boshqa aldamaydi.", "happy"]],
    // pand-nasihat va maqollar — har 3-xatoda bittasi qo'shiladi
    pand: [
      ["Sabr qilsang, g'o'radan halvo bitar.", "love"], ["Yiqilgan kurashga to'ymas — yana urinib ko'r!", "happy"], ["Tomchi-tomchi ko'l bo'lur — har kuni ozgina mashq qil.", "love"],
      ["Harakatda — barakat, yana bir urin!", "happy"], ["Avval o'yla, keyin so'yla.", "think"], ["Ilm olish — igna bilan quduq qazishdek, sabr qil.", "love"],
      ["Bilim — oltindan qimmat, sen uni yig'yapsan.", "love"], ["Yetti o'lchab, bir kes — shoshilmasdan hisobla.", "think"], ["Ustoz otangdek ulug', xato esa eng yaxshi ustoz.", "love"]],
    // mavzuga oid maslahat (qo'shish)
    maslahat: [["Avval birliklarni qo'sh, keyin o'nliklarni.", "think"], ["O'nlikdan o'tishni unutma!", "think"], ["Birliklar o'ndan oshsa, bitta o'nlik keyingi xonaga o'tadi.", "think"]],
    togri: [["Barakalla!", "happy"], ["To'ppa-to'g'ri!", "happy"], ["Yashavor!", "happy"], ["Zo'r!", "happy"], ["Ofarin!", "love"], ["To'g'ri topding!", "happy"], ["Ajoyib!", "happy"], ["Super!", "happy"]],
    seriya3: [["Ketma-ket uch ta to'g'ri javob!", "wow"], ["Yonib ketyapsan!", "wow"], ["Shunday davom et!", "happy"]],
    seriya5: [["Ketma-ket besh ta to'g'ri javob!", "wow"], ["Vaqt muzladi, nafas rostla!", "wow"], ["Hech kim to'xtata olmaydi!", "wow"]],
    seriya10: [["Sen haqiqiy chempionsan!", "love"], ["Miyang kompyuterdan ham tez ishlayapti!", "wow"], ["Aql bovar qilmaydi!", "wow"]],
    dUp: [["Daraja oshdi, endi qiyinroq misollar!", "wow"], ["Endi qiyinroq misollar!", "wow"], ["Bir pog'ona yuqoriga ko'tarilding!", "happy"]],
    dDown: [["Biroz osonrog'idan davom etamiz, kuch yig'ib olamiz.", "love"], ["Bir qadam orqaga — ikki qadam oldinga!", "love"]],
    boss: [["Boss raund keldi, diqqat bilan!", "wow"], ["Bu savol qiyinroq, shoshilma!", "think"]],
    bossYut: [["Bossni yengding, qahramonim!", "wow"], ["Bossni yengding, o'n soniya sovg'a!", "wow"]],
    vaqt: [["Oxirgi o'n soniya, shoshil!", "wow"]],
    yakunA: [["Ajoyib o'yin bo'ldi!", "love"], ["Sen haqiqiy chempionsan!", "love"], ["Mana buni bilim deydilar!", "love"]],
    yakunB: [["Yaxshi natija, yana bir marta o'ynasang, rekord seniki!", "happy"], ["Yomon emas!", "happy"], ["Shunday davom etsang, hammadan o'zib ketasan.", "love"]],
    yakunC: [["Bugun mashq kuni edi, ertaga natija yaxshiroq bo'ladi.", "love"], ["Xatolar ro'yxatini ko'rib chiq, ular eng yaxshi ustoz.", "love"], ["Qayta o'ynab ko'r, bu safar albatta yaxshiroq chiqadi!", "happy"]]
  };

  function on() { try { return localStorage.getItem("kav.kuvi") !== "0"; } catch (e) { return true; } }
  function yoq(v) { try { localStorage.setItem("kav.kuvi", v ? "1" : "0"); } catch (e) {} if (!v) stop(); }

  // ka-ai.js (Kuvi ovoz kutubxonasi + ovoz o'ynatgich) — kerak bo'lganda bir marta yuklanadi
  var aiP = null;
  function ai() {
    if (window.kaAI) return Promise.resolve(window.kaAI);
    if (!aiP) aiP = new Promise(function (ok) {
      var s = document.createElement("script"); s.src = base + "ka-ai.js"; s.async = true;
      s.onload = function () { ok(window.kaAI || null); }; s.onerror = function () { ok(null); };
      document.head.appendChild(s);
    });
    return aiP;
  }
  // o'quvchi tanlagan ovoz (Kuvi sozlamasi), aks holda muloyim ayol ovozi
  function gOf() { try { var c = JSON.parse(localStorage.getItem("ka.ustoz.cfg") || "{}") || {}; if (c.vg === "f" || c.vg === "m") return c.vg; } catch (e) {} return "f"; }

  // pufakcha (ekranning chap pastida — javob maydoni va pufaklarga xalaqit bermaydi)
  var el = null, hideT = 0;
  function css() {
    if (document.getElementById("kvd-css")) return;
    var s = document.createElement("style"); s.id = "kvd-css";
    s.textContent = ".kvd{position:fixed;left:12px;bottom:calc(150px + env(safe-area-inset-bottom,0px));z-index:30;max-width:min(250px,52vw);display:flex;gap:8px;align-items:flex-end;pointer-events:none;" +
      "opacity:0;transform:translateY(10px) scale(.96);transition:opacity .25s,transform .25s}.kvd.on{opacity:1;transform:none}" +
      ".kvd i{font-style:normal;font-size:30px;line-height:1;filter:drop-shadow(0 2px 6px rgba(0,0,0,.4))}" +
      ".kvd b{display:block;background:rgba(255,255,255,.94);color:#1d2230;font:700 14px/1.35 system-ui,sans-serif;padding:9px 13px;border-radius:16px 16px 16px 4px;box-shadow:0 6px 18px rgba(0,0,0,.3)}" +
      ".kvd b small{display:block;font-size:11px;color:#16a34a;font-weight:800;margin-bottom:1px}" +
      ".kvd.top{bottom:auto;top:calc(58px + env(safe-area-inset-top,0px));max-width:min(250px,42vw)}.kvd.top b{font-size:13.5px;padding:7px 11px}.kvd.top i{font-size:24px}" +
      "@media (prefers-reduced-motion:reduce){.kvd{transition:none}}";
    document.head.appendChild(s);
  }
  var FACE = { happy: "😄", love: "🥰", think: "🤔", wow: "🤩", sad: "🥺" };
  function bubble(t, mood, joy, topPx) {
    css();
    if (!el) { el = document.createElement("div"); el.className = "kvd"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); document.body.appendChild(el); }
    el.innerHTML = "<i>" + (FACE[mood] || "🤖") + "</i><b><small>Kuvi</small></b>";
    el.querySelector("b").appendChild(document.createTextNode(t));
    el.classList.toggle("top", joy === "top"); el.style.top = joy === "top" && topPx ? topPx + "px" : ""; el.classList.add("on"); clearTimeout(hideT);
    hideT = setTimeout(function () { el.classList.remove("on"); }, Math.min(6500, 2200 + t.length * 45));
    try { window.postMessage({ kuviMood: mood === "think" ? "think" : mood }, location.origin); } catch (e) {} // sayt bo'ylab Kuvi yuzi ham o'zgaradi
  }

  var last = {}, busyTill = 0;
  function pick(tur) {
    var a = GAP[tur]; if (!a || !a.length) return null;
    var l = last[tur], i, n = 0;
    do { i = Math.floor(Math.random() * a.length); } while (a.length > 1 && i === l && n++ < 6);
    last[tur] = i; return a[i];
  }
  function stop() { try { if (window.kaAI) kaAI.stop(); } catch (e) {} }
  // o — { mood, ustiga: [qo'shimcha tur], muhim: true — oldingi gapni bo'lib aytadi }
  function ayt(tur, o) {
    o = o || {};
    var p = pick(tur); if (!p) return;
    var text = p[0], mood = o.mood || p[1];
    (o.ustiga || []).forEach(function (t2) { var q = pick(t2); if (q) text += " " + q[0]; });
    bubble(text, mood, o.joy, o.topPx);
    if (!on()) return;
    var now = Date.now();
    if (!o.muhim && now < busyTill) return;          // Kuvi gapirib turgan bo'lsa — faqat yozuv chiqadi, ovoz ustma-ust tushmaydi
    busyTill = now + 900 + text.length * 70;
    ai().then(function (A) { if (A && A.speak) A.speak(text, mood, gOf())["catch"](function () {}); });
  }
  // kutubxona ro'yxatini oldindan yuklab qo'yamiz — birinchi gap kechikmasin
  function tayyorla() { if (on()) ai().then(function (A) { try { if (A && A.libLoad) A.libLoad(); } catch (e) {} }); }

  window.KuviDalda = { ayt: ayt, on: on, yoq: yoq, stop: stop, tayyorla: tayyorla, GAP: GAP };
})();
