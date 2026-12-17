/*! Kuvonch Academy — Yangi yil bezagi (ka-yangi-yil.js). 2026-12-17
 *  ka-qish.js dekabr va yanvarda yuklaydi. Qishki bezak yoniq bo'lsa:
 *   • tepada miltillovchi rangli gulchambar (matn va tugmalarga xalaqit bermaydi — bosib bo'lmaydi);
 *   • sahifa orqasida oltin/qizil/yashil nurlar va yengil donador tekstura;
 *   • 🎵 tugma: xalq kuylari (Jingle Bells, Deck the Halls, We Wish You a Merry Christmas — mualliflik huquqi yo'q)
 *     brauzerning o'zida sintez qilinadi, fayl yuklanmaydi; faqat bosilganda chaladi, o'zi chalmaydi;
 *   • tugmada Yangi yilgacha qolgan kunlar.
 *  Qishki bezak (❄) o'chirilsa — bu ham yo'qoladi. Sinash: ?oy=12
 */
(function () {
  "use strict";
  if (window.kaYangiYil || window.top !== window.self) return;
  var D = document, H = D.documentElement, KEY = "ka.yy.musiqa";
  window.kaYangiYil = { yoniq: false };

  var GRAIN = "url(\"data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>') + "\")";
  var CSS = [
    ".kyy-fon{position:fixed;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(42vmax 32vmax at 6% 8%,rgba(255,196,64,.26),transparent 70%),radial-gradient(38vmax 30vmax at 96% 14%,rgba(232,48,82,.24),transparent 70%),radial-gradient(46vmax 34vmax at 85% 96%,rgba(36,190,120,.22),transparent 70%),radial-gradient(36vmax 28vmax at 10% 92%,rgba(90,120,255,.2),transparent 70%)}",
    ".kyy-don{position:fixed;inset:0;z-index:2147483000;pointer-events:none;background-image:" + GRAIN + ";opacity:.05;mix-blend-mode:overlay}",
    ".kyy-gul{position:fixed;left:0;right:0;top:0;height:28px;z-index:950;pointer-events:none;overflow:hidden}",
    ".kyy-gul svg{position:absolute;left:0;top:0;width:100%;height:12px}",
    ".kyy-gul i{position:absolute;top:7px;width:10px;height:15px;margin-left:-5px;border-radius:50% 50% 45% 45%;background:var(--c);box-shadow:0 0 6px 2px var(--c),0 0 14px 3px var(--c);opacity:.95}",
    ".kyy-gul i::before{content:'';position:absolute;left:3px;top:-3px;width:4px;height:4px;border-radius:1px;background:#c9c2a8}",
    "@keyframes kyyMil{0%,100%{opacity:.95;filter:brightness(1.15)}50%{opacity:.35;filter:brightness(.7)}}",
    ".kyy-gul i{animation:kyyMil 1.6s ease-in-out infinite}",
    ".kyy-gul i:nth-child(3n){animation-delay:.55s}.kyy-gul i:nth-child(3n+1){animation-delay:1.1s}",
    ".kyy-tug{position:fixed;z-index:941;height:40px;padding:0 13px 0 11px;display:flex;align-items:center;gap:7px;border-radius:20px;border:1px solid rgba(255,214,120,.55);background:linear-gradient(135deg,rgba(150,20,48,.92),rgba(16,96,64,.92));color:#fff;font:700 13px/1 'Golos Text',system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.35),0 0 0 3px rgba(255,214,120,.12);-webkit-tap-highlight-color:transparent;transition:transform .15s}",
    ".kyy-tug:active{transform:scale(.95)}.kyy-tug:focus-visible{outline:3px solid #ffd479;outline-offset:2px}",
    ".kyy-tug b{font-size:17px;line-height:1}.kyy-tug small{font:700 11px/1 'Golos Text',sans-serif;color:#ffe7a8}",
    ".kyy-tug[aria-pressed=true]{background:linear-gradient(135deg,#d4243f,#139a5d);box-shadow:0 0 0 3px rgba(255,214,120,.45),0 0 22px rgba(255,200,80,.55)}",
    "@keyframes kyyAyl{to{transform:rotate(360deg)}}.kyy-tug[aria-pressed=true] b{animation:kyyAyl 3s linear infinite}",
    "@media (max-width:520px){.kyy-tug small{display:none}.kyy-tug{width:40px;padding:0;justify-content:center}}",
    ".kyy-tug.kyy-k{width:30px;height:30px;padding:0;justify-content:center;opacity:.85}.kyy-tug.kyy-k small{display:none}.kyy-tug.kyy-k b{font-size:14px}",
    "@media (prefers-reduced-motion:reduce){.kyy-gul i,.kyy-tug b{animation:none!important}}",
    "@media print{.kyy-fon,.kyy-don,.kyy-gul,.kyy-tug{display:none!important}}",
    "html:fullscreen .kyy-gul,html:fullscreen .kyy-tug{display:none}"
  ].join("\n");

  // ---------- kuylar (xalq kuylari, public domain). [nota, davomiylik (chorak = 1)] ----------
  var KUY = [
    { n: "Jingle Bells", t: 168, s: "E4 1,E4 1,E4 2,E4 1,E4 1,E4 2,E4 1,G4 1,C4 1.5,D4 .5,E4 4,F4 1,F4 1,F4 1.5,F4 .5,F4 1,E4 1,E4 1,E4 .5,E4 .5,E4 1,D4 1,D4 1,E4 1,D4 2,G4 2,E4 1,E4 1,E4 2,E4 1,E4 1,E4 2,E4 1,G4 1,C4 1.5,D4 .5,E4 4,F4 1,F4 1,F4 1.5,F4 .5,F4 1,E4 1,E4 1,E4 .5,E4 .5,G4 1,G4 1,F4 1,D4 1,C4 4" },
    { n: "We Wish You a Merry Christmas", t: 150, s: "G4 1,C5 1,C5 .5,D5 .5,C5 .5,B4 .5,A4 1,A4 1,A4 1,D5 1,D5 .5,E5 .5,D5 .5,C5 .5,B4 1,G4 1,G4 1,E5 1,E5 .5,F5 .5,E5 .5,D5 .5,C5 1,A4 1,G4 .5,G4 .5,A4 1,D5 1,B4 1,C5 3" },
    { n: "Deck the Halls", t: 140, s: "G4 1.5,F4 .5,E4 1,D4 1,C4 1,D4 1,E4 1,C4 1,D4 .5,E4 .5,F4 .5,D4 .5,E4 1.5,D4 .5,C4 1,B3 1,C4 2,G4 1.5,F4 .5,E4 1,D4 1,C4 1,D4 1,E4 1,C4 1,D4 .5,E4 .5,F4 .5,D4 .5,E4 1.5,D4 .5,C4 1,B3 1,C4 2,D4 1.5,E4 .5,F4 1,D4 1,E4 1.5,F4 .5,G4 1,D4 1,E4 .5,F#4 .5,G4 1,A4 .5,B4 .5,C5 1,B4 1,A4 1,G4 2,G4 1.5,F4 .5,E4 1,D4 1,C4 1,D4 1,E4 1,C4 1,A4 .5,A4 .5,A4 .5,A4 .5,G4 1.5,F4 .5,E4 1,D4 1,C4 2" }
  ];
  var YARIM = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };
  function chastota(n) { var m = /^([A-G]#?)(\d)$/.exec(n); var k = YARIM[m[1]] + (+m[2] + 1) * 12; return 440 * Math.pow(2, (k - 69) / 12); }

  var ac = null, bosh = null, chal = false, navbat = 0, kuyI = 0, tm = 0;
  function qongiroq(f, t, dav) { // qo'ng'iroqsimon ovoz: asosiy + 2 garmonika, sekin so'nadi
    [[1, .55, "triangle"], [2, .18, "sine"], [3.01, .07, "sine"]].forEach(function (h) {
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = h[2]; o.frequency.value = f * h[0];
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(h[1], t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.35, dav * 1.6));
      o.connect(g); g.connect(bosh); o.start(t); o.stop(t + Math.max(0.4, dav * 1.7));
    });
  }
  function bass(f, t, dav) {
    var o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = f / 4;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.22, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dav * .9);
    o.connect(g); g.connect(bosh); o.start(t); o.stop(t + dav);
  }
  function kuyChal(k) {
    var beat = 60 / k.t, t = ac.currentTime + 0.08, sch = 0;
    k.s.split(",").forEach(function (x) {
      var p = x.trim().split(" "), d = +p[1] * beat;
      qongiroq(chastota(p[0]), t, d);
      if (sch % 2 === 0 && +p[1] >= 1) bass(chastota(p[0]), t, d);
      t += d; sch += +p[1];
    });
    return (t - ac.currentTime) * 1000;
  }
  function keyingi() {
    if (!chal) return;
    var k = KUY[kuyI % KUY.length]; kuyI++;
    yoz(k.n);
    var ms = kuyChal(k);
    tm = setTimeout(keyingi, ms + 1600);
  }
  function yoq() {
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); bosh = ac.createGain(); bosh.gain.value = .16; bosh.connect(ac.destination); }
      if (ac.state === "suspended") ac.resume();
    } catch (e) { return; }
    bosh.gain.cancelScheduledValues(ac.currentTime); bosh.gain.setValueAtTime(.16, ac.currentTime);
    chal = true; tug.setAttribute("aria-pressed", "true"); keyingi();
  }
  function ochir() {
    chal = false; clearTimeout(tm); tug.setAttribute("aria-pressed", "false"); yoz();
    if (ac) { bosh.gain.setTargetAtTime(0.0001, ac.currentTime, .08); setTimeout(function () { if (!chal && ac) { ac.close(); ac = null; } }, 600); }
  }

  // ---------- Yangi yilgacha ----------
  function qoldi() { // Toshkent vaqti (UTC+5)
    var now = Date.now() + 5 * 3600e3, d = new Date(now), y = d.getUTCFullYear();
    var maqsad = Date.UTC(d.getUTCMonth() === 0 ? y : y + 1, 0, 1);
    if (d.getUTCMonth() === 0) return 0;
    return Math.ceil((maqsad - now) / 864e5);
  }
  var tug, fon, don, gul;
  function yoz(kuy) {
    var q = qoldi(), mat = q > 0 ? q + " kun" : "Yangi yil!";
    tug.innerHTML = "<b>" + (chal ? "🎵" : "🎄") + "</b><small>" + (chal && kuy ? kuy.replace(/ .*/, "") + "…" : mat) + "</small>";
    tug.title = (q > 0 ? "Yangi yilgacha " + q + " kun qoldi. " : "Yangi yil muborak! ") + (chal ? "Musiqani to'xtatish" : "Yangi yil kuylarini yoqish");
    tug.setAttribute("aria-label", tug.title);
  }

  function gulchambar() {
    var g = D.createElement("div"); g.className = "kyy-gul"; g.setAttribute("aria-hidden", "true");
    var W = Math.max(H.clientWidth, 320), qadam = 46, n = Math.ceil(W / qadam) + 1, ranglar = ["#ff4d6d", "#ffd23f", "#3ddc97", "#4cc9f0", "#ff8fab", "#f9844a"];
    var d = "M0 3"; for (var i = 0; i < n; i++) d += " Q" + (i * qadam + qadam / 2) + " 11 " + ((i + 1) * qadam) + " 3";
    var h = '<svg viewBox="0 0 ' + (n * qadam) + ' 12" preserveAspectRatio="none"><path d="' + d + '" fill="none" stroke="#3b3f2c" stroke-width="1.6"/></svg>';
    for (var j = 0; j < n; j++) h += '<i style="left:' + (j * qadam + qadam / 2) + 'px;--c:' + ranglar[j % ranglar.length] + '"></i>';
    g.innerHTML = h; return g;
  }

  // 🎵 tugma ❄ tugma ustida turadi (❄ o'zi bo'sh burchak topadi); ❄ bo'lmasa — chap pastda
  function joyla() {
    if (!tug) return;
    var q = D.querySelector(".ka-qtugma"), r = q && !q.hidden && q.getBoundingClientRect();
    if (r && r.width) {
      var chap = r.left + r.width / 2 < H.clientWidth / 2, kichik = q.classList.contains("ka-qk") || H.clientWidth <= 520;
      tug.classList.toggle("kyy-k", kichik);
      tug.style.top = Math.max(30, r.top - (kichik ? 36 : 48)) + "px"; tug.style.bottom = "auto";
      if (chap) { tug.style.left = r.left + "px"; tug.style.right = "auto"; } else { tug.style.right = (H.clientWidth - r.right) + "px"; tug.style.left = "auto"; }
    } else { tug.style.left = "10px"; tug.style.right = "auto"; tug.style.top = "auto"; tug.style.bottom = "58px"; }
  }

  function qur() {
    if (window.kaYangiYil.yoniq) return;
    window.kaYangiYil.yoniq = true;
    if (!D.getElementById("kyy-css")) { var st = D.createElement("style"); st.id = "kyy-css"; st.textContent = CSS; D.head.appendChild(st); }
    fon = D.createElement("div"); fon.className = "kyy-fon"; fon.setAttribute("aria-hidden", "true");
    don = D.createElement("div"); don.className = "kyy-don"; don.setAttribute("aria-hidden", "true");
    gul = gulchambar();
    tug = D.createElement("button"); tug.type = "button"; tug.className = "kyy-tug"; tug.setAttribute("aria-pressed", "false");
    tug.onclick = function () { if (chal) { ochir(); try { localStorage.setItem(KEY, "0"); } catch (e) {} } else { yoq(); try { localStorage.setItem(KEY, "1"); } catch (e) {} } };
    D.body.appendChild(fon); D.body.appendChild(don); D.body.appendChild(gul); D.body.appendChild(tug);
    yoz(); joyla();
  }
  function buz() {
    if (!window.kaYangiYil.yoniq) return;
    window.kaYangiYil.yoniq = false;
    if (chal) ochir();
    [fon, don, gul, tug].forEach(function (e) { if (e && e.parentNode) e.parentNode.removeChild(e); });
    tug = null;
  }
  // qishki bezak holatiga ergashadi
  function tekshir() {
    var q = window.kaQish;
    if (q && q.yoniq) qur(); else buz();
    if (window.kaYangiYil.yoniq) joyla();
  }
  var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (gul && gul.parentNode) { var y = gulchambar(); gul.parentNode.replaceChild(y, gul); gul = y; } joyla(); }, 200); });
  D.addEventListener("visibilitychange", function () { if (D.hidden && chal) ochir(); });
  function start() { tekshir(); setInterval(tekshir, 1000); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", start); else start();
})();
