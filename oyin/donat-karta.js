/*!
 * Kuvonch Academy — 💳 karta orqali qo'llab-quvvatlash (donat-karta.js)
 *  Kartalar bitta joyda: donat.html, bosh sahifa, matematika.html va sahifa pastidagi "Buy me a coffee" bandi shu ro'yxatni ko'rsatadi.
 *  Ulash:  <div data-donat-karta></div>          — to'liq qism: summa, kartalar, chek haqida eslatma, reytingga havola
 *          <div data-donat-karta="kartalar"></div> — faqat kartalar (donat.html)
 *          <div data-donat-karta="ixcham"></div>   — ixcham qator (homiylar.js bandi)
 *          <script src="donat-karta.js" defer></script>
 *
 * ============================================================
 *  KARTALARINGIZNI SHU YERGA YOZING.
 *  Har bir karta: tur (humo / uzcard / visa / master / other),
 *  nom (bank yoki tizim nomi), raqam, egasi, izoh (ixtiyoriy).
 *  Raqam bo'sh ("") bo'lsa, o'sha karta ko'rinmaydi.
 * ============================================================
 */
window.KARTALAR = window.KARTALAR || [
  { tur: "humo",   nom: "Humo",          raqam: "9860 1701 0129 0824", egasi: "Mashrapov Quvonchbek", izoh: "O'zbekiston ichida" },
  { tur: "uzcard", nom: "Uzcard",        raqam: "",                    egasi: "Mashrapov Quvonchbek", izoh: "" },
  { tur: "visa",   nom: "Visa",          raqam: "4916 9909 0854 3579", egasi: "Mashrapov Quvonchbek", izoh: "Xalqaro o'tkazmalar uchun" },
  { tur: "master", nom: "Mastercard",    raqam: "",                    egasi: "Mashrapov Quvonchbek", izoh: "" },
  { tur: "other",  nom: "Payme / Click", raqam: "",                    egasi: "",                     izoh: "Telefon raqami yoki havola" }
];
/* ============================================================ */

