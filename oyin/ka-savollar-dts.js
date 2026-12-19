/*! Kuvonch Academy — DTS / Milliy sertifikat bo'shliqlari uchun qo'shimcha savollar (2026-12-17).
 *  t70 «Aniqmas integral asoslari» ga: aniq integral, Nyuton–Leybnits formulasi, egri chiziqli trapetsiya yuzasi.
 *  t94 «To'plamlar nazariyasi asoslari» ga: mulohazalar — inkor, konyunksiya, dizyunksiya, implikatsiya, ekvivalensiya, kvantorlar.
 *  t10 chiziqli tenglama/tengsizlik, t62 kasr va standart shakl, t63 diskriminant, t64 irratsional tengsizlik, t65 murakkab/teskari funksiya, t100 doiraviy/ustunli diagramma.
 *  Asl generatorlar saqlanadi (kaSavol.fn), yangi savollar ular bilan aralashib chiqadi. ka-savollar*.js dan keyin ulanadi. ES5.
 */
(function () {
  "use strict";
  var S = window.kaSavol; if (!S || !S.fn) return;
  function R(a, b) { return a + Math.floor(Math.random() * (b + 1 - a)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function uniq(a, ans) { var o = [], s = {}; s[ans] = 1; a.forEach(function (x) { x = String(x); if (!s[x]) { s[x] = 1; o.push(x); } }); return o; }
  function num(q, ans, w, steps) { ans = String(ans); return { q: q, a: ans, hint: "son", w: uniq(w, ans), steps: steps }; }

  /* ---------- aniq integral ---------- */
  function aniq(L) {
    var k = pick(L === 1 ? [0, 1, 6] : L === 2 ? [1, 2, 3, 6, 7] : [2, 3, 4, 5, 7]);
    if (k === 0) { var c = R(2, 9), a = R(0, 3), b = a + R(1, 5);
      return num("∫ₐᵇ " + c + " dx ni hisoblang, bu yerda a = " + a + ", b = " + b + ".", c * (b - a), [c * b, c * (b + a), b - a, c * (b - a) + c],
        ["∫ₐᵇ k dx = k·(b − a)", "= " + c + "·(" + b + " − " + a + ") = " + c * (b - a)]); }
    if (k === 1) { var b1 = 2 * R(1, 5);
      return num("∫₀^" + b1 + " x dx ni hisoblang.", b1 * b1 / 2, [b1 * b1, b1, b1 * b1 / 4, b1 * b1 / 2 + 1],
        ["Boshlang'ich funksiya: F(x) = x²/2", "F(" + b1 + ") − F(0) = " + (b1 * b1) + "/2 − 0 = " + b1 * b1 / 2]); }
    if (k === 2) { var b2 = 3 * R(1, 3);
      return num("∫₀^" + b2 + " x² dx ni hisoblang.", b2 * b2 * b2 / 3, [b2 * b2 * b2, b2 * b2, b2 * b2 * b2 / 2, b2 * b2 * b2 / 3 + 3],
        ["Boshlang'ich funksiya: F(x) = x³/3", "F(" + b2 + ") − F(0) = " + (b2 * b2 * b2) + "/3 = " + b2 * b2 * b2 / 3]); }
    if (k === 3) { var a3 = R(1, 4), b3 = a3 + R(1, 4);
      return num("∫ₐᵇ 2x dx ni hisoblang, bu yerda a = " + a3 + ", b = " + b3 + ".", b3 * b3 - a3 * a3, [b3 * b3 + a3 * a3, 2 * (b3 - a3), b3 * b3, (b3 - a3) * (b3 - a3)],
        ["F(x) = x²", "F(b) − F(a) = " + b3 * b3 + " − " + a3 * a3 + " = " + (b3 * b3 - a3 * a3)]); }
    if (k === 4) { var f = pick([["∫₀^π sin x dx", "2", ["0", "1", "−2", "π"], "F(x) = −cos x;  −cos π + cos 0 = 1 + 1 = 2"],
        ["∫₀^(π/2) cos x dx", "1", ["0", "2", "−1", "π/2"], "F(x) = sin x;  sin(π/2) − sin 0 = 1"],
        ["∫₁^e (1/x) dx", "1", ["e", "0", "e − 1", "2"], "F(x) = ln x;  ln e − ln 1 = 1 − 0 = 1"],
        ["∫₀¹ eˣ dx", "e − 1", ["e", "1", "e + 1", "0"], "F(x) = eˣ;  e¹ − e⁰ = e − 1"]]);
      return { q: f[0] + " ni hisoblang.", a: f[1], hint: "ifoda", type: "text", w: f[2], steps: ["Nyuton–Leybnits: ∫ₐᵇ f(x) dx = F(b) − F(a)", f[3]] }; }
    if (k === 5) { var b5 = 3 * R(1, 2);
      return num("y = x² parabola, Ox o'qi va x = " + b5 + " to'g'ri chiziq bilan chegaralangan shakl yuzasini toping.", b5 * b5 * b5 / 3, [b5 * b5 * b5, b5 * b5, b5 * b5 * b5 / 2, b5 * b5 * b5 / 6],
        ["S = ∫₀^" + b5 + " x² dx", "= " + b5 + "³/3 = " + b5 * b5 * b5 / 3]); }
    if (k === 6) return pick([
      { q: "Nyuton–Leybnits formulasi qaysi?", a: "∫ₐᵇ f(x) dx = F(b) − F(a)", type: "text", w: ["∫ₐᵇ f(x) dx = F(a) − F(b)", "∫ₐᵇ f(x) dx = F(b) + F(a)", "∫ₐᵇ f(x) dx = f(b) − f(a)"], steps: ["F — f ning boshlang'ich funksiyasi; yuqori chegaradagi qiymatdan quyi chegaradagisi ayriladi."] },
      { q: "∫ₐᵃ f(x) dx (chegaralari bir xil) nimaga teng?", a: "0", type: "text", w: ["f(a)", "F(a)", "1"], steps: ["F(a) − F(a) = 0"] },
      { q: "∫ᵇₐ f(x) dx ni ∫ₐᵇ f(x) dx orqali ifodalang (chegaralar almashtirilgan).", a: "−∫ₐᵇ f(x) dx", type: "text", w: ["∫ₐᵇ f(x) dx", "2∫ₐᵇ f(x) dx", "0"], steps: ["F(a) − F(b) = −(F(b) − F(a))"] }]);
    var a7 = R(1, 3), b7 = a7 + R(1, 3), c7 = R(1, 4);
    return num("∫ₐᵇ (2x + " + c7 + ") dx ni hisoblang, bu yerda a = " + a7 + ", b = " + b7 + ".", (b7 * b7 - a7 * a7) + c7 * (b7 - a7), [b7 * b7 - a7 * a7, (b7 * b7 - a7 * a7) + c7 * b7, 2 * (b7 - a7) + c7, (b7 * b7 + a7 * a7) + c7 * (b7 - a7)],
      ["F(x) = x² + " + c7 + "x", "F(" + b7 + ") − F(" + a7 + ") = " + (b7 * b7 + c7 * b7) + " − " + (a7 * a7 + c7 * a7) + " = " + ((b7 * b7 - a7 * a7) + c7 * (b7 - a7))]);
  }

  /* ---------- mulohazalar (matematik mantiq) ---------- */
  var RY = ["rost", "yolg'on"];
  function ry(v) { return v ? "rost" : "yolg'on"; }
  function tf(q, v, steps) { return { q: q, a: ry(v), type: "text", w: [ry(!v)], steps: steps }; }
  var FAKT = [["7 — tub son", true], ["9 — tub son", false], ["12 — juft son", true], ["15 — juft son", false], ["3 > 5", false], ["2² = 4", true],
    ["√16 = 4", true], ["10 soni 3 ga bo'linadi", false], ["Kvadratning barcha tomonlari teng", true], ["Uchburchak burchaklari yig'indisi 200°", false]];
  var AMAL = [
    ["A ∧ B (A va B)", function (a, b) { return a && b; }, "Konyunksiya faqat ikkalasi rost bo'lganda rost."],
    ["A ∨ B (A yoki B)", function (a, b) { return a || b; }, "Dizyunksiya kamida bittasi rost bo'lsa rost."],
    ["A → B (agar A bo'lsa, u holda B)", function (a, b) { return !a || b; }, "Implikatsiya faqat A rost, B yolg'on bo'lganda yolg'on."],
    ["A ↔ B (A faqat va faqat B bo'lganda)", function (a, b) { return a === b; }, "Ekvivalensiya A va B qiymatlari bir xil bo'lsa rost."]];
  function mantiq(L) {
    var k = pick(L === 1 ? [0, 1, 5] : L === 2 ? [1, 2, 3, 5] : [2, 3, 4, 5, 6]);
    if (k === 0) { var f0 = pick(FAKT);
      return tf("«" + f0[0] + "» mulohazasining inkori (¬A) rostmi yoki yolg'on?", !f0[1], ["A: «" + f0[0] + "» — " + ry(f0[1]), "Inkor qiymatni teskarisiga o'zgartiradi: ¬A — " + ry(!f0[1])]); }
    if (k === 1) { var a1 = Math.random() < .5, b1 = Math.random() < .5, m1 = pick(AMAL);
      return tf("A — " + ry(a1) + ", B — " + ry(b1) + ". " + m1[0] + " mulohazasi qanday qiymatga ega?", m1[1](a1, b1), [m1[2], "Javob: " + ry(m1[1](a1, b1))]); }
    if (k === 2) { var p = FAKT.slice().sort(function () { return Math.random() - .5; }), A = p[0], B = p[1], m2 = pick(AMAL);
      return tf("A: «" + A[0] + "», B: «" + B[0] + "». " + m2[0] + " rostmi yoki yolg'on?", m2[1](A[1], B[1]), ["A — " + ry(A[1]) + ", B — " + ry(B[1]), m2[2], "Javob: " + ry(m2[1](A[1], B[1]))]); }
    if (k === 3) { var a3 = Math.random() < .5, b3 = Math.random() < .5;
      return tf("A — " + ry(a3) + ", B — " + ry(b3) + ". ¬(A ∧ B) qanday qiymatga ega?", !(a3 && b3), ["Avval A ∧ B = " + ry(a3 && b3), "Keyin inkor: " + ry(!(a3 && b3))]); }
    if (k === 4) { var n = pick([2, 3]); var cnt = Math.pow(2, n);
      return num(n + " ta mulohazadan (A, B" + (n === 3 ? ", C" : "") + ") tuzilgan murakkab mulohazaning rostlik jadvalida nechta qator bo'ladi?", cnt, [n * 2, n, cnt * 2, n * n + 1], ["Har bir mulohaza 2 qiymat oladi: 2^" + n + " = " + cnt]); }
    if (k === 5) return pick([
      { q: "Quyidagilardan qaysi biri mulohaza EMAS?", a: "Bugun havo qanday?", type: "text", w: ["5 > 3", "2 + 2 = 5", "Toshkent — O'zbekiston poytaxti"], steps: ["Mulohaza — rost yoki yolg'onligini aytish mumkin bo'lgan darak gap. Savol gap mulohaza emas."] },
      { q: "A → B implikatsiya qachon yolg'on bo'ladi?", a: "A rost, B yolg'on bo'lganda", type: "text", w: ["A yolg'on, B rost bo'lganda", "ikkalasi yolg'on bo'lganda", "ikkalasi rost bo'lganda"], steps: ["Rost asosdan yolg'on xulosa chiqmaydi — faqat shu holda implikatsiya yolg'on."] },
      { q: "¬(A ∧ B) qaysi ifodaga teng (De Morgan qonuni)?", a: "¬A ∨ ¬B", type: "text", w: ["¬A ∧ ¬B", "A ∨ B", "¬A ∧ B"], steps: ["¬(A ∧ B) = ¬A ∨ ¬B;  ¬(A ∨ B) = ¬A ∧ ¬B"] },
      { q: "«∀x» belgisi qanday o'qiladi?", a: "«barcha x uchun»", type: "text", w: ["«shunday x mavjudki»", "«x ga teng emas»", "«x ga tegishli»"], steps: ["∀ — umumiylik kvantori, ∃ — mavjudlik kvantori."] }]);
    return pick([
      tf("«Barcha tub sonlar toq» mulohazasi rostmi?", false, ["2 — tub va juft son, shuning uchun mulohaza yolg'on (bitta qarshi misol yetarli)."]),
      tf("«Shunday natural son mavjudki, x² = 49» mulohazasi rostmi?", true, ["x = 7 da 7² = 49 — demak rost."]),
      tf("«Har qanday x haqiqiy son uchun x² ≥ 0» mulohazasi rostmi?", true, ["Kvadrat hech qachon manfiy bo'lmaydi — rost."]),
      tf("«Shunday haqiqiy x mavjudki, x² = −1» mulohazasi rostmi?", false, ["Haqiqiy sonning kvadrati manfiy bo'lmaydi — yolg'on."])]);
  }

  // 2026-12-20: aniq nomlar faqat o'zbekchada — asl nom ka-til.js tarjima kaliti, o'zgartirilmaydi
  var NOM = (function () { try { var q = /[?&]til=(uz|ru|en|kk|ky)\b/.exec(location.search); return ((q && q[1]) || localStorage.getItem("ka.til") || "uz") === "uz"; } catch (e) { return true; } })() ? {"t10": "Sodda ratsional va chiziqli tenglamalar", "t62": "Sonlar, kvadrat ildiz va ratsional ko'rsatkichli daraja", "t63": "Kvadrat tenglama va Vyet teoremasi", "t64": "Irratsional tenglama va tengsizliklar", "t65": "Funksiyaning aniqlanish sohasi, murakkab va teskari funksiya", "t70": "Aniqmas va aniq integral asoslari", "t94": "To'plamlar va mulohazalar asoslari", "t100": "Diagrammalar: nuqtali, quti, doiraviy, ustunli, gistogramma"} : {};
  // asl generator bilan aralashtirish: har safar ~40% yangi savol
  function aralash(id, yangi, ulush) {
    var asl = S.fn(id); if (!asl) return;
    S.register(id, function (L) { return Math.random() < ulush ? yangi(L) : asl(L); }, NOM[id]);
  }
  aralash("t70", aniq, 0.45);
  aralash("t94", mantiq, 0.4);

  /* ========== 2026-12-19: qolgan DTS bo'shliqlari (t10, t62, t63, t64, t65, t100) ========== */
  function m(n) { return n < 0 ? "−" + (-n) : String(n); }
  function sh(n) { return n < 0 ? " − " + (-n) : " + " + n; }
  function txt(q, a, w, steps) { return { q: q, a: a, hint: "ifoda", type: "text", w: uniq(w, a), steps: steps }; }
  function ekub(a, b) { while (b) { var t = b; b = a % b; a = t; } return a; }
  function kasr(a, b) { var g = ekub(Math.abs(a), b); a /= g; b /= g; return b === 1 ? String(a) : a + "/" + b; }
  var USTKI = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  function ust(n) { return String(n).split("").map(function (c) { return USTKI[c]; }).join(""); }

  /* ---------- t64: irratsional tengsizliklar ---------- */
  function irrTeng(L) {
    var k = pick(L === 1 ? [0, 1] : L === 2 ? [1, 2, 3, 4, 5] : [3, 4, 5, 6, 7]);
    var a = R(2, 6), b = R(1, 9), c = R(1, 6), s = a * a;
    if (k === 0) return txt("√x > " + a + " tengsizlikni yeching.", "(" + s + "; +∞)", ["[0; " + s + ")", "(" + a + "; +∞)", "(−∞; " + s + ")"], ["Ikkala tomon manfiy emas — kvadratga oshiramiz: x > " + s]);
    if (k === 1) return txt("√x < " + a + " tengsizlikni yeching.", "[0; " + s + ")", ["(−∞; " + s + ")", "(" + s + "; +∞)", "[0; " + a + ")"], ["Aniqlanish sohasi: x ≥ 0", "Kvadratga oshiramiz: x < " + s, "Kesishma: [0; " + s + ")"]);
    if (k === 2) return txt("√(x − " + b + ") < " + a + " tengsizlikni yeching.", "[" + b + "; " + (b + s) + ")", ["(−∞; " + (b + s) + ")", "(" + (b + s) + "; +∞)", "[0; " + (b + s) + ")"], ["Aniqlanish sohasi: x ≥ " + b, "x − " + b + " < " + s + " → x < " + (b + s), "Kesishma: [" + b + "; " + (b + s) + ")"]);
    if (k === 3) return txt("√(x − " + b + ") ≥ " + a + " tengsizlikni yeching.", "[" + (b + s) + "; +∞)", ["[" + b + "; +∞)", "[" + b + "; " + (b + s) + "]", "(−∞; " + (b + s) + "]"], ["Kvadratga oshiramiz: x − " + b + " ≥ " + s, "x ≥ " + (b + s) + " (bu yerda x ≥ " + b + " o'zi bajariladi)"]);
    if (k === 4) return Math.random() < .5 ?
      txt("√(x − " + b + ") > −" + c + " tengsizlikni yeching.", "[" + b + "; +∞)", ["yechimi yo'q", "(−∞; +∞)", "(" + (b + c * c) + "; +∞)"], ["Ildiz har doim ≥ 0, ya'ni −" + c + " dan katta", "Faqat aniqlanish sohasi qoladi: x ≥ " + b]) :
      txt("√(x − " + b + ") < −" + c + " tengsizlikni yeching.", "yechimi yo'q", ["[" + b + "; +∞)", "(−∞; " + (b + c * c) + ")", "[" + b + "; " + (b + c * c) + ")"], ["Ildiz manfiy bo'lmaydi, shuning uchun −" + c + " dan kichik bo'la olmaydi"]);
    if (k === 5) return num("√(x − " + b + ") < " + a + " tengsizlikning nechta butun yechimi bor?", s, [s + 1, s - 1, a, b + s], ["Yechim: [" + b + "; " + (b + s) + ")", "Butun sonlar: " + b + " dan " + (b + s - 1) + " gacha — " + s + " ta"]);
    var n = R(2, 6), q = n * (n - 1);
    if (k === 6) return txt("√(x + " + q + ") < x tengsizlikni yeching.", "(" + n + "; +∞)", ["(−∞; " + m(1 - n) + ") ∪ (" + n + "; +∞)", "[−" + q + "; " + n + ")", "(0; " + n + ")"], ["Shartlar: x + " + q + " ≥ 0, x > 0, x + " + q + " < x²", "x² − x − " + q + " > 0 → x < " + m(1 - n) + " yoki x > " + n, "x > 0 bilan kesishma: (" + n + "; +∞)"]);
    return txt("√(x + " + q + ") > x tengsizlikni yeching.", "[−" + q + "; " + n + ")", ["(" + m(1 - n) + "; " + n + ")", "(" + n + "; +∞)", "[0; " + n + ")"], ["1-hol: x < 0 va x ≥ −" + q + " — har doim o'rinli", "2-hol: x ≥ 0 va x² − x − " + q + " < 0 → 0 ≤ x < " + n, "Birlashma: [−" + q + "; " + n + ")"]);
  }

  /* ---------- t63: kvadrat tenglama va diskriminant ---------- */
  function kv(a, b, c) { return (a === 1 ? "" : a) + "x²" + (b ? (b < 0 ? " − " : " + ") + (Math.abs(b) === 1 ? "" : Math.abs(b)) + "x" : "") + (c ? sh(c) : "") + " = 0"; }
  function diskr(L) {
    var k = pick(L === 1 ? [0, 1] : L === 2 ? [0, 1, 2] : [1, 2, 3]), a, b, c, D;
    if (k === 0) { a = R(1, 3); b = R(1, 7) * pick([1, -1]); c = R(1, 6) * pick([1, -1]); D = b * b - 4 * a * c;
      return num(kv(a, b, c) + " tenglamaning diskriminantini toping.", D, [b * b + 4 * a * c, b * b - a * c, 4 * a * c - b * b, D + 4], ["D = b² − 4ac", "= " + b * b + " − 4·" + a + "·(" + m(c) + ") = " + m(D)]); }
    if (k === 1) { var t = R(0, 2);
      if (t === 0) { var r = R(1, 6) * pick([1, -1]); a = 1; b = -2 * r; c = r * r; }
      else if (t === 1) { a = R(1, 3); b = R(1, 6) * pick([1, -1]); c = -R(1, 6); }
      else { a = R(1, 3); b = R(1, 3) * pick([1, -1]); c = R(3, 7); }
      D = b * b - 4 * a * c; var j = D > 0 ? "2 ta" : D === 0 ? "1 ta" : "haqiqiy ildizi yo'q";
      return txt(kv(a, b, c) + " tenglamaning nechta haqiqiy ildizi bor?", j, ["2 ta", "1 ta", "haqiqiy ildizi yo'q"], ["D = " + m(D), "D > 0 — 2 ta, D = 0 — 1 ta, D < 0 — haqiqiy ildiz yo'q"]); }
    if (k === 2) { a = R(2, 3); var p = R(1, 5), q = -R(1, 5); b = -a * (p + q); c = a * p * q; D = b * b - 4 * a * c;
      return num(kv(a, b, c) + " tenglamaning katta ildizini toping.", p, [q, -q === p ? p + 1 : -q, -p, p + 2], ["D = " + D + ", √D = " + Math.sqrt(D), "x = (−b ± √D) / 2a", "x₁ = " + p + ", x₂ = " + m(q)]); }
    var e = R(2, 6);
    return num("x² + " + 2 * e + "x + c = 0 tenglama c ning qanday qiymatida yagona ildizga ega?", e * e, [2 * e, e, 4 * e * e, -e * e], ["Yagona ildiz: D = 0", 4 * e * e + " − 4c = 0 → c = " + e * e]);
  }

  /* ---------- t10: chiziqli tenglama va tengsizlik ---------- */
  function chiziqli(L) {
    var k = pick(L === 1 ? [0, 1] : L === 2 ? [0, 1, 2, 3] : [0, 2, 3]);
    if (k === 0) { var x = R(1, 8) * pick([1, -1]), c = R(1, 4), a = c + R(1, 5), b = R(1, 9), d = a * x + b - c * x;
      return num(a + "x + " + b + " = " + (c === 1 ? "" : c) + "x" + (d ? sh(d) : "") + " tenglamani yeching.", x, [-x, x + 1, x - 1, x + 2], ["x li hadlarni chapga: " + (a - c === 1 ? "" : a - c) + "x = " + m(d - b), "x = " + m(x)]); }
    if (k === 1 || k === 2) { var t = R(1, 7) * pick([1, -1]), n = R(2, 6), e = R(1, 9), man = k === 2, kat = Math.random() < .5, o = (man ? -n : n) * t + e;
      var bel = kat !== man ? ">" : "<", tes = bel === ">" ? "<" : ">";
      return txt((man ? "−" : "") + n + "x + " + e + (kat ? " > " : " < ") + m(o) + " tengsizlikni yeching.", "x " + bel + " " + m(t), ["x " + tes + " " + m(t), "x " + bel + " " + m(-t), "x " + tes + " " + m(-t)],
        [(man ? "−" : "") + n + "x " + (kat ? ">" : "<") + " " + m(o - e), man ? "Manfiy songa bo'lganda tengsizlik belgisi almashadi: x " + bel + " " + m(t) : "x " + bel + " " + m(t)]); }
    var z = R(2, 9), y = R(2, 9);
    return Math.random() < .5 ?
      txt(z + "x + " + y + " = " + z + "x + " + (y + R(1, 5)) + " tenglamaning nechta yechimi bor?", "yechimi yo'q", ["1 ta", "cheksiz ko'p", "2 ta"], ["x li hadlar yo'qoladi va noto'g'ri tenglik qoladi"]) :
      txt(z + "(x + " + y + ") = " + z + "x + " + z * y + " tenglamaning nechta yechimi bor?", "cheksiz ko'p", ["yechimi yo'q", "1 ta", "2 ta"], ["Qavsni ochsak, ikki tomon bir xil — ayniyat"]);
  }

  /* ---------- t65: murakkab va teskari funksiya ---------- */
  function murTes(L) {
    var k = pick(L === 1 ? [0, 2, 4] : L === 2 ? [0, 1, 2, 3, 4] : [1, 3, 4, 5]), a = R(2, 5), b = R(1, 7), n = R(1, 4);
    if (k === 0) return num("f(x) = " + a + "x + " + b + ", g(x) = x². f(g(" + n + ")) ni toping.", a * n * n + b, [(a * n + b) * (a * n + b), a * n + b, n * n, a * n * n], ["g(" + n + ") = " + n * n, "f(" + n * n + ") = " + a + "·" + n * n + " + " + b + " = " + (a * n * n + b)]);
    if (k === 1) return num("f(x) = " + a + "x + " + b + ", g(x) = x². g(f(" + n + ")) ni toping.", (a * n + b) * (a * n + b), [a * n * n + b, a * n + b, a * a * n * n + b * b, (a * n + b) * 2], ["f(" + n + ") = " + (a * n + b), "g(" + (a * n + b) + ") = " + (a * n + b) + "² = " + (a * n + b) * (a * n + b)]);
    if (k === 2) return num("f(x) = " + a + "x + " + b + " bo'lsa, f⁻¹(" + (a * n + b) + ") ni toping.", n, [a * (a * n + b) + b, a * n + b, n + 1, n + 2], ["f⁻¹(c) — f(x) = c tenglamaning yechimi", a + "x + " + b + " = " + (a * n + b) + " → x = " + n]);
    if (k === 3) return txt("y = " + a + "x + " + b + " funksiyaga teskari funksiyani toping.", "y = (x − " + b + ")/" + a, ["y = (x + " + b + ")/" + a, "y = " + a + "x − " + b, "y = 1/(" + a + "x + " + b + ")"], ["x ni ifodalaymiz: x = (y − " + b + ")/" + a, "x va y o'rnini almashtiramiz"]);
    if (k === 5) { var c = R(2, 4), d = R(1, 5);
      return txt("f(x) = " + a + "x + " + b + ", g(x) = " + c + "x + " + d + ". f(g(x)) ni toping.", a * c + "x + " + (a * d + b), [a * c + "x + " + (c * b + d + (c * b + d === a * d + b ? 1 : 0)), (a + c) + "x + " + (b + d), a * c + "x + " + b * d, a * c + "x + " + (b + d), a * c + "x + " + (a * d + b + 2)].slice(0, 5), ["f(g(x)) = " + a + "(" + c + "x + " + d + ") + " + b, "= " + a * c + "x + " + (a * d + b)]); }
    return pick([
      txt("O'zaro teskari funksiyalarning grafiklari nimaga nisbatan simmetrik?", "y = x to'g'ri chiziqqa", ["Ox o'qiga", "Oy o'qiga", "koordinatalar boshiga"], ["(a; b) nuqta teskari funksiyada (b; a) ga o'tadi"]),
      txt("Qaysi funksiya (−∞; +∞) oraliqda teskari funksiyaga ega?", "y = x³", ["y = x²", "y = |x|", "y = cos x"], ["Teskari funksiya bo'lishi uchun har bir y faqat bitta x ga mos kelishi kerak — y = x³ qat'iy o'suvchi"]),
      txt("y = 2ˣ funksiyaga teskari funksiya qaysi?", "y = log₂ x", ["y = x²", "y = −2ˣ", "y = 1/2ˣ"], ["x = 2ʸ → y = log₂ x"])]);
  }

  /* ---------- t62: kasrlar, irratsional sonlar, standart shakl ---------- */
  function sonlar(L) {
    var k = pick(L === 1 ? [0, 1, 3] : L === 2 ? [0, 1, 2, 3, 4] : [1, 2, 4, 5]), a, b;
    if (k === 0) return txt("Qaysi son irratsional?", "√" + pick([2, 3, 5, 6, 7, 10, 11]), ["√" + pick([4, 9, 16, 25]), "0.(" + R(1, 8) + ")", pick(["2/7", "−3/5", "5/9"])], ["Irratsional son — cheksiz davriy bo'lmagan o'nli kasr, uni m/n ko'rinishida yozib bo'lmaydi", "To'liq kvadrat ildizi, davriy va oddiy kasrlar — ratsional"]);
    if (k === 1 || k === 2) { a = R(11, 98); if (a % 10 === 0) a++; var n = k === 1 ? R(3, 7) : -R(2, 5), M = Math.floor(a / 10) + "." + a % 10;
      var y = n > 0 ? a + Array(n).join("0") : "0." + Array(-n).join("0") + a;
      return txt(y + " sonini standart shaklda yozing.", M + "·10" + ust(n), [M + "·10" + ust(-n), M + "·10" + ust(n > 0 ? n - 1 : n + 1), M + "·10" + ust(n > 0 ? n + 1 : n - 1)], ["Standart shakl: a·10ⁿ, 1 ≤ a < 10", "Vergul " + Math.abs(n) + " xona suriladi → n = " + m(n)]); }
    if (k === 3) { b = pick([[1, 4, "0.25"], [3, 4, "0.75"], [2, 5, "0.4"], [3, 5, "0.6"], [1, 8, "0.125"], [3, 8, "0.375"], [7, 20, "0.35"], [9, 25, "0.36"]]);
      return txt(b[2] + " ni qisqarmas oddiy kasr ko'rinishida yozing.", b[0] + "/" + b[1], [b[0] + "/" + (b[1] + 1), (b[0] + 1) + "/" + b[1], b[1] + "/" + b[0]], ["O'nli kasrni 10, 100 yoki 1000 maxrajli kasr qilib, qisqartiramiz: " + b[0] + "/" + b[1]]); }
    if (k === 4) { a = R(1, 8);
      return txt("0.(" + a + ") davriy kasrni oddiy kasrga aylantiring.", kasr(a, 9), [kasr(a, 10), kasr(a, 99), kasr(a + 1, 9), kasr(a, 90)], ["x = 0.(" + a + "), 10x = " + a + ".(" + a + ")", "9x = " + a + " → x = " + kasr(a, 9)]); }
    var p = R(1, 4), q = p + R(1, 3), r = R(1, 4), s = r + R(1, 4);
    return txt(p + "/" + q + " + " + r + "/" + s + " ni hisoblang.", kasr(p * s + r * q, q * s), [kasr(p + r, q + s), kasr(p * r, q * s), kasr(p * s + r * q + 1, q * s)], ["Umumiy maxraj: " + q * s, p * s + "/" + q * s + " + " + r * q + "/" + q * s + " = " + kasr(p * s + r * q, q * s)]);
  }

  /* ---------- t100: doiraviy va ustunli diagramma ---------- */
  function diagr(L) {
    var k = pick(L === 1 ? [0, 3] : L === 2 ? [0, 1, 3, 4] : [1, 2, 4, 5]), p = 5 * R(1, 12), g = p * 18 / 5;
    if (k === 0) return num("Doiraviy diagrammada " + p + "% ga mos sektorning markaziy burchagi necha gradus?", g, [p, g * 2, 360 - g, g + 18], ["100% — 360°, 1% — 3,6°", p + " · 3,6 = " + g + "°"]);
    if (k === 1) return num("Doiraviy diagrammada sektor burchagi " + g + "°. U butunning necha foizi?", p, [g, p + 5, 100 - p, p * 2], [g + " / 360 · 100% = " + p + "%"]);
    if (k === 2) { var N = pick([120, 180, 240, 360]), u = pick([30, 45, 60, 90, 120]);
      return num("Maktabda " + N + " o'quvchi bor. Doiraviy diagrammada sport to'garagi " + u + "° li sektor bilan ko'rsatilgan. To'garakda nechta o'quvchi bor?", N * u / 360, [u, N * u / 180, N - u, N * u / 360 + 5], [N + " · " + u + "/360 = " + N * u / 360]); }
    var d = [R(4, 20), R(4, 20), R(4, 20), R(4, 20)], j = d[0] + d[1] + d[2] + d[3];
    if (j % 4) { d[3] += 4 - j % 4; j += 4 - j % 4; }
    var H = "Ustunli diagramma ustunlari: dushanba — " + d[0] + ", seshanba — " + d[1] + ", chorshanba — " + d[2] + ", payshanba — " + d[3] + " ta kitob. ", mx = Math.max.apply(0, d), mn = Math.min.apply(0, d);
    if (k === 3) return num(H + "Jami nechta kitob?", j, [j - d[0], j + 4, j - 2, j + 10], [d.join(" + ") + " = " + j]);
    if (k === 4) return num(H + "Kuniga o'rtacha nechta kitob?", j / 4, [j / 4 + 1, j / 4 - 1, j / 2, j / 4 + 2], ["(" + d.join(" + ") + ") / 4 = " + j / 4]);
    return num(H + "Eng baland va eng past ustunlar farqi qancha?", mx - mn, [mx, mn, mx + mn, mx - mn + 2], [mx + " − " + mn + " = " + (mx - mn)]);
  }
  aralash("t64", irrTeng, 0.45);
  aralash("t63", diskr, 0.45);
  aralash("t10", chiziqli, 0.3);
  aralash("t65", murTes, 0.4);
  aralash("t62", sonlar, 0.45);
  aralash("t100", diagr, 0.45);

  /* ========== 2026-12-20: savollari mavzusiga mos bo'lmagan 8 mavzu (t16, t43, t45–t50) uchun o'z savollari ==========
   * Oldin t16 da tenglama yo'q edi, t43–t50 esa bitta umumiy stereometriya ro'yxatidan olardi. Asl generator o'rniga to'liq ishlaydi. */
  /* ---------- t16: irratsional tenglamalar ---------- */
  function irrTen(L) {
    var k = pick(L === 1 ? [0, 1, 2] : L === 2 ? [1, 2, 3, 4, 5] : [3, 4, 5, 6, 7]), r, a, b, c, d, p, q;
    if (k === 0) { a = R(2, 4); r = R(1, 9); c = R(3, 8); b = c * c - a * r;
      return num("√(" + a + "x" + (b ? sh(b) : "") + ") = " + c + " tenglamani yeching.", r, [r + 1, r + 2, -r, c], ["Kvadratga oshiramiz: " + a + "x" + (b ? sh(b) : "") + " = " + c * c, a + "x = " + a * r + ", x = " + r]); }
    if (k === 1) { c = R(2, 4); a = R(1, 9); r = c * c * c + a;
      return num("∛(x − " + a + ") = " + c + " tenglamani yeching.", r, [c * c + a, c * c * c - a, c * c * c, 3 * c + a], ["Kubga oshiramiz: x − " + a + " = " + c * c * c, "x = " + r]); }
    if (k === 2) { c = R(1, 3); a = c + R(1, 3); r = R(1, 7); b = R(1, 9); d = (a - c) * r + b;
      return num("√(" + a + "x + " + b + ") = √(" + (c === 1 ? "" : c) + "x + " + d + ") tenglamani yeching.", r, [-r, r + 1, r + 3, r + 2], ["Ildiz ostilari teng: " + a + "x + " + b + " = " + (c === 1 ? "" : c) + "x + " + d, "x = " + r + ", ildiz osti " + (a * r + b) + " > 0"]); }
    if (k === 3 || k === 4) { p = R(2, 5); b = R(1, 5); r = b + p; a = p * p - r; var ch = b + 1 - p, ten = "√(x" + (a ? sh(a) : "") + ") = x − " + b;
      if (k === 3) return num(ten + " tenglamani yeching.", r, [ch, r + 1, p, -r], ["Shart: x ≥ " + b, "Kvadratga oshirsak ildizlar: " + r + " va " + m(ch), m(ch) + " — chet ildiz (o'ng tomon manfiy). Javob: " + r]);
      return num(ten + " tenglamani kvadratga oshirib yechganda qanday chet ildiz paydo bo'ladi?", ch, [r, ch + 1, -r, b], ["Kvadratga oshirilgan tenglama ildizlari: " + r + " va " + m(ch), "x = " + m(ch) + " da o'ng tomon " + m(ch - b) + " < 0 — chet ildiz"]); }
    if (k === 5) { p = R(1, 4); q = p + R(1, 3);
      return num("x − " + (p + q) + "√x + " + p * q + " = 0 tenglama ildizlarining yig'indisini toping.", p * p + q * q, [p + q, p * q, q * q, (p + q) * (p + q)], ["√x = t ≥ 0: t² − " + (p + q) + "t + " + p * q + " = 0", "t = " + p + " va " + q + " → x = " + p * p + " va " + q * q, "Yig'indi: " + (p * p + q * q)]); }
    if (k === 6) { a = R(1, 4); r = R(1, 6); b = 2 * a * r + a * a;
      return num("√(x² + " + b + ") = x + " + a + " tenglamani yeching.", r, [-r, r + 1, b - a, r + 2], ["x² + " + b + " = x² + " + 2 * a + "x + " + a * a, 2 * a + "x = " + 2 * a * r + ", x = " + r]); }
    p = R(1, 4); q = p + R(1, 3); r = R(0, p * p); a = p * p - r; b = q * q - r;
    return num("√(x" + (a ? " + " + a : "") + ") + √(x + " + b + ") = " + (p + q) + " tenglamani yeching.", r, [r + 1, r + 3, p + q, r + 5], ["Chap tomon o'suvchi — ildiz ko'pi bilan bitta", "x = " + r + ": √" + p * p + " + √" + q * q + " = " + p + " + " + q + " = " + (p + q)]);
  }

  /* ---------- kub: hamma holat koordinatalar orqali hisoblanadi ---------- */
  var KV = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], "A₁": [0, 0, 1], "B₁": [1, 0, 1], "C₁": [1, 1, 1], "D₁": [0, 1, 1] }, UCH = Object.keys(KV), KUB = "ABCDA₁B₁C₁D₁ kubda ";
  function ay(a, b) { return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function vek(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function nol(v) { return !v[0] && !v[1] && !v[2]; }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = R(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function nomi(l) { return shuf(l).slice(0, 3).map(function (c) { return c.n; }); }
  var CHZ = [], QIR = [];
  UCH.forEach(function (s, i) { UCH.slice(i + 1).forEach(function (e) { var c = { n: s + e, s: s, e: e, v: ay(KV[s], KV[e]) }; CHZ.push(c); if (dot(c.v, c.v) === 1) QIR.push(c); }); });
  function holat(a, b) { var w = ay(KV[a.s], KV[b.s]), x = vek(a.v, b.v); if (nol(x)) return nol(vek(a.v, w)) ? "ustma-ust tushadi" : "parallel"; return dot(x, w) === 0 ? "kesishadi" : "ayqash"; }
  var HOL = ["parallel", "kesishadi", "ayqash", "ustma-ust tushadi"];
  function tek(s) { var u = s.match(/[A-D]₁?/g); return { n: "(" + s + ")", u: u, o: KV[u[0]], v: vek(ay(KV[u[0]], KV[u[1]]), ay(KV[u[0]], KV[u[2]])) }; }
  var YOQ = ["ABCD", "A₁B₁C₁D₁", "ABB₁A₁", "BCC₁B₁", "DCC₁D₁", "ADD₁A₁"].map(tek), DTK = ["ACC₁A₁", "BDD₁B₁", "ABC₁D₁", "A₁B₁CD", "BCD₁A₁", "ADC₁B₁"].map(tek);
  function boshqa(list, a) { return list.filter(function (x) { return x !== a; }); }
  function test(q, a, w, s) { return txt(q, a, w, [s]); }

  /* ---------- t46: to'g'ri chiziqlarning o'zaro joylashuvi ---------- */
  function chizJoy(L) {
    var k = pick(L === 1 ? [0, 0, 3] : [0, 0, 1, 2, 3]), h = pick(["parallel", "kesishadi", "ayqash"]), a = pick(QIR), b, n, i;
    if (k === 0) { for (i = 0; i < 400; i++) { a = pick(L === 1 ? QIR : CHZ); b = pick(L === 1 ? QIR : CHZ); if (a !== b && holat(a, b) === h) break; } h = holat(a, b);
      return test(KUB + a.n + " va " + b.n + " to'g'ri chiziqlar qanday joylashgan?", h, boshqa(HOL, h), h === "parallel" ? "Bir tekislikda yotadi va kesishmaydi" : h === "kesishadi" ? "Bitta umumiy nuqtasi bor" : "Bir tekislikda yotmaydi va kesishmaydi"); }
    if (k === 1) { n = QIR.filter(function (q) { return q !== a && holat(a, q) === h; }).length;
      return num(KUB + a.n + " qirra bilan " + (h === "parallel" ? "parallel bo'lgan" : h === "kesishadi" ? "kesishadigan" : "ayqash bo'lgan") + " nechta qirra bor?", n, [n + 1, n - 1, n + 2, n + 4], ["Kubda 12 ta qirra: har bir qirraga 3 tasi parallel, 4 tasi kesishadi, 4 tasi ayqash"]); }
    if (k === 2) { h = h === "kesishadi" ? "ayqash" : h; b = pick(QIR.filter(function (q) { return q !== a && holat(a, q) === h; }));
      return test(KUB + a.n + " qirraga qaysi qirra " + h + "?", b.n, nomi(QIR.filter(function (q) { return q !== a && holat(a, q) !== h; })), a.n + " va " + b.n + " — " + h); }
    return pick([
      test("Fazoda ikki turli to'g'ri chiziq bir tekislikda yotadi va kesishmaydi. Ular qanday joylashgan?", "parallel", ["ayqash", "perpendikulyar", "ustma-ust tushadi"], "Parallel chiziqlar ta'rifi"),
      test("a ∥ b va b ∥ c bo'lsa, turli a va c to'g'ri chiziqlar qanday joylashgan?", "parallel", ["ayqash", "kesishadi", "perpendikulyar"], "Uchinchi chiziqqa parallel ikki chiziq o'zaro parallel"),
      test("Ikki turli to'g'ri chiziqning ko'pi bilan nechta umumiy nuqtasi bo'lishi mumkin?", "1 ta", ["2 ta", "3 ta", "cheksiz ko'p"], "Ikki nuqtadan faqat bitta to'g'ri chiziq o'tadi"),
      test("Fazoda to'g'ri chiziqda yotmagan nuqtadan unga nechta parallel to'g'ri chiziq o'tadi?", "1 ta", ["2 ta", "cheksiz ko'p", "birorta ham yo'q"], "Parallel chiziq yagona"),
      test("Fazoda ikki to'g'ri chiziq kesishmasa, ular albatta parallelmi?", "yo'q, ayqash bo'lishi mumkin", ["ha, har doim", "ha, uzunligi teng bo'lsa", "yo'q, ustma-ust tushadi"], "Kesishmaydigan chiziqlar parallel yoki ayqash bo'ladi")]);
  }

  /* ---------- t47: ayqash to'g'ri chiziqlar ---------- */
  function ayqash(L) {
    var k = pick(L === 1 ? [0, 3, 2] : L === 2 ? [0, 1, 2, 3] : [1, 1, 2, 4]), a, b, i, g, n, d;
    if (k === 0) { a = pick(QIR); b = pick(CHZ.filter(function (q) { return holat(a, q) === "ayqash"; }));
      return test(KUB + a.n + " qirraga ayqash to'g'ri chiziqni toping.", b.n, nomi(CHZ.filter(function (q) { return q !== a && holat(a, q) !== "ayqash"; })), b.n + " va " + a.n + " bir tekislikda yotmaydi"); }
    if (k === 1) for (i = 0; i < 600; i++) { a = pick(CHZ); b = pick(CHZ); if (a === b || holat(a, b) !== "ayqash") continue;
      g = Math.round(Math.acos(Math.abs(dot(a.v, b.v)) / Math.sqrt(dot(a.v, a.v) * dot(b.v, b.v))) * 18000 / Math.PI) / 100;
      if (g === 45 || g === 60 || (g === 90 && i % 3 === 0)) return test(KUB + a.n + " va " + b.n + " ayqash to'g'ri chiziqlar orasidagi burchakni toping.", g + "°", boshqa(["30°", "45°", "60°", "90°"], g + "°"), "Birini parallel ko'chirib, kesishuvchi chiziqlar orasidagi burchakni topamiz"); }
    if (k === 1 || k === 2) { d = shuf([2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3); a = pick(QIR); b = pick(QIR.filter(function (q) { return holat(a, q) === "ayqash"; })); for (i = 0; i < 3; i++) if (!a.v[i] && !b.v[i]) break;
      return num("ABCDA₁B₁C₁D₁ to'g'ri burchakli parallelepipedda AB = " + d[0] + ", AD = " + d[1] + ", AA₁ = " + d[2] + ". " + a.n + " va " + b.n + " ayqash qirralar orasidagi masofani toping.", d[i], boshqa(d, d[i]).concat([d[0] + d[1] + d[2]]), ["Masofa — ikkalasiga ham perpendikulyar qirra uzunligi: " + d[i]]); }
    if (k === 4) { a = pick(CHZ.filter(function (q) { return dot(q.v, q.v) > 1; })); n = QIR.filter(function (q) { return holat(a, q) === "ayqash"; }).length;
      return num(KUB + a.n + " diagonalga nechta qirra ayqash?", n, [n - 2, n + 2, n + 3, n - 3], ["12 qirradan " + (12 - n) + " tasi diagonal uchlaridan chiqadi (kesishadi), qolgan " + n + " tasi ayqash"]); }
    return pick([
      test("Ayqash to'g'ri chiziqlar qanday chiziqlar?", "bir tekislikda yotmaydigan", ["bir tekislikda yotib kesishmaydigan", "90° ostida kesishadigan", "bitta umumiy nuqtali"], "Ta'rif"),
      test("Ayqash to'g'ri chiziqlarning nechta umumiy nuqtasi bor?", "birorta ham yo'q", ["1 ta", "2 ta", "cheksiz ko'p"], "Kesishsa, bir tekislikda yotgan bo'lardi"),
      test("Ikki ayqash to'g'ri chiziqning nechta umumiy perpendikulyari bor?", "1 ta", ["2 ta", "cheksiz ko'p", "birorta ham yo'q"], "Umumiy perpendikulyar yagona, uning uzunligi — masofa"),
      test("Ayqash to'g'ri chiziqlar orasidagi masofa nimaga teng?", "umumiy perpendikulyar uzunligiga", ["ixtiyoriy ikki nuqta orasidagi masofaga", "ular orasidagi burchakka", "eng uzun tutashtiruvchi kesmaga"], "Ta'rif"),
      test("Tetraedrda nechta juft ayqash (qarama-qarshi) qirra bor?", "3 ta", ["2 ta", "4 ta", "6 ta"], "6 qirra 3 juft qarama-qarshi qirraga bo'linadi"),
      test("a va b ayqash. a orqali b ga parallel nechta tekislik o'tadi?", "1 ta", ["2 ta", "cheksiz ko'p", "birorta ham yo'q"], "a va b ga parallel chiziq bitta tekislikni aniqlaydi")]);
  }

  /* ---------- t48: to'g'ri chiziq va tekislik ---------- */
  var HT = ["tekislikda yotadi", "parallel", "perpendikulyar", "og'ma"], UCHL = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20]];
  function chTek(c, t) { if (dot(c.v, t.v) === 0) return dot(ay(t.o, KV[c.s]), t.v) === 0 ? HT[0] : HT[1]; return nol(vek(c.v, t.v)) ? HT[2] : HT[3]; }
  function chizTek(L) {
    var k = pick(L === 1 ? [0, 0, 3] : L === 2 ? [0, 0, 1, 2, 3] : [0, 1, 2, 4]), i, c, t, h = pick(HT);
    if (k === 0) { for (i = 0; i < 600; i++) { c = pick(CHZ); t = pick(L === 3 ? YOQ.concat(DTK) : YOQ); if (chTek(c, t) === h) break; } h = chTek(c, t);
      return test(KUB + c.n + " to'g'ri chiziq va " + t.n + " tekislik qanday joylashgan?", h, boshqa(HT, h), h === "og'ma" ? "Tekislikni kesadi, lekin perpendikulyar emas" : "Javob: " + h); }
    if (k === 1) { t = pick(UCHL); i = R(0, 1);
      return Math.random() < .5 ? num("Nuqtadan tekislikka tushirilgan perpendikulyar " + t[i] + ", og'ma " + t[2] + ". Og'maning proyeksiyasini toping.", t[1 - i], [t[2] - t[i], t[2] + t[i], t[1 - i] + 1, t[1 - i] + 3, t[1 - i] + 2], ["Pifagor: √(" + t[2] + "² − " + t[i] + "²) = " + t[1 - i]]) :
        num("Nuqtadan tekislikkacha masofa " + t[i] + ", og'maning proyeksiyasi " + t[1 - i] + ". Og'ma uzunligini toping.", t[2], [t[0] + t[1], t[1] - t[0], t[2] + 1, t[2] + 2], ["Pifagor: √(" + t[i] + "² + " + t[1 - i] + "²) = " + t[2]]); }
    if (k === 2) { c = 2 * R(2, 12);
      return num("Uzunligi " + c + " bo'lgan og'ma tekislik bilan 30° burchak hosil qiladi. Og'ma tushirilgan nuqtadan tekislikkacha masofani toping.", c / 2, [c, 2 * c, c / 2 + 1, c / 2 + 3], ["Masofa = " + c + " · sin 30° = " + c / 2]); }
    if (k === 4) return pick([
      test(KUB + "AC₁ diagonal va (ABCD) tekislik orasidagi burchakning tangensi nimaga teng?", "1/√2", ["√2", "1", "√3"], "Qirra a: CC₁ = a, AC = a√2 → tg = 1/√2"),
      test(KUB + "AB₁ to'g'ri chiziq va (ABCD) tekislik orasidagi burchak necha gradus?", "45°", ["30°", "60°", "90°"], "AB₁ ning proyeksiyasi AB, AB = BB₁"),
      test("Tekislikdagi to'g'ri chiziq og'maning proyeksiyasiga perpendikulyar. U og'maning o'ziga nisbatan qanday?", "perpendikulyar", ["parallel", "45° burchak ostida", "ustma-ust tushadi"], "Uch perpendikulyar haqidagi teorema")]);
    return pick([
      test("To'g'ri chiziq va tekislikning ikkita umumiy nuqtasi bor. To'g'ri chiziq qanday joylashgan?", "tekislikda yotadi", ["parallel", "perpendikulyar", "og'ma"], "Aksioma: ikki nuqtasi tekislikda bo'lsa, butun chiziq tekislikda yotadi"),
      test("Tekislikka parallel to'g'ri chiziqning u bilan nechta umumiy nuqtasi bor?", "birorta ham yo'q", ["1 ta", "2 ta", "cheksiz ko'p"], "Ta'rif"),
      test("Chiziq tekislikka perpendikulyar bo'lishi uchun u tekislikdagi qanday chiziqlarga perpendikulyar bo'lishi yetarli?", "ikki kesishuvchi chiziqqa", ["bitta chiziqqa", "ikki parallel chiziqqa", "uchta parallel chiziqqa"], "Perpendikulyarlik alomati"),
      test("Tekislikda yotmagan chiziq shu tekislikdagi biror chiziqqa parallel. U tekislikka nisbatan qanday?", "parallel", ["perpendikulyar", "og'ma", "tekislikda yotadi"], "Parallellik alomati"),
      test("Bitta tekislikka perpendikulyar ikki turli to'g'ri chiziq o'zaro qanday joylashgan?", "parallel", ["kesishadi", "ayqash", "perpendikulyar"], "Teorema")]);
  }

  /* ---------- t49: tekisliklarning o'zaro joylashuvi ---------- */
  var HP = ["parallel", "perpendikulyar", "og'ma kesishadi", "ustma-ust tushadi"];
  function tekTek(a, b) { if (nol(vek(a.v, b.v))) return dot(ay(a.o, b.o), a.v) === 0 ? HP[3] : HP[0]; return dot(a.v, b.v) === 0 ? HP[1] : HP[2]; }
  function tekislik(L) {
    var k = pick(L === 1 ? [0, 0, 4] : [0, 1, 2, 3, 4]), T = L === 1 ? YOQ : YOQ.concat(DTK), h = pick(HP.slice(0, L === 1 ? 2 : 3)), a, b, i, x, y, z;
    if (k === 0) { for (i = 0; i < 500; i++) { a = pick(T); b = pick(T); if (a !== b && tekTek(a, b) === h) break; } h = tekTek(a, b);
      return test(KUB + a.n + " va " + b.n + " tekisliklar qanday joylashgan?", h, boshqa(HP, h), h === HP[2] ? "Kesishadi, lekin burchagi 90° emas" : "Javob: " + h); }
    if (k === 1) { for (i = 0; i < 500; i++) { a = pick(T); b = pick(T); x = UCH.filter(function (u) { return a.u.indexOf(u) > -1 && b.u.indexOf(u) > -1; }); if (a !== b && x.length === 2) break; }
      h = x.join("");
      return test(KUB + a.n + " va " + b.n + " tekisliklar qaysi to'g'ri chiziq bo'yicha kesishadi?", h, nomi(CHZ.filter(function (c) { return c.n !== h; })), "Ikkala tekislikka tegishli uchlar: " + x.join(" va ")); }
    if (k === 2) { x = R(2, 6); y = R(2, 4); z = R(3, 9);
      return num("O nuqtadan chiqqan ikki nur parallel tekisliklarni A, B va A₁, B₁ nuqtalarda kesadi. OA = " + x + ", OA₁ = " + x * y + ", AB = " + z + ". A₁B₁ ni toping.", y * z, [z + x * y - x, z * y + y, z, x * y], ["AB ∥ A₁B₁, OAB va OA₁B₁ uchburchaklar o'xshash", "A₁B₁ = " + z + " · " + x * y + "/" + x + " = " + y * z]); }
    if (k === 3) { x = 2 * R(2, 12);
      return num("Ikki yoqli burchak 30°. Bir yog'idagi nuqta qirradan " + x + " masofada. Shu nuqtadan ikkinchi yoqqacha masofani toping.", x / 2, [x, 2 * x, x / 2 + 1, x / 2 + 2], ["Masofa = " + x + " · sin 30° = " + x / 2]); }
    return pick([
      test("Ikki tekislik parallel bo'lishi uchun birining nimasi ikkinchisiga parallel bo'lishi yetarli?", "ikki kesishuvchi chizig'i", ["bitta chizig'i", "ikki parallel chizig'i", "bitta nuqtasi"], "Tekisliklar parallelligi alomati"),
      test("Ikki turli tekislikning umumiy nuqtasi bor. Ular nima bo'yicha kesishadi?", "to'g'ri chiziq", ["nuqta", "kesma", "nur"], "Aksioma"),
      test("Ikki parallel tekislikni uchinchi tekislik kesdi. Kesishish chiziqlari o'zaro qanday?", "parallel", ["ayqash", "kesishadi", "perpendikulyar"], "Parallel tekisliklar xossasi"),
      test("Tekislikdan tashqaridagi nuqtadan unga nechta parallel tekislik o'tadi?", "1 ta", ["2 ta", "cheksiz ko'p", "birorta ham yo'q"], "Parallel tekislik yagona"),
      test("Parallel tekisliklar orasidagi parallel kesmalar haqida nima deyish mumkin?", "ular teng", ["ular perpendikulyar", "ular ayqash", "uzunligi har xil"], "Parallel tekisliklar xossasi"),
      test("Tekislik boshqa tekislikka perpendikulyar to'g'ri chiziq orqali o'tadi. Bu tekisliklar qanday joylashgan?", "perpendikulyar", ["parallel", "ustma-ust tushadi", "45° burchak ostida"], "Tekisliklar perpendikulyarligi alomati")]);
  }

  /* ---------- t50: parallel proyeksiyalash ---------- */
  function proyeksiya(L) {
    var k = pick(L === 1 ? [0, 4, 4] : [0, 1, 2, 3, 4]), p = R(1, 5), q = R(1, 5), c = R(2, 6), r; while (q === p) q = R(1, 5);
    if (k === 0) return num("M nuqta AB kesmada yotadi, AM : MB = " + p + " : " + q + ". Parallel proyeksiyada A′B′ = " + c * (p + q) + ". A′M′ ni toping.", c * p, [c * q, c * p + c, p, c * p + 1], ["Bir to'g'ri chiziqdagi kesmalar nisbati saqlanadi", "A′M′ = " + c * (p + q) + " · " + p + "/" + (p + q) + " = " + c * p]);
    if (k === 1) { p += 2; q += p; r = R(2, 4); return num("AB ∥ CD, AB = " + p + ", CD = " + q + ". Parallel proyeksiyada A′B′ = " + p * r + ". C′D′ ni toping.", q * r, [q, q + p * r - p, p * r, q * r + r], ["Parallel kesmalar nisbati saqlanadi: C′D′ / A′B′ = " + q + "/" + p, "C′D′ = " + q * r]); }
    if (k === 2) { r = 3 * R(2, 8); return num("Uchburchak proyeksiyasida A′M′ mediana uzunligi " + r + ". Medianalar kesishgan nuqta proyeksiyasi A′ dan qanday masofada?", 2 * r / 3, [r / 3, r / 2, r, 2 * r / 3 + 1], ["Nisbat saqlanadi: medianalar uchidan boshlab 2 : 1 nisbatda bo'linadi", "2/3 · " + r + " = " + 2 * r / 3]); }
    if (k === 3) { r = R(3, 15); return num("AB kesmaning proyeksiyasi A′B′ = " + 2 * r + ". AB o'rtasining proyeksiyasi A′ dan qanday masofada?", r, [2 * r, r + 1, r + 2, r * 4], ["Kesma o'rtasi proyeksiyaning o'rtasiga o'tadi: " + 2 * r + "/2 = " + r]); }
    return pick([
      test("Parallel proyeksiyalashda nima saqlanadi?", "parallel kesmalar nisbati", ["burchaklar kattaligi", "kesmalar uzunligi", "chiziqlar perpendikulyarligi"], "Parallel proyeksiyalash xossasi"),
      test("Parallel proyeksiyalashda umuman olganda nima saqlanmaydi?", "burchak kattaligi", ["chiziqlar parallelligi", "kesma o'rtasi", "bir chiziqdagi kesmalar nisbati"], "Burchak va uzunlik o'zgarishi mumkin"),
      test("Kvadratning parallel proyeksiyasi (kesma bo'lmasa) qanday shakl?", "parallelogramm", ["trapetsiya", "uchburchak", "beshburchak"], "Qarama-qarshi tomonlar parallelligi saqlanadi"),
      test("Aylananing parallel proyeksiyasi (kesma bo'lmasa) qanday chiziq?", "ellips", ["parabola", "giperbola", "siniq chiziq"], "Aylana ellips ko'rinishida tasvirlanadi"),
      test("Proyeksiyalash yo'nalishiga parallel to'g'ri chiziqning proyeksiyasi nima?", "nuqta", ["to'g'ri chiziq", "kesma", "nur"], "Chiziqning hamma nuqtalari bitta nuqtaga tushadi"),
      test("Trapetsiyaning parallel proyeksiyasi (kesma bo'lmasa) qanday shakl?", "trapetsiya", ["parallelogramm", "romb", "uchburchak"], "Asoslar parallel va teng emasligicha qoladi"),
      test("Proyeksiyalash yo'nalishi tekislikka perpendikulyar bo'lsa, proyeksiya qanday ataladi?", "ortogonal", ["markaziy", "og'ma", "teskari"], "Ta'rif"),
      test("Uchburchak tekisligi proyeksiyalash yo'nalishiga parallel. Uchburchakning proyeksiyasi nima?", "kesma", ["uchburchak", "nuqta", "to'rtburchak"], "Butun tekislik bitta to'g'ri chiziqqa tushadi")]);
  }

  /* ---------- t43: fazoda to'g'ri chiziqlar va tekisliklar (aksiomalar) ---------- */
  function aksioma(L) {
    var k = pick(L === 1 ? [0, 0, 1, 3, 3] : L === 2 ? [0, 1, 2, 3] : [1, 2, 3, 3]), n = R(4, 8), i, u, t, x;
    if (k === 1) return num(n + " ta nuqtaning hech 3 tasi bir to'g'ri chiziqda yotmaydi. Ular orqali nechta to'g'ri chiziq o'tkazish mumkin?", n * (n - 1) / 2, [n * (n - 1), n, n * (n + 1) / 2, n * 2], ["Har ikki nuqta bitta to'g'ri chiziqni aniqlaydi: C(" + n + "; 2) = " + n * (n - 1) / 2]);
    if (k === 2) return num("Fazodagi " + n + " ta nuqtaning hech 4 tasi bir tekislikda yotmaydi. Har uchtasi orqali tekislik o'tkazilsa, nechta tekislik hosil bo'ladi?", n * (n - 1) * (n - 2) / 6, [n * (n - 1) / 2, n * (n - 1) * (n - 2) / 2, n, n * (n - 1) * (n - 2) / 6 + 2], ["C(" + n + "; 3) = " + n * (n - 1) * (n - 2) / 6]);
    if (k === 3) { for (i = 0; i < 300; i++) { u = shuf(UCH).slice(0, 3); t = vek(ay(KV[u[0]], KV[u[1]]), ay(KV[u[0]], KV[u[2]])); x = UCH.filter(function (v) { return u.indexOf(v) < 0 && dot(ay(KV[u[0]], KV[v]), t) === 0; }); if (x.length === 1) break; }
      return test(KUB + u.join(", ") + " nuqtalar orqali o'tgan tekislik yana qaysi uchdan o'tadi?", x[0], shuf(UCH.filter(function (v) { return u.indexOf(v) < 0 && v !== x[0]; })).slice(0, 3), "Bu to'rt uch bir tekislikda yotadi"); }
    return pick([
      test("Bir to'g'ri chiziqda yotmagan uchta nuqta orqali nechta tekislik o'tadi?", "1 ta", ["2 ta", "3 ta", "cheksiz ko'p"], "Stereometriya aksiomasi"),
      test("Bir to'g'ri chiziqda yotgan uchta nuqta orqali nechta tekislik o'tadi?", "cheksiz ko'p", ["1 ta", "3 ta", "birorta ham yo'q"], "To'g'ri chiziq orqali cheksiz ko'p tekislik o'tadi"),
      test("Ikki kesishuvchi to'g'ri chiziq orqali nechta tekislik o'tadi?", "1 ta", ["2 ta", "cheksiz ko'p", "birorta ham yo'q"], "Aksiomalar natijasi"),
      test("Ikki parallel to'g'ri chiziq orqali nechta tekislik o'tadi?", "1 ta", ["2 ta", "cheksiz ko'p", "birorta ham yo'q"], "Parallel chiziqlar ta'rifi bo'yicha bir tekislikda yotadi"),
      test("To'g'ri chiziq va unda yotmagan nuqta orqali nechta tekislik o'tadi?", "1 ta", ["2 ta", "cheksiz ko'p", "birorta ham yo'q"], "Aksiomalar natijasi"),
      test("Ayqash ikki to'g'ri chiziq orqali nechta tekislik o'tadi?", "birorta ham yo'q", ["1 ta", "2 ta", "cheksiz ko'p"], "Ayqash chiziqlar bir tekislikda yotmaydi"),
      test("Ikki turli tekislikning umumiy nuqtasi bo'lsa, ular nima bo'yicha kesishadi?", "to'g'ri chiziq", ["nuqta", "kesma", "nur"], "Stereometriya aksiomasi"),
      test("Qaysi biri tekislikni bir qiymatli aniqlamaydi?", "bitta to'g'ri chiziq", ["ikki kesishuvchi chiziq", "ikki parallel chiziq", "chiziq va undan tashqari nuqta"], "Bitta chiziqdan cheksiz ko'p tekislik o'tadi")]);
  }

  /* ---------- t45: ko'pyoqlarni tasvirlash va modelini yasash ---------- */
  function model(L) {
    var k = pick(L === 1 ? [0, 1, 6] : [0, 1, 2, 3, 4, 5, 6]), a = R(2, 9), b = R(2, 9), c = R(2, 9), n = R(3, 8);
    if (k === 0) return num("Qirrasi " + a + " sm kub karkasini yasash uchun necha sm sim kerak?", 12 * a, [6 * a, 8 * a, 4 * a, a * a * 6], ["Kubda 12 ta qirra: 12 · " + a + " = " + 12 * a]);
    if (k === 1) return num("Qirrasi " + a + " sm kub modelini yasash uchun (yelim joyisiz) necha sm² qog'oz kerak?", 6 * a * a, [4 * a * a, a * a * a, 12 * a, a * a], ["6 ta kvadrat yoq: 6 · " + a * a + " = " + 6 * a * a]);
    if (k === 2) return num("O'lchamlari " + a + ", " + b + ", " + c + " sm to'g'ri burchakli parallelepiped karkasiga necha sm sim kerak?", 4 * (a + b + c), [2 * (a + b + c), a + b + c, a * b * c, 3 * (a + b + c)], ["Har o'lchamdan 4 tadan qirra: 4 · (" + a + " + " + b + " + " + c + ") = " + 4 * (a + b + c)]);
    if (k === 3) return num("O'lchamlari " + a + ", " + b + ", " + c + " sm to'g'ri burchakli parallelepiped yoyilmasining yuzini toping (sm²).", 2 * (a * b + b * c + a * c), [a * b + b * c + a * c, a * b * c, 4 * (a + b + c), 2 * (a * b + b * c)], ["2(ab + bc + ac) = " + 2 * (a * b + b * c + a * c)]);
    if (k === 4) { n = R(3, 5); b = a + R(1, 5); return num("Muntazam " + n + " burchakli piramida karkasi: asos qirrasi " + a + " sm, yon qirrasi " + b + " sm. Necha sm sim kerak?", n * (a + b), [n * a + b, a + n * b, 2 * n * (a + b), n * a * b], [n + " ta asos va " + n + " ta yon qirra: " + n + " · (" + a + " + " + b + ") = " + n * (a + b)]); }
    if (k === 5) return Math.random() < .5 ? num("To'g'ri " + n + " burchakli prizma yoyilmasi nechta ko'pburchakdan iborat?", n + 2, [n, n + 1, 2 * n, 3 * n], [n + " ta yon yoq va 2 ta asos"]) : num(n + " burchakli piramida yoyilmasi nechta ko'pburchakdan iborat?", n + 1, [n, n + 2, 2 * n, n - 1], [n + " ta yon yoq va 1 ta asos"]);
    return pick([
      test("Chizmada ko'pyoqning ko'rinmaydigan qirralari qanday chiziladi?", "punktir (uzuq) chiziq bilan", ["qalin chiziq bilan", "rangli chiziq bilan", "umuman chizilmaydi"], "Ko'rinadigan qirralar — tutash, ko'rinmaydiganlari — punktir"),
      test("Kubning yoyilmasi nimalardan iborat?", "6 ta teng kvadratdan", ["4 ta teng kvadratdan", "8 ta teng kvadratdan", "6 ta uchburchakdan"], "Kubda 6 ta yoq bor"),
      test("Muntazam tetraedr yoyilmasi nechta teng tomonli uchburchakdan iborat?", "4 ta", ["3 ta", "6 ta", "8 ta"], "Tetraedrda 4 ta yoq bor"),
      test("To'g'ri prizmaning yon yoqlari yoyilmada qanday shakl?", "to'g'ri to'rtburchak", ["uchburchak", "trapetsiya", "doira"], "Yon qirralar asosga perpendikulyar"),
      test("Kub tasvirida old yoq kvadrat bo'lsa, yon yoqlar qanday shaklda chiziladi?", "parallelogramm", ["trapetsiya", "doira", "uchburchak"], "Parallel proyeksiyada kvadrat parallelogrammga o'tadi"),
      test("Yoyilmasi 1 ta kvadrat va 4 ta uchburchakdan iborat ko'pyoq qaysi?", "to'rtburchakli piramida", ["kub", "tetraedr", "uchburchakli prizma"], "Kvadrat — asos, uchburchaklar — yon yoqlar")]);
  }
  aralash("t16", irrTen, 1); aralash("t43", aksioma, 1); aralash("t45", model, 1); aralash("t46", chizJoy, 1);
  aralash("t47", ayqash, 1); aralash("t48", chizTek, 1); aralash("t49", tekislik, 1); aralash("t50", proyeksiya, 1);
})();

/* ---------- DTS nazariya kartalari (2026-12-20) ----------
 * mashqlar.html mavzulari boshqa joyda qayta yozilganda karta tushib qolsa ham nazariya yo'qolmasin: mavzu ochilganda
 * matnida kalit so'z bo'lmasa, karta mavzu oxiriga qo'shiladi. Mavzu matnida bor bo'lsa — hech narsa qilinmaydi. */
(function () {
  "use strict";
  if (typeof document === "undefined" || !document.addEventListener) return;
  var KARTA = [["t10", "chiziqli tenglama va tengsizlik", "  <div class=\"xossa\">\n    <h3>Takrorlash — chiziqli tenglama va tengsizlik<\/h3>\n    <p class=\"formula\">ax = b:&nbsp; a &ne; 0 &rArr; x = b/a;&nbsp;&nbsp; a = 0, b &ne; 0 &rArr; yechimi yo'q;&nbsp;&nbsp; a = 0, b = 0 &rArr; cheksiz ko'p yechim<\/p>\n    <p>Noma'lumli hadlarni bir tomonga, sonlarni ikkinchi tomonga o'tkazamiz (ishorasi almashadi). Tengsizlikda <b>manfiy songa ko'paytirganda yoki bo'lganda tengsizlik belgisi teskarisiga almashadi<\/b>.<\/p>\n    <div class=\"namunaviy\">\n      <span class=\"tag\">Namunaviy yechim<\/span>\n      <p class=\"savol\">1-misol: 5x + 4 = 2x &minus; 8 ni yeching.<\/p>\n      <p class=\"yechim\">5x &minus; 2x = &minus;8 &minus; 4 &rArr; 3x = &minus;12 &rArr; x = &minus;4<\/p>\n      <p class=\"savol\">2-misol: &minus;3x + 5 &gt; 11 ni yeching.<\/p>\n      <p class=\"yechim\">&minus;3x &gt; 6; &minus;3 ga bo'lamiz, belgi almashadi: x &lt; &minus;2<\/p>\n    <\/div>\n    <p>Mustaqil ishlash uchun:<\/p>\n    <ol class=\"mashqlar\" start=\"3\">\n      <li>7x &minus; 3 = 4x + 9 ni yeching.<\/li>\n      <li>2(x + 3) = 2x + 6 ning nechta yechimi bor?<\/li>\n      <li>4 &minus; 5x &lt; 19 ni yeching.<\/li>\n      <li>3x + 1 = 3x + 7 ning nechta yechimi bor?<\/li>\n    <\/ol>\n  <\/div>\n"], ["t62", "davriy", "  <div class=\"xossa\">\n    <h3>Ta'rif 3 — oddiy va o'nli kasrlar, irratsional son<\/h3>\n    <p class=\"formula\">a/b + c/d = (ad + bc)/(bd);&nbsp;&nbsp; a/b &middot; c/d = ac/(bd);&nbsp;&nbsp; a/b : c/d = ad/(bc);&nbsp;&nbsp; 0.(a) = a/9<\/p>\n    <p><b>Ratsional son<\/b> — m/n ko'rinishida yoziladigan son (m — butun, n — natural); u chekli yoki cheksiz <i>davriy<\/i> o'nli kasr bo'ladi: 3/4 = 0.75, 1/3 = 0.(3). <b>Irratsional son<\/b> — cheksiz davriy bo'lmagan o'nli kasr: &radic;2 = 1.4142…, &pi; = 3.1415…. Natural n to'liq kvadrat bo'lmasa, &radic;n irratsional.<\/p>\n    <div class=\"namunaviy\">\n      <span class=\"tag\">Namunaviy yechim<\/span>\n      <p class=\"savol\">1-misol: 2/3 + 1/4 ni hisoblang.<\/p>\n      <p class=\"yechim\">(2&middot;4 + 1&middot;3)/12 = 11/12<\/p>\n      <p class=\"savol\">2-misol: 0.(6) ni oddiy kasrga aylantiring.<\/p>\n      <p class=\"yechim\">x = 0.(6), 10x = 6.(6); 9x = 6 &rArr; x = 2/3<\/p>\n    <\/div>\n    <p>Mustaqil ishlash uchun:<\/p>\n    <ol class=\"mashqlar\" start=\"3\">\n      <li>0.375 ni qisqarmas oddiy kasr ko'rinishida yozing.<\/li>\n      <li>5/6 &minus; 1/4 ni hisoblang.<\/li>\n      <li>&radic;16, &radic;7, 0.(5), 3/8 sonlaridan qaysi biri irratsional?<\/li>\n      <li>0.(4) ni oddiy kasrga aylantiring.<\/li>\n    <\/ol>\n  <\/div>\n"], ["t62", "standart shakl", "  <div class=\"xossa\">\n    <h3>Ta'rif 4 — sonning standart shakli<\/h3>\n    <p class=\"formula\">a &middot; 10&#8319;,&nbsp; bu yerda 1 &le; a &lt; 10, n — butun son (sonning tartibi)<\/p>\n    <p>Juda katta va juda kichik sonlar shunday yoziladi. Vergul chapga surilsa n musbat, o'ngga surilsa n manfiy.<\/p>\n    <div class=\"namunaviy\">\n      <span class=\"tag\">Namunaviy yechim<\/span>\n      <p class=\"savol\">1-misol: 45 000 ni standart shaklda yozing.<\/p>\n      <p class=\"yechim\">Vergul 4 xona chapga: 4.5 &middot; 10&#8308;<\/p>\n      <p class=\"savol\">2-misol: 0.0032 ni standart shaklda yozing.<\/p>\n      <p class=\"yechim\">Vergul 3 xona o'ngga: 3.2 &middot; 10&#8315;&sup3;<\/p>\n    <\/div>\n    <p>Mustaqil ishlash uchun:<\/p>\n    <ol class=\"mashqlar\" start=\"3\">\n      <li>720 000 ni standart shaklda yozing.<\/li>\n      <li>0.00051 ni standart shaklda yozing.<\/li>\n      <li>6.1 &middot; 10&sup3; ni oddiy ko'rinishda yozing.<\/li>\n      <li>(2 &middot; 10&#8309;) &middot; (3 &middot; 10&#8315;&sup2;) ni hisoblang.<\/li>\n    <\/ol>\n  <\/div>\n"], ["t63", "diskriminant", "  <div class=\"xossa\">\n    <h3>Formula 3 — kvadrat tenglamani diskriminant bilan yechish<\/h3>\n    <p class=\"formula\">ax² + bx + c = 0 (a &ne; 0):&nbsp;&nbsp; D = b² &minus; 4ac;&nbsp;&nbsp; x = (&minus;b &plusmn; &radic;D) / (2a)<\/p>\n    <p>D &gt; 0 — ikkita turli haqiqiy ildiz; D = 0 — bitta ildiz x = &minus;b/(2a); D &lt; 0 — haqiqiy ildiz yo'q. Yechib bo'lgach, ildizlarni Vyet teoremasi bilan tekshirish qulay: x&#8321; + x&#8322; = &minus;b/a, x&#8321;&middot;x&#8322; = c/a.<\/p>\n    <div class=\"namunaviy\">\n      <span class=\"tag\">Namunaviy yechim<\/span>\n      <p class=\"savol\">1-misol: 2x² &minus; 5x + 2 = 0 ni yeching.<\/p>\n      <p class=\"yechim\">D = 25 &minus; 16 = 9, &radic;D = 3; x&#8321; = (5 + 3)/4 = 2, x&#8322; = (5 &minus; 3)/4 = 1/2<\/p>\n      <p class=\"savol\">2-misol: x² + 8x + c = 0 tenglama c ning qaysi qiymatida yagona ildizga ega?<\/p>\n      <p class=\"yechim\">D = 64 &minus; 4c = 0 &rArr; c = 16<\/p>\n    <\/div>\n    <p>Mustaqil ishlash uchun:<\/p>\n    <ol class=\"mashqlar\" start=\"3\">\n      <li>3x² &minus; 7x + 2 = 0 ni yeching.<\/li>\n      <li>x² + 2x + 5 = 0 ning nechta haqiqiy ildizi bor?<\/li>\n      <li>4x² &minus; 12x + 9 = 0 ni yeching.<\/li>\n      <li>x² &minus; 6x + c = 0 tenglama c ning qaysi qiymatlarida ikkita ildizga ega?<\/li>\n    <\/ol>\n  <\/div>\n"], ["t64", "irratsional tengsizlik", "  <div class=\"xossa\">\n    <h3>Usul 3 — irratsional tengsizliklar<\/h3>\n    <p class=\"formula\">&radic;f(x) &lt; a (a &gt; 0) &hArr; 0 &le; f(x) &lt; a²;&nbsp;&nbsp; &radic;f(x) &gt; a (a &ge; 0) &hArr; f(x) &gt; a²<\/p>\n    <p>Ildiz hech qachon manfiy bo'lmaydi. Shuning uchun &radic;f(x) &lt; &minus;3 ning yechimi yo'q, &radic;f(x) &gt; &minus;3 esa butun aniqlanish sohasida (f(x) &ge; 0) o'rinli. O'ng tomonda x bo'lsa: &radic;f(x) &lt; g(x) &hArr; f(x) &ge; 0, g(x) &gt; 0, f(x) &lt; g²(x) — uchala shart birga bajarilishi kerak.<\/p>\n    <div class=\"namunaviy\">\n      <span class=\"tag\">Namunaviy yechim<\/span>\n      <p class=\"savol\">1-misol: &radic;(x &minus; 2) &lt; 3 ni yeching.<\/p>\n      <p class=\"yechim\">x &ge; 2 va x &minus; 2 &lt; 9, ya'ni x &lt; 11. Javob: [2; 11)<\/p>\n      <p class=\"savol\">2-misol: &radic;(x + 6) &lt; x ni yeching.<\/p>\n      <p class=\"yechim\">x + 6 &ge; 0, x &gt; 0, x + 6 &lt; x² &rArr; x² &minus; x &minus; 6 &gt; 0 &rArr; x &lt; &minus;2 yoki x &gt; 3. Shartlar bilan kesishma: (3; +&infin;)<\/p>\n    <\/div>\n    <p>Mustaqil ishlash uchun:<\/p>\n    <ol class=\"mashqlar\" start=\"3\">\n      <li>&radic;x &gt; 5 ni yeching.<\/li>\n      <li>&radic;(x &minus; 1) &le; 4 ni yeching.<\/li>\n      <li>&radic;(x &minus; 7) &gt; &minus;2 ni yeching.<\/li>\n      <li>&radic;(x + 2) &gt; x ni yeching.<\/li>\n    <\/ol>\n  <\/div>\n"], ["t65", "teskari funksiya", "  <div class=\"xossa\">\n    <h3>Ta'rif — murakkab va teskari funksiya<\/h3>\n    <p class=\"formula\">(f&#8728;g)(x) = f(g(x));&nbsp;&nbsp; f(f&#8315;&sup1;(x)) = x;&nbsp;&nbsp; D(f&#8315;&sup1;) = E(f), E(f&#8315;&sup1;) = D(f)<\/p>\n    <p><b>Murakkab funksiya<\/b> — bir funksiyaning qiymati ikkinchisiga argument bo'ladi; avval ichki g, keyin tashqi f hisoblanadi, umuman f(g(x)) &ne; g(f(x)). <b>Teskari funksiya<\/b> har bir y ga uni hosil qilgan yagona x ni qaytaradi; u mavjud bo'lishi uchun har bir y faqat bitta x ga mos kelishi kerak (masalan, qat'iy monoton funksiya). f va f&#8315;&sup1; grafiklari y = x to'g'ri chiziqqa nisbatan simmetrik. Eslatma: f&#8315;&sup1;(x) — bu 1/f(x) emas.<\/p>\n    <div class=\"namunaviy\">\n      <span class=\"tag\">Namunaviy yechim<\/span>\n      <p class=\"savol\">1-misol: f(x) = 2x + 1, g(x) = x². f(g(3)) va g(f(3)) ni toping.<\/p>\n      <p class=\"yechim\">f(g(3)) = f(9) = 19;&nbsp; g(f(3)) = g(7) = 49<\/p>\n      <p class=\"savol\">2-misol: y = 3x &minus; 6 ga teskari funksiyani toping.<\/p>\n      <p class=\"yechim\">x ni ifodalaymiz: x = (y + 6)/3; x va y o'rnini almashtiramiz: y = (x + 6)/3<\/p>\n    <\/div>\n    <p>Mustaqil ishlash uchun:<\/p>\n    <ol class=\"mashqlar\" start=\"3\">\n      <li>f(x) = x + 4, g(x) = 3x. f(g(x)) va g(f(x)) ni toping.<\/li>\n      <li>y = 5x + 10 ga teskari funksiyani toping.<\/li>\n      <li>f(x) = 4x &minus; 1 bo'lsa, f&#8315;&sup1;(11) ni toping.<\/li>\n      <li>Nega y = x² (&minus;&infin;; +&infin;) da teskari funksiyaga ega emas?<\/li>\n    <\/ol>\n  <\/div>\n"], ["t70", "nyuton", "  <div class=\"xossa\">\n    <h3>Qoida 3 — aniq integral va Nyuton–Leybnits formulasi<\/h3>\n    <p class=\"formula\">&int;<sub>a<\/sub><sup>b<\/sup> f(x) dx = F(b) &minus; F(a)&nbsp; (F — f ning boshlang'ich funksiyasi)<\/p>\n    <p>Aniq integral — son. Agar f(x) &ge; 0 bo'lsa, u y = f(x) grafigi, Ox o'qi va x = a, x = b to'g'ri chiziqlar bilan chegaralangan shakl (egri chiziqli trapetsiya) <b>yuzasiga<\/b> teng.\n    Xossalari: &int;<sub>a<\/sub><sup>a<\/sup> f(x) dx = 0;&nbsp; &int;<sub>b<\/sub><sup>a<\/sup> f(x) dx = &minus;&int;<sub>a<\/sub><sup>b<\/sup> f(x) dx.<\/p>\n    <div class=\"namunaviy\">\n      <span class=\"tag\">Namunaviy yechim<\/span>\n      <p class=\"savol\">1-misol: &int;<sub>0<\/sub><sup>3<\/sup> x&sup2; dx ni hisoblang.<\/p>\n      <p class=\"yechim\">F(x) = x&sup3;/3;&nbsp; F(3) &minus; F(0) = 27/3 &minus; 0 = 9<\/p>\n      <p class=\"savol\">2-misol: y = x&sup2;, Ox o'qi va x = 6 bilan chegaralangan shakl yuzasi.<\/p>\n      <p class=\"yechim\">S = &int;<sub>0<\/sub><sup>6<\/sup> x&sup2; dx = 216/3 = 72<\/p>\n    <\/div>\n    <p>Mustaqil ishlash uchun:<\/p>\n    <ol class=\"mashqlar\" start=\"3\">\n      <li>&int;<sub>1<\/sub><sup>4<\/sup> 2x dx ni hisoblang.<\/li>\n      <li>&int;<sub>0<\/sub><sup>&pi;<\/sup> sin x dx ni hisoblang.<\/li>\n      <li>&int;<sub>1<\/sub><sup>e<\/sup> (1/x) dx ni hisoblang.<\/li>\n      <li>y = x, Ox o'qi va x = 4 bilan chegaralangan uchburchak yuzasini integral bilan toping.<\/li>\n    <\/ol>\n  <\/div>\n"], ["t94", "mulohaza", "  <div class=\"xossa\">\n    <h3>Ta'rif 2 — mulohazalar (matematik mantiq)<\/h3>\n    <p><b>Mulohaza<\/b> — rost yoki yolg'onligini aytish mumkin bo'lgan darak gap («7 — tub son» — rost, «3 &gt; 5» — yolg'on). Savol gap yoki «x + 3 = 5» kabi o'zgaruvchili ifoda mulohaza emas.<\/p>\n    <p class=\"formula\">&not;A — inkor;&nbsp; A &and; B — «va» (konyunksiya);&nbsp; A &or; B — «yoki» (dizyunksiya);&nbsp; A &rarr; B — «agar…, u holda» (implikatsiya);&nbsp; A &harr; B — ekvivalensiya<\/p>\n    <style>.mz-mantiq{border-collapse:collapse;margin:10px auto;font-size:14px;text-align:center}.mz-mantiq th,.mz-mantiq td{border:1px solid rgba(255,255,255,.2);padding:5px 14px}.mz-mantiq th{background:rgba(124,155,255,.15)}<\/style>\n    <table class=\"mz-mantiq\">\n      <tr><th>A<\/th><th>B<\/th><th>A &and; B<\/th><th>A &or; B<\/th><th>A &rarr; B<\/th><th>A &harr; B<\/th><\/tr>\n      <tr><td>R<\/td><td>R<\/td><td>R<\/td><td>R<\/td><td>R<\/td><td>R<\/td><\/tr>\n      <tr><td>R<\/td><td>Y<\/td><td>Y<\/td><td>R<\/td><td>Y<\/td><td>Y<\/td><\/tr>\n      <tr><td>Y<\/td><td>R<\/td><td>Y<\/td><td>R<\/td><td>R<\/td><td>Y<\/td><\/tr>\n      <tr><td>Y<\/td><td>Y<\/td><td>Y<\/td><td>Y<\/td><td>R<\/td><td>R<\/td><\/tr>\n    <\/table>\n    <p>R — rost, Y — yolg'on. De Morgan qonunlari: &not;(A &and; B) = &not;A &or; &not;B;&nbsp; &not;(A &or; B) = &not;A &and; &not;B. Kvantorlar: &forall; — «barcha», &exist; — «mavjud».<\/p>\n    <div class=\"namunaviy\">\n      <span class=\"tag\">Namunaviy yechim<\/span>\n      <p class=\"savol\">1-misol: A: «7 — tub son», B: «15 — juft son». A &rarr; B ning qiymati?<\/p>\n      <p class=\"yechim\">A — rost, B — yolg'on. Rost asosdan yolg'on xulosa: A &rarr; B — yolg'on.<\/p>\n    <\/div>\n    <p>Mustaqil ishlash uchun:<\/p>\n    <ol class=\"mashqlar\" start=\"2\">\n      <li>«9 — tub son» mulohazasining inkorini yozing va qiymatini aniqlang.<\/li>\n      <li>A — yolg'on, B — rost. A &or; B va A &and; B qiymatlarini toping.<\/li>\n      <li>«Barcha tub sonlar toq» mulohazasi rostmi? Qarshi misol keltiring.<\/li>\n      <li>3 ta mulohazali ifodaning rostlik jadvalida nechta qator bor?<\/li>\n    <\/ol>\n  <\/div>\n"], ["t100", "doiraviy", "  <div class=\"xossa\">\n    <h3>Ta'rif 3 — doiraviy va ustunli diagrammalar<\/h3>\n    <p class=\"formula\">sektor burchagi = 360° &middot; p/100 = 3.6° &middot; p;&nbsp;&nbsp; p = burchak/360° &middot; 100%<\/p>\n    <p><b>Doiraviy diagramma<\/b> butunning qismlarini ko'rsatadi: barcha sektorlar yig'indisi 100% yoki 360°. <b>Ustunli diagramma<\/b> alohida guruhlarni taqqoslaydi: ustun balandligi — miqdor. Gistogrammadan farqi — ustunlar orasida bo'sh joy bor va har ustun oraliqni emas, alohida guruhni bildiradi. Quyida 100 o'quvchining to'garaklari ikkala usulda.<\/p>\n    <div style=\"display:flex;flex-wrap:wrap;gap:24px;justify-content:center;align-items:center;margin:12px 0\"><svg viewBox=\"0 0 190 190\" width=\"190\" role=\"img\" aria-label=\"Doiraviy diagramma: matematika 40%, tarix 30%, sport 20%, musiqa 10%\"><circle cx=\"95\" cy=\"95\" r=\"80\" fill=\"#7c9bff\"/><path d=\"M95 95L95.0 15.0A80 80 0 0 1 142.0 159.7Z\" fill=\"#7c9bff\" stroke=\"#1b1450\" stroke-width=\"2\"/><path d=\"M95 95L142.0 159.7A80 80 0 0 1 18.9 119.7Z\" fill=\"#5ee6c7\" stroke=\"#1b1450\" stroke-width=\"2\"/><path d=\"M95 95L18.9 119.7A80 80 0 0 1 48.0 30.3Z\" fill=\"#ffd479\" stroke=\"#1b1450\" stroke-width=\"2\"/><path d=\"M95 95L48.0 30.3A80 80 0 0 1 95.0 15.0Z\" fill=\"#ff8fab\" stroke=\"#1b1450\" stroke-width=\"2\"/><text x=\"144.5\" y=\"83.9\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#10122b\">40%<\/text><text x=\"78.9\" y=\"149.5\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#10122b\">30%<\/text><text x=\"45.5\" y=\"83.9\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#10122b\">20%<\/text><text x=\"78.9\" y=\"50.5\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#10122b\">10%<\/text><\/svg><svg viewBox=\"0 0 250 190\" width=\"250\" role=\"img\" aria-label=\"Ustunli diagramma: matematika 40, tarix 30, sport 20, musiqa 10\"><line x1=\"20\" y1=\"160\" x2=\"245\" y2=\"160\" stroke=\"currentColor\" stroke-opacity=\".5\"/><rect x=\"30\" y=\"40\" width=\"38\" height=\"120\" rx=\"4\" fill=\"#7c9bff\"/><text x=\"49\" y=\"34\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\" font-family=\"inherit\">40<\/text><text x=\"49\" y=\"177\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"10\">Matematika<\/text><rect x=\"84\" y=\"70\" width=\"38\" height=\"90\" rx=\"4\" fill=\"#5ee6c7\"/><text x=\"103\" y=\"64\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\" font-family=\"inherit\">30<\/text><text x=\"103\" y=\"177\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"10\">Tarix<\/text><rect x=\"138\" y=\"100\" width=\"38\" height=\"60\" rx=\"4\" fill=\"#ffd479\"/><text x=\"157\" y=\"94\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\" font-family=\"inherit\">20<\/text><text x=\"157\" y=\"177\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"10\">Sport<\/text><rect x=\"192\" y=\"130\" width=\"38\" height=\"30\" rx=\"4\" fill=\"#ff8fab\"/><text x=\"211\" y=\"124\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"13\" font-family=\"inherit\">10<\/text><text x=\"211\" y=\"177\" text-anchor=\"middle\" fill=\"currentColor\" font-size=\"10\">Musiqa<\/text><\/svg><\/div>\n    <div class=\"namunaviy\">\n      <span class=\"tag\">Namunaviy yechim<\/span>\n      <p class=\"savol\">1-misol: Yuqoridagi doirada «Matematika» sektorining burchagini toping.<\/p>\n      <p class=\"yechim\">40% &rArr; 3.6° &middot; 40 = 144°<\/p>\n      <p class=\"savol\">2-misol: 240 o'quvchidan to'garakka qatnashuvchilar 60° li sektor bilan ko'rsatilgan. Ular nechta?<\/p>\n      <p class=\"yechim\">240 &middot; 60/360 = 40 ta<\/p>\n    <\/div>\n    <p>Mustaqil ishlash uchun:<\/p>\n    <ol class=\"mashqlar\" start=\"3\">\n      <li>25% ga mos sektor burchagini toping.<\/li>\n      <li>Sektor burchagi 72° bo'lsa, u necha foiz?<\/li>\n      <li>Ustunli diagrammada «Tarix» «Musiqa»dan necha marta ko'p?<\/li>\n      <li>300 kishidan 90 tasi velosipedda yuradi. Sektor burchagini toping.<\/li>\n    <\/ol>\n  <\/div>\n"]];
  function qosh(sec) {
    if (!sec || !sec.id || sec.querySelector("template.mz-tb")) return;
    var h2 = sec.querySelector("h2"), bosh = h2 ? h2.textContent : "", oy = sec.querySelector(".ka-toyin"), oyt = oy ? oy.textContent : ""; // sarlavha va o'yinlar qatori hisobga olinmaydi
    KARTA.forEach(function (k) {
      if (k[0] !== sec.id || sec.textContent.replace(bosh, "").replace(oyt, "").toLowerCase().indexOf(k[1]) > -1) return;
      var q = document.createElement("div"); q.className = "dts-karta"; q.innerHTML = k[2];
      var joy = sec.querySelectorAll(".dts-karta, .mz-boy, .xossa"), o = joy[joy.length - 1];
      while (o && o.parentNode.closest && o.parentNode.closest(".mz-boy, .dts-karta")) o = o.parentNode.closest(".mz-boy, .dts-karta");
      if (o) o.parentNode.insertBefore(q, o.nextSibling); else (sec.querySelector(".topic-body") || sec).appendChild(q);
    });
  }
  document.addEventListener("ka:mavzu-och", function (e) { qosh(e.detail); });
  function hammasi() { Array.prototype.forEach.call(document.querySelectorAll("section.topic[id]"), qosh); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hammasi); else hammasi();
})();
