/*! Kuvonch Academy — qishki manzara (ka-qish.js)
 *  Dekabr–fevralda butun sahifaga: qishki fon, muzdek kartalar, sahifa ortida yog'adigan qor, pastda qor uyumlari.
 *  Qor matn va tugmalar ORQASIDA — testga ham, o'yinga ham xalaqit bermaydi.
 *  Ko'rinishlar (sahifa va rang mavzusiga qarab o'zi tanlanadi):
 *   tun    — qorong'i sahifalar, «Asl tungi» va «Yumshoq tungi» mavzulari: qishki tun;
 *   yorug  — asli och sahifalar va «Toza kunduzgi» (ag'darilmaydigan sahifalar): och muzdek-moviy kun;
 *   ag     — «Toza kunduzgi» ag'dariladigan sahifalarda: o'sha och muzdek kun (ranglar ag'darishga moslab beriladi);
 *   agt    — «Toza kunduzgi» qorong'iga ag'darilgan asli och sahifalar: qishki tun (ag'darishga moslab);
 *   milliy — «O'zbek milliy»: lojuvard ranglari saqlanadi, ustidan qishki nur va qor.
 *  Sahifa fonini yopib turgan katta bo'limlar (fon rangi sahifanikiga yaqin) shaffof qishki tusga o'tadi;
 *  o'yin boshlanishidagi to'liq ekran oynalariga qirov tushadi va qor ularning ichida (matn ortida) yog'adi.
 *  O'chirish: ❄ tugma (bo'sh burchakni o'zi topadi) yoki 🎨 menyudagi «Qishki bezak» (shu brauzerda eslab qoladi).
 *  Sinash: ?oy=12 yoki ?oy=6.  Ulash: ka-fasl.js o'zi yuklaydi; u yo'q sahifada <script src="ka-qish.js" defer></script>.
 */
