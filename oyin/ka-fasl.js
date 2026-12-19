/*! Kuvonch Academy — menyuning fasl va oyga mos bezagi (ka-fasl.js)
 *  Har oyning o'z ranglari, faslning bezaklari (qor, gul barglari, quyosh uchqunlari, kuzgi barglar)
 *  va bayram kunlari. Toshkent vaqti bo'yicha o'zi almashadi — hech narsani qo'lda o'zgartirish shart emas.
 *  Qayerda: bosh menyu (.knav-head), Ingliz tili (header.en), Rus tili (header.site), akkount tugmasi.
 *  Sinab ko'rish: sahifa manziliga ?oy=3 (1–12) yoki ?sana=2026-03-21 qo'shing.
 *  Ulash: <script src="ka-fasl.js"></script> (head ichida) — akkount.js boshqa sahifalarga o'zi qo'shadi. */
(function () {
  "use strict";
  if (window.kaFasl) return;

  // [fasl, rang A, rang B, rang C, belgi, zarra]
  var meSrc = document.currentScript && document.currentScript.src;

  var OY = [
    ["qish",  "#7fd3ff", "#a9b8ff", "#eaf6ff", "⛄", "❄"],   // yanvar — muzday havorang
    ["qish",  "#9fb4ff", "#d6a8ff", "#ffe3f3", "❄️", "❄"],   // fevral — qirovli binafsha
    ["bahor", "#4fe39a", "#ffd166", "#ff6b9a", "🌷", "🌸"],  // mart — Navro'z: maysa va lola
    ["bahor", "#ff9ec7", "#9ff07a", "#fff3a8", "🌸", "🌸"],  // aprel — o'rik guli
    ["bahor", "#b48cff", "#5fe3a1", "#ffcfe9", "🌼", "🌼"],  // may — gulzor
    ["yoz",   "#ffd23f", "#ff8a3d", "#4fd1ff", "☀️", "✦"],   // iyun — quyosh
    ["yoz",   "#ff5e7a", "#3ddc97", "#4fc3ff", "🍉", "✦"],   // iyul — tarvuz va suv
    ["yoz",   "#ffc93c", "#ff7b54", "#8bd17c", "🌻", "✦"],   // avgust — kungaboqar
    ["kuz",   "#3fb7ff", "#1eb53a", "#ffd166", "📚", "🍃"],  // sentabr — bayroq ranglari, maktab
    ["kuz",   "#ff8c42", "#ff4e50", "#ffd166", "🍁", "🍁"],  // oktabr — zarg'aldoq barglar
    ["kuz",   "#e0a458", "#c0567b", "#9d8cff", "🍂", "🍂"],  // noyabr — kech kuz
    ["qish",  "#4fd1ff", "#ff4d6d", "#ffd23f", "🎄", "❄"]    // dekabr — yangi yil arafasi
  ];

  var NOM = {
    uz: { oy: ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"], f: { qish: "Qish", bahor: "Bahor", yoz: "Yoz", kuz: "Kuz" } },
    ru: { oy: ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"], f: { qish: "Зима", bahor: "Весна", yoz: "Лето", kuz: "Осень" } },
    en: { oy: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], f: { qish: "Winter", bahor: "Spring", yoz: "Summer", kuz: "Autumn" } },
    kk: { oy: ["Қаңтар", "Ақпан", "Наурыз", "Сәуір", "Мамыр", "Маусым", "Шілде", "Тамыз", "Қыркүйек", "Қазан", "Қараша", "Желтоқсан"], f: { qish: "Қыс", bahor: "Көктем", yoz: "Жаз", kuz: "Күз" } },
    ky: { oy: ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"], f: { qish: "Кыш", bahor: "Жаз", yoz: "Жай", kuz: "Күз" } }
  };

  // Bayram kunlari: "OO-KK": [belgi, uz, ru, en]  (kk/ky — ruscha nomi)
  var BAYRAM = {
    "01-01": ["🎉", "Yangi yil", "Новый год", "New Year"],
    "01-14": ["🎖", "Vatan himoyachilari kuni", "День защитников Родины", "Defenders of the Motherland Day"],
    "02-09": ["📜", "Alisher Navoiy tavallud kuni", "День рождения Алишера Навои", "Alisher Navoi's birthday"],
    "03-08": ["💐", "Xotin-qizlar kuni", "Международный женский день", "Women's Day"],
    "03-14": ["🥧", "π kuni", "День числа π", "Pi Day"],
    "03-21": ["🌷", "Navro'z bayrami", "Навруз", "Navruz"],
    "05-09": ["🌹", "Xotira va qadrlash kuni", "День памяти и почестей", "Day of Remembrance and Honour"],
    "06-01": ["🎈", "Bolalarni himoya qilish kuni", "День защиты детей", "Children's Day"],
    "09-01": ["🇺🇿", "Mustaqillik kuni", "День независимости", "Independence Day"],
    "10-01": ["🍎", "O'qituvchi va murabbiylar kuni", "День учителя", "Teachers' Day"],
    "10-21": ["🔤", "O'zbek tili bayrami", "День узбекского языка", "Uzbek Language Day"],
    "12-31": ["🎄", "Yangi yil arafasi", "Канун Нового года", "New Year's Eve"]
  };

  // --- Bugungi sana (Toshkent, UTC+5) yoki sinov uchun ?oy= / ?sana= ---
  var t = new Date(Date.now() + 5 * 3600e3), oy = t.getUTCMonth() + 1, kun = t.getUTCDate();
  try {
    var q = location.search, m1 = /[?&]oy=(\d{1,2})/.exec(q), m2 = /[?&]sana=\d{4}-(\d{2})-(\d{2})/.exec(q);
    if (m2) { oy = +m2[1]; kun = +m2[2]; } else if (m1) { oy = +m1[1]; kun = 15; }
  } catch (e) {}
  if (!(oy >= 1 && oy <= 12)) oy = t.getUTCMonth() + 1;
  var key = (oy < 10 ? "0" : "") + oy + "-" + (kun < 10 ? "0" : "") + kun;

  // --- Foydalanuvchi tanlovi (faqat akkauntga kirganlar uchun; mehmonlarda — oy bo'yicha) ---
  //  oy — oyga mos (standart) · havo — Toshkentdagi hozirgi havo harorati va ob-havoga mos ·
  //  qish / bahor / yoz / kuz — doim shu fasl · off — bezaksiz.  Saqlanadi: ka.bezak = {u: akkount id, v: rejim}
  var BK = "ka.bezak", HK = "ka.havo", REJIMLAR = ["oy", "havo", "qish", "bahor", "yoz", "kuz", "off"];
  var VAKIL = { qish: 1, bahor: 4, yoz: 7, kuz: 10 }; // shu fasl tanlansa-yu, hozir boshqa fasl bo'lsa — o'sha faslning ranglari
  function joriyUid() { try { return localStorage.getItem("ka.joriy.v1") || ""; } catch (e) { return window.__kaCur || ""; } }
  function rejimOl() {
    try {
      var tq = /[?&]bezak=(\w+)/.exec(location.search); if (tq && REJIMLAR.indexOf(tq[1]) >= 0) return tq[1]; // sinov: ?bezak=havo
      if (/[?&](oy|sana)=/.test(location.search)) return "oy";
      var o = JSON.parse(localStorage.getItem(BK) || "null"), u = joriyUid();
      if (o && u && o.u === u && REJIMLAR.indexOf(o.v) >= 0) return o.v;
    } catch (e) {}
    return "oy";
  }
  function havoOl() { try { var h = JSON.parse(localStorage.getItem(HK) || "null"); if (h && typeof h.t === "number" && Date.now() - h.ts < 6 * 3600e3) return h; } catch (e) {} return null; }
  function havoFasl(h) {
    var k = h.k | 0;
    if ((k >= 71 && k <= 77) || k === 85 || k === 86 || h.t <= 5) return "qish";
    if (h.t >= 26) return "yoz";
    return oy <= 6 ? "bahor" : "kuz";
  }
  function havoBelgi(k) {
    k = k | 0;
    if (k >= 95) return "⛈"; if ((k >= 71 && k <= 77) || k === 85 || k === 86) return "🌨";
    if ((k >= 51 && k <= 67) || (k >= 80 && k <= 82)) return "🌧"; if (k === 45 || k === 48) return "🌫";
    if (k === 3) return "☁️"; if (k === 2) return "⛅"; return "☀️";
  }
  var REJIM = rejimOl(), HAVO = null, O, FASL, B, ZARRA, OCHIQ;
  function hisobla() {
    REJIM = rejimOl(); HAVO = REJIM === "havo" ? havoOl() : null; OCHIQ = REJIM !== "off";
    FASL = REJIM === "havo" ? (HAVO ? havoFasl(HAVO) : OY[oy - 1][0]) : (VAKIL[REJIM] ? REJIM : OY[oy - 1][0]);
    var po = OY[oy - 1][0] === FASL ? oy : VAKIL[FASL];
    O = OY[po - 1]; B = po === oy ? (BAYRAM[key] || null) : null; ZARRA = O[5];
    if (HAVO) { var k = HAVO.k | 0; if ((k >= 51 && k <= 67) || (k >= 80 && k <= 82) || k >= 95) ZARRA = "💧"; else if ((k >= 71 && k <= 77) || k === 85 || k === 86) ZARRA = "❄"; }
  }
  hisobla();

  // --- Ranglar va uslub darhol (sahifa chizilishidan oldin) ---
  var root = document.documentElement;
  function rangQoy() {
    if (!OCHIQ) { root.removeAttribute("data-fasl"); root.removeAttribute("data-bayram"); root.setAttribute("data-bezak", "off"); return; }
    root.setAttribute("data-bezak", REJIM);
    root.setAttribute("data-fasl", FASL); root.setAttribute("data-oy", String(oy));
    if (B) root.setAttribute("data-bayram", key); else root.removeAttribute("data-bayram");
    root.style.setProperty("--fasl-a", O[1]); root.style.setProperty("--fasl-b", O[2]); root.style.setProperty("--fasl-c", O[3]);
    root.style.setProperty("--fasl-e", JSON.stringify(B ? B[0] : HAVO ? havoBelgi(HAVO.k) : O[4]));
  }
  rangQoy();

  var css = [
    // bosh menyu
    "html[data-fasl] .knav-head::after{height:2px;opacity:.95;background:linear-gradient(90deg,transparent,var(--fasl-a) 18%,var(--fasl-b) 50%,var(--fasl-c) 82%,transparent)}",
    "html[data-fasl] .knav-head .brand-badge{background:conic-gradient(from 200deg,var(--fasl-a),var(--fasl-b),var(--fasl-c),var(--fasl-a));box-shadow:0 0 0 1px rgba(255,255,255,.06),0 6px 18px -6px var(--fasl-b)}",
    "html[data-fasl] .knav a[aria-current=page]{color:#081019;background:linear-gradient(120deg,var(--fasl-a),var(--fasl-b));box-shadow:0 6px 22px -8px var(--fasl-b)}",
    "html[data-fasl] .knav a:hover{background:color-mix(in srgb,var(--fasl-a) 14%,transparent);border-color:color-mix(in srgb,var(--fasl-a) 30%,transparent)}",
    "html[data-fasl] .knav a.new::after{background:var(--fasl-c);color:#1d1200}",
    ".knav-head>.brand,.knav-head>.knav,.knav-head>.fasl-chip{position:relative;z-index:1}",
    ".knav-head .fasl-chip{margin-right:auto}",
    // oy belgisi (chip)
    ".fasl-chip{display:inline-flex;align-items:center;gap:6px;padding:5px 11px 5px 9px;border-radius:999px;font:700 12.5px/1.1 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;white-space:nowrap;color:inherit;background:color-mix(in srgb,var(--fasl-a) 13%,transparent);border:1px solid color-mix(in srgb,var(--fasl-a) 42%,transparent);cursor:default;user-select:none}",
    ".fasl-chip i{font-style:normal;font-size:14px;line-height:1}",
    ".knav-head .fasl-chip b{background:linear-gradient(90deg,var(--fasl-a),var(--fasl-b));-webkit-background-clip:text;background-clip:text;color:transparent}",
    "html[data-bayram] .fasl-chip{animation:fasl-nur 2.6s ease-in-out infinite}",
    "@keyframes fasl-nur{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--fasl-a) 0%,transparent)}50%{box-shadow:0 0 18px 2px color-mix(in srgb,var(--fasl-a) 45%,transparent)}}",
    // Ingliz tili va Rus tili bo'limlari menyusi
    "html[data-fasl] header.en,html[data-fasl] header.site{border-bottom-color:transparent;box-shadow:inset 0 -2px 0 0 color-mix(in srgb,var(--fasl-a) 80%,transparent)}",
    "html[data-fasl] header.en nav a[aria-current=page],html[data-fasl] header.site .nav-links a[aria-current=page]{box-shadow:inset 0 -2px 0 var(--fasl-b)}",
    "header.en .fasl-chip,header.site .fasl-chip{padding:4px 9px 4px 7px;font-size:12px;flex:0 0 auto}",
    "header.site .fasl-chip b{display:none}header.site .fasl-chip{padding:4px 6px}",
    "@media (max-width:900px){header.en .fasl-chip b{display:none}header.en .fasl-chip{padding:4px 6px}}",
    // akkount tugmasi
    "html[data-fasl] .acc-chip{border-color:color-mix(in srgb,var(--fasl-a) 55%,#243252)}",
    ".acc-chip:not(.acc-fixed){position:relative}",
    "html[data-fasl] .acc-chip::after{content:var(--fasl-e);position:absolute;right:-7px;top:-8px;font-size:13px;line-height:1;pointer-events:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,.55))}",
    // zarralar (faqat bosh menyuda)
    ".fasl-zarra{position:absolute;top:0;right:0;bottom:0;left:0;overflow:hidden;pointer-events:none;z-index:0}",
    ".fasl-zarra span{position:absolute;top:0;left:var(--x);font-size:var(--s);line-height:1;opacity:0;color:var(--fasl-c);will-change:transform,opacity;animation:var(--an) var(--d) linear var(--w) infinite}",
    "html[data-fasl=yoz] .fasl-zarra span{color:var(--fasl-a);text-shadow:0 0 6px var(--fasl-a)}",
    "html.ka-oyinda .fasl-zarra,html.ka-oyinda .ka-qor,html.ka-oyinda .ka-uyum,html.ka-oyinda .kyy-fon,html.ka-oyinda .kyy-don,html.ka-oyinda .kyy-gul,html.ka-oyinda .kyy-tug,html.kv-oyinda .kyy-fon,html.kv-oyinda .kyy-don,html.kv-oyinda .kyy-gul,html.kv-oyinda .kyy-tug,html.kv-oyinda .ka-qor,html.kv-oyinda .ka-uyum,html.kv-oyinda .fasl-zarra{display:none!important}",
    "@keyframes fasl-tush{0%{opacity:0;transform:translate3d(0,-22px,0) rotate(0)}12%{opacity:.6}85%{opacity:.45}100%{opacity:0;transform:translate3d(var(--dx),var(--h),0) rotate(var(--r))}}",
    "@keyframes fasl-chayqal{0%{opacity:0;transform:translate3d(0,-22px,0) rotate(0)}12%{opacity:.65}30%{transform:translate3d(calc(var(--dx) * .6),calc(var(--h) * .3),0) rotate(calc(var(--r) * .3))}55%{transform:translate3d(calc(var(--dx) * -.4),calc(var(--h) * .55),0) rotate(calc(var(--r) * -.2))}85%{opacity:.45}100%{opacity:0;transform:translate3d(var(--dx),var(--h),0) rotate(var(--r))}}",
    "@keyframes fasl-uch{0%{opacity:0;transform:translate3d(0,var(--h),0) scale(.6)}20%{opacity:.9}50%{transform:translate3d(calc(var(--dx) * .5),calc(var(--h) * .5),0) scale(1.1)}80%{opacity:.5}100%{opacity:0;transform:translate3d(var(--dx),-10px,0) scale(.5)}}",
    "@media (prefers-reduced-motion:reduce){.fasl-zarra{display:none}html[data-bayram] .fasl-chip{animation:none}}"
  ].join("\n");
  var st = document.createElement("style"); st.id = "ka-fasl-css"; st.textContent = css;
  (document.head || root).appendChild(st);

  function til() {
    var l = (root.getAttribute("lang") || "uz").slice(0, 2).toLowerCase();
    return NOM[l] ? l : "uz";
  }
  function matn() {
    var l = til(), N = NOM[l], oyN = N.oy[oy - 1], faslN = N.f[FASL];
    if (B) { var bi = l === "uz" ? 1 : l === "en" ? 3 : 2; return { i: B[0], b: B[bi], title: B[bi] + " · " + oyN }; }
    if (HAVO) {
      var tc = Math.round(HAVO.t), ts = (tc > 0 ? "+" : tc < 0 ? "−" : "") + Math.abs(tc) + "°";
      return { i: havoBelgi(HAVO.k), b: oyN + " · " + ts, title: (l === "uz" ? "Toshkentda hozir " : "") + ts + "C · " + faslN + " · " + oyN };
    }
    return { i: O[4], b: oyN, title: faslN + " · " + oyN };
  }
  function chip() {
    var c = document.createElement("span"); c.className = "fasl-chip"; c.setAttribute("role", "note");
    yoz(c); return c;
  }
  function yoz(c) {
    var m = matn(); c.title = m.title; c.setAttribute("aria-label", m.title);
    c.innerHTML = "<i aria-hidden=\"true\"></i><b></b>"; c.firstChild.textContent = m.i; c.lastChild.textContent = m.b;
  }

  function zarralar(head) {
    try {
      if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (navigator.connection && navigator.connection.saveData) return;
    } catch (e) {}
    var box = document.createElement("div"); box.className = "fasl-zarra"; box.setAttribute("aria-hidden", "true");
    var an = ZARRA === "💧" ? "fasl-tush" : FASL === "yoz" ? "fasl-uch" : FASL === "bahor" ? "fasl-chayqal" : "fasl-tush", n = innerWidth < 600 ? 7 : 12, h = "";
    for (var i = 0; i < n; i++) {
      var d = 7 + Math.random() * 7, x = (i + Math.random()) / n * 100, dx = (Math.random() * 60 - 30).toFixed(0), r = (FASL === "qish" ? 120 : 300) * (Math.random() > .5 ? 1 : -1);
      h += "<span style=\"--x:" + x.toFixed(1) + "%;--s:" + (10 + Math.random() * 8).toFixed(0) + "px;--d:" + d.toFixed(1) + "s;--w:" + (-Math.random() * d).toFixed(1) + "s;--dx:" + dx + "px;--r:" + r + "deg;--an:" + an + "\">" + ZARRA + "</span>";
    }
    box.innerHTML = h; head.insertBefore(box, head.firstChild);
    function bal() { box.style.setProperty("--h", (head.offsetHeight + 20) + "px"); }
    bal(); var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(bal, 150); }, { passive: true });
  }

  var chips = [];
  function bezat() {
    if (!OCHIQ) return;
    Array.prototype.forEach.call(document.querySelectorAll(".knav-head"), function (h) {
      if (h.querySelector(".fasl-chip")) return;
      var c = chip(), br = h.querySelector(".brand");
      if (br && br.parentNode === h) br.insertAdjacentElement("afterend", c); else h.insertBefore(c, h.firstChild);
      chips.push(c); zarralar(h);
    });
    Array.prototype.forEach.call(document.querySelectorAll("header.en .logo, header.site .brand"), function (lg) {
      if (lg.parentNode.querySelector(".fasl-chip")) return;
      var c = chip(); lg.insertAdjacentElement("afterend", c); chips.push(c);
    });
  }
  // til almashsa (ka-til.js) — oy nomini ham almashtiramiz
  try { new MutationObserver(function () { chips.forEach(yoz); }).observe(root, { attributes: true, attributeFilter: ["lang"] }); } catch (e) {}
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bezat); else bezat();

  // qishda butun sahifaga qishki manzara (ka-qish.js)
  function qishYukla() {
    if (!OCHIQ || FASL !== "qish" || window.kaQish) return;
    var qs = document.createElement("script");
    qs.src = (meSrc ? meSrc.replace(/[^\/]*(\?.*)?$/, "") : "/") + "ka-qish.js"; qs.async = true;
    (document.head || root).appendChild(qs);
  }

  function ochir() {
    Array.prototype.forEach.call(document.querySelectorAll(".fasl-chip,.fasl-zarra"), function (e) { e.parentNode && e.parentNode.removeChild(e); });
    chips = [];
  }
  function eksport() {
    var k = window.kaFasl || {};
    k.oy = oy; k.kun = kun; k.fasl = FASL; k.bayram = B ? B[1] : null; k.ranglar = O.slice(1, 4);
    k.rejim = REJIM; k.ochiq = OCHIQ; k.havo = HAVO ? { t: HAVO.t, k: HAVO.k, belgi: havoBelgi(HAVO.k) } : null;
    window.kaFasl = k;
  }
  // Tanlovni qayta qo'llash (sahifani yangilamasdan). Qishki manzara yoniq bo'lib, endi boshqa fasl bo'lsa — sahifa yangilanadi.
  function qayta() {
    var eski = FASL, eskiOchiq = OCHIQ;
    hisobla();
    if (window.kaQish && window.kaQish.yoniq && (!OCHIQ || FASL !== "qish") && (eski === "qish" && eskiOchiq)) { eksport(); setTimeout(function () { location.reload(); }, 900); return; }
    rangQoy(); ochir(); bezat(); qishYukla(); eksport();
    try { document.dispatchEvent(new CustomEvent("ka-bezak", { detail: REJIM })); } catch (e) {}
  }
  // Toshkent ob-havosi (Open-Meteo, kalitsiz) — 1 soatda bir marta; «havo» rejimida
  var havoKut = null;
  function havoYangila(majbur) {
    if (rejimOl() !== "havo") return Promise.resolve(null);
    var h = havoOl(); if (!majbur && h && Date.now() - h.ts < 3600e3) return Promise.resolve(h);
    if (havoKut) return havoKut;
    havoKut = fetch("https://api.open-meteo.com/v1/forecast?latitude=41.31&longitude=69.28&current=temperature_2m,weather_code&timezone=Asia%2FTashkent")
      .then(function (r) { return r.json(); })
      .then(function (j) {
        havoKut = null;
        var c = j && j.current; if (!c || typeof c.temperature_2m !== "number") return null;
        var nh = { t: c.temperature_2m, k: c.weather_code | 0, ts: Date.now() };
        try { localStorage.setItem(HK, JSON.stringify(nh)); } catch (e) {}
        if (rejimOl() === "havo") qayta();
        return nh;
      }, function () { havoKut = null; return null; });
    return havoKut;
  }

  qishYukla(); eksport();
  var KF = window.kaFasl;
  KF.rejimlar = REJIMLAR; KF.qayta = qayta; KF.havoYangila = havoYangila;
  // rejim tanlash (faqat akkauntga kirgan foydalanuvchi uchun saqlanadi)
  KF.tanla = function (v) {
    if (REJIMLAR.indexOf(v) < 0) return false;
    var u = joriyUid(); if (!u) return false;
    try { localStorage.setItem(BK, JSON.stringify({ u: u, v: v })); } catch (e) { return false; }
    // ob-havo hali olinmagan bo'lsa — avval harorat olinadi, keyin bir marta qo'llanadi (ikki marta almashmasin)
    if (v === "havo" && !havoOl()) havoYangila(true).then(function (h) { if (!h) qayta(); });
    else { qayta(); if (v === "havo") havoYangila(true); }
    return true;
  };
  // akkount almashsa / chiqilsa — o'sha akkauntning tanlovi (yoki standart) qo'llanadi
  addEventListener("ka-acc", function () { if (rejimOl() !== REJIM) { qayta(); if (REJIM === "havo") havoYangila(); } });
  addEventListener("storage", function (e) { if (e.key === BK || e.key === "ka.joriy.v1") qayta(); });
  if (REJIM === "havo") { if (document.readyState === "complete") havoYangila(); else addEventListener("load", function () { setTimeout(havoYangila, 300); }); }
})();

