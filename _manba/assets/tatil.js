/* O'quvchilar sahifasi: ta'til kartochkasi — bugungi sanaga qarab holat va kunlar soni (Toshkent vaqti). */
(function () {
  "use strict";
  function kun(s) { var p = s.split("-"); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  var t = new Date(Date.now() + 5 * 3600 * 1000), bugun = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()), D = 86400000;
  [].forEach.call(document.querySelectorAll("[data-tatil]"), function (c) {
    var b = kun(c.getAttribute("data-bosh")), o = kun(c.getAttribute("data-oxir")), d = kun(c.getAttribute("data-darslar"));
    var k = c.querySelector("[data-kun]"), m = c.querySelector("[data-mat]"), h = c.querySelector("[data-holat]");
    if (bugun < b) { k.textContent = Math.round((b - bugun) / D); m.textContent = "kundan keyin ta’til"; h.className = "tt-c kut"; }
    else if (bugun <= o) { var q = Math.round((d - bugun) / D); k.textContent = q; m.textContent = q === 1 ? "ertaga darslar" : "kundan keyin darslar"; h.className = "tt-c hozir"; c.classList.add("hozir"); }
    else if (bugun - o < 14 * D) { k.textContent = "✓"; m.textContent = "ta’til tugadi"; h.className = "tt-c tugadi"; }
    else { c.hidden = true; }
  });
})();
