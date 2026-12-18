/* O'quvchilar sahifasi: mustaqil ishni topshirish (guruh → fan → o'quvchi → fayl).
   Fayl texnikum Drive xizmatiga (Apps Script, amal: "mustaqil") yuboriladi:
   Drive: «Mustaqil ishlar / <guruh> / <fan> / <o'quvchi> — <mavzu>.<ext>». O'qituvchi ularni kabinetda ko'radi. */
(function () {
  "use strict";
  var APP = document.getElementById("oquvchi"); if (!APP) return;
  var ROOT = document.body.getAttribute("data-root") || "../";
  var MAX = 20 * 1024 * 1024;
  var RUXSAT = /\.(docx?|pdf|pptx?|xlsx?|odt|odp|ods|rtf|txt|jpe?g|png|webp|heic|zip|rar|7z|mp4|mp3)$/i;
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var $ = function (s) { return APP.querySelector(s); };
  var LS = { get: function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var MAL = null, URL_DRIVE = "";
  function kb(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }

  Promise.all([
    fetch(ROOT + "data/malumot.json").then(function (r) { return r.json(); }),
    fetch("https://firestore.googleapis.com/v1/projects/kuvonch-academy/databases/(default)/documents/t1_sozlama/umumiy").then(function (r) { return r.json(); }).then(function (j) { return ((j.fields || {}).drive_url || {}).stringValue || ""; })["catch"](function () { return ""; })
  ]).then(function (r) { MAL = r[0]; URL_DRIVE = r[1]; chiz(); })["catch"](function () {
    APP.innerHTML = '<p class="note bad">Ma’lumot yuklanmadi. Internetni tekshirib, sahifani yangilang.</p>';
  });

  function chiz() {
    var G = MAL.guruhlar || [], old = LS.get("t1_oquvchi", {});
    APP.innerHTML =
      '<div class="steps" style="margin-bottom:22px"><div><b>1. Guruh</b><p class="small muted">Guruhingizni tanlang.</p></div><div><b>2. Fan</b><p class="small muted">Qaysi fandan mustaqil ish.</p></div><div><b>3. Ism-familiya</b><p class="small muted">To‘liq yozing.</p></div><div><b>4. Fayl</b><p class="small muted">Word, PDF, taqdimot, rasm…</p></div></div>' +
      '<section class="card"><h2>Mustaqil ishni topshirish</h2><form id="mf" autocomplete="on">' +
      '<div class="grid g3"><label class="f"><span>Guruh</span><select id="g" required><option value="">— tanlang —</option>' +
      G.map(function (g) { return '<option value="' + esc(g.g) + '">' + esc(g.g) + "</option>"; }).join("") + '</select></label>' +
      '<label class="f"><span>Fan</span><select id="fn" required disabled><option value="">— avval guruhni tanlang —</option></select></label>' +
      '<label class="f"><span>Familiya, ism, sharif</span><input type="text" id="ism" required minlength="5" maxlength="80" placeholder="Masalan: Karimov Aziz Botir o‘g‘li"></label></div>' +
      '<div class="grid g2"><label class="f"><span>Mustaqil ish mavzusi</span><input type="text" id="mv" required maxlength="140" placeholder="Masalan: Ichki yonuv dvigatelining tuzilishi"></label>' +
      '<label class="f"><span>O‘qituvchiga izoh (ixtiyoriy)</span><input type="text" id="iz" maxlength="200"></label></div>' +
      '<label class="drop" id="drop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>' +
      '<p><b>Faylni shu yerga tashlang</b> yoki bosib tanlang</p><p class="small muted">Word, PDF, PowerPoint, Excel, rasm, ZIP · 20 MB gacha</p>' +
      '<input type="file" id="fl" hidden accept=".doc,.docx,.pdf,.ppt,.pptx,.xls,.xlsx,.odt,.odp,.ods,.rtf,.txt,.jpg,.jpeg,.png,.webp,.heic,.zip,.rar,.7z,.mp4,.mp3"></label>' +
      '<p class="small" id="fnom" style="margin-top:6px"></p>' +
      '<div class="toolbar" style="margin-top:12px"><button class="btn" id="yub" type="submit">Topshirish</button><span class="small muted">Fayl faqat o‘qituvchilarga ko‘rinadi.</span></div>' +
      '<div id="jar" hidden style="margin-top:12px"><div class="prog"><i></i></div></div><div id="msg"></div></form></section>' +
      '<section class="card" style="margin-top:16px"><h2>Men topshirgan ishlar</h2><div id="tarix"></div><p class="small muted">Ro‘yxat shu qurilmada saqlanadi.</p></section>';
    var g = $("#g"), fn = $("#fn"), fl = $("#fl"), FILE = null;
    function fanlar() {
      var gr = G.filter(function (x) { return x.g === g.value; })[0];
      if (!gr) { fn.disabled = true; fn.innerHTML = '<option value="">— avval guruhni tanlang —</option>'; return; }
      var Y = MAL.yonalishlar, y = Y.filter(function (v) { return v.id === gr.y; })[0], um = Y.filter(function (v) { return v.id === "umumtalim"; })[0];
      var grp = function (t, L) { return L && L.length ? '<optgroup label="' + t + '">' + L.map(function (f) { return '<option value="' + esc(f.id) + '">' + esc(f.nomi) + "</option>"; }).join("") + "</optgroup>" : ""; };
      fn.innerHTML = '<option value="">— fanni tanlang —</option>' + grp("Kasbiy fanlar", y ? y.fanlar.filter(function (f) { return f.toifa !== "umumtalim"; }) : []) + grp("Umumta’lim fanlari", um ? um.fanlar : []);
      fn.disabled = false;
    }
    g.addEventListener("change", fanlar);
    if (old.g) { g.value = old.g; fanlar(); }
    if (old.ism) $("#ism").value = old.ism;
    function tanla(f) {
      if (!f) return;
      if (!RUXSAT.test(f.name)) { $("#fnom").innerHTML = '<span class="bad">Bu turdagi faylni yuklab bo‘lmaydi.</span>'; FILE = null; return; }
      if (f.size > MAX) { $("#fnom").innerHTML = '<span class="bad">Fayl 20 MB dan katta (' + kb(f.size) + '). Hajmini kichraytiring yoki ZIP qiling.</span>'; FILE = null; return; }
      FILE = f; $("#fnom").innerHTML = "📎 <b>" + esc(f.name) + "</b> · " + kb(f.size);
    }
    var d = $("#drop");
    ["dragenter", "dragover"].forEach(function (ev) { d.addEventListener(ev, function (e) { e.preventDefault(); d.classList.add("over"); }); });
    ["dragleave", "drop"].forEach(function (ev) { d.addEventListener(ev, function (e) { e.preventDefault(); d.classList.remove("over"); }); });
    d.addEventListener("drop", function (e) { tanla(e.dataTransfer.files[0]); });
    fl.addEventListener("change", function () { tanla(fl.files[0]); fl.value = ""; });
    tarix();
    $("#mf").addEventListener("submit", function (e) {
      e.preventDefault();
      var m = $("#msg"), ism = $("#ism").value.trim().replace(/\s+/g, " "), mv = $("#mv").value.trim();
      if (!FILE) { m.innerHTML = '<p class="note bad">Faylni tanlang.</p>'; return; }
      if (ism.split(" ").length < 2) { m.innerHTML = '<p class="note bad">Familiya va ismingizni to‘liq yozing.</p>'; return; }
      if (!URL_DRIVE) { m.innerHTML = '<p class="note bad">Fayllar xizmati hozir ulanmagan. Keyinroq urinib ko‘ring yoki o‘qituvchingizga ayting.</p>'; return; }
      var fopt = fn.options[fn.selectedIndex], bt = $("#yub"), jar = $("#jar"), bar = jar.querySelector("i");
      bt.disabled = true; jar.hidden = false; bar.style.width = "15%"; m.innerHTML = '<p class="note">Yuborilmoqda…</p>';
      LS.set("t1_oquvchi", { g: g.value, ism: ism });
      new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(",")[1] || ""); }; r.onerror = no; r.readAsDataURL(FILE); })
        .then(function (b64) {
          bar.style.width = "45%";
          return fetch(URL_DRIVE, { method: "POST", body: JSON.stringify({ amal: "mustaqil", guruh: g.value, fan: fn.value, fan_nomi: fopt ? fopt.text : fn.value, oquvchi: ism, mavzu: mv, izoh: $("#iz").value.trim(), nom: FILE.name, mime: FILE.type || "", b64: b64 }) });
        })
        .then(function (r) { bar.style.width = "90%"; return r.json(); })
        .then(function (j) {
          if (!j.ok) throw new Error(j.xato || "Xato");
          bar.style.width = "100%";
          var T = LS.get("t1_mustaqil_tarix", []);
          T.unshift({ v: new Date().toLocaleString("uz-UZ"), g: g.value, f: fopt ? fopt.text : "", mv: mv, nom: FILE.name, r: j.raqam || "" });
          LS.set("t1_mustaqil_tarix", T.slice(0, 50));
          m.innerHTML = '<p class="note ok">✓ Qabul qilindi! ' + (j.raqam ? "Raqam: <b>" + esc(j.raqam) + "</b>. " : "") + "Ishingiz o‘qituvchingizga yetib bordi.</p>";
          FILE = null; $("#fnom").innerHTML = ""; $("#mv").value = ""; $("#iz").value = ""; tarix();
        })["catch"](function (er) {
          m.innerHTML = '<p class="note bad">Yuborilmadi: ' + esc(er && er.message || er) + ". Qaytadan urinib ko‘ring.</p>";
        }).then(function () { bt.disabled = false; setTimeout(function () { jar.hidden = true; bar.style.width = "0"; }, 800); });
    });
  }
  function tarix() {
    var T = LS.get("t1_mustaqil_tarix", []), el = $("#tarix");
    el.innerHTML = T.length ? '<div class="tbl-w"><table><thead><tr><th>Sana</th><th>Guruh</th><th>Fan</th><th>Mavzu</th><th>Fayl</th></tr></thead><tbody>' +
      T.map(function (x) { return "<tr><td>" + esc(x.v) + "</td><td>" + esc(x.g) + "</td><td>" + esc(x.f) + "</td><td>" + esc(x.mv) + "</td><td>" + esc(x.nom) + (x.r ? '<br><span class="small muted">' + esc(x.r) + "</span>" : "") + "</td></tr>"; }).join("") + "</tbody></table></div>"
      : '<p class="muted">Hali hech narsa topshirilmagan.</p>';
  }
})();
