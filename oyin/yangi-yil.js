/* 🎄 Kuvonch Academy — Yangi 2027-yil tabrigi (yangi-yil.js)
   - Saytga BIRINCHI kirishda: Qorbobo kiyiklar bilan uchib keladi, sovg'a tashlaydi, musiqa (Jingle Bells, ommaviy mulk — WebAudio'da sintez)
   - Sovg'ani ochish → tabrik + Yangi yilgacha sanoq → 3 sovg'adan birini tanlash → baraban (kuniga 3 marta)
   - Yutuqlar: 1/2/3 oylik va umrbod Pro obuna, Bilimcoin ₿. Obuna «Faollashtirish» → admin panelga (ustoz.html) so'rov
   - Do'stni tabriklash: kuvonch.uz/yangi-yil.html?d=Kimdan&k=Kimga havolasi
   - Bosh sahifada: pastda Qorbobo chanasi «2027» sari ketayotgan sanoq tasmasi
   Qayta ko'rsatish: localStorage "ka.yy27.seen" ni o'chiring yoki window.kaTabrik27.open()
   (window.kaYangiYil — boshqa fayl: ka-yangi-yil.js gulchambar bezagi) */
(function () {
  "use strict";
  if (window.kaTabrik27) return;
  var NY = Date.parse("2027-01-01T00:00:00+05:00");
  var END = Date.parse("2027-01-15T00:00:00+05:00"); // Eski yangi yildan keyin o'chadi
  var START = Date.parse("2026-12-01T00:00:00+05:00");
  var now0 = Date.now();
  if (now0 > END) return;
  try { if (window.top !== window.self) return; } catch (e) { return; }
  var PATH = location.pathname.replace(/\/+$/, "/").replace(/\/([\w-]+)$/, "/$1.html");
  var IS_PAGE = /yangi-yil\.html$/.test(PATH);
  var IS_HOME = PATH === "/" || /\/index\.html$/.test(PATH) || IS_PAGE;
  if (/\/(playables|avtotest|avtotestonline|android)\//.test(PATH)) return;

  /* ---------- yordamchilar ---------- */
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function tdate() { return new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10); } // Toshkent kuni
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function qs(name) { try { return (new URLSearchParams(location.search).get(name) || "").replace(/[<>]/g, "").trim().slice(0, 40); } catch (e) { return ""; } }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var FROM = qs("d"), TO = qs("k");
  var SEEN_K = "ka.yy27.seen", SPIN_K = "ka.yy27.spin", WON_K = "ka.yy27.won", STRIP_K = "ka.yy27.strip";

  /* ---------- CSS ---------- */
  var CSS = "" +
    ".yy-ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#fff;overflow:hidden;background:radial-gradient(ellipse at 50% 120%,#1c3f8f 0%,#0b1640 45%,#050a1f 100%);opacity:0;transition:opacity .5s}" +
    ".yy-ov.on{opacity:1}" +
    ".yy-ov *{box-sizing:border-box}" +
    ".yy-snow{position:absolute;inset:0;pointer-events:none}" +
    ".yy-x{position:absolute;top:12px;right:12px;z-index:9;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;font-size:22px;cursor:pointer}" +
    ".yy-mus{position:absolute;top:12px;left:12px;z-index:9;height:44px;padding:0 14px;border-radius:22px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.12);color:#fff;font-size:15px;cursor:pointer}" +
    ".yy-moon{position:absolute;top:7%;right:12%;width:80px;height:80px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fffbe6,#f3e3a1 60%,#d8c06a);box-shadow:0 0 60px 18px rgba(255,240,180,.35)}" +
    ".yy-hills{position:absolute;left:0;right:0;bottom:0;height:28%;pointer-events:none}" +
    ".yy-sleigh{position:absolute;top:16%;left:-460px;width:430px;z-index:3;will-change:transform;pointer-events:none}" +
    ".yy-sleigh.fly{animation:yyFly 4.2s cubic-bezier(.35,.1,.3,1) forwards}" +
    ".yy-sleigh.away{animation:yyAway 3s ease-in forwards}" +
    "@keyframes yyFly{0%{transform:translate(0,40px) rotate(-6deg)}50%{transform:translate(calc(50vw + 230px),-10px) rotate(3deg)}100%{transform:translate(calc(50vw + 230px),0) rotate(0)}}" +
    "@keyframes yyAway{0%{transform:translate(calc(50vw + 230px),0)}100%{transform:translate(calc(100vw + 520px),-160px) rotate(-8deg)}}" +
    ".yy-sleigh .bob{animation:yyBob .5s ease-in-out infinite alternate}" +
    "@keyframes yyBob{to{transform:translateY(-6px)}}" +
    ".yy-stage{position:relative;z-index:5;width:min(560px,94vw);max-height:100%;overflow:auto;text-align:center;padding:64px 8px 16px}" +
    ".yy-gift{width:170px;height:170px;margin:0 auto;cursor:pointer;position:relative;transform:translateY(-120vh);filter:drop-shadow(0 12px 18px rgba(0,0,0,.45))}" +
    ".yy-gift.drop{animation:yyDrop 1.1s cubic-bezier(.3,1.5,.6,1) forwards}" +
    ".yy-gift.shake{animation:yyShake .6s ease-in-out infinite}" +
    "@keyframes yyDrop{to{transform:translateY(0)}}" +
    "@keyframes yyShake{0%,100%{transform:rotate(0)}25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}" +
    ".yy-gift .lid{transition:transform .8s cubic-bezier(.3,1.4,.5,1),opacity .8s}" +
    ".yy-gift.open .lid{transform:translate(60px,-180px) rotate(40deg);opacity:0}" +
    ".yy-hint{margin-top:14px;font-size:18px;font-weight:700;text-shadow:0 2px 8px rgba(0,0,0,.6);opacity:0;transition:opacity .6s}" +
    ".yy-hint.on{opacity:1;animation:yyPulse 1.4s ease-in-out infinite}" +
    "@keyframes yyPulse{50%{transform:scale(1.06)}}" +
    ".yy-card{background:linear-gradient(160deg,rgba(40,56,130,.88),rgba(12,20,64,.9));border:1px solid rgba(255,255,255,.28);border-radius:22px;padding:22px 18px;box-shadow:0 20px 60px rgba(0,0,0,.45);animation:yyPop .6s cubic-bezier(.3,1.5,.5,1)}" +
    "@keyframes yyPop{from{transform:scale(.6);opacity:0}}" +
    ".yy-card h2{margin:0 0 6px;font-size:clamp(26px,6vw,38px);line-height:1.15;background:linear-gradient(90deg,#ffd76b,#fff,#ff9a6b);-webkit-background-clip:text;background-clip:text;color:transparent}" +
    ".yy-card p{margin:8px 0;font-size:16px;line-height:1.5;color:#eef3ff}" +
    ".yy-from{display:inline-block;margin-bottom:8px;padding:6px 12px;border-radius:14px;background:rgba(255,215,107,.18);border:1px solid rgba(255,215,107,.5);font-weight:700}" +
    ".yy-cd{display:flex;justify-content:center;gap:8px;margin:14px 0 6px}" +
    ".yy-cd div{min-width:64px;padding:8px 6px;border-radius:14px;background:rgba(6,14,48,.55);border:1px solid rgba(255,255,255,.2)}" +
    ".yy-cd b{display:block;font-size:26px;font-variant-numeric:tabular-nums}" +
    ".yy-cd span{font-size:12px;color:#c7d3ff}" +
    ".yy-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;margin:6px 4px;min-height:46px;padding:10px 18px;border:0;border-radius:24px;font-size:16px;font-weight:700;cursor:pointer;color:#fff;background:linear-gradient(135deg,#ff6b3d,#e8336b);box-shadow:0 6px 18px rgba(232,51,107,.4)}" +
    ".yy-btn.b2{background:linear-gradient(135deg,#7b5cff,#3d8bff);box-shadow:0 6px 18px rgba(61,139,255,.4)}" +
    ".yy-btn.b3{background:rgba(255,255,255,.14);box-shadow:none;border:1px solid rgba(255,255,255,.35)}" +
    ".yy-btn:disabled{opacity:.45;cursor:default}" +
    ".yy-boxes{display:flex;justify-content:center;gap:14px;margin:12px 0}" +
    ".yy-boxes button{width:92px;height:92px;border:0;background:none;cursor:pointer;padding:0;transition:transform .2s}" +
    ".yy-boxes button:hover{transform:translateY(-6px) rotate(-4deg)}" +
    ".yy-boxes .lid{transition:transform .6s,opacity .6s}.yy-boxes button.open .lid{transform:translate(30px,-90px) rotate(40deg);opacity:0}" +
    ".yy-wheelwrap{position:relative;width:min(340px,84vw);height:min(340px,84vw);margin:10px auto}" +
    ".yy-wheelwrap canvas{width:100%;height:100%;border-radius:50%;box-shadow:0 0 0 6px #ffd76b,0 0 0 10px #b8323f,0 12px 40px rgba(0,0,0,.5)}" +
    ".yy-ptr{position:absolute;top:-14px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:16px solid transparent;border-right:16px solid transparent;border-top:30px solid #ffd76b;filter:drop-shadow(0 3px 3px rgba(0,0,0,.5));z-index:2}" +
    ".yy-hub{position:absolute;inset:0;margin:auto;width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#ffd76b 45%,#d99a1f);border:4px solid #b8323f;display:flex;align-items:center;justify-content:center;font-size:26px}" +
    ".yy-in{width:100%;max-width:320px;min-height:44px;margin:5px auto;display:block;padding:10px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.4);background:rgba(4,10,40,.55);color:#fff;font-size:16px}" +
    ".yy-in::placeholder{color:#aab6e8}" +
    ".yy-link{word-break:break-all;font-size:13px;padding:8px;border-radius:10px;background:rgba(0,0,0,.35);margin:8px 0;user-select:all}" +
    ".yy-small{font-size:13px!important;color:#c7d3ff!important}" +
    ".yy-prize{font-size:56px;line-height:1;margin:6px 0}" +
    ".yy-conf{position:absolute;inset:0;pointer-events:none;z-index:8}" +
    ".yy-fact{margin-top:10px;padding:10px 12px;border-radius:14px;background:rgba(123,92,255,.22);border:1px dashed rgba(255,255,255,.35);font-size:14px!important}" +
    ".yy-wish{font-style:italic}" +
    ".yy-credit{position:absolute;left:0;right:0;bottom:4px;z-index:6;text-align:center;font-size:10px;color:rgba(30,40,80,.75);pointer-events:auto}.yy-credit a{color:inherit}" +
    ".yy-shmsg{min-height:20px;margin:6px 0;font-size:14px;color:#ffd76b}" +
    /* pastki tasma */
    ".yy-strip{position:relative;z-index:5;margin:18px auto;width:calc(100% - 28px);height:58px;border-radius:26px;background:linear-gradient(90deg,#0b1640,#1c3f8f);color:#fff;box-shadow:0 8px 26px rgba(5,10,31,.45);display:flex;align-items:center;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;cursor:pointer;overflow:hidden;max-width:760px;margin:0 auto}" +
    ".yy-strip .trk{position:relative;flex:1;height:100%;overflow:hidden}" +
    ".yy-strip .trk:before{content:'';position:absolute;left:12px;right:70px;top:50%;border-top:2px dashed rgba(255,255,255,.3)}" +
    ".yy-strip .sl{position:absolute;top:6px;height:40px;transition:left 1s linear}" +
    ".yy-strip .fin{position:absolute;right:10px;top:8px;font-weight:800;font-size:15px;padding:6px 8px;border-radius:12px;background:#ffd76b;color:#7a1b2b}" +
    ".yy-strip .tx{padding:0 12px;font-size:14px;font-weight:700;white-space:nowrap;font-variant-numeric:tabular-nums;text-align:right;line-height:1.15}" +
    ".yy-strip .tx small{display:block;font-size:11px;font-weight:500;color:#c7d3ff}" +
    ".yy-strip .cl{width:40px;height:100%;border:0;background:rgba(255,255,255,.1);color:#fff;font-size:18px;cursor:pointer}" +
    "@media (max-width:520px){.yy-strip{height:50px}.yy-strip .sl{height:30px;top:10px}.yy-strip .fin{font-size:12px;top:12px;padding:5px 6px}.yy-strip .tx{font-size:12px;padding:0 8px}.yy-strip .tx small{font-size:10px}.yy-sleigh{width:300px}.yy-cd div{min-width:56px}.yy-cd b{font-size:22px}}";
  function addCss() { if (document.getElementById("yy-css")) return; var s = el("style"); s.id = "yy-css"; s.textContent = CSS; document.head.appendChild(s); }

  /* ---------- SVG rasmlar (o'zimizniki) ---------- */
  function reindeer(x) {
    return '<g transform="translate(' + x + ',0)"><g class="bob">' +
      '<path d="M10 38 q-6 -18 4 -26 M14 14 l-8 -8 M14 16 l-10 -2 M20 36 q4 -20 -2 -26 M18 12 l4 -9 M19 14 l9 -4" stroke="#8a5a2b" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="44" cy="56" rx="28" ry="13" fill="#9b6634"/>' +
      '<path d="M18 52 q-4 -12 4 -18 q10 -6 14 6 z" fill="#9b6634"/>' +
      '<ellipse cx="14" cy="40" rx="11" ry="8" fill="#a8703b"/>' +
      '<circle cx="5" cy="41" r="4" fill="#e8333f"/><circle cx="13" cy="37" r="1.6" fill="#111"/>' +
      '<path d="M24 64 l-6 22 M34 66 l2 22 M56 66 l-4 22 M66 62 l6 22" stroke="#6e4420" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M30 50 q16 6 32 0" stroke="#e8333f" stroke-width="4" fill="none"/><circle cx="46" cy="54" r="3.5" fill="#ffd76b"/>' +
      "</g></g>";
  }
  var SLEIGH_SVG = '<svg viewBox="0 0 430 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<path d="M70 70 C 140 60, 180 66, 238 74" stroke="#ffd76b" stroke-width="2" fill="none"/>' +
    '<path d="M150 66 C 190 64, 215 70, 240 76" stroke="#ffd76b" stroke-width="2" fill="none"/>' +
    reindeer(0) + reindeer(110) +
    '<g transform="translate(238,0)"><g class="bob">' +
    // Qorbobo
    '<path d="M70 40 q4 -28 34 -30 q22 2 18 18 l-6 2 q-2 -10 -14 -10 q-18 2 -22 22 z" fill="#d42a3a"/>' +
    '<circle cx="126" cy="26" r="7" fill="#fff"/>' +
    '<rect x="66" y="36" width="44" height="9" rx="4.5" fill="#fff"/>' +
    '<ellipse cx="88" cy="56" rx="17" ry="15" fill="#f6c9a8"/>' +
    '<circle cx="82" cy="52" r="2" fill="#222"/><circle cx="95" cy="52" r="2" fill="#222"/>' +
    '<path d="M70 58 q18 34 36 0 q-4 10 -18 10 q-14 0 -18 -10z" fill="#fff"/>' +
    '<ellipse cx="88" cy="64" rx="7" ry="3" fill="#fff"/>' +
    '<path d="M60 70 q28 -10 56 0 l4 28 h-64z" fill="#d42a3a"/>' +
    '<rect x="58" y="88" width="64" height="7" fill="#fff"/>' +
    '<path d="M110 76 l28 -16" stroke="#d42a3a" stroke-width="9" stroke-linecap="round"/><circle cx="139" cy="59" r="6" fill="#fff"/>' +
    // sovg'alar xaltasi
    '<path d="M120 66 q18 -26 40 -6 q8 22 -6 34 h-30z" fill="#7a4fd0"/><path d="M134 54 l10 -14" stroke="#ffd76b" stroke-width="3"/>' +
    // chana
    '<path d="M40 78 h120 q14 0 14 14 v6 q0 14 -14 14 h-104 q-22 0 -22 -22z" fill="#b8323f"/>' +
    '<path d="M48 84 h104" stroke="#ffd76b" stroke-width="4"/>' +
    '<path d="M24 124 h140 q20 0 22 -14" stroke="#ffd76b" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<path d="M60 112 v12 M140 112 v12" stroke="#ffd76b" stroke-width="4"/>' +
    "</g></g></svg>";
  function giftSvg(c1, c2, open) {
    return '<svg viewBox="0 0 170 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect x="22" y="70" width="126" height="92" rx="10" fill="' + c1 + '"/>' +
      '<rect x="76" y="70" width="18" height="92" fill="' + c2 + '"/>' +
      '<rect x="22" y="100" width="126" height="10" fill="rgba(0,0,0,.12)"/>' +
      '<g class="lid"><rect x="12" y="48" width="146" height="28" rx="8" fill="' + c1 + '" stroke="rgba(0,0,0,.12)" stroke-width="2"/>' +
      '<rect x="76" y="48" width="18" height="28" fill="' + c2 + '"/>' +
      '<path d="M85 48 C 60 10, 30 28, 52 46 Z M85 48 C 110 10, 140 28, 118 46 Z" fill="' + c2 + '"/>' +
      '<circle cx="85" cy="47" r="8" fill="' + c2 + '" stroke="rgba(0,0,0,.15)"/></g>' +
      (open ? "" : "") + "</svg>";
  }
  var HILLS_SVG = '<svg viewBox="0 0 1000 280" preserveAspectRatio="none" style="width:100%;height:100%"><path d="M0 120 Q 200 40 420 110 T 1000 90 V280 H0Z" fill="#dfe9ff"/><path d="M0 180 Q 300 110 600 170 T 1000 150 V280 H0Z" fill="#fff"/>' +
    '<g fill="#1f6b46"><path d="M120 150 l22 -60 l22 60z"/><path d="M110 170 l32 -55 l32 55z"/><path d="M820 140 l18 -50 l18 50z"/><path d="M812 158 l26 -48 l26 48z"/><path d="M880 150 l14 -40 l14 40z"/></g>' +
    '<g><rect x="430" y="120" width="90" height="60" fill="#8a4b2e"/><path d="M420 124 l55 -42 l55 42z" fill="#fff"/><rect x="452" y="140" width="18" height="18" fill="#ffd76b"/><rect x="482" y="140" width="18" height="18" fill="#ffd76b"/></g></svg>';

  /* ---------- Musiqa: haqiqiy yozuvlar (Kevin MacLeod, incompetech.com — CC BY 4.0, muallif ko'rsatilgan) ----------
     Jingle Bells → We Wish You a Merry Christmas → Deck the Halls, aylanib chaladi. Brauzerlar ovozni faqat bosishdan keyin yoqadi. */
  var PL = ["/musiqa/yangi-yil/jingle-bells.mp3", "/musiqa/yangi-yil/we-wish-you.mp3", "/musiqa/yangi-yil/deck-the-halls-b.mp3"];
  var AU = null, plI = 0, musOn = false, AC = null, master = null;
  function audio() {
    if (AU) return AU;
    AU = new Audio(); AU.preload = "auto"; AU.volume = .7; AU.src = PL[0];
    AU.addEventListener("ended", function () { plI = (plI + 1) % PL.length; AU.src = PL[plI]; if (musOn) AU.play().catch(function () {}); });
    return AU;
  }
  function musicStart() {
    try {
      var a = audio(); musOn = true; musBtnUpd();
      var pr = a.play(); if (pr && pr.catch) pr.catch(function () { musOn = false; musBtnUpd(); });
    } catch (e) {}
    try { if (!AC) { var A = window.AudioContext || window.webkitAudioContext; if (A) { AC = new A(); master = AC.createGain(); master.gain.value = .5; master.connect(AC.destination); } } if (AC && AC.state === "suspended") AC.resume(); } catch (e) {}
  }
  function musicStop() { musOn = false; try { if (AU) AU.pause(); } catch (e) {} musBtnUpd(); }
  function tone(f, t, d, type, vol) {
    var o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.05);
  }
  var musBtn = null;
  function musBtnUpd() { if (musBtn) musBtn.textContent = musOn ? "🔊 Musiqa" : "🔇 Musiqa"; }
  function sfx(kind) {
    if (!AC) return;
    try {
      var t = AC.currentTime;
      if (kind === "tick") tone(2400, t, .03, "sine", .02);
      else if (kind === "win") [1046.5, 1318.5, 1568, 2093].forEach(function (f, i) { tone(f, t + i * .09, .9, "sine", .06); });
      else if (kind === "pop") { tone(1568, t, .5, "sine", .05); tone(2093, t + .06, .6, "sine", .04); }
    } catch (e) {}
  }

  /* ---------- Qor va konfetti (canvas) ---------- */
  function snow(canvas) {
    var ctx = canvas.getContext("2d"), W, H, fl = [], run = true;
    function rs() { var r = Math.min(window.devicePixelRatio || 1, 1.5); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * r; canvas.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0); }
    rs(); window.addEventListener("resize", rs);
    var cnt = RM ? 40 : Math.min(110, Math.round(W * H / 12000));
    for (var i = 0; i < cnt; i++) fl.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(1, 3.6), s: rnd(.4, 1.4), w: rnd(0, 6.28) });
    var stars = []; for (var j = 0; j < 70; j++) stars.push({ x: rnd(0, 1), y: rnd(0, .55), r: rnd(.4, 1.4), p: rnd(0, 6.28) });
    (function f() {
      if (!run) return;
      ctx.clearRect(0, 0, W, H);
      var tm = performance.now() / 1000;
      stars.forEach(function (s) { ctx.globalAlpha = .45 + .45 * Math.sin(tm * 2 + s.p); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 6.28); ctx.fill(); });
      ctx.globalAlpha = .9;
      fl.forEach(function (p) { p.y += p.s; p.w += .02; p.x += Math.sin(p.w) * .5; if (p.y > H + 5) { p.y = -5; p.x = rnd(0, W); } ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill(); });
      ctx.globalAlpha = 1;
      requestAnimationFrame(f);
    })();
    return function () { run = false; window.removeEventListener("resize", rs); };
  }
  function confetti(host, fireworks) {
    var c = el("canvas", "yy-conf"); host.appendChild(c);
    var ctx = c.getContext("2d"), r = Math.min(window.devicePixelRatio || 1, 2), W = c.clientWidth, H = c.clientHeight;
    c.width = W * r; c.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0);
    var cols = ["#ffd76b", "#ff6b3d", "#e8336b", "#7b5cff", "#3dd68c", "#3d8bff", "#fff"], ps = [];
    function burst(x, y, n, sp) { for (var i = 0; i < n; i++) { var a = rnd(0, 6.28), v = rnd(2, sp); ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (fireworks ? 0 : 4), c: cols[i % cols.length], l: rnd(60, 110), s: rnd(3, 7), rot: rnd(0, 6) }); } }
    burst(W / 2, H * .45, RM ? 60 : 180, 11);
    var fw = fireworks ? 6 : 0, t0 = 0;
    (function f() {
      ctx.clearRect(0, 0, W, H);
      t0++; if (fw && t0 % 28 === 0) { fw--; burst(rnd(W * .15, W * .85), rnd(H * .15, H * .45), 90, 7); }
      ps = ps.filter(function (p) { return p.l > 0; });
      ps.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += .15; p.vx *= .985; p.l--; p.rot += .2; ctx.globalAlpha = Math.min(1, p.l / 40); ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
      if (ps.length || fw) requestAnimationFrame(f); else c.remove();
    })();
  }

  /* ---------- Sanoq ---------- */
  function left() { var ms = Math.max(0, NY - Date.now()); return { ms: ms, d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }; }
  function cdBox() {
    var box = el("div", "yy-cd"), parts = [];
    [["d", "kun"], ["h", "soat"], ["m", "daqiqa"], ["s", "soniya"]].forEach(function (x) { var d = el("div"), b = el("b", "", "0"), s = el("span", "", x[1]); d.appendChild(b); d.appendChild(s); box.appendChild(d); parts.push([x[0], b]); });
    function upd() { var L = left(); parts.forEach(function (p) { p[1].textContent = p[0] === "d" ? L.d : pad(L[p[0]]); }); }
    upd(); var iv = setInterval(function () { if (!document.body.contains(box)) return clearInterval(iv); upd(); }, 1000);
    return box;
  }

  /* ---------- Baraban (sovg'alar) ---------- */
  // w — og'irlik (ehtimol). days — Pro kunlari (umrbod = 36500). coins — Bilimcoin
  var PRIZES = [
    { id: "p30", t: "1 oylik Pro", e: "🎟️", c: "#e8336b", w: 26, days: 30 },
    { id: "c5", t: "+5 ₿", e: "🪙", c: "#3d8bff", w: 18, coins: 5 },
    { id: "p60", t: "2 oylik Pro", e: "🎫", c: "#7b5cff", w: 13, days: 60 },
    { id: "again", t: "Yana 1 urinish", e: "🔄", c: "#1f9d6b", w: 14, again: true },
    { id: "p90", t: "3 oylik Pro", e: "🏅", c: "#ff6b3d", w: 8, days: 90 },
    { id: "wish", t: "Kuvi tilagi", e: "💌", c: "#2b6cd6", w: 16, wish: true },
    { id: "c10", t: "+10 ₿", e: "💰", c: "#d6407a", w: 4, coins: 10 },
    { id: "life", t: "UMRBOD Pro", e: "👑", c: "#d99a1f", w: 1, days: 36500 }
  ];
  var WISHES = [
    "2027-yilda har bir masala sizga oson bo'lsin, har bir test — 100 ball! 🌟",
    "Yangi yilda bilimingiz Bilim daraxtingiz kabi gurkirab o'ssin! 🌳",
    "2027 — tub son! Siz ham shu son kabi yagona va bo'linmas kuchli bo'ling! 💪",
    "Yangi yilda orzularingiz x² kabi tez o'ssin, tashvishlaringiz esa nolga intilsin! 📈",
    "Har kuni bitta masala — yil oxirida 365 ta g'alaba! Omad! 🏆",
    "Yangi yilda Kuvi bilan birga yangi cho'qqilarni zabt etamiz! 🚀"
  ];
  function spinState() { var s = lsGet(SPIN_K, {}); if (s.d !== tdate()) s = { d: tdate(), n: 0, bonus: 0 }; return s; }
  function spinsLeft() { var s = spinState(); return Math.max(0, 3 + (s.bonus || 0) - s.n); }
  function pickPrize() { var tot = PRIZES.reduce(function (a, p) { return a + p.w; }, 0), r = Math.random() * tot; for (var i = 0; i < PRIZES.length; i++) { r -= PRIZES[i].w; if (r <= 0) return i; } return 0; }
  function code() { var A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "YY27-"; for (var i = 0; i < 5; i++) s += A[Math.floor(Math.random() * A.length)]; return s; }

  function drawWheel(cv) {
    var r = 2, S = 340 * r, ctx = cv.getContext("2d"); cv.width = S; cv.height = S;
    var n = PRIZES.length, a = 2 * Math.PI / n, R = S / 2;
    ctx.translate(R, R);
    PRIZES.forEach(function (p, i) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, i * a - Math.PI / 2, (i + 1) * a - Math.PI / 2); ctx.closePath();
      ctx.fillStyle = p.c; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 3 * r; ctx.stroke();
      ctx.save(); ctx.rotate(i * a + a / 2 - Math.PI / 2); ctx.textAlign = "right"; ctx.fillStyle = "#fff";
      ctx.font = "700 " + (14 * r) + "px system-ui,sans-serif"; ctx.fillText(p.t, R - 16 * r, 5 * r);
      ctx.font = (20 * r) + "px system-ui,sans-serif"; ctx.fillText(p.e, R - 16 * r, -14 * r);
      ctx.restore();
    });
    for (var k = 0; k < 24; k++) { ctx.save(); ctx.rotate(k * Math.PI / 12); ctx.beginPath(); ctx.arc(0, -R + 8 * r, 3.5 * r, 0, 6.28); ctx.fillStyle = k % 2 ? "#fff" : "#ffd76b"; ctx.fill(); ctx.restore(); }
  }

  /* ---------- Overlay ---------- */
  var OV = null, stopSnow = null, stage = null, sleigh = null;
  function close() {
    if (!OV) return; lsSet(SEEN_K, Date.now()); musicStop();
    OV.classList.remove("on"); var o = OV; OV = null; if (stopSnow) stopSnow();
    document.removeEventListener("keydown", onKey);
    setTimeout(function () { o.remove(); }, 500);
    if (IS_HOME) strip();
  }
  function onKey(e) { if (e.key === "Escape") close(); }
  function setStage(node) { stage.innerHTML = ""; stage.appendChild(node); stage.scrollTop = 0; }

  function open(opts) {
    opts = opts || {};
    addCss(); if (OV) return;
    var st = document.getElementById("yy-strip"); if (st) st.remove();
    OV = el("div", "yy-ov"); OV.setAttribute("role", "dialog"); OV.setAttribute("aria-modal", "true"); OV.setAttribute("aria-label", "Yangi yil tabrigi");
    var cv = el("canvas", "yy-snow"); OV.appendChild(cv);
    OV.appendChild(el("div", "yy-moon"));
    var hills = el("div", "yy-hills"); hills.innerHTML = HILLS_SVG; OV.appendChild(hills);
    sleigh = el("div", "yy-sleigh"); sleigh.innerHTML = SLEIGH_SVG; OV.appendChild(sleigh);
    var x = el("button", "yy-x", "✕"); x.setAttribute("aria-label", "Yopish"); x.onclick = close; OV.appendChild(x);
    musBtn = el("button", "yy-mus"); musBtn.onclick = function () { musOn ? musicStop() : musicStart(); }; musBtnUpd(); OV.appendChild(musBtn);
    stage = el("div", "yy-stage"); OV.appendChild(stage);
    var cr = el("div", "yy-credit"); cr.innerHTML = 'Musiqa: Kevin MacLeod (<a href="https://incompetech.com" target="_blank" rel="noopener">incompetech.com</a>), <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>'; OV.appendChild(cr);
    audio();
    document.body.appendChild(OV);
    requestAnimationFrame(function () { OV.classList.add("on"); });
    stopSnow = snow(cv);
    document.addEventListener("keydown", onKey);
    if (opts.to === "wheel") return wheelStage();
    giftStage();
  }

  function giftStage() {
    var wrap = el("div");
    if (FROM) { var f = el("div", "yy-from", "💌 " + FROM + (TO ? " → " + TO : "") + " sizga sovg'a yubordi!"); wrap.appendChild(f); }
    var g = el("div", "yy-gift"); g.innerHTML = giftSvg("#e8336b", "#ffd76b"); g.setAttribute("role", "button"); g.setAttribute("tabindex", "0"); g.setAttribute("aria-label", "Sovg'ani ochish");
    wrap.appendChild(g);
    var h = el("div", "yy-hint", "🎅 Qorbobo sovg'a olib keldi! Ochish uchun bosing"); wrap.appendChild(h);
    setStage(wrap);
    var ready = false;
    sleigh.classList.add("fly");
    setTimeout(function () { g.classList.add("drop"); }, RM ? 100 : 2300);
    setTimeout(function () { ready = true; g.classList.remove("drop"); g.style.transform = "translateY(0)"; g.classList.add("shake"); h.classList.add("on"); sleigh.classList.remove("fly"); sleigh.classList.add("away"); }, RM ? 600 : 3500);
    function openGift() {
      if (!ready) return; ready = false; musicStart(); sfx("pop");
      g.classList.remove("shake"); g.classList.add("open"); h.classList.remove("on");
      confetti(OV);
      setTimeout(greetStage, 900);
    }
    g.onclick = openGift; g.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openGift(); } };
  }

  function greetStage() {
    var c = el("div", "yy-card"), past = Date.now() >= NY;
    if (FROM) c.appendChild(el("div", "yy-from", "💌 " + FROM + " tabrigi" + (TO ? " — " + TO + " uchun" : "")));
    c.appendChild(el("h2", "", past ? "🎆 Yangi 2027-yil muborak!" : "🎄 Yangi 2027-yil bilan!"));
    var msg = TO ? "Hurmatli " + TO + "! " : "";
    c.appendChild(el("p", "", msg + "Kuvonch Academy jamoasi sizni kirib kelayotgan Yangi yil bilan chin dildan tabriklaydi! Yangi yil sizga sog'lik, omad, bilim va ko'plab g'alabalar olib kelsin. 🌟"));
    if (!past) { c.appendChild(el("p", "yy-small", "⏳ Yangi yilgacha qoldi:")); c.appendChild(cdBox()); }
    var fact = el("p", "yy-fact", "🧮 Bilasizmi? 2027 — tub son! U faqat 1 ga va o'ziga bo'linadi. Keyingi tub yil — 2029, ular «egizak tub sonlar»."); c.appendChild(fact);
    c.appendChild(el("p", "", "🎁 Sovg'alardan birini tanlang — u barabanni ochadi:"));
    var bx = el("div", "yy-boxes");
    [["#e8336b", "#ffd76b"], ["#3d8bff", "#fff"], ["#1f9d6b", "#ff6b3d"]].forEach(function (cc, i) {
      var b = el("button"); b.innerHTML = giftSvg(cc[0], cc[1]); b.setAttribute("aria-label", (i + 1) + "-sovg'a");
      b.onclick = function () { musicStart(); sfx("pop"); b.classList.add("open"); setTimeout(wheelStage, 650); };
      bx.appendChild(b);
    });
    c.appendChild(bx);
    var sh = el("button", "yy-btn b2", "💌 Do'stni tabriklash"); sh.onclick = shareStage; c.appendChild(sh);
    var cl = el("button", "yy-btn b3", "Saytga o'tish"); cl.onclick = close; c.appendChild(cl);
    setStage(c);
    if (past) confetti(OV, true);
  }

  function wheelStage() {
    var c = el("div", "yy-card");
    c.appendChild(el("h2", "", "🎡 Yangi yil barabani"));
    var info = el("p", "yy-small"); c.appendChild(info);
    var ww = el("div", "yy-wheelwrap"), ptr = el("div", "yy-ptr"), cv = el("canvas"), hub = el("div", "yy-hub", "🎅");
    ww.appendChild(ptr); ww.appendChild(cv); ww.appendChild(hub); c.appendChild(ww);
    drawWheel(cv);
    var btn = el("button", "yy-btn", "🎡 Aylantirish"); c.appendChild(btn);
    var res = el("div"); c.appendChild(res);
    var back = el("button", "yy-btn b3", "← Tabrikka qaytish"); back.onclick = greetStage; c.appendChild(back);
    var sh = el("button", "yy-btn b2", "💌 Do'stni tabriklash"); sh.onclick = shareStage; c.appendChild(sh);
    c.appendChild(el("p", "yy-small", "Kuniga 3 marta aylantirish mumkin. Pro obuna yutug'i admin tasdiqlagach akkauntingizda ochiladi."));
    setStage(c);
    var rot = 0, busy = false;
    function upd() { var n = spinsLeft(); info.textContent = n ? "Bugun qolgan urinishlar: " + n + " / 3" : "Bugungi urinishlar tugadi — ertaga yana keling! 🌙"; btn.disabled = !n || busy; }
    upd();
    btn.onclick = function () {
      if (busy || !spinsLeft()) return; busy = true; btn.disabled = true; musicStart(); res.innerHTML = "";
      var s = spinState(); s.n++; lsSet(SPIN_K, s);
      var i = pickPrize(), n = PRIZES.length, seg = 360 / n;
      var target = 360 - (i * seg + seg / 2) + rnd(-seg * .32, seg * .32);
      var base = Math.ceil(rot / 360) * 360 + 360 * 6;
      var end = base + ((target % 360) + 360) % 360, start = rot, dur = RM ? 800 : 5200, t0 = performance.now(), lastTick = Math.floor(start / seg);
      (function f(t) {
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        rot = start + (end - start) * e; cv.style.transform = "rotate(" + rot + "deg)";
        var tk = Math.floor(rot / seg); if (tk !== lastTick) { lastTick = tk; sfx("tick"); }
        if (k < 1) requestAnimationFrame(f); else { busy = false; showPrize(PRIZES[i], res); upd(); try { res.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {} }
      })(t0);
    };
  }

  function showPrize(p, box) {
    sfx("win"); confetti(OV, p.days >= 90);
    box.innerHTML = "";
    var d = el("div"); d.style.marginTop = "8px";
    d.appendChild(el("div", "yy-prize", p.e));
    if (p.again) { var s = spinState(); s.bonus = (s.bonus || 0) + 1; lsSet(SPIN_K, s); d.appendChild(el("p", "", "🔄 Sizga yana 1 urinish berildi! Qayta aylantiring.")); box.appendChild(d); return; }
    if (p.wish) { d.appendChild(el("p", "yy-wish", "💌 Kuvi tilagi: " + WISHES[Math.floor(Math.random() * WISHES.length)])); box.appendChild(d); return; }
    if (p.coins) {
      var ok = false; try { ok = !!(window.kaAccount && kaAccount.me && kaAccount.me() && kaAccount.addCoins(p.coins, "Yangi yil barabani")); } catch (e) {}
      d.appendChild(el("p", "", ok ? "🪙 Tabriklaymiz! " + p.coins + " ₿ Bilimcoin hisobingizga qo'shildi!" : "🪙 Siz " + p.coins + " ₿ yutdingiz! Hisobga qo'shish uchun akkauntga kiring va qayta aylantiring."));
      if (!ok && window.kaAccount) { var lg = el("button", "yy-btn b2", "Akkauntga kirish"); lg.onclick = function () { close(); kaAccount.open(); }; d.appendChild(lg); }
      box.appendChild(d); return;
    }
    // Pro obuna
    var won = lsGet(WON_K, []), w = { id: p.id, t: p.t, days: p.days, code: code(), at: Date.now(), sent: false };
    won.push(w); lsSet(WON_K, won.slice(-20));
    d.appendChild(el("p", "", "🎉 Tabriklaymiz! Siz «" + p.t + "» obunasini yutdingiz!"));
    d.appendChild(el("p", "yy-link", "Sovg'a kodi: " + w.code));
    var act = el("button", "yy-btn", "✅ Faollashtirish"); d.appendChild(act);
    var msg = el("p", "yy-small"); d.appendChild(msg);
    act.onclick = function () { activate(w, act, msg); };
    box.appendChild(d);
  }

  function giftImg(w) {
    var c = document.createElement("canvas"); c.width = 480; c.height = 300; var x = c.getContext("2d");
    var g = x.createLinearGradient(0, 0, 480, 300); g.addColorStop(0, "#0b1640"); g.addColorStop(1, "#b8323f"); x.fillStyle = g; x.fillRect(0, 0, 480, 300);
    x.fillStyle = "#ffd76b"; x.font = "700 30px sans-serif"; x.fillText("Kuvonch Academy", 30, 60);
    x.fillStyle = "#fff"; x.font = "700 26px sans-serif"; x.fillText("Yangi yil sovg'asi 2027", 30, 110);
    x.font = "700 34px sans-serif"; x.fillText(w.t, 30, 170);
    x.font = "22px monospace"; x.fillText(w.code, 30, 220);
    x.font = "16px sans-serif"; x.fillText(new Date(w.at).toLocaleString("uz-UZ"), 30, 260);
    return c.toDataURL("image/jpeg", .8);
  }
  function activate(w, btn, msg) {
    var A = window.kaAccount;
    if (!A || !A.me || !A.me() || !A.me().cloud) {
      msg.textContent = "Faollashtirish uchun avval bulutli akkauntga kiring (sovg'a kodi shu qurilmada saqlanib qoladi — keyin 🎁 tugmasi orqali qaytib kelasiz).";
      if (A) { var b = el("button", "yy-btn b2", "Akkauntga kirish"); b.onclick = function () { close(); A.open(); }; msg.appendChild(document.createElement("br")); msg.appendChild(b); }
      return;
    }
    btn.disabled = true; msg.textContent = "Yuborilmoqda…";
    var plan = A.isTeacher && A.isTeacher() ? "oqituvchi" : "oquvchi";
    A.cloud().then(function (K) {
      if (!K || !K.submitPayment) throw { code: "cloud" };
      return K.session().then(function () { return K.submitPayment(giftImg(w), "🎄[SOVGA:" + w.days + "] Yangi yil barabani: " + w.t + " · kod " + w.code, plan); });
    }).then(function () {
      var won = lsGet(WON_K, []); won.forEach(function (x) { if (x.code === w.code) x.sent = true; }); lsSet(WON_K, won);
      btn.textContent = "⏳ Yuborildi"; msg.textContent = "✅ So'rov yuborildi! Admin tasdiqlagach " + w.t + " akkauntingizda avtomatik ochiladi.";
    }).catch(function (e) { btn.disabled = false; msg.textContent = "Yuborib bo'lmadi (" + ((e && e.code) || "xato") + "). Birozdan so'ng qayta urinib ko'ring."; });
  }

  /* ---------- Do'stni tabriklash ---------- */
  function shareLink(from, to) {
    var u = location.origin + "/yangi-yil.html?d=" + encodeURIComponent(from);
    if (to) u += "&k=" + encodeURIComponent(to);
    return u;
  }
  function shareStage() {
    var c = el("div", "yy-card");
    c.appendChild(el("h2", "", "💌 Do'stni tabriklash"));
    c.appendChild(el("p", "", "Do'stingiz havolani ochganda Qorbobo unga ham sovg'a olib keladi, siz nomingizdan tabrik chiqadi va u ham barabanni aylantira oladi! 🎅"));
    var me = ""; try { var u = window.kaAccount && kaAccount.me && kaAccount.me(); me = u && u.name ? String(u.name).split(" ")[0] : ""; } catch (e) {}
    var a = el("input", "yy-in"); a.placeholder = "Sizning ismingiz"; a.value = lsGet("ka.yy27.from", me) || me; a.maxLength = 30;
    var b = el("input", "yy-in"); b.placeholder = "Do'stingizning ismi (ixtiyoriy)"; b.maxLength = 30;
    c.appendChild(a); c.appendChild(b);
    var link = el("div", "yy-link"); c.appendChild(link);
    function L() { var f = a.value.trim().replace(/[<>]/g, "") || "Do'stingiz"; lsSet("ka.yy27.from", a.value.trim()); return shareLink(f, b.value.trim().replace(/[<>]/g, "")); }
    function upd() { link.textContent = L(); }
    a.oninput = b.oninput = upd; upd();
    function txt() { return "🎄 " + (b.value.trim() ? b.value.trim() + ", s" : "S") + "izni Yangi 2027-yil bilan tabriklayman! 🎅 Qorbobo sizga sovg'a olib keldi — ochib ko'ring:"; }
    var row = el("div"), shm = el("div", "yy-shmsg");
    function lnk(cls, t, hrefFn) { var x = el("a", "yy-btn " + cls, t); x.target = "_blank"; x.rel = "noopener"; x.style.textDecoration = "none"; x.href = hrefFn(); x.addEventListener("pointerdown", function () { x.href = hrefFn(); }); x.addEventListener("focus", function () { x.href = hrefFn(); }); return x; }
    // Telegram/WhatsApp — oddiy havola (<a>): ilova ichidagi brauzerlarda window.open ishlamay qolardi
    // Telegram: avval o'rnatilgan ilovani ochamiz (tg://), ochilmasa — t.me sahifasi
    var tg = el("button", "yy-btn b2", "✈️ Telegram"); tg.type = "button";
    tg.onclick = function () {
      var q = "url=" + encodeURIComponent(L()) + "&text=" + encodeURIComponent(txt()), left = false;
      copy(txt() + " " + L(), null, null);
      var vis = function () { if (document.hidden) left = true; };
      document.addEventListener("visibilitychange", vis);
      window.addEventListener("blur", vis);
      try { location.href = "tg://msg_url?" + q; } catch (e) {}
      setTimeout(function () {
        document.removeEventListener("visibilitychange", vis); window.removeEventListener("blur", vis);
        if (!left && !document.hidden) { var w = window.open("https://t.me/share/url?" + q, "_blank"); if (!w) location.href = "https://t.me/share/url?" + q; }
      }, 1600);
      shm.textContent = "✈️ Telegram ochilmoqda… Ochilmasa: tabrik nusxalandi — Telegramda kerakli chatga «Joylash» qiling.";
    };
    var wa = lnk("b2", "💬 WhatsApp", function () { return "https://wa.me/?text=" + encodeURIComponent(txt() + " " + L()); });
    var cp = el("button", "yy-btn b3", "📋 Nusxalash"); cp.type = "button";
    cp.onclick = function () { copy(txt() + " " + L(), cp, shm); };
    var nb = null;
    var MOB = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
    if (navigator.share && MOB) {
      nb = el("button", "yy-btn", "📤 Yuborish"); nb.type = "button";
      nb.onclick = function () {
        var l = L(), done = false;
        try {
          navigator.share({ title: "Yangi yil tabrigi", text: txt(), url: l }).then(function () { done = true; shm.textContent = "✅ Yuborildi!"; }, function (er) {
            done = true; if (er && er.name === "AbortError") return; copy(txt() + " " + l, cp, shm);
          });
          // ba'zi brauzerlarda share oynasi umuman ochilmaydi — 2,5 soniyada javob bo'lmasa nusxalab qo'yamiz
          setTimeout(function () { if (!done && !document.hidden) copy(txt() + " " + l, cp, shm); }, 2500);
        } catch (er) { copy(txt() + " " + l, cp, shm); }
      };
    }
    [nb, tg, wa, cp].forEach(function (x) { if (x) row.appendChild(x); }); c.appendChild(row); c.appendChild(shm);
    var back = el("button", "yy-btn b3", "← Orqaga"); back.onclick = greetStage; c.appendChild(back);
    var wb = el("button", "yy-btn b3", "🎡 Baraban"); wb.onclick = wheelStage; c.appendChild(wb);
    setStage(c);
  }
  function copy(t, b, msg) {
    var done = function () { if (msg) msg.textContent = "✅ Tabrik va havola nusxalandi — endi Telegram yoki istalgan joyga «Joylash» (Вставить) qiling."; if (b) { var o = b.textContent; b.textContent = "✓ Nusxalandi"; setTimeout(function () { b.textContent = o; }, 1800); } };
    function fb() { var ta = el("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0"; document.body.appendChild(ta); ta.focus(); ta.select(); try { ta.setSelectionRange(0, t.length); } catch (e) {} var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} ta.remove(); if (ok) done(); else if (msg) msg.textContent = "Havolani yuqoridagi qutichadan barmoq bilan bosib turib nusxalang."; }
    try { if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(done, fb); else fb(); } catch (e) { fb(); }
  }

  /* ---------- Bosh sahifadagi tasma: Qorbobo «2027» sari ketmoqda ---------- */
  function strip() {
    if (document.getElementById("yy-strip") || OV) return;
    try { if (sessionStorage.getItem(STRIP_K)) return; } catch (e) {}
    addCss();
    var s = el("div", "yy-strip"); s.id = "yy-strip"; s.setAttribute("role", "button"); s.setAttribute("tabindex", "0"); s.setAttribute("aria-label", "Yangi yil tabrigini ochish");
    var trk = el("div", "trk"), sl = el("div", "sl"), fin = el("div", "fin", "🎄2027");
    sl.innerHTML = '<svg viewBox="0 0 430 130" style="height:100%;width:auto">' + SLEIGH_SVG.replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</svg>";
    trk.appendChild(sl); trk.appendChild(fin);
    var tx = el("div", "tx"); var cl = el("button", "cl", "✕"); cl.setAttribute("aria-label", "Tasmani yopish");
    s.appendChild(trk); s.appendChild(tx); s.appendChild(cl);
    var main = document.getElementById("asosiy");
    if (main) main.insertBefore(s, main.firstChild);
    else { s.style.position = "fixed"; s.style.left = s.style.right = "10px"; s.style.bottom = "70px"; s.style.zIndex = "900"; document.body.appendChild(s); }
    function upd() {
      if (!document.body.contains(s)) return clearInterval(iv);
      var L = left(), w = trk.clientWidth, sw = sl.clientWidth || 110;
      var p = Math.max(0, Math.min(1, (Date.now() - START) / (NY - START)));
      sl.style.left = Math.round(8 + p * Math.max(0, w - sw - (fin.offsetWidth + 16))) + "px";
      tx.innerHTML = "";
      if (L.ms <= 0) { tx.appendChild(document.createTextNode("🎆 2027-yil muborak!")); var sm0 = el("small", "", "🎁 sovg'angizni oling"); tx.appendChild(sm0); return; }
      tx.appendChild(document.createTextNode(L.d + " kun " + pad(L.h) + ":" + pad(L.m) + ":" + pad(L.s)));
      tx.appendChild(el("small", "", "🎁 Yangi yilgacha · sovg'a"));
    }
    upd(); var iv = setInterval(upd, 1000);
    s.onclick = function (e) { if (e.target === cl) return; open(); };
    s.onkeydown = function (e) { if (e.key === "Enter") open(); };
    cl.onclick = function (e) { e.stopPropagation(); try { sessionStorage.setItem(STRIP_K, "1"); } catch (x) {} s.remove(); };
  }

  /* ---------- Ishga tushirish ---------- */
  window.kaTabrik27 = { open: open, strip: strip, wheel: function () { open({ to: "wheel" }); }, share: function () { open(); shareStage(); } };
  function boot() {
    if (/\/premium\.html$/.test(PATH)) return; // narx sahifasini to'smasin; tugma orqali baribir ochiladi
    var first = !lsGet(SEEN_K, 0);
    if (IS_PAGE || FROM || first) setTimeout(function () { open(); }, IS_PAGE ? 200 : 900);
    else if (IS_HOME) strip();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
