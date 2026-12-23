/*!
 * Kuvi AI — umumiy mijoz moduli (kuvonch.uz va texnikum1son.uz).
 *  - Miya: «Kuvi serveri» /chat (tools/kuvi-ovoz-worker.js) — oqim (SSE); «Fikrlash» yoqilsa model qanday o'ylagani alohida keladi.
 *  - Agentlar va skilllar: kuvi-ai/agentlar.js (window.KUVI_BILIM) — shu modul o'zi yuklaydi.
 *  - To'liq matematik format: markdown + LaTeX formulalar (KaTeX), formulani bosish — LaTeX nusxa.
 *  - Eksport: .tex fayl, Overleaf'da ochish, Word'ga nusxa (MathML).
 *
 * API (window.KuviAI):
 *   bilim() -> Promise<KUVI_BILIM>             tizim(B, {agent, asos, skill, fikrlash, teg, qosh}) -> tizim matni
 *   sora({tizim, xabarlar, fikrlash: 0|1|2, onFikr, onJavob, signal, max}) -> Promise<{javob, fikr, model, ms}>
 *   chiz(el, markdown)  — formulalar bilan chizadi          html(markdown) -> HTML matn
 *   teg(matn) -> {mood, t}  — boshidagi [happy] kabi kayfiyat tegini ajratadi
 *   latex(markdown, sarlavha) -> .tex hujjat matni   overleaf(tex)   yukla(nom, matn, mime)   word(markdown)   nusxa(matn)
 *   ping() -> Promise<{v, fikr, brains}>         server() -> Kuvi serveri manzili
 *   miya(nom?) -> tanlangan AI (""=avto | claude | openai | deepseek | gemini | groq | orouter); sora({miya}) bilan ham beriladi
 *   So'zlar: kuvi-ai/sozlar.js (window.KuviSoz) — «hazil» skilli bor tizimga ro'yxat va TAQIQ so'zlar o'zi qo'shiladi.
 *            ODOB: har javob chiqishdan oldin KuviSoz.tozala() dan o'tadi — so'kinish, laqab va «qasos olaman» hech qachon chiqmaydi.
 *   Shevalar: kuvi-ai/shevalar.js (window.KuviSheva) — Kuvi shevada yozilgan savolni tushunadi; sheva(id?) — foydalanuvchi tanlagan sheva
 *            (""=adabiy | toshkent | andijon | namangan | samarqand | qipchoq | xorazm | shimoliy). tizim({sheva:false}) — shevasiz (test, hujjat).
 */