(function () {
  "use strict";
  if (window.kaDonatKarta) { window.kaDonatKarta.chiz(); return; }
  var D = document;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function bor() { return (window.KARTALAR || []).filter(function (k) { return k && k.raqam && String(k.raqam).trim(); }); }

  // Ranglar kartaning o'zida; atrofdagi matn sahifa rangini oladi — och va to'q mavzuda ham o'qiladi
  var css = [
    ".dk{margin:16px 0 0;text-align:left}",
    ".dk h3{margin:0 0 4px;font-size:20px;color:inherit}",
    ".dk-sub{margin:0 0 12px;font-size:14px;opacity:.78}",
    ".dk-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(290px,100%),1fr));gap:14px}",
    ".dk-k{position:relative;border-radius:20px;padding:20px 22px;color:#fff;box-shadow:0 12px 30px rgba(0,0,0,.35);min-height:172px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;text-align:left}",
    ".dk-k::after{content:'';position:absolute;right:-40px;top:-40px;width:160px;height:160px;border-radius:50%;background:rgba(255,255,255,.08);pointer-events:none}",
    ".dk-top{display:flex;justify-content:space-between;align-items:center;font-size:14px;opacity:.92}",
    ".dk-chip{width:40px;height:29px;border-radius:6px;background:linear-gradient(135deg,#f5d77a,#c9a227)}",
    ".dk-num{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:1.35rem;letter-spacing:2px;margin:18px 0 12px;word-break:break-all}",
    ".dk-bot{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;font-size:.85rem;letter-spacing:.5px}",
    ".dk-bot small{display:block;opacity:.75;font-size:.72rem;letter-spacing:1px;text-transform:uppercase}",
    ".dk-bot small.dk-iz{text-transform:none;letter-spacing:.3px;margin-top:4px}",
    ".dk-copy{position:relative;z-index:1;background:rgba(255,255,255,.18);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:10px;padding:9px 12px;cursor:pointer;font:600 13px/1 system-ui,sans-serif;white-space:nowrap}",
    ".dk-copy:hover{background:rgba(255,255,255,.3)}",
    ".dk-copy:focus-visible{outline:3px solid #ffd479;outline-offset:2px}",
    ".dk-humo{background:linear-gradient(135deg,#1d3b6e,#0f6b5c)}.dk-uzcard{background:linear-gradient(135deg,#1f2a6b,#5b2ea6)}.dk-visa{background:linear-gradient(135deg,#0b3d91,#1a5fb4)}.dk-master{background:linear-gradient(135deg,#7a1f1f,#d4731b)}.dk-other{background:linear-gradient(135deg,#2a2f3a,#3d4656)}",
    ".dk-note{margin:12px 0 0;font-size:14px;opacity:.85}",
    ".dk-note a,.dk-sub a{font-weight:700;color:inherit;text-decoration:underline;text-underline-offset:3px}",
    ".dk-empty{border:1px dashed rgba(127,160,220,.6);border-radius:16px;padding:18px;text-align:center;opacity:.8}",
    // ixcham: band ichida
    ".dk-ix{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}",
    ".dk-ix button{display:inline-block;text-align:left;max-width:100%;background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:7px 12px;cursor:pointer;font:600 13px/1.2 system-ui,sans-serif}",
    ".dk-ix button:hover{background:rgba(255,255,255,.22)}",
    ".dk-ix .dk-r{display:inline;white-space:nowrap;margin:0 4px;font:700 13px/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:1px}",
    ".dk-ix .dk-n{opacity:.8;font-size:12px}",
    "@media(max-width:420px){.dk-num{font-size:1.05rem;letter-spacing:1px}.dk-k{padding:18px 16px}}"
  ].join("");

  function kartaHTML(k, i) {
    var t = /^(humo|uzcard|visa|master|other)$/.test(k.tur) ? k.tur : "other";
    return '<div class="dk-k dk-' + t + '"><div class="dk-top"><span>💳 ' + esc(k.nom || "Karta") + '</span><span class="dk-chip" aria-hidden="true"></span></div>' +
      '<div class="dk-num">' + esc(k.raqam) + '</div>' +
      '<div class="dk-bot"><div><small>Egasi</small>' + esc(k.egasi || "") + (k.izoh ? '<small class="dk-iz">' + esc(k.izoh) + "</small>" : "") + "</div>" +
      '<button type="button" class="dk-copy" data-dk="' + i + '" aria-label="' + esc((k.nom || "Karta") + " raqamidan nusxa olish") + '">Nusxa olish</button></div></div>';
  }
  function kartalar() {
    var L = window.KARTALAR || [], h = "";
    for (var i = 0; i < L.length; i++) if (L[i] && L[i].raqam && String(L[i].raqam).trim()) h += kartaHTML(L[i], i);
    return h ? '<div class="dk-grid">' + h + "</div>" : '<div class="dk-empty">Karta ma\'lumotlari hali kiritilmagan.</div>';
  }
  function tola(el) {
    var donatda = /donat\.html$/.test(location.pathname) || el.getAttribute("data-reyting") === "yoq";
    return '<h3>💳 Karta orqali qo\'llab-quvvatlash</h3>' +
      '<p class="dk-sub">Istalgan summa: 10 000 so\'m (bir kofe) · 50 000 so\'m (bir hafta) · 150 000 so\'m (bir oy server). «Nusxa olish» ni bosing.</p>' +
      kartalar() +
      '<p class="dk-note">O\'tkazma qildingizmi? Chekni Telegram\'da <a href="https://t.me/miir1999" target="_blank" rel="noopener noreferrer">@miir1999</a> ga yuboring — ismingiz (xohlasangiz) Homiylar reytingiga qo\'shiladi.' +
      (donatda ? "" : ' <a href="donat.html#homiylar-h">🏆 Homiylar reytingi →</a>') + "</p>";
  }
  function ixcham() {
    var L = window.KARTALAR || [], h = "";
    for (var i = 0; i < L.length; i++) {
      var k = L[i]; if (!k || !k.raqam || !String(k.raqam).trim()) continue;
      h += '<button type="button" data-dk="' + i + '" aria-label="' + esc((k.nom || "Karta") + " raqamidan nusxa olish") + '">💳 ' + esc(k.nom || "Karta") + ' <span class="dk-r">' + esc(k.raqam) + '</span> <span class="dk-n">nusxa</span></button>';
    }
    return h ? '<div class="dk-ix">' + h + "</div>" : "";
  }

  function nusxa(btn) {
    var k = (window.KARTALAR || [])[+btn.getAttribute("data-dk")]; if (!k) return;
    var t = String(k.raqam).replace(/\s+/g, ""), lbl = btn.innerHTML, ok = function () {
      if (btn.classList.contains("dk-copy")) btn.textContent = "✓ Nusxalandi"; else btn.innerHTML = "✓ " + esc(k.nom || "Karta") + " raqami nusxalandi";
      setTimeout(function () { btn.innerHTML = lbl; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { eski(t, ok); }); else eski(t, ok);
  }
  function eski(t, ok) {
    var ta = D.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    D.body.appendChild(ta); ta.select();
    try { D.execCommand("copy"); ok(); } catch (e) {}
    D.body.removeChild(ta);
  }

  function chiz() {
    if (!D.getElementById("dk-css")) { var s = D.createElement("style"); s.id = "dk-css"; s.textContent = css; D.head.appendChild(s); }
    Array.prototype.forEach.call(D.querySelectorAll("[data-donat-karta]:not([data-dk-tayyor])"), function (el) {
      var tur = el.getAttribute("data-donat-karta");
      el.setAttribute("data-dk-tayyor", "");
      if (tur === "ixcham") el.innerHTML = ixcham();
      else if (tur === "kartalar") { el.classList.add("dk"); el.innerHTML = kartalar(); }
      else { el.classList.add("dk"); el.innerHTML = tola(el); }
    });
  }
  D.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-dk]");
    if (b && b.closest("[data-donat-karta]")) nusxa(b);
  });
  window.kaDonatKarta = { chiz: chiz, bor: bor };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", chiz); else chiz();
})();
