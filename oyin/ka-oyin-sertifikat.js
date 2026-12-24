/*!
 * Kuvonch Academy — o'yin sertifikati.
 * O'yin boshlanishidan oldin o'quvchidan ism-familiyasini to'liq so'raydi,
 * o'yin tugagach (kaAccount.sendResult chaqirilganda) sertifikat beradi
 * va natijani o'qituvchining Google jadvaliga yuboradi.
 * API: kaOyinSert.ask(cb, {force}) · .done(topic, correct, total, {silent, full, noSend}) · .valid(n) · .setFull(n, g) · .full() · .group()
 */
(function () {
  "use strict";
  if (window.kaOyinSert) return;
  var LS_FULL = "ka.sert.full", LS_GROUP = "ka.sert.group";
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbxeBUPBTqpJ8rw9PH4mW8dlonvIJCjeP9ijTfq84R6MrFqCeIjf04uoQsEgVqne2xYBTA/exec";
  var SERT_SRC = (function () {
    var s = document.querySelector('script[src*="akkount.js"]');
    return (s ? s.src.replace(/akkount\.js.*$/, "ka-sertifikat.js") : "/ka-sertifikat.js") + "?v=20261224m";
  })();
  // Sahifa yuklanganda ism so'raladigan o'yin sahifalari (ka-virtual.js va ka-milliy.js sahifalari avtomatik qo'shiladi)
  var GAME_PAGES = ["aqlli-oyin", "daraja-test", "fan-oyin", "funksiya-ovchisi", "iq", "rang-soz", "royale-airdrop", "royale-orol",
    "sat-english", "savat-oyini", "sherlock", "shulte", "sonlar-qayerda", "tub-sonlar-poygasi", "yashirin-son", "premium"];
  // Sertifikat berilmaydigan natijalar (o'yin emas)
  var SKIP = /^AI slayd:/;

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k) || ""; localStorage.setItem(k, v); } catch (e) { return ""; } }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function me() { try { return window.kaAccount && window.kaAccount.me ? window.kaAccount.me() : null; } catch (e) { return null; } }
  function clean(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
  function validFull(s) {
    s = clean(s); if (s.length < 5 || s.length > 70) return false;
    var w = s.split(" ").filter(function (x) { return x.replace(/[^\p{L}]/gu, "").length >= 2; });
    return w.length >= 2 && !/[0-9<>@#$%^*=_{}\[\]|\\\/]/.test(s);
  }
  function titleCase(s) { return clean(s).split(" ").map(function (w) { return w.charAt(0).toLocaleUpperCase("uz") + w.slice(1); }).join(" "); }

  var css = document.createElement("style");
  css.textContent =
    ".kos-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(7,12,23,.78);display:flex;align-items:center;justify-content:center;padding:16px;font-family:'Segoe UI',Roboto,Arial,sans-serif;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}" +
    ".kos-box{background:linear-gradient(180deg,#fff 0%,#fbf8ff 100%);border-top:6px solid #6c4cf5;color:#14182b;border-radius:18px;max-width:460px;width:100%;padding:22px 20px;box-shadow:0 20px 60px rgba(0,0,0,.45);max-height:94vh;overflow:auto}" +
    ".kos-box.wide{max-width:720px}" +
    ".kos-box h3{margin:0 0 6px;font-size:21px}.kos-box p{margin:0 0 14px;color:#4a5170;font-size:14.5px;line-height:1.45}" +
    ".kos-box label{display:block;font-size:13px;font-weight:700;margin:10px 0 4px;color:#333a5c}" +
    ".kos-box input{width:100%;box-sizing:border-box;font-size:17px;padding:11px 12px;border:2px solid #c9cfe6;border-radius:11px;outline:none}" +
    ".kos-box input:focus{border-color:#6c4cf5}.kos-err{color:#c62828;font-size:13px;min-height:18px;margin-top:6px}" +
    ".kos-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}" +
    ".kos-b{flex:1 1 auto;border:0;border-radius:11px;padding:12px 14px;font-size:15.5px;font-weight:800;cursor:pointer;background:#eef0f8;color:#22284a}" +
    ".kos-b.go{background:linear-gradient(135deg,#6c4cf5,#3d7bff 60%,#ef7a1a);color:#fff;box-shadow:0 4px 14px rgba(91,61,240,.35)}" +
    ".kos-img{width:100%;border:0;border-radius:10px;box-shadow:0 6px 22px rgba(91,61,240,.25);display:block;background:#fff}" +
    ".kos-note{font-size:12.5px;color:#6a7090;margin-top:8px}";
  document.head.appendChild(css);

  var askOpen = false, confirmed = false;
  function ask(cb, opts) {
    opts = opts || {}; cb = cb || function () {};
    if (askOpen) return;
    if (confirmed && !opts.force && validFull(ls(LS_FULL))) { cb(); return; }
    askOpen = true;
    var u = me(), prev = ls(LS_FULL) || (u && validFull(u.name) ? u.name : ""), pg = ls(LS_GROUP) || (u && u.group) || "";
    var ov = document.createElement("div"); ov.className = "kos-ov";
    ov.innerHTML = '<form class="kos-box" autocomplete="on"><h3>🎓 Sertifikat uchun</h3>' +
      "<p>" + (opts.matn ? esc(opts.matn) : "O'yin oxirida sizga sertifikat beriladi va natijangiz o'qituvchiga yuboriladi.") + " Ism va familiyangizni <b>to'liq</b> yozing.</p>" +
      '<label for="kos-full">Ism va familiya</label><input id="kos-full" name="name" maxlength="70" placeholder="Masalan: Aliyev Sardor" value="' + esc(prev) + '">' +
      '<label for="kos-gr">Guruh yoki sinf (ixtiyoriy)</label><input id="kos-gr" maxlength="20" placeholder="Masalan: 05-25" value="' + esc(pg) + '">' +
      '<div class="kos-err"></div><div class="kos-row"><button class="kos-b go" type="submit">' + esc(opts.tugma || "▶ O'yinni boshlash") + '</button></div></form>';
    document.body.appendChild(ov);
    var f = ov.querySelector("form"), inp = ov.querySelector("#kos-full"), gr = ov.querySelector("#kos-gr"), err = ov.querySelector(".kos-err");
    setTimeout(function () { try { inp.focus(); inp.select(); } catch (e) {} }, 60);
    f.onsubmit = function (e) {
      e.preventDefault();
      var v = clean(inp.value);
      if (!validFull(v)) { err.textContent = "Ism va familiyani to'liq yozing (kamida 2 so'z, faqat harflar)."; inp.focus(); return; }
      ls(LS_FULL, titleCase(v)); ls(LS_GROUP, clean(gr.value).slice(0, 20));
      confirmed = true; askOpen = false; ov.remove(); cb();
    };
  }

  var sertP = null;
  function loadSert() {
    if (window.kaSertifikat) return window.kaSertifikat.ready ? window.kaSertifikat.ready().then(function () { return window.kaSertifikat; }) : Promise.resolve(window.kaSertifikat);
    if (!sertP) sertP = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = SERT_SRC; s.onload = function () { var S = window.kaSertifikat; (S && S.ready ? S.ready() : Promise.resolve()).then(function () { ok(S); }); }; s.onerror = no; document.head.appendChild(s); });
    return sertP;
  }

  function send(d) {
    var tok = window.kaNatijaToken ? window.kaNatijaToken() : Promise.resolve(null);
    var u = me();
    var topic = String(d.topic).slice(0, 70) + " · Sertifikat " + d.no + ": " + d.full;
    return tok.then(function (t) {
      return fetch(ENDPOINT, {
        method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ name: d.full, group: d.group || (u && u.group) || "—", topic: topic.slice(0, 120), correct: d.correct | 0, total: d.total | 0, date: new Date().toLocaleString("uz-UZ"), idToken: t || undefined })
      });
    }).catch(function () {});
  }

  var last = { k: "", t: 0 };
  function done(topic, correct, total, o) {
    o = o || {};
    topic = clean(topic); total = total | 0; correct = Math.max(0, correct | 0);
    if (!total || SKIP.test(topic)) return false;
    var key = topic + "|" + correct + "|" + total, now = Date.now();
    if (key === last.k && now - last.t < 5000) return true; // takroriy chaqiruv
    last = { k: key, t: now };
    var full = o.full && validFull(o.full) ? titleCase(o.full) : ls(LS_FULL);
    if (!validFull(full)) { ask(function () { done(topic, correct, total, o); }, { force: true }); last = { k: "", t: 0 }; return true; }
    var date = new Date().toLocaleDateString("uz-UZ");
    loadSert().then(function (S) {
      var u = S.unvon(correct, total);
      var d = { full: full, name: full, group: ls(LS_GROUP), topic: topic, correct: correct, total: total, score: o.score != null ? o.score : Math.round(correct / total * 100), date: date,
        kind: o.kind || "O'YIN SERTIFIKATI" };
      if (o.body) d.body = o.body;
      try { var SKX = window.KA_SERT_SKILLS; if (SKX && clean(SKX.topic) === topic && SKX.txt) d.skills = String(SKX.txt); } catch (e) {}
      d.no = S.no(d);
      if (!o.noSend) send(d);
      if (!o.silent) show(S, d, o);
    }).catch(function () {
      if (!o.noSend) send({ full: full, group: ls(LS_GROUP), topic: topic, correct: correct, total: total, no: "—" });
    });
    return true;
  }

  function show(S, d, o) {
    o = o || {};
    var old = document.querySelector(".kos-ov.res"); if (old) old.remove();
    var c = S.canvas(d, 1200), fname = "Sertifikat-" + d.full.replace(/[^\p{L}\p{N}]+/gu, "-") + "-" + d.no;
    var ov = document.createElement("div"); ov.className = "kos-ov res";
    // sertifikat turi aniq yozilsin: 70% dan past natijada — «Faol ishtirokchi», 70% va undan yuqori — oddiy (yoki oltin)
    var kd = ""; try { kd = S.kind ? S.kind(d) : ""; } catch (e) {}
    var faol = /FAOL/.test(kd), kHtml = kd ? '<p style="margin:-2px 0 10px;font-weight:800;color:' + (faol ? "#b45309" : "#15803d") + '">' + (faol ? "✨ " : /OLTIN/.test(kd) ? "🥇 " : "🏅 ") + esc(kd.charAt(0) + kd.slice(1).toLowerCase()) +
      (faol ? '<span style="display:block;font-weight:600;font-size:13px;color:#6a7090">Natija 70% dan past bo\'lgani uchun — ishtirok uchun. 70% va undan yuqori natijada asosiy sertifikat beriladi.</span>' : "") + "</p>" : "";
    ov.innerHTML = '<div class="kos-box wide"><h3>🎉 Sertifikatingiz tayyor!</h3>' + kHtml +
      "<p><b>" + esc(d.full) + "</b> — " + (d.kind === "KURS SERTIFIKATI" ? "kursni tugatdi! " + d.correct + " / " + d.total + " mavzu o'zlashtirildi." : d.correct + " / " + d.total + " to'g'ri.") + (o.noSend ? "" : " Natija o'qituvchiga yuborildi.") + "</p>" +
      '<img class="kos-img" alt="Sertifikat"><div class="kos-row">' +
      '<button class="kos-b go" data-a="pdf" type="button">📄 PDF yuklab olish</button>' +
      (S.canShare && S.canShare() ? '<button class="kos-b" data-a="share" type="button">📤 Ulashish</button>' : "") +
      '<button class="kos-b" data-a="bw" type="button">🖨 Oq-qora PDF</button>' +
      '<button class="kos-b" data-a="close" type="button">Yopish</button></div>' +
      '<div class="kos-note">Sertifikat raqami: ' + esc(d.no) + "</div></div>";
    ov.querySelector("img").src = c.toDataURL("image/jpeg", 0.88);
    document.body.appendChild(ov);
    var pdf = function () { return S.pdfCanvas(S.canvas(d)); };
    ov.querySelector('[data-a="pdf"]').onclick = function () { S.save(pdf(), fname); };
    var sh = ov.querySelector('[data-a="share"]'); if (sh) sh.onclick = function () { S.share(pdf(), fname); };
    ov.querySelector('[data-a="bw"]').onclick = function () { var b = Object.assign({}, d, { bw: true }); S.save(S.pdfCanvas(S.canvas(b)), fname + "-oq-qora"); };
    ov.querySelector('[data-a="close"]').onclick = function () { ov.remove(); };
  }

  window.kaOyinSert = { ask: ask, done: done, valid: validFull,
    setFull: function (n, g) { if (validFull(n)) { ls(LS_FULL, titleCase(n)); if (g != null) ls(LS_GROUP, clean(g).slice(0, 20)); confirmed = true; return true; } return false; }, full: function () { var f = ls(LS_FULL); return validFull(f) ? f : ""; }, group: function () { return ls(LS_GROUP); } };

  // O'yin sahifasi ochilganda — darhol ism-familiya so'raladi
  function isGame() {
    var p = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "");
    if (GAME_PAGES.indexOf(p) >= 0) return true;
    return !!document.querySelector('script[src*="ka-virtual.js"],script[src*="ka-milliy.js"]');
  }
  function boot() { if (isGame()) ask(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