(function () {
  "use strict";
  if (window.KuviAI) return;
  var VER = "2026-12-23a";
  var SRC = (document.currentScript && document.currentScript.src) || "https://kuvonch.uz/kuvi-ai/kuvi-ai.js";
  var BASE = SRC.replace(/[?#].*$/, "").replace(/[^\/]*$/, "");
  var SERVER = "https://kuvi-ovoz.quvonchmash12.workers.dev";
  var KATEX = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";

  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function server() {
    var u = ""; try { u = localStorage.getItem("ka.az.url") || ""; } catch (e) {}
    return String(u || SERVER).replace(/^"|"$/g, "").replace(/\/+$/, "");
  }

  /* ---------- Agentlar va skilllar ---------- */
  var bilimP = null;
  // qo'shimcha fayl (so'zlar, shevalar): yuklanmasa ham Kuvi ishlayveradi — shuning uchun xato bo'lsa ham «tayyor» deb hisoblanadi
  function qoshimcha(nom, bor) {
    var k = "__kv_" + nom;
    if (bor()) return Promise.resolve();
    if (!window[k]) window[k] = new Promise(function (res) {
      try {
        var s = document.createElement("script"); s.src = BASE + nom + ".js?v=" + VER; s.async = true;
        s.onload = function () { res(); }; s.onerror = function () { window[k] = null; res(); };
        document.head.appendChild(s);
      } catch (e) { res(); }
      setTimeout(res, 6000);
    });
    return window[k];
  }
  function sozlar() { return qoshimcha("sozlar", function () { return !!window.KuviSoz; }); }
  function shevalar() { return qoshimcha("shevalar", function () { return !!window.KuviSheva; }); }
  function bazaYuk() { return qoshimcha("baza", function () { return !!window.KUVI_BAZA; }); }
  sozlar(); shevalar(); setTimeout(function () { bazaYuk(); }, 1200);

  /* ---------- 📚 Bilim bazasi: savolga mos ta'rif va qoida (elektron kitob + ta'riflar lug'ati) ----------
   * AI modellarining o'zbekcha atamalari va ta'riflari ko'pincha noaniq — shuning uchun savolga aloqador
   * tekshirilgan matn tizim xabariga «ishonchli ma'lumot» sifatida qo'shiladi. Baza: kuvi-ai/baza.js (node tools/kuvi-baza.js). */
  var BZ = null;
  var BZ_STOP = " nima nimaga nega qanday qanaqa qaysi qancha necha uchun bilan ham lekin yoki agar bolsa bo'lsa bo'ladi boladi shu bu u men menga sen siz biz iltimos kerak bor yo'q yoq deb degani deganda haqida qilib qil qiling ber bering ayt ayting aytib tushuntir tushuntiring tushuntirib sodda oson misol misollar bitta ikkita toping top topish yeching yech yechish yechib hisoblang hisobla isbotla isbotlang korsat ko'rsat ta'rif ta'rifi ta'rifini tarif tarifi qoida qoidasi xossa xossasi xossalari formula formulasi va ni ning ga da dan the what how bugun umuman juda matematika matematikani charchadim tushunmayapman tushunmadim to'g'ri to'g'rimi xato xatomi chiqdi yechdim hisoblayman hisoblash hisoblanadi topaman topiladi yechiladi yechaman salom rahmat yaxshi yozib dastlabki berilgan teng tomonlari ";
  function bzNorm(t) { return String(t || "").toLowerCase().replace(/[\u02BB\u02BC\u2018\u2019`\u00B4]/g, "'").replace(/\$[^$]*\$/g, " ").replace(/[^a-z\u0400-\u04FF0-9' ]+/g, " "); }
  // o'zbek tili qo'shimchali — avval kelishik va egalik qo'shimchalarini olib, so'z o'zagi bo'yicha solishtiramiz
  var BZ_QOSH = ["larining", "larini", "lariga", "larida", "laridan", "larning", "larni", "larga", "larda", "lardan", "lari", "lar", "sining", "sini", "siga", "sida", "sidan", "ining", "ning", "dagi", "idan", "ini", "iga", "ida", "dan", "ni", "ga", "da", "si", "i"];
  function bzOz(w) {
    for (var r = 0; r < 2; r++) for (var i = 0; i < BZ_QOSH.length; i++) { var q = BZ_QOSH[i]; if (w.length - q.length >= 4 && w.slice(-q.length) === q) { w = w.slice(0, -q.length); break; } }
    return w.length > 7 ? w.slice(0, 7) : w;
  }
  function bzSoz(t) {
    var out = [], ko = {};
    bzNorm(t).split(/\s+/).forEach(function (w) {
      w = w.replace(/^'+|'+$/g, ""); if (w.length < 3 || /^\d+$/.test(w) || BZ_STOP.indexOf(" " + w + " ") >= 0) return;
      var o = bzOz(w); if (!ko[o]) { ko[o] = 1; out.push(o); }
    });
    return out;
  }
  function bzTayyor() {
    if (BZ) return BZ; var D = window.KUVI_BAZA; if (!D) return null;
    var el = [], df = {};
    function qosh(tur, sarl, kalit, matn, ex) {
      var st = bzSoz(sarl), sk = bzSoz(kalit || ""), sb = bzSoz(matn), e = { tur: tur, sarl: sarl, matn: matn, st: st, s1: {}, s2: {}, s3: {}, ex: ex };
      st.forEach(function (x) { e.s1[x] = 1; }); sk.forEach(function (x) { if (!e.s1[x]) e.s2[x] = 1; }); sb.forEach(function (x) { if (!e.s1[x] && !e.s2[x]) e.s3[x] = 1; });
      var k; for (k in e.s1) df[k] = (df[k] || 0) + 1; for (k in e.s2) df[k] = (df[k] || 0) + 1;
      el.push(e);
    }
    (D.a || []).forEach(function (x) { qosh("a", x[0], x[1], x[2]); });
    (D.k || []).forEach(function (x) { qosh("k", x[2], "", x[3], { sinf: x[0], id: x[1] }); });
    BZ = { el: el, df: df, n: el.length }; return BZ;
  }
  // savol matniga eng mos yozuvlar: [{tur: "a" | "k", sarl, matn, ball, sinf, id}]
  function bazaIzla(matn, soni) {
    var Z = bzTayyor(); if (!Z) return [];
    var xom = String(matn || "").slice(-600), qosh = "";
    // formuladagi belgilar ham mavzuni bildiradi
    if (/\blog|\bln\b|\blg\b/i.test(xom)) qosh += " logarifm logarifmik";
    if (/\b(sin|cos|tg|ctg|tan)\b/i.test(xom)) qosh += " trigonometrik sinus";
    if (/x\s*(\^\s*\{?2|\u00B2)/i.test(xom)) qosh += " kvadrat";
    if (/\u221A|sqrt/i.test(xom)) qosh += " ildiz";
    if (/\u222B|\\int/.test(xom)) qosh += " integral boshlang'ich";
    if (/\|[^|]+\|/.test(xom)) qosh += " modul";
    var q = bzSoz(xom + qosh); if (!q.length) return [];
    var nat = [];
    Z.el.forEach(function (e) {
      var b = 0, t = 0;
      q.forEach(function (w) {
        var idf = Math.log(1 + Z.n / (1 + (Z.df[w] || 0)));
        if (e.s1[w]) { b += 3 * idf; t++; } else if (e.s2[w]) { b += 1.6 * idf; t += 0.5; } else if (e.s3[w]) b += 0.35 * idf;
      });
      if (!t) return;
      var qam = t / Math.max(1, e.st.length); // sarlavhaning qancha qismi savolda bor
      b *= 0.55 + 0.45 * Math.min(1, qam);
      if (e.tur === "a") b *= 1.25;
      if (e.tur === "k" && qam < 0.3) return;
      if (b >= 4.2) nat.push({ tur: e.tur, sarl: e.sarl, matn: e.matn, ball: Math.round(b * 10) / 10, sinf: e.ex && e.ex.sinf, id: e.ex && e.ex.id, qam: qam });
    });
    nat.sort(function (x, y) { return y.ball - x.ball; });
    var out = [], na = 0, nk = 0; soni = soni || 4;
    for (var i = 0; i < nat.length && out.length < soni; i++) {
      var x = nat[i]; if (x.ball < nat[0].ball * 0.55) break;
      if (x.tur === "a") { if (na >= 3) continue; na++; } else { if (nk >= 2) continue; nk++; }
      out.push(x);
    }
    return out;
  }
  // tizim xabariga qo'shiladigan matn (topilmasa — bo'sh)
  function bazaMatn(top) {
    if (!top || !top.length) return "";
    var p = ["## Ishonchli ma'lumot (Kuvonch Academy darsligi va ta'riflar lug'ati)\nQuyidagi ta'rif, atama va formulalar tekshirilgan. Savolga aloqador bo'lsa — ta'rif, atama va formulalarni AYNAN shu yerdagidek ishlat, ularga zid gap yozma va atamalarni boshqa tilga o'girma; o'z so'zing bilan sodda izoh va misol qo'sh. Savolga aloqasi bo'lmasa — e'tiborga olma. Bu bo'lim borligini foydalanuvchiga aytma."], jami = 0;
    top.forEach(function (x) {
      var m = x.matn.length > 760 ? x.matn.slice(0, 760).replace(/\s+\S*$/, "") + "…" : x.matn;
      if (jami + m.length > 2300) return; jami += m.length;
      p.push("- " + (x.tur === "k" ? "[" + x.sinf + "-sinf] " : "") + x.sarl.charAt(0).toUpperCase() + x.sarl.slice(1) + ": " + m);
    });
    return p.length > 1 ? p.join("\n") : "";
  }
  // javob ostida ko'rsatiladigan kitob havolalari: [{nom, havola}]
  function bazaManba(top) {
    return (top || []).filter(function (x) { return x.tur === "k" && x.qam >= 0.5; }).slice(0, 2).map(function (x) { return { nom: x.sinf + "-sinf · " + x.sarl, havola: "kitob.html?sinf=" + x.sinf + "#" + x.id }; });
  }
  var MIYALAR = ["claude", "openai", "deepseek", "gemini", "groq", "orouter"];
  function miya(n) {
    if (n !== undefined) { n = MIYALAR.indexOf(n) >= 0 ? n : ""; try { localStorage.setItem("kuvi-ai.miya", n); } catch (e) {} return n; }
    var v = ""; try { v = localStorage.getItem("kuvi-ai.miya") || ""; } catch (e) {}
    return MIYALAR.indexOf(v) >= 0 ? v : "";
  }
  // agentlar + so'zlar (odob filtri) + shevalar tayyor bo'lgach javob beradi
  function bilim() { return Promise.all([agentlar(), sozlar(), shevalar(), bazaYuk()["catch"](function () {})]).then(function (a) { return a[0]; }); }
  function agentlar() {
    if (window.KUVI_BILIM) return Promise.resolve(window.KUVI_BILIM);
    if (!bilimP) bilimP = new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = BASE + "agentlar.js?v=" + VER; s.async = true;
      s.onload = function () { if (window.KUVI_BILIM) res(window.KUVI_BILIM); else { bilimP = null; rej(new Error("agentlar yuklanmadi")); } };
      s.onerror = function () { bilimP = null; rej(new Error("agentlar yuklanmadi")); };
      document.head.appendChild(s);
    });
    return bilimP;
  }
  // so'zlar fayli yuklanmagan bo'lsa ham odob qoidasi tizim matnida bo'ladi
  var ODOB = "## Odob\nSo'kinma, qo'pol va haqoratli so'z ishlatma; hech kimga laqab qo'yma, hayvon yoki sabzavotga o'xshatma; «qasos olaman», «qasos olamiz», «o'ch olaman» dema — o'rniga «yana urinib ko'ramiz» de.";
  var SHEVA_AG = { javob: 1, tushun: 1, sheva: 1 }; // tanlangan shevada gapiradigan (suhbat) rejimlar
  // ✍️ Atama tuzatgich: modellar tez-tez yozadigan inglizcha va xato o'zbekcha atamalar darslikdagisiga almashtiriladi.
  // Faqat oddiy matnda ishlaydi — formulalar ($…$, \(…\), \[…\]) va kod bloklariga tegilmaydi.
  var AP = "['‘’ʻʼ`]";
  var ATAMA = [
    [/\s*\((?:yoki\s+)?\**(?:centroid|incenter|midpoint|vertex|vertices|derivative|derivativ|slope|tangent|segment|numerator|denominator|power[\s‑-]?nap)\**\)/gi, ""],
    [/\s+yoki\s+\**(?:centroid|baritsentr|barycent[a-z]*)\**/gi, ""],
    [/\b(?:centroid|baritsentr|barycent[a-z]*)/gi, "og'irlik markazi"],
    [/\b(?:massalar?|mass)\s+markazi/gi, "og'irlik markazi"],
    [/\bincenter/gi, "ichki chizilgan aylana markazi"],
    [/\bmidpoint/gi, "o'rta nuqta"],
    [new RegExp("\\bo" + AP + "rtacha nuqta", "gi"), "o'rta nuqta"],
    [new RegExp("\\bo" + AP + "rtasiy nuqta", "gi"), "o'rta nuqta"],
    [/\bvertex/gi, "uch"],
    [/\bderivativ[e]?\b/gi, "hosila"],
    [/\bdenominator(lar)?/gi, "maxraj$1"],
    [/\bnumerator(lar)?/gi, "surat$1"],
    [/\bsuryat/gi, "surat"],
    [new RegExp("\\beng kichik umumiy (?:ko" + AP + "paytuvchi|bo" + AP + "luvchi)", "gi"), "eng kichik umumiy karrali"],
    [new RegExp("\\beng katta umumiy (?:ko" + AP + "paytuvchi|karrali)", "gi"), "eng katta umumiy bo'luvchi"],
    [new RegExp("\\bteginish chizig" + AP + "i", "gi"), "urinma"],
    [new RegExp("\\bteginuvchi chizi(?:q|g" + AP + "i)", "gi"), "urinma"],
    [/\bMaqola:(\**)\s*(?=[«"“])/g, "Maqol:$1 "]
  ];
  function atamaTuz(t) {
    if (!t || !/[a-z]/i.test(t)) return t;
    var b = String(t).split(/(```[\s\S]*?```|\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$[^$\n]*\$|`[^`\n]*`)/);
    for (var i = 0; i < b.length; i += 2) {
      var x = b[i]; if (!x) continue;
      for (var k = 0; k < ATAMA.length; k++) x = x.replace(ATAMA[k][0], function (m) {
        var r = m.replace(ATAMA[k][0], ATAMA[k][1]); ATAMA[k][0].lastIndex = 0;
        return r && /^[A-ZЀ-Я]/.test(m) && !/^\s/.test(r) ? r.charAt(0).toUpperCase() + r.slice(1) : r;
      });
      b[i] = x;
    }
    return b.join("");
  }
  function toz(t) { t = window.KuviSoz && KuviSoz.tozala && t ? KuviSoz.tozala(t) : t; return typeof t === "string" ? atamaTuz(t) : t; }
  // oqim paytida: «…qasos» deb tugab turgan chala gap ko'rsatilmaydi (davomi kelgach filtr to'liq ishlaydi)
  function tozOqim(t) { t = toz(t); return t ? t.replace(/\s*(?:shirin\s+)?\b(?:qasos[a-z]*|o['\u2018\u2019\u02BB\u02BC`]ch[a-z]*)(?:\s+ol[a-z]*)?\s*$/i, "") : t; }
  function sheva(id) { return window.KuviSheva ? KuviSheva.tanlov(id) : ""; }
  // tizim matni = agent (yoki sayt bergan «asos») + skilllar + odob + shevalar + fikrlash qoidalari + kayfiyat tegi + qo'shimcha kontekst
  function tizim(B, o) {
    o = o || {}; B = B || window.KUVI_BILIM || { agent: {}, skill: {} };
    var a = B.agent && B.agent[o.agent], p = [];
    p.push(o.asos || (a && a.tizim) || "Sen — Kuvi, mehribon matematik AI ustozsan.");
    (o.skill || (a && a.skill) || ["formula"]).forEach(function (k) { if (B.skill && B.skill[k]) p.push(B.skill[k]); });
    var sk = o.skill || (a && a.skill) || [];
    if (window.KuviSoz && (sk.indexOf("hazil") >= 0 || o.sozlar)) p.push(KuviSoz.qoida({ tegajoq: o.tegajoq }));
    else if (window.KuviSoz) p.push("## Odob\n" + (KuviSoz.odob ? KuviSoz.odob() + "\n" : "") + "- TAQIQ so'zlar (hech qachon ishlatma): " + KuviSoz.royxat().taqiq.join(", ") + ".");
    else p.push(ODOB);
    // 🗣 shevalar: o.sheva === false — umuman qo'shilmaydi (test, hujjat); satr — aynan shu shevada gapir; aks holda foydalanuvchi tanlovi
    var SH = window.KuviSheva;
    if (SH && o.sheva !== false) {
      p.push(SH.tushun());
      if (o.agent === "sheva") p.push(SH.hammasi());
      var tn = typeof o.sheva === "string" ? o.sheva : (SHEVA_AG[o.agent] || o.sheva === true ? SH.tanlov() : "");
      if (tn && SH.ol(tn)) p.push(SH.gapir(tn));
    }
    if (o.fikrlash && B.fikrlash) p.push(B.fikrlash);
    if (o.teg && B.teg) p.push(B.teg);
    if (o.qosh) p.push(o.qosh);
    return p.join("\n\n");
  }

  /* ---------- Miya bilan suhbat (oqim) ---------- */
  function xato(st, m) {
    m = String(m || "");
    if (st === 429 || /429|limit|band/i.test(m)) return "Kuvi hozir band (bepul limit tugadi) — birozdan keyin qayta urinib ko‘ring";
    if (st === 403) return "Kuvi serveri bu sayt uchun hali ochilmagan (serverni yangilash kerak)";
    if (st === 401) return "serverdagi AI kaliti ishlamayapti";
    if (/kalit yo'q|ulanmagan|sozlanmagan/.test(m)) return "Kuvi miyasi ulanmagan (serverda AI kaliti yo‘q)";
    return "server xatosi " + st + (m ? ": " + m.slice(0, 140) : "");
  }
  // <think>…</think> matn ichida kelsa (ba'zi modellar) — fikr va javobga ajratamiz
  function ajrat(raw) {
    if (/^\s*<(t(h(i(n(k)?)?)?)?)?$/.test(raw)) return { f: "", j: "" }; // teg hali chala kelgan
    var m = /^\s*<think>([\s\S]*?)(<\/think>|$)([\s\S]*)$/.exec(raw);
    return m ? { f: m[1], j: m[2] ? m[3] : "" } : { f: "", j: raw };
  }
  // uzun matnni «## » bo'limlari (kerak bo'lsa «### » va satrlar) bo'yicha max belgidan oshmaydigan bo'laklarga ajratadi
  function bolak(t, max) {
    t = String(t || ""); max = max || 7600;
    if (t.length <= max) return [t];
    var out = [], cur = "";
    function qo(x) { if (cur && cur.length + x.length + 2 > max) { out.push(cur); cur = ""; } cur += (cur ? "\n\n" : "") + x; }
    t.split(/\n\n(?=## )/).forEach(function (q) {
      if (q.length <= max) return qo(q);
      q.split(/\n(?=### )/).forEach(function (y) {
        if (y.length <= max) return qo(y);
        var b = "";
        y.split("\n").forEach(function (l) { l = l.slice(0, max); if (b && b.length + l.length + 1 > max) { qo(b); b = ""; } b += (b ? "\n" : "") + l; });
        if (b) qo(b);
      });
    });
    if (cur) out.push(cur);
    return out;
  }
  // oxirgi savol turiga qarab qisqa ko'rsatma (bo'sh — odatiy tartib)
  function savolTuri(m) {
    m = String(m || "").trim(); if (!m || m.length > 400) return "";
    var k = m.toLowerCase().replace(/[\u02BB\u02BC\u2018\u2019`]/g, "'");
    var hisob = /[=<>\u2264\u2265]|\d\s*[-+*\/^]\s*[\dxy(]|\\(frac|int|sqrt|sum|lim)|\b(yech|hisobla|top(ing)?|soddalashtir|isbotla|ko'paytuvchi|integral(i|ni)|hosilasi(ni)?)\b/.test(k);
    if (/(to'g'rimi|togrimi|xatomi|tekshirib ber|tekshir(ing)?\b|to'g'ri yechdimmi|javobim)/.test(k)) return "## Bu savol haqida\nO'quvchi o'z yechimi yoki javobini tekshirtiryapti. BIRINCHI jumlada hukmni ayt: «To'g'ri» yoki «Xato bor» (qaysi qadamda). Keyin qisqa to'g'ri yechim va xato sababi. «Berilgan / Topish kerak» sarlavhalari shart emas.";
    if (!hisob && /(nima\??$|nima degani|nimaga teng|nima uchun kerak|ta'rif|tarif|tushuntir|farqi|xossa|qanday (topiladi|hisoblanadi|yechiladi|qo'shiladi|ayiriladi|ko'paytiriladi|bo'linadi)|haqida (ayt|gapir|ma'lumot))/.test(k))
      return "## Bu savol haqida\nBu — tushuncha (ta'rif yoki qoida) savoli, hisoblash masalasi emas. «Berilgan», «Topish kerak», «Yechish», «Tekshirish» sarlavhalarini YOZMA. Tartib: 1–2 jumlali aniq ta'rif → sodda izoh → bitta kichik misol (misoldagi sonlar shartga mos bo'lsin: masalan, uchburchak tomonlari uchburchak tengsizligini qanoatlantirsin) → kerak bo'lsa asosiy formula. So'ralmagan narsalarga o'tma; 15 qatordan oshirma.";
    return "";
  }

  // bilim bazasi yuklanib bo'lgach so'raydi (yuklanmasa ham — bazasiz davom etadi)
  function sora(o) {
    o = o || {};
    var keyin = function () { return darslik(o).then(function () { return soraAsl(o); }); };
    if (o.baza === false || window.KUVI_BAZA) return keyin();
    return bazaYuk().then(keyin, keyin);
  }
  /* 📚 Darslik miyasi: savolga mos rasmiy darslik sahifalari (server /kitob — yopiq D1 baza).
     Topilsa tizim matniga «## Darslikdan» bo'limi qo'shiladi va javob ostida fan · sinf · bet · qator havolasi chiqadi. */
  function sinfim() { try { var v = localStorage.getItem("ka.sinf") || ""; var m = /(\d{1,2})/.exec(v); return m ? +m[1] : 0; } catch (e) { return 0; } }
  function darslikNom(x) { return x.fan + ", " + x.sinf + "-sinf darsligi" + (x.qism ? " (" + x.qism + "-qism)" : "") + ", " + (x.bet || x.p) + "-bet, " + x.q1 + "–" + x.q2 + "-qatorlar"; }
  function darslik(o) {
    o.dManba = [];
    if (o.darslik === false || !window.fetch) return Promise.resolve();
    var us = (o.xabarlar || []).filter(function (m) { return m && m.role === "user" && typeof m.content === "string"; });
    var q = us.length ? us[us.length - 1].content : ""; if (q.length < 6) return Promise.resolve();
    var sf = o.sinf || sinfim(), mm = /(\d{1,2})\s*-?\s*sinf/i.exec(q); if (mm) sf = +mm[1];
    var u = server() + "/kitob?n=3&q=" + encodeURIComponent(q.slice(0, 300)) + (sf ? "&sinf=" + sf : "") + (o.fan ? "&fan=" + encodeURIComponent(o.fan) : "");
    var vaqt = new Promise(function (r) { setTimeout(function () { r(null); }, 3500); });
    return Promise.race([fetch(u).then(function (r) { return r.ok ? r.json() : null; })["catch"](function () { return null; }), vaqt]).then(function (j) {
      var L = j && j.natija || []; if (!L.length) return;
      o.dManba = L.map(function (x) { return { nom: darslikNom(x), havola: x.url + "#page=" + x.p }; });
      o.tizim = "## Darslikdan (rasmiy manba — eng ishonchli)\n" +
        "Quyidagi parchalar O'zbekiston maktab darsliklaridan. Savolga tegishli bo'lsa, javobni SHULARGA tayanib ber va javob oxirida bitta qatorda manbani aniq yoz: «📖 Manba: <fan>, <sinf>-sinf darsligi, <bet>-bet, <qatorlar>-qatorlar». Parcha savolga tegishli bo'lmasa — manba yozma. Darslikda yo'q faktni o'zingdan to'qima.\n" +
        L.map(function (x, i) { return "[D" + (i + 1) + "] " + darslikNom(x) + ":\n" + x.matn; }).join("\n\n") + "\n\n" + String(o.tizim || "");
    });
  }
  function soraAsl(o) {
    o = o || {};
    var t0 = Date.now(), lv = +o.fikrlash || 0;
    var tz0 = String(o.tizim || "");
    // o'quvchi shevada yozgan bo'lsa (va sheva tanlanmagan bo'lsa) — o'sha shevani tushunish uchun yordam qo'shiladi
    try {
      if (window.KuviSheva && o.sheva !== false && tz0.indexOf("## Sheva") < 0) {
        var um = (o.xabarlar || []).filter(function (m) { return m && m.role === "user" && typeof m.content === "string"; }).slice(-2).map(function (m) { return m.content; }).join("\n");
        var sid = KuviSheva.aniqla(um.slice(-1500)); if (sid) tz0 += "\n\n" + KuviSheva.yordam(sid);
      }
    } catch (e) {}
    // 🎯 savol turi: modellar «Berilgan / Topish kerak» qolipini ta'rif savoliga ham qo'llab yuboradi — oxirgi savolga qarab aniq ko'rsatma beramiz
    try {
      if (o.tur !== false && tz0.indexOf("## SKILL: To'liq matematik format") >= 0) {
        var ux = (o.xabarlar || []).filter(function (m) { return m && m.role === "user" && typeof m.content === "string"; });
        var tur = ux.length ? savolTuri(ux[ux.length - 1].content) : "";
        if (tur) tz0 += "\n\n" + tur;
      }
    } catch (e) {}
    // 📚 savolga mos tekshirilgan ta'rif va qoida (o.baza === false — qo'shilmaydi)
    var manba = [];
    try {
      if (o.baza !== false && tz0.indexOf("## Ishonchli ma'lumot") < 0) {
        var us = (o.xabarlar || []).filter(function (m) { return m && m.role === "user" && typeof m.content === "string"; });
        var top = us.length ? bazaIzla(us[us.length - 1].content, 4) : [];
        var davom = !top.length;
        if (davom && us.length > 1) top = bazaIzla(us[us.length - 2].content, 3); // «yana misol ber» kabi davom savollari — oldingi savol mavzusi bo'yicha
        if (top.length) { tz0 += "\n\n" + bazaMatn(top); if (!davom) manba = bazaManba(top); }
      }
    } catch (e) {}
    var asl = o;
    o = Object.assign({}, asl, {
      onJavob: asl.onJavob ? function (j) { asl.onJavob(tozOqim(j)); } : null,
      onFikr: asl.onFikr ? function (f) { asl.onFikr(toz(f)); } : null
    });
    // server har bir xabarni 8000 belgigacha qisqartiradi va faqat oxirgi 16 tasini oladi — uzun tizim matni bo'limlarga bo'lib yuboriladi
    var sys = bolak(tz0, 7600).slice(0, 5).map(function (c) { return { role: "system", content: c }; });
    var msgs = sys.concat((o.xabarlar || []).slice(-(16 - sys.length)));
    // 🧠🧠 (lv 2) — «to'liq chuqur o'ylash»: server avval yechadi, keyin mustaqil tekshiradi, xato bo'lsa tuzatadi
    var body = { messages: msgs, deep: lv > 0, chuqur: lv > 1, effort: lv > 1 ? "high" : lv ? "medium" : "low", max: o.max || (lv > 1 ? 6000 : lv ? 4000 : 1600), fikr: lv > 0 || !!o.fikr, stream: true };
    var mv = o.miya !== undefined ? o.miya : miya(); if (mv) body.miya = mv; // tanlangan AI birinchi sinaladi
    if (o.model) { body.model = o.model; delete body.miya; } // aniq model (server ro'yxatidan); band bo'lsa xato qaytadi — zaxiraga so'ragan joy o'tkazadi
    if (o.effort) body.effort = o.effort;
    // 📷 rasmdagi masala: {mime, b64} — server rasm o'qiydigan miyaga beradi (javob oqimsiz keladi)
    if (o.rasm && o.rasm.b64) { body.rasm = o.rasm; body.stream = false; body.chuqur = false; }
    if (!window.fetch) return Promise.reject(new Error("brauzer eski"));
    // server yoki miya jim qolsa Kuvi «o'ylayapman»da qotib qolmasin: shuncha vaqt hech narsa kelmasa — xato (chaqirgan joy zaxiraga o'tadi)
    var q = qorovul(o.kut || (body.stream ? (lv ? 45000 : 30000) : 90000), o.signal);
    o.onTirik = q.tirik;
    return q.poyla(fetch(server() + "/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: q.signal })
      .then(function (r) {
        q.tirik();
        if (!r.ok) return r.json()["catch"](function () { return {}; }).then(function (j) { var e = new Error(xato(r.status, j.error)); e.status = r.status; throw e; });
        var model = r.headers.get("X-Kuvi-Model") || "", ct = r.headers.get("Content-Type") || "";
        var done = function (x) { x.model = x.model || model; x.ms = Date.now() - t0; x.manba = (o.dManba || asl.dManba || []).concat(manba); x.javob = toz(x.javob); x.fikr = toz(x.fikr); if (asl.onJavob && x.javob) asl.onJavob(x.javob); return x; };
        if (!r.body || !r.body.getReader || !/event-stream/.test(ct)) {
          return r.json().then(function (j) {
            var s = ajrat(String(j.text || "")), f = String(j.fikr || "") + s.f;
            if (f && o.onFikr) o.onFikr(f);
            return done({ javob: s.j.trim(), fikr: f.trim(), model: j.model || "" });
          });
        }
        return oqim(r.body, o).then(done);
      }));
  }
  // so'rovni poylaydi: ms davomida tirik() chaqirilmasa — uzadi va «javob kechikdi» xatosi bilan tugatadi (e.kech = true)
  function qorovul(ms, tashqi) {
    var c = window.AbortController ? new AbortController() : null, tm = 0, rad;
    var kech = new Promise(function (a, b) { rad = b; }); kech["catch"](function () {});
    function uz() { if (c) try { c.abort(); } catch (e) {} }
    function tirik() { clearTimeout(tm); tm = setTimeout(function () { var e = new Error("javob kechikdi — internet yoki server sekin"); e.kech = true; e.status = 408; rad(e); uz(); }, ms); }
    if (tashqi && c) { if (tashqi.aborted) uz(); else tashqi.addEventListener("abort", uz); }
    return {
      signal: c ? c.signal : tashqi, tirik: tirik,
      poyla: function (p) {
        tirik();
        function tugat() { clearTimeout(tm); if (tashqi && c) tashqi.removeEventListener("abort", uz); }
        return Promise.race([p, kech]).then(function (x) { tugat(); return x; }, function (e) { tugat(); throw e; });
      }
    };
  }
  // vaqt chegarasi bor so'rov: oqi(javob) ham shu vaqtga kiradi
  function olib(yol, opt, ms, oqi) { var q = qorovul(ms); opt.signal = q.signal; return q.poyla(fetch(server() + yol, opt).then(oqi)); }
  function oqim(stream, o) {
    var rd = stream.getReader(), dec = new TextDecoder(), buf = "", raw = "", rf = "", err = "";
    var last = { f: "", j: "" }, tm = 0, keyT = 0;
    // har bo'lakda butun javobni qayta chizish uzun formulali javobda telefonni qotiradi: chizish qancha vaqt olsa, shunga qarab siyrakroq chiziladi
    function chiqSekin() { if (tm) return; var q = keyT - Date.now(); if (q <= 0) chiq(); else tm = setTimeout(chiq, q); }
    function chiq() {
      clearTimeout(tm); tm = 0; var t0 = Date.now(); chiqAsl(); keyT = Date.now() + Math.min(1500, Math.max(60, (Date.now() - t0) * 5));
    }
    function chiqAsl() {
      var s = ajrat(raw), f = rf + s.f;
      if (f !== last.f) { last.f = f; if (o.onFikr) o.onFikr(f); }
      if (s.j !== last.j) { last.j = s.j; if (o.onJavob) o.onJavob(s.j); }
    }
    function satr(l) {
      if (l.indexOf("data:") !== 0) return;
      var d = l.slice(5).trim(); if (!d || d === "[DONE]") return;
      var j; try { j = JSON.parse(d); } catch (e) { return; }
      if (j.error) { err = (j.error && (j.error.message || j.error)) || "xato"; return; }
      var ch = j.choices && j.choices[0], x = ch && (ch.delta || ch.message); if (!x) return;
      var r = x.reasoning != null ? x.reasoning : x.reasoning_content;
      if (typeof r === "string" && r) rf += r;
      if (typeof x.content === "string" && x.content) raw += x.content;
    }
    function pump() {
      return rd.read().then(function (s) {
        if (o.onTirik) o.onTirik();
        if (s.done) { if (buf) satr(buf); chiq(); return; }
        buf += dec.decode(s.value, { stream: true });
        var L = buf.split(/\r?\n/); buf = L.pop();
        for (var i = 0; i < L.length; i++) satr(L[i]);
        chiqSekin();
        return pump();
      }, function (e) { clearTimeout(tm); throw e; });
    }
    return pump().then(function () {
      var s = ajrat(raw);
      if (!s.j.trim() && err) throw new Error(xato(0, String(err)));
      return { javob: s.j.trim(), fikr: (rf + s.f).trim() };
    });
  }
  function ping() {
    return fetch(server() + "/ping").then(function (r) { return r.json(); });
  }
  // Boshidagi kayfiyat tegi: [happy] … — yuz uchun; oqim paytida chala teg ham yashiriladi
  var MOODS = /^\s*\[(neutral|happy|love|think|strict|jealous|sad|wow|laugh|cry|shy|wink|sleepy)\]\s*/i;
  function teg(t) {
    t = String(t || ""); var m = MOODS.exec(t);
    if (m) return { mood: m[1].toLowerCase(), t: t.replace(MOODS, "") };
    if (/^\s*\[[a-z]{0,8}$/i.test(t)) return { mood: "", t: "" };
    return { mood: "", t: t };
  }

  /* ---------- Formulalarni ajratish: $…$, $$…$$, \(…\), \[…\] (kod bloklari ichiga tegilmaydi) ---------- */
  var PH = "\u0001", PHD = "\u0003"; // qator ichidagi va alohida (display) formula belgilari
  var PHR_S = "[" + PH + PHD + "](\\d+)[" + PH + PHD + "]";
  function mathAjrat(src) {
    var s = String(src || ""), out = "", M = [], i = 0, n = s.length;
    function put(tex, d) { M.push({ tex: tex.trim(), d: d }); var c = d ? PHD : PH; out += c + (M.length - 1) + c; }
    while (i < n) {
      var c = s[i];
      if (c === "`") { // kod: ```…``` yoki `…`
        var f = s.slice(i, i + 3) === "```" ? "```" : "`", e = s.indexOf(f, i + f.length);
        if (e < 0) { out += s.slice(i); break; }
        out += s.slice(i, e + f.length); i = e + f.length; continue;
      }
      if (c === "\\" && (s[i + 1] === "[" || s[i + 1] === "(")) {
        var cl = s[i + 1] === "[" ? "\\]" : "\\)", e2 = s.indexOf(cl, i + 2);
        if (e2 > i) { put(s.slice(i + 2, e2), s[i + 1] === "["); i = e2 + 2; continue; }
      }
      if (c === "\\" && s[i + 1] === "$") { out += "$"; i += 2; continue; }
      if (c === "$") {
        if (s[i + 1] === "$") {
          var e3 = s.indexOf("$$", i + 2);
          if (e3 > i + 2) { put(s.slice(i + 2, e3), true); i = e3 + 2; continue; }
        } else if (s[i + 1] && !/\s/.test(s[i + 1])) {
          var j = i + 1, ok = -1;
          while (j < n) {
            if (s[j] === "\\") { j += 2; continue; }
            if (s[j] === "\n" && s[j + 1] === "\n") break;
            if (s[j] === "$") { if (!/\s/.test(s[j - 1]) && !/\d/.test(s[j + 1] || "")) ok = j; break; }
            j++;
          }
          if (ok > 0) { put(s.slice(i + 1, ok), false); i = ok + 1; continue; }
        }
      }
      out += c; i++;
    }
    return { s: out, m: M };
  }

  /* ---------- KaTeX (kerak bo'lganda yuklanadi) ---------- */
  var kxP = null;
  function css(href) { if (document.querySelector('link[href="' + href + '"]')) return; var l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l); }
  function js(src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.async = false; s.onload = res; s.onerror = function () { rej(new Error("yuklanmadi: " + src)); }; document.head.appendChild(s); }); }
  function katex() {
    if (window.katex && window.katex.__kvChem) return Promise.resolve(window.katex);
    if (!kxP) {
      css(KATEX + "katex.min.css");
      kxP = (window.katex ? Promise.resolve() : js(KATEX + "katex.min.js")).then(function () {
        return js(KATEX + "contrib/mhchem.min.js")["catch"](function () {});
      }).then(function () { window.katex.__kvChem = 1; return window.katex; });
      kxP["catch"](function () { kxP = null; });
    }
    return kxP;
  }
  var FK = {}, FN = 0; // tayyor formulalar: javob yozilayotganda bir xil formula qayta-qayta hisoblanmaydi
  function formula(m, katexOk) {
    var h, k = (m.d ? "d" : "i") + (window.katex && window.katex.__kvChem ? "c" : "") + m.tex;
    if (katexOk && window.katex && FK[k]) h = FK[k];
    else if (katexOk && window.katex) {
      try { h = window.katex.renderToString(m.tex, { displayMode: m.d, throwOnError: false, strict: "ignore", trust: false, output: "htmlAndMathml" }); if (++FN > 600) { FK = {}; FN = 0; } FK[k] = h; }
      catch (e) { h = '<code class="kf-x">' + esc(m.tex) + "</code>"; }
    } else h = '<code class="kf-x">' + esc(m.tex) + "</code>";
    return m.d ? '<span class="kf kf-d" data-tex="' + esc(m.tex) + '" data-d="1" title="Bosing — LaTeX nusxa">' + h + "</span>"
      : '<span class="kf" data-tex="' + esc(m.tex) + '" title="Bosing — LaTeX nusxa">' + h + "</span>";
  }

  /* ---------- Markdown -> HTML (sarlavha, ro'yxat, jadval, kod, iqtibos, qalin/kursiv) ---------- */
  function inl(t) {
    return esc(t)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+?)\*\*/g, "<b>$1</b>")
      .replace(/(^|[\s(>«"])\*(?!\s)([^*]+?)\*(?=[\s).,!?:;»"<]|$)/g, "$1<i>$2</i>")
      .replace(/(^|[\s(>«"])_(?!\s)([^_]+?)_(?=[\s).,!?:;»"<]|$)/g, "$1<i>$2</i>")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener nofollow">$1</a>');
  }
  var KOD_TIL = { latex: 1, tex: 1 };
  var HR = /^\s*([-*_])(\s*\1){2,}\s*$/;
  var BR_D1 = new RegExp("<br>(?=" + PHD + ")", "g"), BR_D2 = new RegExp("(" + PHD + "\\d+" + PHD + ")<br>", "g");
  function blok(s) { // s — formulalari o'rnida belgi turgan matn; natija — HTML (belgilar keyin almashtiriladi)
    var L = String(s).replace(/\r/g, "").split("\n"), out = [], i = 0, m;
    var soloD = new RegExp("^\\s*" + PHR_S + "\\s*$");
    while (i < L.length) {
      var l = L[i];
      if ((m = /^\s*```\s*([\w+-]*)\s*$/.exec(l))) { // kod bloki
        var lang = m[1].toLowerCase(), code = []; i++;
        while (i < L.length && !/^\s*```\s*$/.test(L[i])) { code.push(L[i]); i++; }
        i++;
        out.push('<div class="kv-kod" data-lang="' + esc(lang) + '"><div class="kv-kod-h"><span>' + esc(lang || "kod") + '</span><button type="button" data-kv="kod-nusxa">Nusxa</button>' +
          (KOD_TIL[lang] ? '<button type="button" data-kv="kod-overleaf">Overleaf</button>' : "") + "</div><pre><code>" + esc(code.join("\n")) + "</code></pre></div>");
        continue;
      }
      if (/^\s*\|.*\|\s*$/.test(l) && i + 1 < L.length && /^\s*\|?\s*:?-{2,}/.test(L[i + 1])) { // jadval
        var row = function (x) { return x.trim().replace(/^\||\|$/g, "").split("|").map(function (c) { return c.trim(); }); };
        var h = row(l), body = []; i += 2;
        while (i < L.length && /^\s*\|.*\|\s*$/.test(L[i])) { body.push(row(L[i])); i++; }
        out.push('<div class="kv-tbl"><table><thead><tr>' + h.map(function (c) { return "<th>" + inl(c) + "</th>"; }).join("") + "</tr></thead><tbody>" +
          body.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + inl(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>");
        continue;
      }
      if ((m = /^\s*(#{1,6})\s+(.*)$/.exec(l))) { out.push(m[1].length <= 2 ? "<h3>" + inl(m[2]) + "</h3>" : "<h4>" + inl(m[2]) + "</h4>"); i++; continue; }
      if (HR.test(l)) { out.push("<hr>"); i++; continue; }
      if (/^\s*>\s?/.test(l)) {
        var q = []; while (i < L.length && /^\s*>\s?/.test(L[i])) { q.push(L[i].replace(/^\s*>\s?/, "")); i++; }
        out.push("<blockquote>" + blok(q.join("\n")) + "</blockquote>"); continue;
      }
      if (/^\s*([-*•+]|\d+[.)])\s+/.test(l)) { // ro'yxat (ichki qatorlar — chekinish bilan)
        var ol = /^\s*\d/.test(l), items = [];
        while (i < L.length && /^\s*([-*•+]|\d+[.)])\s+/.test(L[i])) {
          var ind = /^\s*/.exec(L[i])[0].length, it = L[i].replace(/^\s*([-*•+]|\d+[.)])\s+/, ""); i++;
          while (i < L.length && L[i].trim() && !/^\s*([-*•+]|\d+[.)])\s+/.test(L[i]) && /^\s{2,}/.test(L[i])) { it += "<br>" + inl(L[i].trim()); i++; }
          items.push("<li" + (ind >= 2 ? ' class="ich"' : "") + ">" + inlKeep(it) + "</li>");
        }
        out.push((ol ? "<ol>" : "<ul>") + items.join("") + (ol ? "</ol>" : "</ul>")); continue;
      }
      if (!l.trim()) { i++; continue; }
      if ((m = soloD.exec(l))) { out.push('<div class="kf-q">' + PH + m[1] + PH + "</div>"); i++; continue; } // alohida qatordagi formula — blok
      var p = [];
      while (i < L.length && L[i].trim() && !/^\s*(#{1,6}\s|[-*•+]\s|\d+[.)]\s|>|```|\|)/.test(L[i]) && !soloD.test(L[i])) { p.push(inl(L[i])); i++; }
      // display formuladan oldin/keyin qator ko'chirish shart emas (formula o'zi alohida qatorda turadi)
      if (p.length) out.push("<p>" + p.join("<br>").replace(BR_D1, "").replace(BR_D2, "$1") + "</p>"); else { out.push("<p>" + inl(l) + "</p>"); i++; }
    }
    return out.join("");
  }
  // ro'yxat bandi: birinchi qism inl() dan o'tadi, «<br>»dan keyingilari allaqachon o'tgan
  function inlKeep(t) { var k = t.indexOf("<br>"); return k < 0 ? inl(t) : inl(t.slice(0, k)) + t.slice(k); }
  function html(md, katexOk) {
    var a = mathAjrat(md), h = blok(a.s);
    if (katexOk === undefined) katexOk = !!window.katex;
    return h.replace(new RegExp(PHR_S, "g"), function (x, k) { var m = a.m[+k]; return m ? formula(m, katexOk) : ""; });
  }
  // faqat o'zgargan bloklar almashtiriladi: uzun javobda brauzer hamma formulani har safar qaytadan joylashtirmaydi
  function yamoq(el, h) {
    var y = document.createElement("template"); if (!y.content) { el.innerHTML = h; return; }
    y.innerHTML = h; var n = 0, a = el.childNodes, b = y.content.childNodes;
    while (n < a.length && n < b.length && a[n].isEqualNode(b[n])) n++;
    while (a.length > n) el.removeChild(el.lastChild);
    while (n--) y.content.removeChild(y.content.firstChild);
    el.appendChild(document.importNode(y.content, true));
  }
  // keyin(el) — har chizilgandan keyin (KaTeX kechroq yuklansa, qayta chizilganda ham) chaqiriladi
  function chiz(el, md, keyin) {
    if (!el) return;
    stil(); el.classList.add("kv-md");
    var t = String(md || "");
    el.__kvMd = t;
    yamoq(el, html(t, !!window.katex));
    if (keyin) keyin(el);
    if (!window.katex || !window.katex.__kvChem) {
      katex().then(function () { if (el.__kvMd === t) { yamoq(el, html(t, true)); if (keyin) keyin(el); } }, function () {});
    }
  }

  /* ---------- Eksport: LaTeX hujjat, Overleaf, Word, nusxa ---------- */
  var UNI = { "ʻ": "'", "ʼ": "'", "‘": "'", "’": "'", "“": "``", "”": "''", "…": "\\ldots{}", "•": "\\textbullet{}", "№": "No.", "°": "$^\\circ$", "×": "$\\times$", "÷": "$\\div$",
    "≤": "$\\le$", "≥": "$\\ge$", "≠": "$\\ne$", "≈": "$\\approx$", "−": "-", "±": "$\\pm$", "∞": "$\\infty$", "→": "$\\to$", "⇒": "$\\Rightarrow$", "√": "$\\surd$", "π": "$\\pi$", "∠": "$\\angle$", "△": "$\\triangle$" };
  function tx(t, cyr) { // oddiy matnni LaTeX uchun xavfsiz qilish
    return String(t)
      .replace(/\\/g, "\u0002").replace(/([#%&_{}])/g, "\\$1").replace(/\$/g, "\\$").replace(/\^/g, "\\^{}").replace(/~/g, "\\~{}").replace(/\u0002/g, "\\textbackslash{}")
      .replace(/[ʻʼ‘’“”…•№°×÷≤≥≠≈−±∞→⇒√π∠△]/g, function (c) { return UNI[c]; })
      .replace(cyr ? /[^\u0000-\u017f\u0400-\u04ff\u2013\u2014«»]/g : /[^\u0000-\u017f\u2013\u2014«»]/g, "");
  }
  function txInl(t, cyr) {
    var o = [], re = /(\*\*[^*]+?\*\*|`[^`]+`|\*[^*\s][^*]*?\*)/g, k = 0, m;
    while ((m = re.exec(t))) {
      o.push(tx(t.slice(k, m.index), cyr)); var x = m[0];
      if (x.slice(0, 2) === "**") o.push("\\textbf{" + tx(x.slice(2, -2), cyr) + "}");
      else if (x[0] === "`") o.push("\\texttt{" + tx(x.slice(1, -1), cyr) + "}");
      else o.push("\\emph{" + tx(x.slice(1, -1), cyr) + "}");
      k = m.index + x.length;
    }
    o.push(tx(t.slice(k), cyr)); return o.join("");
  }
  function latex(md, sarlavha) {
    md = String(md || "").replace(MOODS, "");
    // javobda to'liq LaTeX hujjat (```latex … \documentclass … \end{document}) bo'lsa — aynan o'shani beramiz
    var full = /```(?:latex|tex)[^\n]*\n([\s\S]*?\\documentclass[\s\S]*?\\end\{document\})\s*\n?```/.exec(md);
    if (full) return full[1].trim() + "\n";
    var cyr = /[\u0400-\u04ff]/.test(md + (sarlavha || "")), a = mathAjrat(md), L = a.s.replace(/\r/g, "").split("\n"), out = [], i = 0, m;
    var PHR = new RegExp(PHR_S, "g");
    function mth(s) { return s.replace(PHR, function (x, k) { var f = a.m[+k]; return !f ? "" : f.d ? "\n\\[\n" + f.tex + "\n\\]\n" : "\\(" + f.tex + "\\)"; }); }
    function ln(s) { return mth(txInl(s, cyr)); }
    while (i < L.length) {
      var l = L[i];
      if ((m = /^\s*```\s*([\w+-]*)\s*$/.exec(l))) {
        var lang = m[1].toLowerCase(), code = []; i++;
        while (i < L.length && !/^\s*```\s*$/.test(L[i])) { code.push(L[i]); i++; } i++;
        var raw = code.join("\n").replace(PHR, function (x, k) { var f = a.m[+k]; return f ? (f.d ? "$$" + f.tex + "$$" : "$" + f.tex + "$") : ""; });
        if (KOD_TIL[lang]) { var bd = /\\begin\{document\}([\s\S]*?)\\end\{document\}/.exec(raw); out.push(bd ? bd[1].trim() : raw.replace(/\\documentclass[\s\S]*?\n|\\usepackage.*\n/g, "")); }
        else out.push("\\begin{verbatim}\n" + raw + "\n\\end{verbatim}");
        continue;
      }
      if (/^\s*\|.*\|\s*$/.test(l) && i + 1 < L.length && /^\s*\|?\s*:?-{2,}/.test(L[i + 1])) {
        var row = function (x) { return x.trim().replace(/^\||\|$/g, "").split("|").map(function (c) { return ln(c.trim()); }); };
        var h = row(l), rows = []; i += 2;
        while (i < L.length && /^\s*\|.*\|\s*$/.test(L[i])) { var rr = row(L[i]).slice(0, h.length); while (rr.length < h.length) rr.push(""); rows.push(rr); i++; }
        out.push("\\begin{center}\n\\begin{tabular}{|" + h.map(function () { return "l"; }).join("|") + "|}\n\\hline\n" + h.map(function (c) { return "\\textbf{" + c + "}"; }).join(" & ") + " \\\\\n\\hline\n" +
          rows.map(function (r) { return r.join(" & ") + " \\\\"; }).join("\n") + "\n\\hline\n\\end{tabular}\n\\end{center}");
        continue;
      }
      if ((m = /^\s*(#{1,6})\s+(.*)$/.exec(l))) { out.push((m[1].length <= 1 ? "\\section*{" : m[1].length === 2 ? "\\subsection*{" : "\\subsubsection*{") + ln(m[2]) + "}"); i++; continue; }
      if (/^\s*([-*•+]|\d+[.)])\s+/.test(l)) {
        var ol = /^\s*\d/.test(l), it = [];
        while (i < L.length && /^\s*([-*•+]|\d+[.)])\s+/.test(L[i])) { it.push("  \\item " + ln(L[i].replace(/^\s*([-*•+]|\d+[.)])\s+/, ""))); i++; }
        out.push((ol ? "\\begin{enumerate}\n" : "\\begin{itemize}\n") + it.join("\n") + (ol ? "\n\\end{enumerate}" : "\n\\end{itemize}")); continue;
      }
      if (HR.test(l)) { out.push("\\medskip\\hrule\\medskip"); i++; continue; }
      if (/^\s*>\s?/.test(l)) { var q = []; while (i < L.length && /^\s*>\s?/.test(L[i])) { q.push(ln(L[i].replace(/^\s*>\s?/, ""))); i++; } out.push("\\begin{quote}\n" + q.join("\n") + "\n\\end{quote}"); continue; }
      if (!l.trim()) { out.push(""); i++; continue; }
      out.push(ln(l)); i++;
    }
    var chem = a.m.some(function (f) { return /\\ce\{/.test(f.tex); });
    return "% Kuvi AI (kuvonch.uz) — Overleaf yoki istalgan LaTeX muharririda oching (pdfLaTeX)\n" +
      "\\documentclass[12pt,a4paper]{article}\n" +
      (cyr ? "\\usepackage[T2A]{fontenc}\n" : "\\usepackage[T1]{fontenc}\n") +
      "\\usepackage[utf8]{inputenc}\n\\usepackage{lmodern}\n\\usepackage[margin=2cm]{geometry}\n" +
      "\\usepackage{amsmath,amssymb,amsthm,mathtools}\n" + (chem ? "\\usepackage[version=4]{mhchem}\n" : "") +
      "\\usepackage[hidelinks]{hyperref}\n\\setlength{\\parindent}{0pt}\n\\setlength{\\parskip}{6pt}\n" +
      "\\begin{document}\n" + (sarlavha ? "\\section*{" + txInl(sarlavha, cyr) + "}\n\n" : "") +
      out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n\\end{document}\n";
  }
  function overleaf(tex) {
    // sahifa xavfsizlik siyosati (CSP form-action) Overleaf'ga yuborishni to'xtatsa — .tex faylni yuklab beramiz
    var tusdi = false, kuz = function (e) {
      if (!tusdi && /form-action/.test(e.violatedDirective || e.effectiveDirective || "")) {
        tusdi = true; yukla("kuvi-ai.tex", tex, "application/x-tex");
        toast("Overleaf'ga to‘g‘ridan-to‘g‘ri ochib bo‘lmadi — .tex yuklandi: Overleaf → New Project → Upload Project");
      }
    };
    document.addEventListener("securitypolicyviolation", kuz);
    setTimeout(function () { document.removeEventListener("securitypolicyviolation", kuz); }, 3000);
    var f = document.createElement("form");
    f.method = "post"; f.action = "https://www.overleaf.com/docs"; f.target = "_blank"; f.style.display = "none";
    [["encoded_snip", encodeURIComponent(tex)], ["snip_name", "kuvi-ai.tex"], ["engine", "pdflatex"]].forEach(function (p) {
      var x = document.createElement("input"); x.type = "hidden"; x.name = p[0]; x.value = p[1]; f.appendChild(x);
    });
    document.body.appendChild(f); f.submit(); setTimeout(function () { f.remove(); }, 1000);
  }
  function yukla(nom, matn, mime) {
    var b = new Blob([matn], { type: (mime || "text/plain") + ";charset=utf-8" }), u = URL.createObjectURL(b), a = document.createElement("a");
    a.href = u; a.download = nom; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 1500);
  }
  function nusxa(t) {
    t = String(t || "");
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t)["catch"](function () { return eskiNusxa(t); });
    return Promise.resolve(eskiNusxa(t));
  }
  function eskiNusxa(t) {
    var a = document.createElement("textarea"); a.value = t; a.style.position = "fixed"; a.style.opacity = "0"; document.body.appendChild(a); a.select();
    try { document.execCommand("copy"); } catch (e) {} a.remove();
  }
  // Word: formulalar MathML ko'rinishida (Word ularni tenglamaga aylantiradi), qolgani oddiy HTML
  function word(md) {
    md = String(md || "").replace(MOODS, "");
    return katex()["catch"](function () {}).then(function () {
      var a = mathAjrat(md), h = blok(a.s).replace(new RegExp(PHR_S, "g"), function (x, k) {
        var f = a.m[+k]; if (!f) return "";
        try { return window.katex.renderToString(f.tex, { displayMode: f.d, throwOnError: false, strict: "ignore", output: "mathml" }); } catch (e) { return esc(f.tex); }
      }).replace(/<div class="kv-kod-h">[\s\S]*?<\/div>/g, "");
      var doc = "<html><body>" + h + "</body></html>";
      if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
        return navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([doc], { type: "text/html" }), "text/plain": new Blob([md], { type: "text/plain" }) })]).then(function () { return "html"; }, function () { return nusxa(md).then(function () { return "matn"; }); });
      }
      return nusxa(md).then(function () { return "matn"; });
    });
  }

  /* ---------- Kichik bildirishnoma va formulani bosib nusxalash ---------- */
  var toastT = null;
  function toast(t) {
    stil(); var el = document.querySelector(".kv-toast");
    if (!el) { el = document.createElement("div"); el.className = "kv-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove("on"); }, 2600);
  }
  var bosildi = false;
  function tinglash() {
    if (bosildi) return; bosildi = true;
    document.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target : null; if (!t) return;
      var f = t.closest(".kv-md .kf[data-tex]");
      if (f && !t.closest("a,button")) { nusxa(f.getAttribute("data-d") ? "$$" + f.getAttribute("data-tex") + "$$" : "$" + f.getAttribute("data-tex") + "$").then(function () { toast("LaTeX nusxalandi — Word: Alt+= → LaTeX → joylang"); }); return; }
      var b = t.closest(".kv-md [data-kv]"); if (!b) return;
      var box = b.closest(".kv-kod"), code = box ? box.querySelector("code").textContent : "";
      if (b.getAttribute("data-kv") === "kod-nusxa") nusxa(code).then(function () { toast("Kod nusxalandi"); });
      if (b.getAttribute("data-kv") === "kod-overleaf") overleaf(/\\documentclass/.test(code) ? code : latex("```latex\n" + code + "\n```", ""));
    });
  }

  /* ---------- Uslub (bir marta qo'shiladi) ---------- */
  var stilBor = false;
  function stil() {
    if (stilBor) return; stilBor = true; tinglash();
    var s = document.createElement("style"); s.id = "kv-ai-stil";
    s.textContent =
      ".kv-md{line-height:1.6;overflow-wrap:anywhere}.kv-md p{margin:.35em 0}.kv-md h3{font-size:1.08em;margin:.7em 0 .3em}.kv-md h4{font-size:1em;margin:.6em 0 .25em}" +
      ".kv-md ul,.kv-md ol{margin:.3em 0 .3em 1.25em;padding:0}.kv-md li{margin:.15em 0}.kv-md li.ich{margin-left:1.1em}" +
      ".kv-md blockquote{margin:.4em 0;padding:.2em .8em;border-left:3px solid #94a3b8;color:inherit;opacity:.9}" +
      ".kv-md hr{border:0;border-top:1px solid rgba(127,127,127,.35);margin:.8em 0}" +
      ".kv-md code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.9em;background:rgba(127,127,127,.12);padding:.05em .3em;border-radius:4px}" +
      ".kv-md .kf{cursor:copy}.kv-md .kf:hover{background:rgba(34,197,94,.1);border-radius:4px}" +
      ".kv-md .kf-d{display:block;overflow-x:auto;overflow-y:hidden;padding:.15em 0;margin:.35em 0}.kv-md .kf-d .katex-display{margin:.2em 0}" +
      ".kv-md .kf-x{white-space:pre-wrap}.kv-md .katex{font-size:1.08em}" +
      ".kv-md .kv-tbl{overflow-x:auto;margin:.4em 0}.kv-md table{border-collapse:collapse;font-size:.95em}.kv-md th,.kv-md td{border:1px solid rgba(127,127,127,.35);padding:.3em .55em;text-align:left;vertical-align:top}" +
      ".kv-md th{background:rgba(127,127,127,.1)}" +
      ".kv-md .kv-kod{border:1px solid rgba(127,127,127,.3);border-radius:10px;margin:.5em 0;overflow:hidden}.kv-md .kv-kod-h{display:flex;gap:6px;align-items:center;font-size:.78em;padding:.25em .6em;background:rgba(127,127,127,.1)}" +
      ".kv-md .kv-kod-h span{flex:1;opacity:.75}.kv-md .kv-kod-h button{font:inherit;border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;border-radius:6px;padding:.1em .5em;cursor:pointer}" +
      ".kv-md pre{margin:0;padding:.6em .7em;overflow-x:auto;font-size:.86em;line-height:1.45}.kv-md pre code{background:none;padding:0}" +
      ".kv-fikr{margin:.2em 0 .5em;border:1px dashed rgba(124,58,237,.45);border-radius:10px;background:rgba(124,58,237,.05)}" +
      ".kv-fikr>summary{cursor:pointer;padding:.35em .7em;font-size:.86em;font-weight:600;color:inherit;opacity:.92;list-style:none}.kv-fikr>summary::-webkit-details-marker{display:none}" +
      ".kv-fikr>summary:before{content:'🧠 '}.kv-fikr.on>summary:after{content:'';display:inline-block;width:.5em;height:.5em;margin-left:.45em;border-radius:50%;background:#7c3aed;animation:kvp 1s infinite}" +
      ".kv-fikr .kv-md{padding:0 .8em .6em;font-size:.88em;opacity:.85;max-height:320px;overflow:auto}@keyframes kvp{50%{opacity:.2}}" +
      ".kv-amal{display:flex;flex-wrap:wrap;gap:6px;margin-top:.45em}.kv-amal button{font:inherit;font-size:.78em;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;border-radius:999px;padding:.2em .7em;cursor:pointer}" +
      ".kv-amal button:hover{border-color:#22c55e}.kv-model{font-size:.72em;opacity:.55;margin-top:.3em}" +
      ".kv-toast{position:fixed;left:50%;bottom:22px;transform:translate(-50%,20px);background:#111827;color:#fff;padding:.55em 1em;border-radius:10px;font-size:14px;opacity:0;pointer-events:none;transition:.25s;z-index:2147483000;max-width:92vw;text-align:center}" +
      ".kv-toast.on{opacity:1;transform:translate(-50%,0)}";
    document.head.appendChild(s);
  }

  /* ---------- Tayyor bo'laklar: «Kuvi qanday fikrladi» paneli va amal tugmalari ---------- */
  function fikrPanel(joy) {
    stil();
    var d = document.createElement("details"); d.className = "kv-fikr on"; d.open = true;
    d.innerHTML = "<summary>Kuvi fikrlamoqda…</summary><div></div>";
    joy.appendChild(d);
    var sm = d.querySelector("summary"), ich = d.querySelector("div"), t0 = Date.now(), bor = false, yop = false;
    var sek = function () { return Math.max(1, Math.round((Date.now() - t0) / 1000)); };
    var tm = setInterval(function () { sm.textContent = "Kuvi fikrlamoqda… " + sek() + " s"; }, 1000);
    return {
      el: d,
      yangila: function (t) { bor = !!t; chiz(ich, t); ich.scrollTop = ich.scrollHeight; },
      // javob yozila boshlaganda fikrlash oynasi yig'iladi (bosib qayta ochish mumkin)
      yigil: function () { if (!yop) { yop = true; d.open = false; } },
      tugadi: function (t) {
        clearInterval(tm); d.classList.remove("on"); d.open = false;
        if (t) { chiz(ich, t); sm.textContent = "Kuvi qanday fikrladi · " + sek() + " soniya"; }
        else { sm.textContent = "Kuvi chuqur o‘yladi · " + sek() + " soniya"; if (!bor) chiz(ich, "_Bu safargi miya fikrlash jarayonini ko‘rsatmadi — faqat yakuniy javob keldi._"); }
      }
    };
  }
  /* ---------- 🔊 Ovoz: javobni o'qib berish va 🎤 gapirib so'rash (Kuvi serveri: /tts, /gstt) ---------- */
  var audio = null, oCtx = null;
  function aCtx() {
    if (window.kaAI && kaAI.actx) { var k = kaAI.actx(); if (k) return k; }
    if (!oCtx) { try { oCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (oCtx.state === "suspended") { try { oCtx.resume(); } catch (e) {} }
    return oCtx;
  }
  function ochOvoz(ac, ab) { return new Promise(function (ok, no) { ac.decodeAudioData(ab, ok, no); }); }
  // server bitta so'rovda 600 belgigacha o'qiydi — uzun matn gap (yoki qator) chegarasida bo'linadi; $…$ formula ichidan bo'linmaydi
  function bolGap(t, n) {
    var out = [], acc = ""; n = n || 420;
    String(t).split(/(\$\$[\s\S]*?\$\$|\$[^$\n]*\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\))/).forEach(function (q, i) {
      (i % 2 ? [q] : q.match(/[^.!?…\n]+(?:[.!?…\n]+|$)(?:\s+|$)?|[.!?…\n]+\s*|\s+/g) || []).forEach(function (g) {
        if (acc.length + g.length > n && acc.trim()) { out.push(acc.trim()); acc = ""; }
        acc += g;
      });
    });
    if (acc.trim()) out.push(acc.trim());
    return out;
  }
  // Azure oddiy apostrofli o', g' ni buzib o'qiydi — oʻ, gʻ ga o'giramiz ($…$ formula ichiga tegilmaydi)
  function uzImlo(t) { return String(t).replace(/(\$\$[\s\S]*?\$\$|\$[^$\n]*\$)|([oOgG])['‘’`ʼ]/g, function (m, f, h) { return f || h + "ʻ"; }); }
  // ovozchi: gaplarni navbat bilan uzilishsiz o'qiydi. qosh(matn) — navbatga; tugat() — hammasi o'qilganda bajariladi; toxta()
  function ovozchi(o) {
    o = o || {}; var nav = [], chal = false, yopiq = false, oxir = false, src = null, hal = null, rad = null, xat = null, R;
    var va = new Promise(function (a, b) { hal = a; rad = b; }); va["catch"](function () {});
    var tl = o.til || "uz", KA = window.kaAI;
    function az(ac, t, n) {
      return olib("/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: tl === "uz" ? uzImlo(t) : t, md: true, lang: tl, g: o.g || "f", mood: o.mood || "neutral", rate: tl === "uz" ? 15 : 5 }) }, 6000,
        function (r) { if (!r.ok) { var e = new Error(xato(r.status)); e.status = r.status; throw e; } return r.arrayBuffer(); })
        .then(function (ab) { return ochOvoz(ac, ab); }, function (e) {
          // Azure bepul tarifi butun saytga daqiqasiga 20 so'rov beradi: band bo'lsa bir oz kutib qayta so'raymiz
          if ((e.status === 429 || e.kech) && !n && !yopiq) return new Promise(function (r) { setTimeout(r, e.kech ? 0 : 1700); }).then(function () { return az(ac, t, 1); });
          throw e;
        });
    }
    function gem(t) { // zaxira: Gemini ovozi (ka-ai.js)
      if (!KA || !KA.tts || KA.azOn()) return Promise.reject(new Error("zaxira ovoz yo‘q"));
      return Promise.race([KA.tts(t.replace(/[$\\{}*#`]/g, " "), o.mood || "neutral", o.g || "f", tl), new Promise(function (a, b) { setTimeout(function () { b(new Error("zaxira ovoz kechikdi")); }, 15000); })]);
    }
    function ol(t) {
      var ac = aCtx(); if (!ac) return Promise.reject(new Error("brauzerda ovoz yo‘q"));
      if (KA && KA.azOn && !KA.azOn()) return gem(t)["catch"](function () { return az(ac, t); });
      return az(ac, t)["catch"](function (e) {
        if (!KA || !KA.azFail || e.status === 400) throw e;
        KA.azFail(new Error((e.status || "") + " " + e.message)); return gem(t)["catch"](function () { throw e; });
      });
    }
    function tay(x) { if (x && !x.p) { x.p = ol(x.t); x.p["catch"](function () {}); } }
    function yur() {
      if (chal || yopiq) return;
      var x = nav.shift(); if (!x) { if (oxir) { yopiq = true; hal(); } return; }
      chal = true; tay(x); tay(nav[0]);
      x.p.then(function (b) {
        if (yopiq) return; var ac = aCtx(), done = false;
        src = ac.createBufferSource(); src.buffer = b; src.connect(window.kaAI && kaAI.chiqish ? kaAI.chiqish(ac) : ac.destination);
        function end() { if (done) return; done = true; src = null; chal = false; yur(); }
        src.onended = end; setTimeout(end, b.duration * 1000 + 1500); src.start(); R.boshlandi = true; if (o.onBoshla) { var f = o.onBoshla; o.onBoshla = null; f(); }
      })["catch"](function (e) { xat = e; R.xato = e; chal = false; if (!/matn yo/.test(String(e && e.message))) { if (!R.boshlandi) nav = []; } yur(); });
    }
    R = {
      qosh: function (t) { if (yopiq) return; t = toz(String(t || "").replace(MOODS, ""));
        // birinchi gap qisqa — ovoz tez boshlanadi; hali so'ralmagan gaplar bitta so'rovga yig'iladi (Azure limiti tejaladi)
        bolGap(t, 160).forEach(function (g) {
          if (!/[0-9A-Za-zÀ-ÿʻʼЀ-ӿ]/.test(g)) return;
          var x = nav[nav.length - 1]; if (x && !x.p && x.t.length + g.length < 420) x.t += " " + g; else nav.push({ t: g });
          yur();
        });
        if (chal) tay(nav[0]);
      },
      tugat: function () { oxir = true; yur(); return va; },
      toxta: function () { if (yopiq) return; yopiq = true; nav = []; if (src) try { src.stop(); } catch (e) {} hal(); },
      xato: null, boshlandi: false
    };
    return R;
  }
  // 🔊 javobni to'liq o'qiydi; ovoz boshlanganda bajariladi. O'sha matnga qayta bosilsa — to'xtaydi
  function oqib(t, o) {
    o = o || {}; t = String(t || "");
    if (audio) { var eski = audio; audio = null; eski.v.toxta(); if (eski.t === t) return Promise.resolve("stop"); }
    return new Promise(function (ok, no) {
      var v = ovozchi({ til: o.til, g: o.g, mood: o.mood, onBoshla: ok }), men = { t: t, v: v }; audio = men;
      v.qosh(t); v.tugat().then(function () { if (audio === men) audio = null; if (v.boshlandi) ok(); else if (v.xato) no(v.xato); else ok("stop"); });
    });
  }
  /* 🎤 nutq → matn: avval Azure (o'zbekchani aniq yozadi), band yoki limiti tugagan bo'lsa — Groq Whisper */
  var azTinch = 0, NUTQ = { uz: "uz-UZ", ru: "ru-RU", en: "en-US" };
  function wav16(blob) {
    var ac = aCtx(); if (!ac || !blob.arrayBuffer) return Promise.reject(new Error("wav"));
    return blob.arrayBuffer().then(function (ab) { return ochOvoz(ac, ab); }).then(function (b) {
      var n = Math.min(Math.ceil(b.duration * 16000), 16000 * 58), oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, n, 16000), s = oc.createBufferSource();
      s.buffer = b; s.connect(oc.destination); s.start();
      return new Promise(function (ok, no) { oc.oncomplete = function (e) { ok(e.renderedBuffer); }; var p = oc.startRendering(); if (p && p.then) p.then(ok, no); });
    }).then(function (r) {
      var d = r.getChannelData(0), n = d.length, v = new DataView(new ArrayBuffer(44 + n * 2)), i, mx = 0;
      function w(k, t) { for (var j = 0; j < t.length; j++) v.setUint8(k + j, t.charCodeAt(j)); }
      for (i = 0; i < n; i++) mx = Math.max(mx, Math.abs(d[i]));
      var kuch = mx > .003 ? Math.min(6, .85 / mx) : 1; // uzoqdan gapirilganda ham tanisin
      w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
      for (i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i] * kuch)) * 32767, true);
      return v.buffer;
    });
  }
  function jsonOl(r) { return r.json()["catch"](function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(xato(r.status, j.error)); e.status = r.status; throw e; } return j; }); }
  function tani(blob, til) {
    til = NUTQ[til] ? til : "uz";
    function groq() { return olib("/gstt?lang=" + NUTQ[til] + (til === "uz" ? "&auto=1" : ""), { method: "POST", headers: { "Content-Type": blob.type }, body: blob }, 20000, jsonOl).then(function (j) { return { matn: String(j.text || "").trim(), kim: "groq" }; }); }
    if (azTinch > Date.now()) return groq();
    return wav16(blob).then(function (w) { return olib("/stt?lang=" + NUTQ[til], { method: "POST", headers: { "Content-Type": "audio/wav" }, body: w }, 12000, jsonOl); })
      .then(function (j) { return { matn: String(j.text || "").trim(), kim: "azure" }; }, function (e) { if (e && e.status) azTinch = Date.now() + (e.status === 429 ? 15000 : e.kech ? 60000 : 600000); return groq(); });
  }
  // mikrofon: tingla() → {toxtat, bekor}; gap tugagach onMatn(matn) chaqiriladi. avto: true — jimlikni o'zi sezib to'xtaydi (gap bo'lmasa — onMatn(""))
  function tingla(o) {
    o = o || {};
    if (!navigator.mediaDevices || !window.MediaRecorder) return Promise.reject(new Error("brauzer mikrofonni qo‘llamaydi"));
    var ac = aCtx();
    if (window.kaAI && kaAI.recording) kaAI.recording(true);
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(function (st) {
      if (window.kaAI && kaAI.recording) kaAI.recording(true); // oldingi yozuv tugashi holatni o'chirib yuborgan bo'lishi mumkin
      var tur = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"].filter(function (x) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x); })[0] || "";
      var rec = new MediaRecorder(st, tur ? { mimeType: tur } : undefined), bol = [], t0 = Date.now(), bekor = false, gapirdi = !o.avto, iv = 0, ms = null;
      function toxta() { clearTimeout(tm); clearInterval(iv); if (ms) { try { ms.disconnect(); } catch (e) {} ms = null; } if (rec.state === "recording") rec.stop(); }
      rec.ondataavailable = function (e) { if (e.data && e.data.size) bol.push(e.data); };
      rec.onstop = function () {
        // mikrofon har safar o'chiriladi: ochiq tursa telefon «qo'ng'iroq» rejimida qoladi va Kuvi ovozi past, bo'g'iq chiqadi
        st.getTracks().forEach(function (x) { x.stop(); });
        if (window.kaAI && kaAI.recording) kaAI.recording(false);
        if (bekor) return;
        var b = new Blob(bol, { type: (rec.mimeType || tur || "audio/webm").split(";")[0] });
        if (!gapirdi || Date.now() - t0 < 600 || !b.size) { if (o.onMatn) o.onMatn(""); return; }
        if (o.onTugadi) o.onTugadi();
        tani(b, o.til).then(function (r) { if (o.onMatn) o.onMatn(r.matn, r.kim); }, function (e) { if (o.onXato) o.onXato(e); });
      };
      rec.start();
      var tm = setTimeout(toxta, 55000); // server 60 soniyagacha qabul qiladi
      if (o.avto && ac) {
        var an = ac.createAnalyser(), buf = new Float32Array(1024), fon = .004, baland = 0, oxirgi = 0, nn = 0;
        an.fftSize = 1024; ms = ac.createMediaStreamSource(st); ms.connect(an);
        iv = setInterval(function () {
          an.getFloatTimeDomainData(buf); var e = 0, i, h = Date.now(); for (i = 0; i < 1024; i++) e += buf[i] * buf[i]; e = Math.sqrt(e / 1024);
          var ch = Math.max(.01, Math.min(.06, fon * 3)); nn++;
          if (e > ch) { baland++; if (baland >= 4) { gapirdi = true; } if (gapirdi) oxirgi = h; } else { baland = Math.max(0, baland - 1); fon = fon * .95 + e * .05; }
          if (o.onDaraja) o.onDaraja(Math.min(1, e * 8));
          if (gapirdi && h - oxirgi > (o.jimlik || 1500)) toxta(); else if (!gapirdi && h - t0 > 10000) toxta();
        }, 50);
      }
      return { toxtat: function () { if (o.avto && Date.now() - t0 > 900) gapirdi = true; toxta(); }, bekor: function () { bekor = true; toxta(); } };
    }, function (e) { if (window.kaAI && kaAI.recording) kaAI.recording(false); throw e; });
  }
  // 📷 rasm fayli → {mime, b64}; katta rasm 1600 px gacha kichraytiriladi
  function rasmOl(file) {
    return new Promise(function (res, rej) {
      if (!file || !/^image\//.test(file.type)) return rej(new Error("rasm tanlang"));
      var rd = new FileReader();
      rd.onerror = function () { rej(new Error("rasmni o‘qib bo‘lmadi")); };
      rd.onload = function () {
        var img = new Image();
        img.onerror = function () { rej(new Error("rasm ochilmadi")); };
        img.onload = function () {
          var k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas");
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          var d = c.toDataURL("image/jpeg", 0.85);
          res({ mime: "image/jpeg", b64: d.slice(d.indexOf(",") + 1), url: d });
        };
        img.src = rd.result;
      };
      rd.readAsDataURL(file);
    });
  }
  function amallar(joy, md, o) {
    stil(); o = o || {};
    var w = document.createElement("div"); w.className = "kv-amal";
    w.innerHTML = '<button type="button" data-a="ovoz">🔊 O‘qib ber</button><button type="button" data-a="nusxa">📋 Nusxa</button><button type="button" data-a="word">📝 Word</button><button type="button" data-a="tex">⬇ .tex</button><button type="button" data-a="overleaf">🌿 Overleaf</button>';
    w.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var a = b.getAttribute("data-a"), t = typeof md === "function" ? md() : md;
      if (a === "ovoz") { b.disabled = true; oqib(String(t).replace(MOODS, "")).then(function () { b.disabled = false; }, function (er) { b.disabled = false; toast("Ovoz: " + ((er && er.message) || er)); }); return; }
      if (a === "nusxa") nusxa(String(t).replace(MOODS, "")).then(function () { toast("Javob nusxalandi (formulalar LaTeX'da)"); });
      if (a === "word") word(t).then(function (k) { toast(k === "html" ? "Word'ga joylang (Ctrl+V) — formulalar tenglama bo‘ladi" : "Matn nusxalandi"); });
      if (a === "tex") yukla("kuvi-ai.tex", latex(t, o.sarlavha || ""), "application/x-tex");
      if (a === "overleaf") overleaf(latex(t, o.sarlavha || ""));
    });
    joy.appendChild(w); return w;
  }

  window.KuviAI = {
    v: VER, base: BASE, server: server, miya: miya, miyalar: MIYALAR, bilim: bilim, tizim: tizim, sora: sora, ping: ping, teg: teg, sheva: sheva, tozala: toz,
    chiz: chiz, html: html, katex: katex, latex: latex, overleaf: overleaf, yukla: yukla, word: word, nusxa: nusxa, toast: toast,
    fikrPanel: fikrPanel, amallar: amallar, stil: stil, oqib: oqib, ovozchi: ovozchi, tani: tani, tingla: tingla, rasmOl: rasmOl,
    baza: { izla: bazaIzla, matn: bazaMatn, manba: bazaManba }, savolTuri: savolTuri, atamaTuz: atamaTuz,
    _t: { mathAjrat: mathAjrat, ajrat: ajrat, blok: blok, xato: xato, bolak: bolak, bolGap: bolGap }
  };
})();
