/*! Kuvonch Academy — «Boshqa fanlar» to'liq oynasi (ka-fanlar-oyna.js)
 *  [data-fanlar-oyna] bosilganda butun ekranli oyna ochiladi: barcha fanlar → fan.html?f=<kalit>.
 *  Ro'yxat ka-fanlar-royxat.js dan olinadi (bo'lmasa o'zi yuklaydi). Esc yoki fonga bosish — yopadi. ES5. */
(function () {
  "use strict";
  var D = document, box = null;
  var BASE = ((D.currentScript && D.currentScript.src) || "").replace(/[^/?#]*([?#].*)?$/, "");
  var CSS = ".kfo{position:fixed;inset:0;z-index:9000;display:none;background:rgba(5,9,22,.78);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);overflow:auto;padding:24px 16px 40px}" +
    ".kfo.on{display:block;animation:kfoIn .25s ease}@keyframes kfoIn{from{opacity:0}to{opacity:1}}" +
    ".kfo-in{max-width:1100px;margin:0 auto}" +
    ".kfo-top{display:flex;align-items:center;gap:12px;margin-bottom:6px}.kfo-top h2{margin:0;flex:1;font:800 clamp(22px,4vw,32px)/1.15 var(--display,system-ui);color:#fff;letter-spacing:-.02em}" +
    ".kfo-x{width:46px;height:46px;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font-size:22px;cursor:pointer}" +
    ".kfo-sub{color:#b9c3e6;margin:0 0 18px;font-size:15px}" +
    ".kfo-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}@media(max-width:420px){.kfo-g{grid-template-columns:1fr 1fr}.kfo-g a{padding:14px 12px}.kfo-g a span{display:none}}" +
    ".kfo-g a{position:relative;overflow:hidden;display:flex;flex-direction:column;gap:4px;padding:18px 16px;border-radius:18px;text-decoration:none;color:#fff;background:linear-gradient(160deg,rgba(255,255,255,.07),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.12);transition:transform .2s,border-color .2s,box-shadow .2s}" +
    ".kfo-g a:hover,.kfo-g a:focus-visible{transform:translateY(-4px);border-color:var(--c,#35f0c4);box-shadow:0 18px 40px -18px var(--c,#35f0c4)}" +
    ".kfo-g a i{font-style:normal;font-size:34px;line-height:1}.kfo-g a b{font-size:17px}.kfo-g a span{font-size:12.5px;color:#aab6dc}" +
    ".kfo-g a.all{background:linear-gradient(135deg,rgba(53,240,196,.22),rgba(162,123,255,.22))}" +
    "body.kfo-lock{overflow:hidden}";
  var COL = { bl: "#7c9bff", rs: "#35f0c4", gd: "#ffc23d", pr: "#a27bff", rd: "#ff5e8e" };
  function ready(fn) { if (window.KA_FANLAR) return fn(); var s = D.createElement("script"); s.src = BASE + "ka-fanlar-royxat.js?v=20261224d"; s.onload = fn; D.head.appendChild(s); }
  function build() {
    var st = D.createElement("style"); st.textContent = CSS; D.head.appendChild(st);
    box = D.createElement("div"); box.className = "kfo"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Boshqa fanlar");
    var L = window.KA_FANLAR.L;
    box.innerHTML = '<div class="kfo-in"><div class="kfo-top"><h2>📚 Boshqa fanlar</h2><button class="kfo-x" type="button" aria-label="Yopish">✕</button></div>' +
      '<p class="kfo-sub">' + L.length + ' ta fan · 1–11-sinf darsliklari · har bir mavzuda dars, konspekt, mashq, test va sertifikat</p><div class="kfo-g">' +
      L.map(function (s) { return '<a href="' + BASE + 'fan.html?f=' + s.k + '" style="--c:' + (COL[s.c] || "#35f0c4") + '"><i>' + s.i + '</i><b>' + s.nom + '</b><span>Darslar, konspekt, test va sertifikat</span></a>'; }).join("") +
      '<a href="' + BASE + 'ha-yoq.html" style="--c:#5b3fd6"><i>🤔</i><b>Ha yoki Yo‘q</b><span>Gapiradigan AI bilan 3 rejimli o‘yin</span></a>' +
      '<a href="' + BASE + 'umumiy-bilim.html" style="--c:#2f7bf6"><i>🌐</i><b>Umumiy bilimlar</b><span>237 davlat bayroq va puli, tillar, olimlar, kompaniyalar</span></a>' +
      '<a href="' + BASE + 'daraja-daraxti.html" style="--c:#2f9e44"><i>🌳</i><b>Daraja daraxti</b><span>26 fan · noldan darajani aniqlash va sertifikat</span></a>' +
      '<a href="' + BASE + 'claude-academy.html" style="--c:#e4002b"><i>🎖</i><b>Claude Academy</b><span>AI kurslari o‘zbekcha konspekti</span></a>' +
      '<a class="all" href="' + BASE + 'fan.html"><i>🗂️</i><b>Barcha fanlar</b><span>Matematika va tillar bilan birga</span></a></div></div>';
    D.body.appendChild(box);
    box.addEventListener("click", function (e) { if (e.target === box || e.target.closest(".kfo-x")) close(); });
    D.addEventListener("keydown", function (e) { if (e.key === "Escape" && box.classList.contains("on")) close(); });
  }
  function open() { ready(function () { if (!box) build(); box.classList.add("on"); D.body.classList.add("kfo-lock"); var a = box.querySelector(".kfo-g a"); if (a) a.focus({ preventScroll: true }); }); }
  function close() { box.classList.remove("on"); D.body.classList.remove("kfo-lock"); }
  D.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-fanlar-oyna]"); if (!t) return;
    e.preventDefault(); open();
  });
  window.kaFanlarOyna = { open: open };
})();