(function () {
  "use strict";
  if (window.kaQish) return;
  var D = document, H = D.documentElement, KEY = "ka.qish";

  // Oy: Toshkent vaqti (UTC+5); sinov uchun ka-fasl.js bilan bir xil ?oy= / ?sana=
  var oy = new Date(Date.now() + 5 * 3600e3).getUTCMonth() + 1;
  var m = /[?&](?:oy=|sana=\d{4}-)(\d{1,2})/.exec(location.search);
  if (m && +m[1] >= 1 && +m[1] <= 12) oy = +m[1];
  // Foydalanuvchi bezak tanlovi (ka-fasl.js: kaFasl.fasl / kaFasl.ochiq; u hali yuklanmagan bo'lsa — ka.bezak)
  var KF = window.kaFasl && window.kaFasl.rejim ? window.kaFasl : null, rj = "oy";
  if (!KF) try { var bo = JSON.parse(localStorage.getItem("ka.bezak") || "null"); if (bo && bo.u && bo.u === localStorage.getItem("ka.joriy.v1")) rj = bo.v; } catch (e) {}
  if (KF) { if (!KF.ochiq || KF.fasl !== "qish") return; }
  else if (rj === "off" || rj === "bahor" || rj === "yoz" || rj === "kuz") return;
  else if (rj !== "qish" && !(oy === 12 || oy <= 2)) return;
  if (window.top !== window.self) return; // ichki oynalarda (iframe) bezak kerak emas
  window.kaQish = { yoniq: false, tur: null };

  function media(q) { return !!(window.matchMedia && matchMedia(q).matches); }
  function saqlangan() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function cs(e) { return getComputedStyle(e); }
  function sinfBor(c) { return (" " + H.className + " ").indexOf(" " + c + " ") >= 0; }

  // ---------- ranglar ----------
  function rang(s) {
    var c = /rgba?\(([^)]+)\)/.exec(s || "");
    if (!c) return null;
    var v = c[1].split(/[\s,\/]+/), o = [];
    for (var i = 0; i < v.length; i++) if (v[i] !== "") o.push(parseFloat(v[i]) * (/%$/.test(v[i]) ? (o.length < 3 ? 2.55 : .01) : 1));
    if (o.length < 3) return null;
    if (o.length < 4) o.push(1);
    return o;
  }
  function yorqinlik(c) { return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; }
  function farq(a, b) { var r = a[0] - b[0], g = a[1] - b[1], k = a[2] - b[2]; return Math.sqrt(r * r + g * g + k * k); }
  // element fonining asosiy rangi: gradientning to'liq bo'yalgan rangi yoki fon rangi (rasmli fon — null)
  function fonRangi(e, s) {
    s = s || cs(e);
    var bi = s.backgroundImage;
    if (bi && bi !== "none") {
      if (bi.indexOf("url(") >= 0) return null;
      var l = bi.match(/rgba?\([^)]+\)/g) || [], t = [0, 0, 0], n = 0;
      for (var i = 0; i < l.length; i++) { var q = rang(l[i]); if (q && q[3] > .5) { t[0] += q[0]; t[1] += q[1]; t[2] += q[2]; n++; } }
      if (n && n * 2 >= l.length) return [t[0] / n, t[1] / n, t[2] / n, 1];
    }
    var c = rang(s.backgroundColor);
    return c && c[3] >= .5 ? c : null;
  }

  // «Toza kunduzgi» ag'dariladigan sahifalarda html'ga invert(1) hue-rotate(180deg) qo'yilgan.
  // Ko'rinishi kerak bo'lgan rang T uchun yoziladigan rang: 255 - HR180(T) (HR180 o'z-o'ziga teskari).
  var HR = [[-0.574, 1.43, 0.144], [0.426, 0.43, 0.144], [0.426, 1.43, -0.856]];
  function ters(r, g, b) {
    var o = [];
    for (var i = 0; i < 3; i++) o.push(Math.max(0, Math.min(255, Math.round(255 - (HR[i][0] * r + HR[i][1] * g + HR[i][2] * b)))));
    return o;
  }

  // ---------- ko'rinish turi ----------
  var tur = null, ASOS = null, QASOS = null, sig = "";
  function mavzuIzi() {
    return (H.getAttribute("data-mavzu") || "") + (sinfBor("ka-yorug") ? "y" : "") + (sinfBor("ka-t-a") ? "a" : "") + (sinfBor("ka-t-b") ? "b" : "") + (sinfBor("ka-t-c") ? "c" : "");
  }
  // sahifaning o'z (qishsiz) foni: body, keyin html
  function asos() { return fonRangi(D.body) || fonRangi(H); }
  function turiniTop() {
    var t = rang(cs(D.body).color), tL = t ? yorqinlik(t) : -1;
    // ag'darilgan sahifa: asli qorong'i bo'lsa ko'rinishi och (ag), asli och bo'lsa ko'rinishi qorong'i (agt)
    // (matn rangi hal qiladi: ag'darilgach matn foniga qarama-qarshi bo'lishi kerak)
    if (sinfBor("ka-yorug")) return tL >= 0 && tL < .35 ? "agt" : tL > .5 ? "ag" : ASOS && yorqinlik(ASOS) > .55 ? "agt" : "ag";
    // asosiy matn to'q rangli — fon och bo'lishi shart (asli och sahifaga tungi mavzu tushgan holat ham)
    if (tL >= 0 && tL < .35) return "yorug";
    if (sinfBor("ka-t-c")) return "milliy";
    if (sinfBor("ka-t-q")) return "quvnoq";
    if (sinfBor("ka-t-k")) return "kuvonch";
    if (sinfBor("ka-t-b")) return "yorug";
    if (ASOS) { var L = yorqinlik(ASOS); if (L < .3) return "tun"; if (L > .55) return "yorug"; }
    return tL > .5 ? "tun" : "yorug"; // fon aniq emas — matn rangiga qaraymiz (och matn = qorong'i sahifa)
  }

  // ❄ tugma uslubi — qish o'chirilgan bo'lsa ham kerak (tugma qayta yoqish uchun turadi)
  var TUGMA_USLUB = [
    ".ka-qtugma{position:fixed;left:10px;bottom:10px;left:max(10px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));z-index:940;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;padding:0;margin:0;cursor:pointer;font:20px/1 system-ui,sans-serif;color:#e8f5ff;background:rgba(14,32,62,.72);border:1px solid rgba(190,224,255,.38);-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);transition:transform .1s ease-out;box-sizing:border-box}",
    ".ka-qtugma.ka-qk{width:30px;height:30px;font-size:15px}",
    ".ka-qtugma[hidden]{display:none}",
    ".ka-qtugma:active{transform:scale(.93)}",
    ".ka-qtugma:focus-visible{outline:3px solid #8fd4ff;outline-offset:2px}",
    ".ka-qtugma[aria-pressed=false]{opacity:.6}",
    "html.ka-yorug .ka-qtugma{filter:invert(1) hue-rotate(180deg)}",
    "@media (prefers-reduced-transparency:reduce),(prefers-contrast:more){.ka-qtugma{background:#0e203e;-webkit-backdrop-filter:none;backdrop-filter:none}}",
    "@media print{.ka-qtugma{display:none!important}}"
  ].join("\n");

  var P = "html.ka-qish";
  // fon: ikki nur (chap-yuqori, o'ng-yuqori) + tik gradient. Telefonda nurlar kichikroq va xiraroq —
  // yuqoridagi havolalar foni haddan oshiq yorishmasin.
  function fon(g1, g2, g1m, g2m, lin, asosiy) {
    var d = "radial-gradient(1100px 620px at 12% -14%," + g1 + ",transparent 62%),radial-gradient(900px 520px at 100% -6%," + g2 + ",transparent 60%)," + lin + " " + asosiy;
    var t = "radial-gradient(560px 320px at 12% -10%," + g1m + ",transparent 62%),radial-gradient(440px 280px at 100% -4%," + g2m + ",transparent 60%)," + lin + " " + asosiy;
    return P + "{background:" + d + "!important;background-attachment:fixed!important}\n@media (max-width:640px){" + P + "{background:" + t + "!important;background-attachment:fixed!important}}";
  }
  function uslub(tr) {
    var A = tr === "ag" || tr === "agt", yor = tr === "yorug" || tr === "ag", tunlik = tr === "tun" || tr === "agt";
    function c(r, g, b, a) { if (A) { var p = ters(r, g, b); r = p[0]; g = p[1]; b = p[2]; } return "rgba(" + r + "," + g + "," + b + "," + (a == null ? 1 : a) + ")"; }
    var o = [];
    if (tunlik) {
      // kartalar va panellar shaffof emas: ostidagi qor/uyum ko'rinmaydi, yopishqoq panel va oynalar oldingidek to'sadi
      if (!A) o.push(P + "," + P + " body{--bg:#071327;--bg2:#0b1d38;--bg-soft:#0c1b36;--night:#071327;--night-2:#0c1b36;--card:#0e1e3a;--panel:#0e1e3a;--panel-2:#10264a;--line:#2b4a78;--border:#2b4a78;--bd:#2b4a78}");
      o.push(fon(c(120, 190, 255, .3), c(178, 150, 255, .2), c(120, 190, 255, .13), c(178, 150, 255, .09),
        "linear-gradient(180deg," + c(10, 26, 54) + " 0%," + c(7, 19, 39) + " 48%," + c(11, 27, 52) + " 100%)", c(7, 19, 39)));
    } else if (tr === "quvnoq") {
      // «Yorqin quvnoq» mavzu ranglari o'zgarmaydi — binafsha fon ustidan pushti va moviy qishki nur
      o.push(fon("rgba(90,162,255,.36)", "rgba(255,95,168,.30)", "rgba(90,162,255,.22)", "rgba(255,95,168,.18)",
        "linear-gradient(180deg,#1f1263 0%,#170d47 48%,#130a3c 100%)", "#170d47"));
    } else if (tr === "kuvonch") {
      // «Kuvonch 2.0» ranglari o'zgarmaydi — tungi-indigo fon ustidan muzdek moviy va indigo qishki nur
      o.push(fon("rgba(125,190,255,.20)", "rgba(124,140,255,.20)", "rgba(125,190,255,.10)", "rgba(124,140,255,.10)",
        "linear-gradient(180deg,#121a33 0%,#0e1424 48%,#0c1120 100%)", "#0e1424"));
    } else if (tr === "milliy") {
      // lojuvard mavzu ranglari o'zgarmaydi — faqat fon qishki nur bilan
      o.push(fon("rgba(140,195,255,.12)", "rgba(212,160,23,.15)", "rgba(140,195,255,.06)", "rgba(212,160,23,.05)",
        "linear-gradient(180deg,#10274d 0%,#0f2347 48%,#0c1e3f 100%)", "#0f2347"));
    } else {
      // «Toza kunduzgi»ning o'z foni krem rangli — unda qish yaqqol ko'rinsin (muzdekroq moviy); asli oq sahifalarda yumshoqroq.
      // Nurlar och fonni qoraytirmaydi (oqish qirov) — matn kontrasti yozdagidan pasaymasin.
      var muz = sinfBor("ka-t-b");
      var t0 = muz ? [232, 242, 254] : [226, 238, 251], t1 = muz ? [232, 243, 254] : [238, 245, 252], t2 = muz ? [214, 232, 251] : [229, 239, 250];
      o.push(P + "," + P + " body{--bg:" + c(t1[0], t1[1], t1[2]) + ";--bg-soft:" + c(t0[0], t0[1], t0[2]) + "}");
      o.push(fon(c(250, 253, 255, .6), c(212, 224, 255, muz ? .3 : .25), c(250, 253, 255, .5), c(212, 224, 255, .2),
        "linear-gradient(180deg," + c(t0[0], t0[1], t0[2]) + " 0%," + c(t1[0], t1[1], t1[2]) + " 46%," + c(t2[0], t2[1], t2[2]) + " 100%)", c(t1[0], t1[1], t1[2])));
      if (tr === "yorug") {
        // asli och sahifaga tungi mavzu (Yumshoq tungi / O'zbek milliy) ranglari tushgan: urg'u ranglari tungi fonga mo'ljallangan,
        // och fonda o'qilmaydi — AA darajasidagi to'q urg'ularga almashtiramiz
        var S = "html.ka-qish.ka-t-a,html.ka-qish.ka-t-a body,html.ka-qish.ka-t-c,html.ka-qish.ka-t-c body";
        o.push(S + "{--accent:#0f766e;--ac:#0f766e;--teal:#0f766e;--acc:#1d4ed8;--accent-2:#1d4ed8;--ac2:#1d4ed8;--violet:#5b3fd1;--rose:#be185d;--amber:#8a5a00;--warn:#8a5a00;--gold:#8a5a00;--good:#15803d;--ok:#15803d;--bad:#b91c1c;--red:#b91c1c;" +
          "--text-dim:#4a5466;--dim:#4a5466;--haze:#4a5466;--muted:#4a5466;--mut:#4a5466;--card:#ffffff;--panel:#ffffff;--night-2:#ffffff;--panel-2:#f1f6fc;--bg2:#e6eff9;--line:#cfd9e8;--border:#cfd9e8;--bd:#cfd9e8}");
        // butun eni bo'ylab oq dars kartasi — tepasiga qirov
        o.push(P + " [data-ka-qkar]{background-image:linear-gradient(180deg,rgba(212,232,252,.8),rgba(212,232,252,0) 72px)!important}");
      }
    }
    o.push(P + " body{background:transparent!important}");
    // muzdek sirt: tepa qirrasi yorug'lik tushgandek
    o.push(":where(" + P + ") :where(.card,.door,.mod,.tile){" + (yor ?
      "border-top-color:" + c(150, 196, 240, .9) + ";box-shadow:inset 0 1px 0 " + c(255, 255, 255, .95) + ",0 12px 30px -18px " + c(40, 92, 160, .45) :
      "border-top-color:" + c(205, 232, 255, .55) + ";box-shadow:inset 0 1px 0 " + c(225, 242, 255, .14) + ",0 14px 34px -18px " + c(0, 6, 20, .75)) + "}");
    // sahifa fonini yopgan katta bo'limlar — shaffof qishki tus
    o.push(P + " [data-ka-qfon]{background:" + (yor ? c(255, 255, 255, .4) : tr === "milliy" ? "rgba(15,35,71,.32)" : tr === "quvnoq" ? "rgba(23,13,71,.32)" : c(9, 24, 48, .3)) + "!important}");
    // o'yin boshlanishidagi to'liq ekran oynasi — qirov
    o.push(P + " [data-ka-qov]{box-shadow:" + (yor ?
      "inset 0 0 0 100vmax " + c(200, 226, 252, .14) + ",inset 0 0 110px 8px " + c(120, 172, 228, .3) :
      "inset 0 0 0 100vmax " + c(120, 180, 255, .07) + ",inset 0 0 110px 8px " + c(190, 225, 255, .22)) + "!important}");
    if (A) o.push("html.ka-yorug .ka-uyum{filter:invert(1) hue-rotate(180deg)}");
    o.push(".ka-qor,.ka-uyum{position:fixed;left:0;right:0;pointer-events:none;z-index:-1}",
      ".ka-qor{top:0;width:100%;height:100%}",
      ".ka-uyum{bottom:0;width:100%;height:clamp(36px,7vh,72px)}",
      "@media (prefers-reduced-transparency:reduce),(prefers-contrast:more){.ka-qor,.ka-uyum{display:none}}",
      "@media print{.ka-qor,.ka-uyum{display:none!important}" + P + "{background:none!important}" + P + " [data-ka-qkar]{background-image:none!important}}");
    return o.join("\n");
  }

  // pastdagi qor uyumi: tungi ko'rinishda juda xira (ustidan o'tayotgan matn xiralashmasin)
  function uyumSvg(yor) {
    return '<svg viewBox="0 0 1440 120" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true">' + (yor ?
      '<path fill="#c7ddf4" fill-opacity=".5" d="M0 70C180 30 330 96 540 70s330-62 540-24 270 30 360 6v68H0Z"/>' +
      '<path fill="#ffffff" fill-opacity=".9" stroke="#8fb6e2" stroke-opacity=".5" stroke-width="1.5" vector-effect="non-scaling-stroke" d="M0 98c220-34 400 18 640-2s420-40 800-6v30H0Z"/>' :
      '<path fill="#9fc4ee" fill-opacity=".06" d="M0 70C180 30 330 96 540 70s330-62 540-24 270 30 360 6v68H0Z"/>' +
      '<path fill="#d9ecff" fill-opacity=".09" d="M0 98c220-34 400 18 640-2s420-40 800-6v30H0Z"/>') + '</svg>';
  }

  // ---------- qor ----------
  var st, qor, uyum, ctx, tugma, flakes = [], raf = 0, tm = 0, band = false, oldingi = 0, W = 0, Hh = 0, ochQor = false, qoplam = null;
  var uxla = false, faol = Date.now(), UXLA_MS = 60000;
  // kuchsiz qurilma: kamroq qor, oddiy piksel zichligi
  var kuchsiz = (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4);
  var QOR_USLUB = "position:fixed!important;left:0!important;top:0!important;right:auto!important;bottom:auto!important;width:100%!important;height:100%!important;margin:0!important;padding:0!important;border:0!important;max-width:none!important;max-height:none!important;transform:none!important;pointer-events:none!important;z-index:-1!important;background:transparent!important;box-shadow:none!important;border-radius:0!important;opacity:1!important;outline:0!important;visibility:visible!important;";

  function harakatMumkin() {
    if (media("(prefers-reduced-motion: reduce)") || media("(prefers-contrast: more)") || media("(prefers-reduced-transparency: reduce)")) return false;
    return !(navigator.connection && navigator.connection.saveData);
  }
  function shaffofMumkin() { return !(media("(prefers-contrast: more)") || media("(prefers-reduced-transparency: reduce)")); }

  function olcham() {
    var d = kuchsiz ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    W = H.clientWidth; Hh = window.innerHeight;
    qor.width = Math.round(W * d); qor.height = Math.round(Hh * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    var n = Math.min(kuchsiz ? 70 : 110, Math.max(kuchsiz ? 20 : 28, Math.round(W * Hh / (kuchsiz ? 17000 : 11000))));
    while (flakes.length < n) flakes.push(yangi(true));
    flakes.length = n;
    chiz(0);
  }
  function yangi(hamma) {
    var z = Math.random(); // chuqurlik: yaqin qor kattaroq, tezroq, yorug'roq
    return { x: Math.random() * W, y: hamma ? Math.random() * Hh : -8, r: 1 + z * 2.4, v: 14 + z * 34, a: (ochQor ? .55 : .3) + z * (ochQor ? .4 : .5), f: Math.random() * 6.28 };
  }
  function chiz(dt) {
    var i, p;
    ctx.clearRect(0, 0, W, Hh);
    for (i = 0; i < flakes.length; i++) {
      p = flakes[i];
      p.y += p.v * dt; p.f += dt * .7; p.x += Math.sin(p.f) * 12 * dt;
      if (p.y > Hh + 8) p = flakes[i] = yangi(false);
    }
    if (ochQor) { // och fonda: oq qor, atrofida ingichka moviy hoshiya — ko'rinib tursin
      ctx.fillStyle = "rgba(64,112,176,.6)";
      for (i = 0; i < flakes.length; i++) { p = flakes[i]; ctx.globalAlpha = p.a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 1, 0, 6.283); ctx.fill(); }
      ctx.fillStyle = "#ffffff";
    } else ctx.fillStyle = "#e6f4ff";
    for (i = 0; i < flakes.length; i++) { p = flakes[i]; ctx.globalAlpha = p.a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  // ~30 kadr/s: keyingi kadr taymer bilan so'raladi — brauzer sahifani sekundiga 60 marta yangilamaydi
  function kadr(t) {
    raf = 0;
    if (sinfBor("ka-oyinda") || sinfBor("kv-oyinda")) { oldingi = 0; tm = setTimeout(navbat, 1500); return; } // to'liq ekranli o'yin ustida qor chizilmaydi (kompyuter qotmasin)
    var dt = oldingi ? Math.min((t - oldingi) / 1000, .1) : 0; oldingi = t;
    chiz(dt);
    tm = setTimeout(navbat, 24);
  }
  function navbat() { tm = 0; raf = requestAnimationFrame(kadr); }
  function yur() { if (!raf && !tm && qor && window.kaQish.yoniq && !band && !uxla && !D.hidden && harakatMumkin()) { oldingi = 0; navbat(); } }
  function toxta() { if (raf) cancelAnimationFrame(raf); if (tm) clearTimeout(tm); raf = tm = 0; }
  // bir daqiqa hech narsa qilinmasa qor to'xtaydi (quvvat tejaladi); sichqon, teginish, tugma yoki aylantirishda davom etadi
  function uygon() { faol = Date.now(); if (uxla) { uxla = false; yur(); } }

  // ---------- sahifa fonini yopgan katta bo'limlar ----------
  var TEG_YOQ = /^(CANVAS|VIDEO|IMG|IFRAME|TABLE|THEAD|TBODY|TR|TD|TH|INPUT|TEXTAREA|SELECT|BUTTON|PRE|CODE|DIALOG|SVG|PICTURE|FORM|OBJECT|EMBED|FIGURE|NAV|HEADER|FOOTER|SCRIPT|STYLE|TEMPLATE)$/i;
  var SINF_YOQ = /card|modal|dialog|popup|pop-up|board|toast|sheet|drawer|player|game|oyin|canvas|editor|code|tile|cell|chat|menu|banner|swiper|slider|carousel|reel|video|stage|lab|kv-|ka-q/i;
  var KARTA_YOQ = /modal|dialog|popup|pop-up|board|toast|sheet|drawer|player|game|canvas|editor|chat|menu|banner|swiper|slider|carousel|reel|video|stage|kv-|ka-q/i;
  function sinf(e) { var c = e.getAttribute && e.getAttribute("class"); return (c || "") + " " + (e.id || ""); }
  function rolYoq(e) { var r = e.getAttribute && e.getAttribute("role"); return !!r && /dialog|menu|grid|application|tab|listbox|img/.test(r); }
  // ichida katta o'yin maydoni/video bo'lsa — tegmaymiz
  function kattaMedia(e, ulush) {
    var l = e.querySelectorAll("canvas,video,iframe"), r0 = e.getBoundingClientRect(), S = r0.width * r0.height;
    for (var i = 0; i < l.length && i < 30; i++) {
      if (l[i] === qor) continue;
      var r = l[i].getBoundingClientRect();
      if (r.width * r.height > S * ulush && cs(l[i]).pointerEvents !== "none") return true;
    }
    return false;
  }
  function yaqin(c) { return (ASOS && farq(c, ASOS) <= 28) || (QASOS && farq(c, QASOS) <= 14); }
  // karta ko'rinishidagi blok (yumaloq burchak, soya yoki atrofi chizilgan) — bo'lim emas, tegmaymiz
  function kartami(s) {
    if (parseFloat(s.borderTopLeftRadius) >= 4 || parseFloat(s.borderBottomRightRadius) >= 4) return true;
    if (s.boxShadow && s.boxShadow !== "none") return true;
    return parseFloat(s.borderLeftWidth) > 0 && parseFloat(s.borderRightWidth) > 0 && s.borderLeftStyle !== "none" && (rang(s.borderLeftColor) || [0, 0, 0, 0])[3] > .1;
  }
  // och sahifada ekran eni bo'ylab turgan oq dars kartasi (telefonda butun ekranni egallaydi) — tepasiga qirov
  function muzKarta(k, s) {
    if (k.hasAttribute("data-ka-qkar") || k.offsetHeight < 240 || s.backgroundImage !== "none" || KARTA_YOQ.test(sinf(k))) return;
    var c = rang(s.backgroundColor);
    if (c && c[3] >= .9 && yorqinlik(c) > .9 && !kattaMedia(k, .25)) k.setAttribute("data-ka-qkar", "");
  }
  function fonlar() {
    if (!window.kaQish.yoniq || !D.body || !shaffofMumkin()) return;
    var vw = H.clientWidth, n = 0, stek = [D.body], och = tur === "yorug";
    while (stek.length && n < 5000) {
      var ota = stek.pop(), ks = ota.children;
      for (var i = 0; i < ks.length; i++) {
        var k = ks[i]; n++;
        if (k === qor || k === uyum || k === tugma) continue;
        var w = k.offsetWidth;
        if (!(w >= vw * .6) || TEG_YOQ.test(k.tagName)) continue;
        var keng = och && w >= vw * .9, yoq = SINF_YOQ.test(sinf(k)) || rolYoq(k);
        if (yoq && !keng) continue;
        var s = cs(k), pos = s.position;
        var bezak = (pos === "fixed" || pos === "absolute") && (s.pointerEvents === "none" || parseInt(s.zIndex, 10) < 0);
        if ((pos === "fixed" || pos === "sticky") && !bezak) continue;
        if (yoq || kartami(s)) { if (keng && !rolYoq(k)) muzKarta(k, s); continue; } // karta va uning ichi
        stek.push(k);
        if (k.hasAttribute("data-ka-qfon") || w < vw * .85 || k.offsetHeight < 200) continue;
        var c = fonRangi(k, s);
        if (c && yaqin(c) && !kattaMedia(k, .25)) k.setAttribute("data-ka-qfon", "");
      }
    }
  }
  var fonT = 0, fonOxirgi = 0;
  function fonlarKeyin() {
    if (fonT) return;
    var kut = Math.max(600, 2500 - (Date.now() - fonOxirgi));
    fonT = setTimeout(function () { fonT = 0; fonOxirgi = Date.now(); try { fonlar(); } catch (e) {} }, kut);
  }

  // ---------- o'yin boshlanishidagi to'liq ekran oynasi ----------
  function qoplamaTop() {
    if (!D.elementsFromPoint) return null;
    var w = window.innerWidth, h = window.innerHeight, l = D.elementsFromPoint(w / 2, h / 2), e = l && l[0];
    for (; e && e !== D.body && e !== H; e = e.parentElement) {
      if (e === tugma) return null;
      var s = cs(e);
      if (s.position !== "fixed" && s.position !== "absolute") continue;
      var r = e.getBoundingClientRect();
      if (r.width < w * .9 || r.height < h * .85 || r.top > h * .08 || r.left > w * .05) continue;
      if (TEG_YOQ.test(e.tagName) || /modal|dialog/i.test(sinf(e)) || rolYoq(e) || e.getAttribute("aria-modal") === "true") return null;
      if (+s.opacity < .5 || s.visibility === "hidden") return null;
      var c = rang(s.backgroundColor);
      if (!((c && c[3] >= .3) || (s.backgroundImage !== "none" && s.backgroundImage.indexOf("url(") < 0))) continue;
      if (kattaMedia(e, .5)) return null; // o'yin maydonining o'zi
      return e;
    }
    return null;
  }

  // Kamera / katta o'yin maydoni ochiq bo'lsa chizmaymiz — telefon quvvati o'yinga qolsin
  function tekshir() {
    try { menyu(); } catch (e) {}
    if (!window.kaQish.yoniq) { band = false; joyla(); return; }
    if (!uxla && Date.now() - faol > UXLA_MS) { uxla = true; toxta(); }
    var q = null;
    try { q = qoplamaTop(); } catch (e) {}
    if (q && !q.hasAttribute("data-ka-qov") && shaffofMumkin()) q.setAttribute("data-ka-qov", "");
    // oyna ichida (o'z stacking konteksti bo'lsa) qor matn ortida yog'adi
    var ichi = q && cs(q).zIndex !== "auto" && harakatMumkin() ? q : D.body;
    if (qor && qor.parentNode !== ichi) ichi.appendChild(qor);
    qoplam = ichi === D.body ? null : ichi;
    var w = window.innerWidth, h = window.innerHeight, kerak = !!D.fullscreenElement;
    if (!qoplam) {
      var els = D.querySelectorAll("canvas,video");
      for (var i = 0; !kerak && i < els.length; i++) {
        if (els[i] === qor) continue;
        var r = els[i].getBoundingClientRect(), s = cs(els[i]);
        var kor = Math.max(0, Math.min(r.right, w) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, h) - Math.max(r.top, 0));
        if (kor > w * h * .7 && s.pointerEvents !== "none" && s.visibility !== "hidden") kerak = true;
      }
    }
    if (kerak !== band) { band = kerak; if (band) toxta(); else yur(); }
    joyla();
  }

  // ---------- ❄ tugma joyi ----------
  // Tugma sahifaning tugmasi, havolasi, maydoni, o'yin taxtasi yoki suzuvchi paneli ustiga tushmaydi.
  // Navbat bilan bo'sh joy qidiriladi: chap past, o'ng past (Kuvi tugmasidan yuqorida), chap o'rta, o'ng o'rta;
  // hech biri bo'sh bo'lmasa — kichik tugma shu joylarda; faqat matn ustiga tushadigan joy bo'lsa ham kichik tugma turadi
  // (o'chirish yo'li doim bo'lsin). Hammasi band (masalan ochiq oyna) bo'lsa — yashirinadi.
  var INTER = "a,button,input,select,textarea,label,summary,[role=button],[role=link],[role=slider],[role=grid],[role=application],[role=tab],[role=checkbox],[role=radio],[role=switch],[role=menuitem],[role=option],[onclick],[contenteditable=''],[contenteditable=true],[draggable=true],[tabindex]:not([tabindex='-1'])";
  var JOY = [{ o: 0, b: 0 }, { o: 1, b: 0 }, { o: 0, b: .4 }, { o: 1, b: .4 }];
  var joy = -1, joyK = false, rg = null;
  function fabTepa() { // o'ng pastdagi suzuvchi Kuvi / AI tugmasi
    var f = D.querySelector(".kvfab,.ai-fab");
    if (!f) return 0;
    var r = f.getBoundingClientRect();
    return r.width && r.right > H.clientWidth - 140 && r.bottom > innerHeight - 160 ? Math.max(0, innerHeight - r.top) : 0;
  }
  function joyOlcham(i, kk) {
    var s = kk ? 30 : 40, mm = kk ? 4 : 10, w = H.clientWidth, h = innerHeight, j = JOY[i];
    var bot = j.b ? Math.round(h * j.b) : mm;
    if (j.o && !j.b) { var f = fabTepa(); if (f) bot = f + 8; }
    var x = j.o ? w - mm - s : mm, y = h - bot - s;
    return { left: x, top: y, right: x + s, bottom: y + s, mm: mm, bot: bot, o: j.o, kk: kk };
  }
  function kesishadi(a, b) { return a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom; }
  // 0 — bo'sh, 1 — ostida matn yoki rasm, 2 — bosiladigan narsa / o'yin maydoni / suzuvchi panel
  function baho(e, r) {
    if (!e || e === D.body || e === H || e === qor || e === uyum) return 0;
    if (/^(CANVAS|VIDEO|IFRAME|INPUT|SELECT|TEXTAREA|EMBED|OBJECT)$/i.test(e.tagName)) return 2;
    if (e.closest && e.closest(INTER)) return 2;
    for (var a = e; a && a !== D.body && a !== H; a = a.parentElement) if (cs(a).position === "fixed") return 2;
    if (cs(e).cursor === "pointer") return 2;
    if (/^(IMG|PICTURE|SVG)$/i.test(e.tagName) || e.ownerSVGElement) return 1;
    if (!rg && D.createRange) rg = D.createRange();
    for (var c = e.firstChild; c && rg; c = c.nextSibling) {
      if (c.nodeType !== 3 || !/\S/.test(c.nodeValue)) continue;
      rg.selectNodeContents(c);
      var q = rg.getClientRects();
      for (var k = 0; k < q.length; k++) if (kesishadi(q[k], r)) return 1;
    }
    return 0;
  }
  function joyBaho(r) {
    var nuq = [[.5, .5], [0, 0], [1, 0], [0, 1], [1, 1], [.5, 0], [1, .5], [0, .5], [.5, 1]], eng = 0;
    for (var i = 0; i < nuq.length; i++) {
      var x = Math.min(r.right - 1, r.left + (r.right - r.left) * nuq[i][0]), y = Math.min(r.bottom - 1, r.top + (r.bottom - r.top) * nuq[i][1]);
      var l = D.elementsFromPoint(x, y), e = null, b = 0;
      for (var k = 0; k < l.length; k++) {
        if (l[k] === tugma || l[k] === D.body || l[k] === H) continue;
        if (!e) e = l[k];
        // ustida shaffof qatlam (boshlash oynasi) bo'lsa ham ostidagi o'yin maydoni/video band hisoblanadi
        if (/^(CANVAS|VIDEO|IFRAME|EMBED|OBJECT)$/i.test(l[k].tagName) || (l[k].matches && l[k].matches(INTER))) { b = 2; break; }
      }
      if (!b) b = baho(e, r);
      if (b > eng) eng = b;
      if (eng === 2) break;
    }
    return eng;
  }
  function joyQoy(r) {
    var k = (r.o ? "o" : "c") + r.bot + (r.kk ? "k" : "");
    if (tugma.getAttribute("data-joy") === k) return;
    tugma.setAttribute("data-joy", k);
    var ch = "max(" + r.mm + "px,env(safe-area-inset-left))", on = "max(" + r.mm + "px,env(safe-area-inset-right))";
    // eski brauzerlar max()/env() ni tanimasa, oddiy px qiymati qoladi
    tugma.style.left = r.o ? "auto" : r.mm + "px"; if (!r.o) tugma.style.left = ch;
    tugma.style.right = r.o ? r.mm + "px" : "auto"; if (r.o) tugma.style.right = on;
    tugma.style.bottom = r.bot + "px"; if (r.bot === r.mm) tugma.style.bottom = "max(" + r.mm + "px,env(safe-area-inset-bottom))";
    if (r.kk) tugma.classList.add("ka-qk"); else tugma.classList.remove("ka-qk");
  }
  function joyla() {
    if (!tugma) return;
    if (band) { if (!tugma.hidden) tugma.hidden = true; return; }
    if (!D.elementsFromPoint) { tugma.hidden = false; return; }
    var tanlov = null, zaxira = null, i, r;
    // turgan joyi hali bo'sh bo'lsa — qimirlatmaymiz
    if (joy >= 0 && !joyK) { r = joyOlcham(joy, false); if (joyBaho(r) === 0) tanlov = r; }
    for (var kk = 0; !tanlov && kk < 2; kk++) for (i = 0; !tanlov && i < JOY.length; i++) {
      if (i === joy && !kk && !joyK) continue;
      r = joyOlcham(i, !!kk);
      var b = joyBaho(r);
      if (b === 0) { tanlov = r; joy = i; joyK = !!kk; }
      else if (b === 1 && kk && !zaxira) zaxira = { r: r, i: i };
    }
    if (!tanlov && zaxira) { tanlov = zaxira.r; joy = zaxira.i; joyK = true; }
    if (tanlov) { joyQoy(tanlov); if (tugma.hidden) tugma.hidden = false; }
    else if (!tugma.hidden) tugma.hidden = true;
  }

  // ---------- 🎨 menyuda «Qishki bezak» bandi (ka-dizayn.js menyusi bor sahifalarda) ----------
  var menyuEl = null;
  function menyuBand(mn) {
    if (mn.querySelector(".ka-qmv") || !mn.firstChild) return;
    var on = saqlangan() !== "off";
    var b = D.createElement("b"); b.className = "ka-qmvb"; b.textContent = "❄ Qish";
    var x = D.createElement("button"); x.type = "button"; x.className = "ka-qmv"; x.setAttribute("role", "menuitemcheckbox");
    x.setAttribute("aria-checked", String(on));
    x.innerHTML = '<span class="sw"><i style="background:#dcecff"></i><i style="background:#0b1d38"></i></span><span class="t">Qishki bezak<small>Qor va qishki fon</small></span><span class="ok">✓</span>';
    x.addEventListener("click", function (e) { e.stopPropagation(); almashtir(); x.setAttribute("aria-checked", String(saqlangan() !== "off")); });
    mn.appendChild(b); mn.appendChild(x);
  }
  function menyu() {
    var mn = D.querySelector(".ka-mvm");
    if (!mn || mn === menyuEl || !window.MutationObserver) return;
    menyuEl = mn;
    menyuBand(mn);
    new MutationObserver(function () { menyuBand(mn); }).observe(mn, { childList: true });
  }

  function belgilarniOl() {
    var l = D.querySelectorAll("[data-ka-qfon],[data-ka-qov],[data-ka-qkar]");
    for (var i = 0; i < l.length; i++) { l[i].removeAttribute("data-ka-qfon"); l[i].removeAttribute("data-ka-qov"); l[i].removeAttribute("data-ka-qkar"); }
  }
  function yoq() {
    if (window.kaQish.yoniq) return;
    ASOS = asos(); tur = turiniTop(); sig = mavzuIzi();
    var yor = tur === "yorug" || tur === "ag";
    QASOS = tur === "tun" ? [7, 19, 39] : tur === "agt" ? ters(7, 19, 39) : tur === "milliy" ? [15, 35, 71] : tur === "quvnoq" ? [23, 13, 71] : tur === "ag" ? ters(238, 245, 252) : [238, 245, 252];
    ochQor = yor;
    window.kaQish.yoniq = true; window.kaQish.tur = tur;
    st.textContent = uslub(tur) + "\n" + TUGMA_USLUB;
    H.classList.add("ka-qish"); H.classList.add("ka-qish-" + tur);
    uyum = D.createElement("div"); uyum.className = "ka-uyum"; uyum.setAttribute("aria-hidden", "true"); uyum.innerHTML = uyumSvg(yor);
    qor = D.createElement("canvas"); qor.className = "ka-qor"; qor.setAttribute("aria-hidden", "true");
    D.body.appendChild(uyum); D.body.appendChild(qor);
    ctx = qor.getContext("2d");
    // sahifaning umumiy canvas{...} uslubi (fon, filtr) qorga tegmasin; ag'darilgan sahifada qor ham qayta ag'dariladi
    var qu = QOR_USLUB + "filter:" + (tur === "ag" || tur === "agt" ? "invert(1) hue-rotate(180deg)" : "none") + "!important;";
    if (harakatMumkin() && ctx) { qor.setAttribute("style", qu); olcham(); yur(); } else qor.setAttribute("style", qu + "display:none!important");
    try { fonlar(); } catch (e) {}
    fonOxirgi = Date.now();
    tekshir();
  }
  function ochir() {
    st.textContent = TUGMA_USLUB; // tugma o'chiq holatda ham o'z uslubida turadi
    if (!window.kaQish.yoniq) return;
    window.kaQish.yoniq = false; window.kaQish.tur = null; toxta();
    H.classList.remove("ka-qish"); H.classList.remove("ka-qish-" + tur);
    belgilarniOl();
    if (qor && qor.parentNode) qor.parentNode.removeChild(qor);
    if (uyum && uyum.parentNode) uyum.parentNode.removeChild(uyum);
    qor = uyum = ctx = null; flakes = []; band = false; qoplam = null;
  }
  function holat() {
    var on = saqlangan() !== "off";
    if (on) yoq(); else ochir();
    if (tugma) {
      tugma.setAttribute("aria-pressed", String(on));
      tugma.title = on ? "Qishki manzarani o'chirish" : "Qishki manzarani yoqish";
      tugma.setAttribute("aria-label", tugma.title);
      joyla();
    }
    var x = D.querySelector(".ka-mvm .ka-qmv");
    if (x) x.setAttribute("aria-checked", String(on));
  }
  function almashtir() {
    try { localStorage.setItem(KEY, saqlangan() === "off" ? "on" : "off"); } catch (e) {}
    holat();
  }

  function boshla() {
    if (!D.body) return;
    st = D.createElement("style"); st.id = "ka-qish-css"; st.textContent = TUGMA_USLUB; (D.head || H).appendChild(st);
    tugma = D.createElement("button"); tugma.type = "button"; tugma.className = "ka-qtugma"; tugma.textContent = "❄";
    tugma.addEventListener("click", almashtir);
    D.body.appendChild(tugma);
    holat();
    var rt;
    addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (window.kaQish.yoniq && harakatMumkin() && ctx) olcham(); fonlarKeyin(); joyla(); }, 150); }, { passive: true });
    D.addEventListener("visibilitychange", function () { if (D.hidden) toxta(); else yur(); });
    ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "scroll"].forEach(function (t) { addEventListener(t, uygon, { passive: true, capture: true }); });
    function qayta() { ochir(); holat(); }
    // mavzu shu yerda ham, boshqa oynada ham almashsa — data-mavzu / ka-yorug / ka-t-* o'zgaradi
    new MutationObserver(function () { if (window.kaQish.yoniq && mavzuIzi() !== sig) qayta(); }).observe(H, { attributes: true, attributeFilter: ["data-mavzu", "class"] });
    ["(prefers-reduced-motion: reduce)", "(prefers-contrast: more)", "(prefers-reduced-transparency: reduce)"].forEach(function (q) {
      var mq = window.matchMedia && matchMedia(q);
      if (!mq) return;
      if (mq.addEventListener) mq.addEventListener("change", qayta); else if (mq.addListener) mq.addListener(qayta);
    });
    // katta DOM o'zgarishlaridan keyin bo'limlarni yana tekshiramiz (siyrak)
    new MutationObserver(function (ms) {
      if (!window.kaQish.yoniq || fonT) return;
      for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) {
        var a = ms[i].addedNodes[j];
        if (a.nodeType === 1 && a !== qor && a.offsetWidth >= H.clientWidth * .6) { fonlarKeyin(); return; }
      }
    }).observe(D.body, { childList: true, subtree: true });
    addEventListener("load", function () { fonlarKeyin(); });
    var jt; addEventListener("scroll", function () { if (!jt) jt = setTimeout(function () { jt = 0; joyla(); }, 120); }, { passive: true });
    addEventListener("storage", function (e) { if (e.key === KEY) holat(); });
    setInterval(tekshir, 800);
  }
  // sahifa tayyor bo'lgach: o'z uslubi qo'llangan fonni o'qib, keyin bezaymiz
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", boshla); else boshla();
  // 2026-12-17: dekabr–yanvarda Yangi yil bezagi (gulchambar, nurlar, tekstura, 🎵 kuylar) — ka-yangi-yil.js
  if (oy === 12 || oy === 1) {
    var yyS = D.querySelector('script[src*="ka-qish.js"]'), yy = D.createElement("script");
    yy.src = (yyS ? yyS.getAttribute("src").replace(/[^\/]*(\?.*)?$/, "") : "/") + "ka-yangi-yil.js?v=1"; yy.async = true;
    D.head.appendChild(yy);
  }
})();
