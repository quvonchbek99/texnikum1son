/*! Kuvonch Academy — yillik hisobot va Yangi yil tabrigi (ka-yillik.js). 2026-12-23
 *  - Akkauntga kirgan har bir o'quvchi va o'qituvchiga: chiroyli tabrik + 2026-yildagi natijalari
 *  - Bosh sahifa tepasida tasma; boshqa sahifalarda 👤 profil oynasidagi «🎁 Yillik hisobotim» tugmasi
 *  - O'quvchi raqamlari akkauntdan (kaAccount.yil); o'qituvchiga qo'shimcha: guruhlari natijalari (Firestore qoidasi ruxsat bersa)
 *  Ulash: akkount.js o'zi yuklaydi (akkauntga kirilganda, 2027-15-yanvargacha). Ochish: kaYillik.open() */
(function () {
  "use strict";
  if (window.kaYillik) return;
  var YIL = 2026, KESH = "ka.yillik26.guruh.", YOP = "ka.yillik26.yop.";
  var OYLAR = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
  var P = location.pathname.replace(/\/([\w-]+)$/, "/$1.html"), BOSH = P === "/" || /\/index\.html$/.test(P);

  function A() { return window.kaAccount; }
  function me() { return A() && A().me ? A().me() : null; }
  function kalit(u) { return u.cloud || u.name + "|" + (u.group || ""); }
  function ustozmi(u) { return A().isTeacher() || ((u.st && u.st.rol) || u.rol) === "oqituvchi"; }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function son(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0"); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  var CSS = ".yh-tas{display:flex;align-items:center;gap:12px;max-width:1120px;margin:10px auto;padding:10px 12px 10px 16px;border-radius:16px;background:linear-gradient(100deg,#5b1230,#8e2348 55%,#b5533c);color:#fff;font:600 15px/1.35 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;box-shadow:0 8px 24px rgba(60,10,30,.28);position:relative;z-index:2}" +
    "@media (max-width:1160px){.yh-tas{margin:10px 12px}}" +
    ".yh-tas .m{flex:1;min-width:0}.yh-tas small{display:block;font-weight:500;color:#ffe1d6;font-size:13px}" +
    ".yh-tas button{font:inherit;cursor:pointer;border:0;min-height:44px}.yh-tas .och{background:#ffe3a3;color:#4a1024;border-radius:12px;padding:0 16px;font-weight:700}.yh-tas .yop{background:none;color:#fff;width:40px;font-size:18px}" +
    "@media (max-width:520px){.yh-tas{margin-right:52px}.yh-tas .gul,.yh-tas small{display:none}.yh-tas .och{padding:0 12px}}" +
    ".yh-bg{position:fixed;inset:0;z-index:5000;overflow-y:auto;background:rgba(25,4,14,.82);padding:20px 12px;display:flex;font:16px/1.55 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
    ".yh{position:relative;width:min(600px,100%);margin:auto;border-radius:22px;overflow:hidden;background:#fff8f1;color:#3a1524;box-shadow:0 30px 80px rgba(0,0,0,.5);text-align:left}" +
    ".yh *{box-sizing:border-box}.yh-bosh{background:linear-gradient(150deg,#5b1230,#8e2348 60%,#b5533c);color:#fff;padding:26px 24px 22px}" +
    ".yh-bosh h2{margin:0 44px 12px 0;font:700 25px/1.25 Georgia,'Times New Roman',serif;color:#fff}.yh-bosh p{margin:0 0 10px;color:#fff1ea}.yh-bosh p:last-child{margin:0;color:#ffe3a3;font-weight:600}" +
    ".yh-x{position:absolute;right:12px;top:12px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(0,0,0,.25);color:#fff;font-size:20px;cursor:pointer}" +
    ".yh-tan{padding:20px 24px 24px}.yh-tan h3{margin:0 0 10px;font:700 18px/1.3 Georgia,'Times New Roman',serif;color:#5b1230}" +
    ".yh-r{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 14px}@media (max-width:460px){.yh-r{grid-template-columns:repeat(2,1fr)}}" +
    ".yh-r div{background:#fdebdd;border-radius:14px;padding:12px}.yh-r b{display:block;font-size:24px;line-height:1.15;color:#8e2348;font-variant-numeric:tabular-nums}.yh-r span{font-size:13px;color:#6b3b4b}" +
    ".yh-tan p,.yh-tan ul{margin:0 0 10px}.yh-tan ul{padding-left:20px}.yh-izoh{font-size:13px;color:#7a5562}" +
    ".yh-tug{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}.yh-tug button{font:600 15px/1.2 inherit;font-family:inherit;min-height:46px;padding:0 18px;border-radius:12px;cursor:pointer;border:1px solid #8e2348;background:#fff;color:#8e2348}.yh-tug .asos{background:#8e2348;color:#fff}" +
    ".yh-bg button:focus-visible,.yh-tas button:focus-visible{outline:3px solid #ffb84d;outline-offset:2px}";
  function css() { if (document.getElementById("yh-css")) return; var s = el("style", "", CSS); s.id = "yh-css"; document.head.appendChild(s); }

  // ---------- Matnlar ----------
  function tabrik(u, ustoz) {
    var kirdi = Date.now() >= Date.parse("2027-01-01T00:00:00+05:00");
    var bosh = kirdi ? "Yangi 2027-yilingiz muborak" : "Kirib kelayotgan 2027-yil muborak";
    return ustoz ? { h: bosh + ", ustoz " + u.name + "!", p: [
      "Siz ekkan bilim urug'lari shogirdlaringiz qalbida nihol bo'lib, bugun gullamoqda. Har bir sabringiz, har bir iliq so'zingiz ertaga ular ochadigan eshiklarga kalit bo'ladi.",
      "Yangi yilda bog'ingiz yanada gullab-yashnasin: xonadoningizga tinchlik, sog'ligingizga quvvat, darslaringizga ilhom, shogirdlaringizga kamol tilaymiz. Mehnatingiz uchun rahmat!",
      "Hurmat bilan, Kuvonch Academy jamoasi 🌸"] }
      : { h: bosh + ", " + u.name + "!", p: [
      "Bu yil o'rgangan har bir bilimingiz qalbingizda ochilgan bir guldir. Ba'zilari oson ochildi, ba'zilari sabr so'radi, lekin bog'ingizni siz o'zingiz yaratdingiz.",
      "Yangi yilda orzularingiz bahor gullaridek ochilsin, mehnatingiz shirin meva bersin, ota-onangiz va ustozlaringiz siz bilan faxrlansin. Sog'lik, omad va quvonch hamisha hamrohingiz bo'lsin!",
      "Mehr bilan, Kuvonch Academy jamoasi 🌸"] };
  }

  // Raqamlar ro'yxati: [qiymat, nomi] — nol bo'lganlari ko'rsatilmaydi
  function raqamlar(y) {
    return [[y.test, "yechilgan test"], [y.togri, "to'g'ri javob"], [y.javob >= 10 ? Math.round(y.togri / y.javob * 100) : 0, "aniqlik", "%"],
      [y.kun, "faol kun"], [y.seriya > 1 ? y.seriya : 0, "kun ketma-ket"], [y.tanga, "jami tanga"]].filter(function (r) { return r[0] > 0; })
      .map(function (r) { return [son(r[0]) + (r[2] || ""), r[1]]; });
  }
  function katak(rs) { var g = el("div", "yh-r"); rs.forEach(function (r) { var d = el("div"); d.appendChild(el("b", "", r[0])); d.appendChild(el("span", "", r[1])); g.appendChild(d); }); return g; }
  function royxat(L) { var ul = el("ul"); L.forEach(function (t) { ul.appendChild(el("li", "", t)); }); return ul; }

  // ---------- O'qituvchi: guruhlar natijalari ----------
  // Natija 12 soat keshlanadi (har ochishda yuzlab hujjat qayta o'qilmasin). Ruxsat yoki guruh bo'lmasa — null.
  function guruhlar(u) {
    if (!u.cloud || !A().isTeacher()) return Promise.resolve(null);
    var k = KESH + u.cloud;
    try { var c = JSON.parse(get(k) || "null"); if (c && Date.now() - c.ts < 12 * 3600000) return Promise.resolve(c.r); } catch (e) {}
    return A().cloud().then(function (K) {
      if (!K) return null;
      return K.session().then(function (uid) {
        if (uid !== u.cloud) return null;
        return K.myTeacher().then(function (t) {
          var gs = (t && t.groups) || [], admin = A().isOwner();
          if (gs.length) return K.listResultsFor(gs).then(function (L) {
            var n = {}; L.forEach(function (x) { n[x.group] = (n[x.group] || 0) + 1; });
            return hisobla(L, Object.keys(n).some(function (g) { return n[g] >= 500; })); // so'rov har guruhdan 500 tagacha oladi
          });
          return admin ? K.listResults(1000).then(function (L) { return hisobla(L, L.length >= 1000, true); }) : null;
        });
      });
    }).then(function (r) { if (r) put(k, JSON.stringify({ ts: Date.now(), r: r })); return r; }).catch(function () { return null; });
  }
  function hisobla(L, toliqEmas, sayt) {
    var bosh = Date.parse(YIL + "-01-01T00:00:00+05:00"), oxir = Date.parse(YIL + 1 + "-01-01T00:00:00+05:00"), o = {}, g = {}, n = 0, t = 0, j = 0;
    L.forEach(function (x) {
      var at = x.at ? +x.at : 0; if (at < bosh || at >= oxir || !x.total) return;
      n++; t += x.correct; j += x.total;
      var k = x.name + "|" + x.group; (o[k] = o[k] || { ism: x.name, guruh: x.group, n: 0 }).n++; g[x.group] = 1;
    });
    if (!n) return null;
    var top = Object.keys(o).map(function (k) { return o[k]; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 3);
    return { n: n, foiz: Math.round(t / j * 100), oquvchi: Object.keys(o).length, guruh: Object.keys(g).length, top: top, kesik: !!toliqEmas, sayt: !!sayt };
  }

  // ---------- Rasm (faqat o'zining raqamlari, boshqa o'quvchilar ismi yo'q) ----------
  function satrlar(x, t, w) { var out = [], s = ""; t.split(" ").forEach(function (q) { if (s && x.measureText(s + " " + q).width > w) { out.push(s); s = q; } else s = s ? s + " " + q : q; }); if (s) out.push(s); return out; }
  function rasm(u, ustoz, rs) {
    var c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
    var x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 1080, 1350);
    g.addColorStop(0, "#5b1230"); g.addColorStop(.6, "#8e2348"); g.addColorStop(1, "#b5533c"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    // gullar
    [[960, 130, 70], [1010, 300, 38], [90, 1240, 64], [230, 1290, 36], [850, 70, 30]].forEach(function (f) {
      for (var i = 0; i < 5; i++) { x.beginPath(); x.arc(f[0] + Math.cos(i * 1.2566) * f[2] * .6, f[1] + Math.sin(i * 1.2566) * f[2] * .6, f[2] * .45, 0, 6.2832); x.fillStyle = "rgba(255,214,205,.55)"; x.fill(); }
      x.beginPath(); x.arc(f[0], f[1], f[2] * .25, 0, 6.2832); x.fillStyle = "#ffe3a3"; x.fill();
    });
    var y = 150; x.fillStyle = "#ffe3a3"; x.font = "600 38px system-ui,sans-serif"; x.fillText(YIL + "-yil hisobotim", 80, y); y += 90;
    x.fillStyle = "#fff"; x.font = "700 68px Georgia,serif"; satrlar(x, u.name, 760).slice(0, 3).forEach(function (s) { x.fillText(s, 80, y); y += 78; }); y += 20;
    rs.slice(0, 6).forEach(function (r, i) {
      var kx = 80 + (i % 2) * 470, ky = y + Math.floor(i / 2) * 190;
      x.fillStyle = "rgba(255,248,241,.14)"; x.beginPath(); if (x.roundRect) x.roundRect(kx, ky, 450, 170, 28); else x.rect(kx, ky, 450, 170); x.fill();
      x.fillStyle = "#fff"; x.font = "700 72px system-ui,sans-serif"; x.fillText(r[0], kx + 32, ky + 88);
      x.fillStyle = "#ffe1d6"; x.font = "500 32px system-ui,sans-serif"; x.fillText(r[1], kx + 32, ky + 138);
    });
    y += Math.ceil(Math.min(6, rs.length) / 2) * 190 + 60;
    x.fillStyle = "#fff1ea"; x.font = "italic 40px Georgia,serif";
    satrlar(x, ustoz ? "Yangi 2027-yilda bilim bog'imiz yanada gullab-yashnasin!" : "Yangi 2027-yilda orzularim bahor gullaridek ochilsin!", 900).forEach(function (s) { x.fillText(s, 80, y); y += 54; });
    x.fillStyle = "#ffe3a3"; x.font = "700 36px system-ui,sans-serif"; x.textAlign = "right"; x.fillText("kuvonch.uz", 1000, 1280);
    return new Promise(function (ok) { c.toBlob(ok, "image/png"); });
  }
  function yubor(b) {
    var f = null; try { f = new File([b], "yillik-hisobot-" + YIL + ".png", { type: "image/png" }); } catch (e) {}
    if (f && matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }).catch(function (e) { if (!e || e.name !== "AbortError") yukla(b); });
    yukla(b);
  }
  function yukla(b) { var a = el("a"); a.href = URL.createObjectURL(b); a.download = "yillik-hisobot-" + YIL + ".png"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); }

  // ---------- Oyna ----------
  var oyna = null, oldin = null;
  function yop() { if (!oyna) return; oyna.remove(); oyna = null; document.removeEventListener("keydown", tugma, true); try { if (oldin) oldin.focus(); } catch (e) {} }
  function tugma(e) {
    if (e.key === "Escape") { e.stopPropagation(); return yop(); }
    if (e.key !== "Tab") return;
    var b = oyna.querySelectorAll("button"), a = b[0], z = b[b.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }
  function open() {
    var u = me(); if (!u || oyna) return;
    css(); oldin = document.activeElement;
    var ustoz = ustozmi(u), y = A().yil(YIL), t = tabrik(u, ustoz), rs = raqamlar(y);
    oyna = el("div", "yh-bg"); var k = el("div", "yh"); oyna.appendChild(k);
    k.setAttribute("role", "dialog"); k.setAttribute("aria-modal", "true"); k.setAttribute("aria-labelledby", "yh-h");
    var b = el("div", "yh-bosh"), h = el("h2", "", t.h); h.id = "yh-h"; b.appendChild(h); t.p.forEach(function (s) { b.appendChild(el("p", "", s)); }); k.appendChild(b);
    var x = el("button", "yh-x", "✕"); x.type = "button"; x.setAttribute("aria-label", "Yopish"); x.onclick = yop; k.appendChild(x);
    var d = el("div", "yh-tan"); k.appendChild(d);

    if (ustoz) {
      var gb = el("div"); d.appendChild(gb);
      if (u.cloud && A().isTeacher()) { gb.appendChild(el("p", "yh-izoh", "Guruhlaringiz natijalari yuklanmoqda…")); }
      guruhlar(u).then(function (r) {
        gb.textContent = ""; if (!r) return;
        gb.appendChild(el("h3", "", r.sayt ? "Sayt o'quvchilari " + YIL + "-yilda" : "Guruhlaringiz " + YIL + "-yilda"));
        var q = r.kesik ? "+" : "";
        gb.appendChild(katak([[son(r.n) + q, "topshirilgan natija"], [son(r.oquvchi) + q, "faol o'quvchi"], [r.foiz + "%", "o'rtacha natija"]]));
        gb.appendChild(el("p", "", "Eng faol o'quvchilar:"));
        gb.appendChild(royxat(r.top.map(function (o) { return o.ism + (o.guruh ? " (" + o.guruh + ")" : "") + ": " + o.n + " ta natija"; })));
        if (r.kesik) gb.appendChild(el("p", "yh-izoh", r.sayt ? "Hisob oxirgi 1000 ta natija bo'yicha." : "Hisobga har bir guruhdan 500 tagacha natija olindi."));
      });
    }
    d.appendChild(el("h3", "", ustoz ? "O'zingizning yilingiz" : YIL + "-yildagi yutuqlaringiz"));
    var bor = y.test || y.togri || y.kun > 1;
    if (bor) {
      d.appendChild(katak(rs));
      if (y.oy >= 0 && y.kun > 2) d.appendChild(el("p", "", "Eng faol oyingiz: " + OYLAR[y.oy] + "."));
      if (y.mavzular.length) { d.appendChild(el("p", "", "Oxirgi testlaringizda ko'p uchragan mavzular:")); d.appendChild(royxat(y.mavzular)); }
      d.appendChild(el("p", "yh-izoh", "Faol kunlar shu qurilmadagi yozuvlar bo'yicha hisoblandi."));
    } else d.appendChild(el("p", "", "Siz bilan endigina tanishdik. Birinchi testni yechsangiz, 2027-yil hisobotingiz shu yerdan boshlanadi."));

    var tg = el("div", "yh-tug");
    if (bor) {
      var s = el("button", "asos", "Rasm qilib saqlash"); s.type = "button";
      s.onclick = function () { s.disabled = true; rasm(u, ustoz, rs).then(yubor).then(function () { s.disabled = false; }, function () { s.disabled = false; }); }; tg.appendChild(s);
    }
    var z = el("button", "", "Yopish"); z.type = "button"; z.onclick = yop; tg.appendChild(z); d.appendChild(tg);
    oyna.addEventListener("click", function (e) { if (e.target === oyna) yop(); });
    document.addEventListener("keydown", tugma, true);
    document.body.appendChild(oyna); x.focus({ preventScroll: true });
  }

  // ---------- Bosh sahifa tepasidagi tasma ----------
  function tasma() {
    var e = document.getElementById("yh-tas"), u = me(), joy = document.getElementById("asosiy");
    if (!u || !BOSH || !joy || get(YOP + kalit(u))) { if (e) e.remove(); return; }
    var matn = ustozmi(u) ? "Ustoz, sizga tabrik va yillik hisobot tayyor" : u.name + ", sizga tabrik va yillik hisobot tayyor";
    if (e) { e.querySelector(".t").textContent = matn; return; }
    css(); e = el("section", "yh-tas"); e.id = "yh-tas"; e.setAttribute("aria-label", "Yillik hisobot");
    var g = el("span", "gul", "🌸"); g.setAttribute("aria-hidden", "true"); e.appendChild(g);
    var m = el("div", "m"); m.appendChild(el("span", "t", matn)); m.appendChild(el("small", "", YIL + "-yilda nimalarga erishganingizni ko'ring")); e.appendChild(m);
    var o = el("button", "och", "Ochish"); o.type = "button"; o.onclick = open; e.appendChild(o);
    var y = el("button", "yop", "✕"); y.type = "button"; y.setAttribute("aria-label", "Tasmani yopish"); y.onclick = function () { var v = me(); if (v) put(YOP + kalit(v), "1"); e.remove(); }; e.appendChild(y);
    joy.insertBefore(e, joy.firstChild);
  }
  window.kaYillik = { open: open };
  window.addEventListener("ka-acc", tasma);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tasma); else tasma();
})();