/* Kuvi — ovozli AI ustoz tugmasi (butun sayt): ka-kuvi-fab.js ni ulaymiz */
(function () {
  try {
    if (window.__kaKuviFabL) return; window.__kaKuviFabL = 1;
    var me = document.currentScript && document.currentScript.src;
    if (!me) { var ss = document.querySelectorAll('script[src*="statistika.js"],script[src*="ka-fasl.js"]'); me = ss.length ? ss[ss.length - 1].src : ""; }
    var s = document.createElement("script"); s.src = (me ? me.replace(/[^\/]*(\?.*)?$/, "") : "/") + "ka-kuvi-fab.js?v=20261217d"; s.async = true;
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();

/* ---------- Rang mavzusi: asl · A yumshoq tungi · B toza kunduzgi · C o'zbek milliy ----------
 * Tanlash: o'ng yuqoridagi 🎨 tugma (ka-dizayn.js) yoki manzilga ?mavzu=a | b | c | asl. Tanlov shu brauzerda saqlanadi (ka.mavzu).
 * Sayt standarti — STANDART (hozir «asl» — eski ranglar). Boshqasini standart qilish uchun shu qatorni o'zgartiring.
 * Qanday ishlaydi: sahifalar umumiy CSS o'zgaruvchilarini (--bg, --card, --text, --accent …) ishlatadi — mavzu ularni almashtiradi.
 *  B (kunduzgi) eski qorong'i sahifalarda: sahifa ag'dariladi (rasm/video o'z rangida qoladi), o'zgaruvchilar esa shunday tanlanganki,
 *  ag'darilgandan keyin aynan toza kunduzgi ranglar chiqadi. <meta name="ka-mavzu" content="mos"> bor sahifalar (kuvi-ai, uyga-vazifa)
 *  ag'darilmaydi — ularga kunduzgi ranglar to'g'ridan-to'g'ri beriladi. Asli och rangli eski sahifalarga mavzu tegmaydi. */
(function () {
  "use strict";
  if (window.kaMavzu) return;
  var D = document, H = D.documentElement, KEY = "ka.mavzu";
  var STANDART = "q";
  var RO = {
    q: { nom: "Yorqin quvnoq", izoh: "Binafsha, ko'k va to'q sariq", r: ["#1b0f52", "#ffab2e", "#5aa2ff"] },
    asl: { nom: "Asl tungi", izoh: "Hozirgi neon ranglar", r: ["#060a1a", "#35f0c4", "#a27bff"] },
    a: { nom: "Yumshoq tungi", izoh: "Ko'zga yumshoq, matn tiniq", r: ["#0b1020", "#2dd4bf", "#8b5cf6"] },
    b: { nom: "Toza kunduzgi", izoh: "Yorug', printerga mos", r: ["#f6f4ef", "#16a34a", "#2563eb"] },
    c: { nom: "O'zbek milliy", izoh: "Lojuvard, firuza, oltin", r: ["#0f2347", "#14b8a6", "#d4a017"] }
  };
  // har mavzu: asosiy ranglar → saytdagi barcha nomdosh o'zgaruvchilarga tarqatiladi
  function tarqat(o) {
    var A = { tx: "text", txt: "text", chalk: "text", dim: "text-dim", haze: "text-dim", muted: "text-dim", mut: "text-dim", ac: "accent", acc: "accent",
      ac2: "accent-2", ok: "good", red: "bad", warn: "amber", night: "bg", "night-2": "card", panel: "card", border: "line", bd: "line" };
    Object.keys(A).forEach(function (k) { if (o[k] == null) o[k] = o[A[k]]; });
    return o;
  }
  var V = {
    q: tarqat({ bg: "#170d47", "bg-soft": "#1f1359", card: "#281b6b", "panel-2": "#30217c", line: "#4a3aa6", text: "#fdfbff", "text-dim": "#c9c3f2",
      accent: "#ffab2e", "accent-2": "#5aa2ff", teal: "#35e0ff", violet: "#b890ff", rose: "#ff5fa8", amber: "#ffcb45", gold: "#ffcb45", good: "#4ade80", bad: "#ff6b7d" }),
    a: tarqat({ bg: "#0b1020", "bg-soft": "#10162b", card: "#141b33", "panel-2": "#18203d", line: "#243056", text: "#eef1fb", "text-dim": "#9aa6c7",
      accent: "#2dd4bf", "accent-2": "#8b5cf6", teal: "#2dd4bf", violet: "#8b5cf6", rose: "#f472b6", amber: "#fbbf24", gold: "#fbbf24", good: "#34d399", bad: "#f87171" }),
    c: tarqat({ bg: "#0f2347", "bg-soft": "#132a55", card: "#16315f", "panel-2": "#1b3a6e", line: "#2a4a82", text: "#f4efe2", "text-dim": "#c9bfa6",
      accent: "#14b8a6", "accent-2": "#d4a017", teal: "#14b8a6", violet: "#7d9cff", rose: "#e76f51", amber: "#e3b341", gold: "#d4a017", good: "#2ec4a0", bad: "#e76f51" }),
    // B: ag'darilmaydigan («mos») sahifalar uchun to'g'ridan-to'g'ri kunduzgi ranglar
    b: tarqat({ bg: "#f6f4ef", "bg-soft": "#efece5", card: "#ffffff", "panel-2": "#f3f1ec", line: "#e2ddd3", text: "#1d2230", "text-dim": "#5b6372",
      accent: "#16a34a", "accent-2": "#2563eb", teal: "#0d9488", violet: "#7c3aed", rose: "#db2777", amber: "#d97706", gold: "#b7791f", good: "#16a34a", bad: "#dc2626" }),
    // B: eski qorong'i sahifalar ag'dariladi — bu ranglar ag'darilgach yuqoridagi kunduzgi ranglarga aylanadi (Chrome'da tekshirilgan)
    bt: tarqat({ bg: "#0d0b06", "bg-soft": "#16130c", card: "#000000", "panel-2": "#100e09", line: "#262117", text: "#d8ddeb", "text-dim": "#959dac",
      accent: "#18a54c", "accent-2": "#65a3ff", teal: "#1fa69a", violet: "#d18fff", rose: "#ff80d0", amber: "#d16f00", gold: "#b7791f", good: "#18a54c", bad: "#ff8b8b" })
  };
  function blok(sel, o) { return sel + "{" + Object.keys(o).map(function (k) { return "--" + k + ":" + o[k]; }).join(";") + "}"; }
  var INV = "invert(1) hue-rotate(180deg)";
  var MEDIA = "img,video,canvas,iframe,picture,.ka-kuvi,.ka-ball,.ka-say,.kvtip,.kvfab,.kuvi,.ka-mvm .sw,[data-asl]";
  /* «Yorqin quvnoq» — standart mavzu: rangli fon, to'q sariq tugmalar, jonli kartalar (umumiy sinflar: knav, tile, brand-badge) */
  var QCSS = "html.ka-t-q{color-scheme:dark;background:#170d47}" +
    "html.ka-t-q body{background:radial-gradient(900px 520px at 88% -8%,rgba(255,95,168,.30),transparent 62%),radial-gradient(820px 520px at -8% 4%,rgba(90,162,255,.34),transparent 60%),radial-gradient(700px 600px at 50% 110%,rgba(255,171,46,.14),transparent 65%),linear-gradient(180deg,#1d1160 0%,#170d47 46%,#120a3a 100%) no-repeat,#170d47!important;background-attachment:scroll!important}" +
    "html.ka-t-q ::selection{background:rgba(255,171,46,.42);color:#fff}" +
    "html.ka-t-q .brand-badge,html.ka-t-q .knav-head .brand-badge{background:linear-gradient(135deg,#ffcb45,#ff7a59 45%,#ff5fa8 75%,#8f6bff)!important;color:#1b0f52!important;box-shadow:0 6px 18px -6px rgba(255,122,89,.9)}" +
    "html.ka-t-q .knav a:hover{background:rgba(255,255,255,.10);color:#fff}" +
    "html.ka-t-q .knav a[aria-current=page]{background:linear-gradient(135deg,#ffcb45,#ff8a3d)!important;color:#2a1200!important;box-shadow:0 8px 20px -10px #ff8a3d}" +
    "html.ka-t-q .tile{border-radius:20px;box-shadow:0 14px 34px -22px rgba(0,0,0,.7)}html.ka-t-q .tile:hover{border-color:#ffab2e;box-shadow:0 18px 40px -18px rgba(255,171,46,.55)}" +
    "html.ka-t-q .tile.hot{background:linear-gradient(160deg,rgba(255,171,46,.20),rgba(90,162,255,.14) 60%,var(--card))}" +
    "html.ka-t-q .btn.primary,html.ka-t-q .btn.pri,html.ka-t-q .btn-primary,html.ka-t-q .btn.solid{background:linear-gradient(135deg,#ffcb45,#ff8a3d)!important;color:#2a1200!important;border-color:transparent!important;box-shadow:0 10px 24px -12px #ff8a3d}" +
    "html.ka-t-q .kicker{color:#ffcb45!important;border-color:rgba(255,203,69,.45)!important;background:rgba(255,203,69,.10)!important}" +
    "html.ka-t-q .card{box-shadow:0 16px 36px -24px rgba(0,0,0,.75)}" +
    "html.ka-t-q .card h2 .num{background:linear-gradient(135deg,#ffcb45,#ff7a59)!important;color:#2a1200!important}" +
    "html.ka-t-q a:focus-visible,html.ka-t-q button:focus-visible{outline-color:#ffcb45!important}" +
    "@media (hover:hover){html.ka-t-q ::-webkit-scrollbar-thumb{background:#5b49c4!important;background-clip:padding-box!important}html.ka-t-q ::-webkit-scrollbar-thumb:hover{background:#ff9d3d!important;background-clip:padding-box!important}}" +
    "@media print{html.ka-t-q body{background:#fff!important}}";
  var css = blok("html.ka-t-q,html.ka-t-q body", V.q) + QCSS + blok("html.ka-t-a,html.ka-t-a body", V.a) + blok("html.ka-t-c,html.ka-t-c body", V.c) +
    blok("html.ka-t-b.ka-mos,html.ka-t-b.ka-mos body", V.b) + blok("html.ka-t-b.ka-yorug,html.ka-t-b.ka-yorug body", V.bt) +
    "html.ka-t-a,html.ka-t-c{color-scheme:dark}html.ka-t-b.ka-mos{color-scheme:light}" +
    // ag'darish (B, eski sahifalar): rasm, video va o'yin maydonlari o'z rangida qoladi
    "html.ka-yorug{filter:" + INV + ";background:#060a1a}" +
    MEDIA.split(",").map(function (s) { return "html.ka-yorug " + s; }).join(",") + "{filter:" + INV + "}" +
    "html.ka-yorug [data-asl] img,html.ka-yorug [data-asl] video,html.ka-yorug [data-asl] canvas,html.ka-yorug [data-asl] iframe,html.ka-yorug [data-asl] picture,html.ka-yorug picture img," +
    "html.ka-yorug .kvfab .kuvi,html.ka-yorug .kvfab img,html.ka-yorug .kvfab canvas,html.ka-yorug .kuvi img{filter:none}" +
    "@media print{html.ka-yorug{filter:none}" + MEDIA.split(",").map(function (s) { return "html.ka-yorug " + s; }).join(",") + "{filter:none}}";
  var st = D.createElement("style"); st.id = "ka-mavzu-css"; st.textContent = css; (D.head || H).appendChild(st);

  function ol() { var v = null; try { v = localStorage.getItem(KEY); } catch (e) {} if (v === "yorug") return "b"; if (v === "tun") return "asl"; return RO[v] ? v : STANDART; }
  function mos() { return H.classList.contains("ka-mos") || !!D.querySelector('meta[name="ka-mavzu"][content="mos"]'); }
  // asli och rangli eski sahifa (theme-color deyarli oq, masalan ai-ustoz.html) — mavzu unga tegmaydi
  function ochiq() {
    var m = D.querySelector('meta[name="theme-color"]'), c = m && /^#([0-9a-f]{6})$/i.exec(String(m.getAttribute("content") || "").trim());
    if (!c) return false;
    var n = parseInt(c[1], 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
    // faqat oqish-kulrang (deyarli oq) rang — #5ee6c7 kabi yorqin urg'u rangi qorong'i sahifalarda ham theme-color bo'lib keladi
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.85 && Math.max(r, g, b) - Math.min(r, g, b) < 40;
  }
  // sahifaning o'z foni och rangmi (mavzu sinflari olib tashlangan holatda o'lchanadi)
  function ochFon() {
    if (!D.body) return false;
    function lum(el) {
      var m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(getComputedStyle(el).backgroundColor || "");
      if (!m || (m[4] !== undefined && +m[4] < 0.5)) return -1;
      return (0.2126 * m[1] + 0.7152 * m[2] + 0.0722 * m[3]) / 255;
    }
    var b = lum(D.body), h = lum(H), img = getComputedStyle(D.body).backgroundImage || "";
    if (b < 0 && h < 0) return !/gradient|url/.test(img); // fon berilmagan — brauzerning oq foni
    return (b >= 0 ? b : h) > 0.6;
  }
  var joriy = "asl";
  function qoy(id) {
    joriy = RO[id] ? id : STANDART;
    var M = mos(); if (M) H.classList.add("ka-mos");
    H.classList.remove("ka-t-q", "ka-t-a", "ka-t-b", "ka-t-c", "ka-yorug");
    H.setAttribute("data-mavzu", joriy);
    if (joriy === "asl" || (!M && ochiq())) return;
    if (joriy === "q" && !M && ochFon()) return; // asli och fonli sahifa (oq varaq, chop etiladigan hujjat) — «Yorqin quvnoq» tegmaydi
    H.classList.add("ka-t-" + joriy);
    if (joriy === "b" && !M) H.classList.add("ka-yorug");
  }
  try { var q = new URLSearchParams(location.search).get("mavzu"); if (q && RO[q]) localStorage.setItem(KEY, q); } catch (e) {}
  qoy(ol());
  // meta teglar skriptdan keyin kelgan bo'lsa — sahifa tayyor bo'lganda yana bir tekshiramiz
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", function () { qoy(joriy); });
  window.addEventListener("storage", function (e) { if (e.key === KEY) qoy(ol()); }); // boshqa oynada o'zgarsa

  window.kaMavzu = {
    royxat: RO, standart: STANDART,
    joriy: function () { return joriy; },
    tanla: function (id) {
      if (!RO[id]) return;
      try { localStorage.setItem(KEY, id); } catch (e) {}
      qoy(id);
      try { D.dispatchEvent(new CustomEvent("ka-mavzu", { detail: id })); } catch (e) {}
    }
  };
})();
