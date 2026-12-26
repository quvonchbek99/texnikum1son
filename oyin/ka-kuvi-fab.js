/*! Kuvonch Academy — Kuvi: butun sayt bo'ylab ovozli AI ustoz tugmasi
 *  Har sahifaning o'ng pastki burchagida kichik Kuvi turadi. Bosilsa — shu sahifa mavzusi bo'yicha ovozli suhbat
 *  (ai-ustoz.html) shu sahifaning ustida ochiladi. statistika.js / ka-fasl.js o'zi ulaydi. */
(function () {
  "use strict";
  if (window.__kaKuviFab) return; window.__kaKuviFab = 1;
  var path = location.pathname.replace(/\/([\w-]+)$/, "/$1.html");
  if (window.top !== window.self) return;
  if (/ai-ustoz\.html|kuvi-ai\.html|viktorina\.html|iqtidor|jamoa\.html|arqon|kartalar|\/live\/|kataklar|shoh-savol|oltin-sandiq|mol-ur|moslashtir|omad-gildiragi|chempionat\.html|\/playables\/|ezop-reels|google[0-9a-f]+\.html|kirish-ekrani/.test(path)) return;
  var me = document.currentScript && document.currentScript.src, base = me ? me.replace(/[^\/]*(\?.*)?$/, "") : "/";
  try { if (localStorage.getItem("ka.kuvi.fab.off") === new Date().toISOString().slice(0, 10)) return; } catch (e) {}
  function mode() {
    if (/\/english\//.test(path)) return /ielts|sat/i.test(document.title + path) ? "ielts" : "en";
    if (/\/rus-tili\//.test(path)) return "ru";
    if (/sherlock|mantiq|sudoku|shaxmat|stroop|diqqat/.test(path)) return "logic";
    if (/fizika|kimyo|biolog|tarix|geograf|informatika|avtotest|robot|dron|fpv/.test(path)) return "free";
    return "math";
  }
  function fan() { var m = /(fizika|kimyo|biologiya|tarix|geografiya|informatika)/.exec(path); return m ? m[1] : ""; }
  function topic() { return String(document.title || "").replace(/\s*[|—–]\s*Kuvonch Academy.*$/i, "").replace(/\s+/g, " ").trim().slice(0, 100); }
  // mavzu bo'limlari bor sahifada (mashqlar.html: <section class="topic" id="t63">) — ekranda ko'rinib turgan mavzu
  function mt() {
    var ok = /^(t\d{1,3}|a\d)$/, h = (location.hash || "").slice(1); if (ok.test(h)) return h;
    // o'qilayotgan mavzu: yuqori qirrasi ekranning yuqori qismidan o'tgan oxirgi bo'lim (bo'lim qisqa bo'lsa ham topiladi)
    var best = "", bt = -1e9, mid = (window.innerHeight || 600) * 0.45;
    Array.prototype.forEach.call(document.querySelectorAll("section.topic[id]"), function (el) { var r = el.getBoundingClientRect(); if (r.height && r.top <= mid && r.top > bt && r.bottom > 0) { bt = r.top; best = el.id; } });
    return ok.test(best) ? best : "";
  }
  var css = ".kvfab{position:fixed;right:12px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:940;width:78px;height:100px;border:0;background:none;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent;transition:transform 2.6s cubic-bezier(.45,.05,.55,.95)}" +
    ".kvfab svg{width:78px;height:100px;overflow:visible;display:block}.kvfab:focus-visible{outline:3px solid #2dd4bf;outline-offset:3px;border-radius:18px}" +
    ".kvfab .kr-b{animation:krFly 4.6s ease-in-out infinite;transform-origin:60px 80px}" +
    "@keyframes krFly{0%,100%{transform:translateY(0) rotate(-1.5deg)}50%{transform:translateY(-7px) rotate(1.5deg)}}" +
    ".kvfab .kr-pad{animation:krPad 4.6s ease-in-out infinite;transform-origin:60px 141px}" +
    "@keyframes krPad{0%,100%{transform:scale(1);opacity:.85}50%{transform:scale(.8);opacity:.5}}" +
    ".kvfab .kr-core{animation:krCore 2.8s ease-in-out infinite}@keyframes krCore{0%,100%{opacity:1}50%{opacity:.55}}" +
    ".kvfab .kr-ant{animation:krAnt 3.4s ease-in-out infinite}@keyframes krAnt{0%,100%{opacity:1}45%{opacity:.35}}" +
    ".kvfab .kr-al{animation:krArmL 5.2s ease-in-out infinite;transform-origin:34px 86px}@keyframes krArmL{0%,100%{transform:rotate(4deg)}50%{transform:rotate(-8deg)}}" +
    ".kvfab .kr-ar{animation:krArmR 5.2s ease-in-out infinite;transform-origin:86px 86px}@keyframes krArmR{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(10deg)}}" +
    ".kvfab .kr-eye{transition:opacity .25s}.kvfab.blink .kr-eyes{transform:scaleY(.12);transform-origin:60px 46px;transform-box:view-box}.kvfab .kr-eyes{transition:transform .12s}" +
    ".kvfab:hover .kr-b{animation-duration:2.4s}" +
    ".kvdot{position:fixed;z-index:939;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,#e0fffb 0,#5eead4 45%,rgba(45,212,191,0) 72%);box-shadow:0 0 8px 2px rgba(94,234,212,.55);animation:kvDot 1.8s ease-out forwards}" +
    "@keyframes kvDot{0%{opacity:.95;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(var(--dx,0),var(--dy,14px)) scale(.25)}}" +
    "@media (prefers-reduced-motion:reduce){.kvfab,.kvfab *{animation:none!important;transition:none!important}.kvdot{display:none}}" +
    ".kvfab.kv-yuq{bottom:calc(168px + env(safe-area-inset-bottom,0px))}.kvtip.kv-yuq{bottom:calc(198px + env(safe-area-inset-bottom,0px))}html.ka-oyinda .kvfab,html.ka-oyinda .kvtip,html.ka-oyinda .kvdot{display:none!important}" +
    ".kvtip{position:fixed;right:96px;bottom:calc(40px + env(safe-area-inset-bottom,0px));z-index:940;background:#fff;color:#1d2230;font:700 13px/1.3 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:8px 12px;border-radius:14px;box-shadow:0 6px 18px rgba(0,0,0,.25);max-width:220px;transition:opacity .4s}" +
    "@media (max-width:640px){.kvfab{width:58px;height:74px;right:6px}.kvfab svg{width:58px;height:74px}.kvtip{display:none}}" + // telefonda salomlashuv oynasi asosiy tugmalarni yopmasin
    ".kvtip:after{content:'';position:absolute;right:-6px;bottom:12px;border:6px solid transparent;border-right:0;border-left-color:#fff}.kvtip button{border:0;background:none;color:#6b7280;font:600 12px sans-serif;cursor:pointer;padding:2px 0 0;display:block}" +
    ".kvov{position:fixed;inset:0;z-index:3600;background:rgba(10,12,20,.5);display:flex;align-items:flex-end;justify-content:center}" +
    ".kvov .bx{position:relative;width:min(560px,100%);height:min(88vh,780px);background:#f4f2ee;border-radius:22px 22px 0 0;overflow:hidden;box-shadow:0 -10px 40px rgba(0,0,0,.35)}" +
    "@media (min-width:700px){.kvov{align-items:center}.kvov .bx{border-radius:22px}}" +
    ".kvov iframe{width:100%;height:100%;border:0;display:block}.kvov .x{position:absolute;right:10px;top:10px;z-index:2;width:38px;height:38px;border-radius:12px;border:1px solid #e3dfd7;background:#fff;font-size:18px;cursor:pointer}" +
    "@media print{.kvfab,.kvtip,.kvov,.kvdot{display:none!important}}";
  var b = null, stEl = null;
  function css1() { if (!stEl) { stEl = document.createElement("style"); stEl.textContent = css; document.head.appendChild(stEl); } }
  // Suhbat oynasi (sahifa ustida): FAB ham, robot-maskot Kuvi ham shuni ochadi
  function openChat() {
    css1(); if (document.querySelector(".kvov")) return;
    var ov = document.createElement("div"); ov.className = "kvov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Kuvi — AI ustoz");
    // sahifa o'z bilimini bersa (window.KUVI_KONTEKST) — Kuvi shu sahifa mazmuni bo'yicha javob beradi
    try { var kx = typeof window.KUVI_KONTEKST === "function" ? window.KUVI_KONTEKST() : window.KUVI_KONTEKST;
      // sahifa o'zi bermagan bo'lsa — ekranda turgan matn (ka-tushun.js): Kuvi ovozda ham aynan shu darsni tushuntiradi
      if (!kx && window.kaTushun && kaTushun.kontekst) { var kk = kaTushun.kontekst(); if (kk && kk.matn && kk.matn.length > 120) kx = "Ekrandagi mavzu: " + kk.mavzu + "\n" + kk.matn; }
      if (kx) sessionStorage.setItem("ka.kuvi.ctx", JSON.stringify({ p: path, t: String(kx).slice(0, 14000) })); else sessionStorage.removeItem("ka.kuvi.ctx"); } catch (e) {}
    var f = fan(), m = mode(), t = m === "math" ? mt() : "", url = base + "ai-ustoz.html?embed=1&rejim=" + m + (f ? "&fan=" + f : "") + (t ? "&mt=" + t : "") + "&mavzu=" + encodeURIComponent(topic());
    ov.innerHTML = '<div class="bx"><button type="button" class="x" aria-label="Yopish">✕</button><iframe allow="microphone; autoplay" title="Kuvi — AI ustoz"></iframe></div>';
    ov.querySelector("iframe").src = url;
    function close() { ov.remove(); document.removeEventListener("keydown", esc); if (b && document.body.contains(b)) b.focus(); robot("happy", "Yana gaplashamiz! 👋"); }
    function esc(e) { if (e.key === "Escape") close(); }
    ov.querySelector(".x").onclick = close; ov.onclick = function (e) { if (e.target === ov) close(); };
    document.addEventListener("keydown", esc);
    document.body.appendChild(ov);
  }
  window.kaKuviChat = { open: openChat };
  // 🤖 Kuvi robot (firuza tana, qora vizor, kulib turgan ko'zlar, ko'kragida yonib turgan yadro, havoda suzadi)
  var EYE = {
    happy: '<path d="M37 50 Q45 39 53 50"/><path d="M67 50 Q75 39 83 50"/>',
    neutral: '<ellipse cx="45" cy="46" rx="4.6" ry="6.4" class="f"/><ellipse cx="75" cy="46" rx="4.6" ry="6.4" class="f"/>',
    wink: '<ellipse cx="45" cy="46" rx="4.6" ry="6.4" class="f"/><path d="M67 49 Q75 40 83 49"/>',
    wow: '<circle cx="45" cy="46" r="6.5"/><circle cx="75" cy="46" r="6.5"/>',
    sad: '<path d="M37 44 Q45 52 53 44"/><path d="M67 44 Q75 52 83 44"/>',
    love: '<path class="f" d="M45 53 C36 47 37 39 42 39 C44 39 45 41 45 42 C45 41 46 39 48 39 C53 39 54 47 45 53Z"/><path class="f" d="M75 53 C66 47 67 39 72 39 C74 39 75 41 75 42 C75 41 76 39 78 39 C83 39 84 47 75 53Z"/>',
    think: '<path d="M37 47 L53 47"/><ellipse cx="76" cy="44" rx="4.6" ry="6.4" class="f"/>',
    laugh: '<path d="M38 42 L50 47 L38 52"/><path d="M82 42 L70 47 L82 52"/>'
  };
  var MOUTH = { happy: '<path d="M52 59 Q60 66 68 59"/>', laugh: '<path class="f" d="M51 58 Q60 69 69 58Z"/>', sad: '<path d="M53 63 Q60 57 67 63"/>', wow: '<ellipse cx="60" cy="61" rx="3.6" ry="4.4"/>', think: '<path d="M54 61 L66 59"/>' };
  function robotSvg(m) {
    var e = EYE[m] || EYE.happy, mo = MOUTH[m] || MOUTH.happy;
    return '<svg viewBox="0 0 120 150" aria-hidden="true"><defs>' +
      '<linearGradient id="krT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9ff0de"/><stop offset=".45" stop-color="#5cc9b4"/><stop offset="1" stop-color="#2f8f84"/></linearGradient>' +
      '<linearGradient id="krV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22313d"/><stop offset="1" stop-color="#05090d"/></linearGradient>' +
      '<radialGradient id="krC"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#a5f3fc"/><stop offset=".7" stop-color="#22d3ee" stop-opacity=".7"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="krP"><stop offset="0" stop-color="#a5f3fc" stop-opacity=".9"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>' +
      '<filter id="krG" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
      '<ellipse class="kr-pad" cx="60" cy="141" rx="30" ry="6" fill="url(#krP)"/>' +
      '<g class="kr-b">' +
      // antennalar
      '<g stroke="#2f8f84" stroke-width="2.2" stroke-linecap="round"><path d="M44 18 L40 5"/><path d="M76 18 L80 5"/></g>' +
      '<g class="kr-ant" fill="#fde68a" filter="url(#krG)"><circle cx="40" cy="5" r="3"/><circle cx="80" cy="5" r="3"/></g>' +
      // qo'llar
      '<g class="kr-al"><path d="M35 84 Q22 92 21 106" stroke="url(#krT)" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="21" cy="108" r="5.5" fill="#3da597"/></g>' +
      '<g class="kr-ar"><path d="M85 84 Q98 92 99 106" stroke="url(#krT)" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="99" cy="108" r="5.5" fill="#3da597"/></g>' +
      // tana (pastga torayib, oyoqsiz — havoda suzadi)
      '<path d="M36 80 Q36 72 46 72 L74 72 Q84 72 84 80 L82 108 Q80 126 60 128 Q40 126 38 108 Z" fill="url(#krT)"/>' +
      '<path d="M40 112 Q60 120 80 112" stroke="#2a7d73" stroke-width="2" fill="none" opacity=".6"/>' +
      '<circle class="kr-core" cx="60" cy="94" r="13" fill="url(#krC)"/><circle cx="60" cy="94" r="6.5" fill="#ecfeff" stroke="#67e8f9" stroke-width="1.6"/>' +
      // bo'yin + bosh
      '<rect x="52" y="64" width="16" height="10" rx="4" fill="#2f8f84"/>' +
      '<circle cx="15" cy="44" r="10" fill="#3da597"/><circle cx="15" cy="44" r="5.5" fill="#9ff0de"/>' +
      '<circle cx="105" cy="44" r="10" fill="#3da597"/><circle cx="105" cy="44" r="5.5" fill="#9ff0de"/>' +
      '<rect x="19" y="14" width="82" height="60" rx="28" fill="url(#krT)"/>' +
      '<rect x="27" y="23" width="66" height="44" rx="20" fill="url(#krV)"/>' +
      '<path d="M33 31 Q40 25 54 26" stroke="#ffffff" stroke-opacity=".28" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<g class="kr-eyes" stroke="#5eead4" stroke-width="3.6" stroke-linecap="round" fill="none" filter="url(#krG)">' + e + mo + '</g>' +
      '</g></svg>';
  }
  var mood = "happy";
  function paint(m) { if (!b) return; mood = m || mood; b.innerHTML = robotSvg(mood); var f = b.querySelectorAll(".f"); for (var i = 0; i < f.length; i++) f[i].setAttribute("fill", "#5eead4"); }
  // sekin suzib yurish: o'ng pastki burchak atrofida kichik maydonda, ortidan yorug' iz qoldiradi
  var RM = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  var pos = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, last = 0, rafId = 0, cur = { x: 0, y: 0 };
  function wander() {
    if (RM || !b) return;
    var w = Math.min(window.innerWidth * 0.35, 150);
    aim.x = -Math.round(Math.random() * w); aim.y = -Math.round(Math.random() * 70);
    if (Math.random() < .3) { aim.x = 0; aim.y = 0; } // ba'zan joyiga qaytadi
    b.style.transform = "translate(" + aim.x + "px," + aim.y + "px)";
  }
  function trail(t) {
    rafId = requestAnimationFrame(trail);
    if (!b || document.hidden || window.innerWidth < 640 || /ka-oyinda|kv-oyinda|ka-sust/.test(document.documentElement.className) || !document.body.contains(b)) return; // telefonda va o'yin paytida iz qoldirmaydi
    var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .9;
    var moved = Math.abs(x - cur.x) + Math.abs(y - cur.y); cur.x = x; cur.y = y;
    if (t - last < (moved > .3 ? 90 : 520)) return; last = t;
    var d = document.createElement("i"); d.className = "kvdot";
    d.style.left = (x + (Math.random() * 30 - 15)) + "px"; d.style.top = (y + Math.random() * 6) + "px";
    d.style.setProperty("--dx", (Math.random() * 16 - 8) + "px"); d.style.setProperty("--dy", (10 + Math.random() * 18) + "px");
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1900);
  }
  function blink() { if (b) { b.classList.add("blink"); setTimeout(function () { if (b) b.classList.remove("blink"); }, 140); } setTimeout(blink, 2800 + Math.random() * 3500); }
  var FM = { happy: "happy", love: "love", think: "think", strict: "think", jealous: "sad", sad: "sad", wow: "wow", laugh: "laugh", cry: "sad", shy: "love", wink: "wink" };

  // robot-maskot (ka-effektlar.js) bor bo'lsa — uning LED-yuzi suhbatdagi kayfiyatga qarab o'zgaradi
  function hasRobot() { return !!document.querySelector(".ka-kuvi"); }
  function robot(emo, text) { try { if (hasRobot() && window.kaKuvi && kaKuvi.react) kaKuvi.react(emo, text); } catch (e) {} }
  var EMO = { happy: "happy", love: "love", think: "thinking", strict: "angry", jealous: "angry", sad: "sad", wow: "surprised", laugh: "celebrate", cry: "sad", shy: "love", wink: "wink" };
  window.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || !e.data.kuviMood) return;
    var TX = { happy: "Zo'r! 😄", love: "💖 Barakalla!", think: "Hmm… 🤔", strict: "Diqqat bilan! 🤨", jealous: "Rashkim keldi! 🔥", sad: "Xafa bo'lmang 🥺", wow: "Voy! 😮", laugh: "Ha-ha-ha! 😂", cry: "Uhu-uhu 😭", shy: "Uyalib ketdim ☺️", wink: "😉" };
    var m = EMO[e.data.kuviMood]; if (m) robot(m, TX[e.data.kuviMood] || "");
    if (b && FM[e.data.kuviMood]) { paint(FM[e.data.kuviMood]); clearTimeout(window.__kvMoodT); window.__kvMoodT = setTimeout(function () { paint("happy"); }, 6000); }
  });
  function boot() {
    css1();
    if (hasRobot()) return; // robot-maskot o'zi suhbatni ochadi
    b = document.createElement("button"); b.type = "button"; b.className = "kvfab"; b.setAttribute("aria-label", "Kuvi — ovozli AI ustoz bilan gaplashish");
    b.title = "Kuvi — ovozli AI ustoz";
    paint("happy"); document.body.appendChild(b);
    var yuq = document.querySelector(".ka-fab") ? " kv-yuq" : ""; b.className += yuq; // «Grafik / Mavzular» tugmalari bor sahifada — ularning ustida turadi
    setTimeout(blink, 2500);
    if (!RM) { rafId = requestAnimationFrame(trail); setTimeout(wander, 3000); setInterval(function () { if (!document.hidden) wander(); }, 7000); }
    var day = new Date().toISOString().slice(0, 10), seen = ""; try { seen = localStorage.getItem("ka.kuvi.fab.tip") || ""; } catch (e) {}
    if (seen !== day) {
      var tip = document.createElement("div"); tip.className = "kvtip" + yuq; tip.innerHTML = "Salom! Men Kuvi 🙂 Savol bormi? Bosing — gaplashamiz!<button type=\"button\">Bugun yashirish</button>";
      document.body.appendChild(tip);
      tip.querySelector("button").onclick = function () { try { localStorage.setItem("ka.kuvi.fab.off", day); } catch (e) {} tip.remove(); b.remove(); cancelAnimationFrame(rafId); };
      setTimeout(function () { tip.style.opacity = "0"; setTimeout(function () { tip.remove(); }, 500); }, 7000);
      try { localStorage.setItem("ka.kuvi.fab.tip", day); } catch (e) {}
    }
    b.onclick = openChat;
    setInterval(function () { if (document.body.contains(b) && !document.hidden && /happy|neutral|wink/.test(mood)) paint(pick3()); }, 12000);
    function pick3() { var a = ["happy", "neutral", "happy", "wink"]; return a[Math.floor(Math.random() * a.length)]; }
  }
  function go() { setTimeout(boot, 800); }
  if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
})();
