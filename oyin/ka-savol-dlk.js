/*!
 * Kuvonch Academy — Daraja · Ildiz · Ko'rsatkichli · Logarifm (ka-savol-dlk.js)
 * Mavzular: dl1 Daraja, dl2 Ildiz, dl3 Ko'rsatkichli tenglamalar, dl4 Logarifm, dl5 Aralash
 * 1-daraja (oson): savoldagi va javobdagi har bir son −10 dan 10 gacha.
 * 2–3-daraja: sonlar 10 dan oshadi, misollar murakkablashadi.
 * kaSavol.register orqali barcha sinf o'yinlari va viktorinaga ulanadi. ES5.
 */
(function () {
  "use strict";
  var S = window.kaSavol; if (!S) return;

  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function F(n, d) {
    if (d === undefined) d = 1; if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d); n /= g; d /= g;
    var s = (n < 0 ? "−" : "") + Math.abs(n);
    return d === 1 ? s : s + "/" + d;
  }
  var SUP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", "−": "⁻", "+": "⁺", "x": "ˣ", "(": "⁽", ")": "⁾", "n": "ⁿ" };
  var SUB = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
  function mp(s, M) { return String(s).split("").map(function (c) { return M[c] || c; }).join(""); }
  function sp(s) { return mp(s, SUP); }
  function base(a) { return typeof a === "number" ? (a < 0 ? "(" + F(a) + ")" : F(a)) : a; }
  function pw(a, n) { return base(a) + sp(n); }
  function pv(a, n) { return n >= 0 ? F(Math.pow(a, n)) : F(1, Math.pow(a, -n)); }
  function lg(a, x) { return "log" + (typeof a === "number" ? mp(a, SUB) : "_(" + a + ")") + " " + x; }
  function rt(n, x) {
    x = String(x); var w = /^[0-9]+$/.test(x) ? x : "(" + x + ")";
    return (n === 2 ? "√" : n === 3 ? "∛" : n === 4 ? "∜" : sp(n) + "√") + w;
  }
  function coef(k, s) { return (k === 1 ? "" : F(k)) + "√" + s; }
  function x2(e) { return sp(e); } // daraja ko'rsatkichidagi ifoda: x+1 → ˣ⁺¹
  // 1-daraja: barcha sonlar −10..10 oralig'ida
  function small(s) { var m = String(s).match(/\d+/g) || []; for (var i = 0; i < m.length; i++) if (+m[i] > 10) return false; return true; }
  function fill(L, a, w, intAns) {
    var out = [], seen = {}; seen[a] = 1;
    w.forEach(function (v) { v = String(v); if (seen[v] || v === "NaN" || v.indexOf("Infinity") >= 0) return; if (L === 1 && !small(v)) return; seen[v] = 1; out.push(v); });
    var n = parseInt(String(a).replace("−", "-"), 10), t = 0;
    if (!isFinite(n)) n = 1;
    while (out.length < 4 && t++ < 200) {
      var c = L === 1 ? R(-10, 10) : n + R(-6, 6);
      var cs = F(c); if (!seen[cs]) { seen[cs] = 1; out.push(cs); }
    }
    return out;
  }
  function Q(L, q, a, w, steps, hint) { return { q: q, a: a, w: fill(L, a, w), steps: steps, hint: hint || "son", type: "text" }; }

  /* =============== 1. DARAJA =============== */
  function daraja(L) {
    var a, n, v, k;
    if (L === 1) {
      k = R(0, 5);
      if (k === 0) { // musbat asos
        var c = pick([[2, 2], [2, 3], [3, 2], [10, 1], [R(2, 9), 1], [R(2, 10), 0], [1, R(2, 9)]]); a = c[0]; n = c[1]; v = Math.pow(a, n);
        return Q(L, "Hisoblang: " + pw(a, n), F(v), [F(a * n), F(a + n), F(-v), n === 0 ? "0" : F(a), F(v + 1)],
          [n === 0 ? "Har qanday a ≠ 0 uchun a⁰ = 1" : n === 1 ? "a¹ = a" : pw(a, n) + " = " + Array(n + 1).join(a + "·").slice(0, -1) + " = " + v]);
      }
      if (k === 1) { // manfiy asos
        var c2 = pick([[-2, 2], [-2, 3], [-3, 2], [-1, R(2, 9)], [-R(2, 9), 1]]); a = c2[0]; n = c2[1]; v = Math.pow(a, n);
        return Q(L, "Hisoblang: " + pw(a, n), F(v), [F(-v), F(a * n), F(-a * n), F(Math.abs(a) + n)],
          [n % 2 === 0 ? "Manfiy sonning juft darajasi musbat" : "Manfiy sonning toq darajasi manfiy", pw(a, n) + " = " + F(v)]);
      }
      if (k === 2) { // −a² va (−a)²
        a = pick([2, 3]); v = -(a * a);
        return Q(L, "Hisoblang: −" + pw(a, 2), F(v), [F(a * a), F(-2 * a), F(2 * a)],
          ["Avval daraja: " + pw(a, 2) + " = " + a * a, "Keyin minus: −" + a * a]);
      }
      if (k === 3) { // a⁻¹
        a = R(2, 10);
        return Q(L, "Hisoblang: " + pw(a, -1), F(1, a), [F(-a), F(-1, a), F(a), "0"], ["a⁻¹ = 1/a", pw(a, -1) + " = " + F(1, a)]);
      }
      if (k === 4) { // ko'paytma
        var m = R(1, 2); n = 3 - m; a = 2;
        return Q(L, "Hisoblang: " + pw(2, m) + " · " + pw(2, n), "8", ["4", "6", "9", "2"], ["aᵐ · aⁿ = aᵐ⁺ⁿ", pw(2, m) + " · " + pw(2, n) + " = " + pw(2, 3) + " = 8"]);
      }
      a = pick([2, 3]); var top = a === 2 ? 3 : 2;
      return Q(L, "Hisoblang: " + pw(a, 5) + " : " + pw(a, 5 - top), F(Math.pow(a, top)), [F(a), F(top), F(a * top), F(Math.pow(a, top) + 1)],
        ["aᵐ : aⁿ = aᵐ⁻ⁿ", pw(a, 5) + " : " + pw(a, 5 - top) + " = " + pw(a, top) + " = " + Math.pow(a, top)]);
    }
    if (L === 2) {
      k = R(0, 4);
      if (k === 0) {
        do { a = R(2, 12); n = R(2, 4); v = Math.pow(a, n); } while (v > 2000 || v <= 10);
        return Q(L, "Hisoblang: " + pw(a, n), F(v), [F(a * n), F(Math.pow(a, n - 1)), F(Math.pow(a, n + 1)), F(v + a), F(v - a)],
          [pw(a, n) + " = " + Array(n + 1).join(a + "·").slice(0, -1) + " = " + v]);
      }
      if (k === 1) {
        a = R(2, 6); n = R(2, 3); v = Math.pow(a, n);
        return Q(L, "Hisoblang: " + pw(a, -n), F(1, v), [F(-v), F(-1, v), F(1, a * n), F(-a * n), F(v)],
          ["a⁻ⁿ = 1/aⁿ", pw(a, -n) + " = 1/" + pw(a, n) + " = " + F(1, v)]);
      }
      if (k === 2) {
        var p = R(1, 5), q; do { q = R(2, 7); } while (gcd(p, q) !== 1); n = R(2, 3); var neg = Math.random() < .5;
        var ans = neg ? F(Math.pow(q, n), Math.pow(p, n)) : F(Math.pow(p, n), Math.pow(q, n));
        return Q(L, "Hisoblang: (" + p + "/" + q + ")" + sp(neg ? -n : n), ans,
          [neg ? F(Math.pow(p, n), Math.pow(q, n)) : F(Math.pow(q, n), Math.pow(p, n)), F(p * n, q * n === p * n ? q : q * n + 1), F(Math.pow(p, n), q), F(p, Math.pow(q, n)), "−" + ans],
          [neg ? "(a/b)⁻ⁿ = (b/a)ⁿ" : "(a/b)ⁿ = aⁿ/bⁿ", "Javob: " + ans]);
      }
      if (k === 3) {
        a = pick([2, 3, 5]); var m2 = R(-2, 5), n2 = R(-2, 5); var e = m2 + n2;
        if (e < 2 || Math.pow(a, e) > 1000) { m2 = 3; n2 = 2; e = 5; a = 2; }
        return Q(L, "Hisoblang: " + pw(a, m2) + " · " + pw(a, n2), pv(a, e), [pv(a, m2 * n2 >= 0 && m2 * n2 < 8 ? m2 * n2 : e + 2), pv(a, e + 1), pv(a, e - 1), pv(a * a, e)],
          ["aᵐ · aⁿ = aᵐ⁺ⁿ", pw(a, m2) + " · " + pw(a, n2) + " = " + pw(a, e) + " = " + pv(a, e)]);
      }
      a = pick([2, 3]); var m3 = R(6, 9), n3 = R(1, 4), e3 = m3 - n3; if (Math.pow(a, e3) > 800) { n3 = m3 - 4; e3 = 4; }
      return Q(L, "Hisoblang: " + pw(a, m3) + " : " + pw(a, n3), pv(a, e3), [pv(a, e3 + 1), pv(a, e3 - 1), F(m3 / n3 === Math.floor(m3 / n3) ? Math.pow(a, m3 / n3) : a * e3)],
        ["aᵐ : aⁿ = aᵐ⁻ⁿ", pw(a, m3) + " : " + pw(a, n3) + " = " + pw(a, e3) + " = " + pv(a, e3)]);
    }
    // L3
    k = R(0, 3);
    if (k === 0) { // ratsional ko'rsatkich
      var r = R(2, 5), qq = r <= 3 ? pick([2, 3, 4]) : pick([2, 3]), b = Math.pow(r, qq), pp = pick([1, 2, 3, -1, -2]);
      if (Math.abs(pp) >= qq + 1) pp = qq === 2 ? 3 : pp;
      var ans3 = pv(r, pp);
      return Q(L, "Hisoblang: " + b + "^(" + F(pp, qq) + ")", ans3, [pv(r, -pp), pv(r, pp + 1), F(b * pp, qq), F(r * pp), pv(b, pp > 0 ? 1 : -1)],
        ["a^(p/q) = (ᵠ√a)ᵖ", rt(qq, b) + " = " + r, "Javob: " + pw(r, pp) + " = " + ans3]);
    }
    if (k === 1) { // (aᵐ)ⁿ · aᵏ : aʲ
      a = pick([2, 3]); var m = R(2, 3), nn = R(2, 3), kk = R(-3, 3), j, e;
      do { j = R(1, 9); e = m * nn + kk - j; } while (e < -3 || e > (a === 2 ? 7 : 4));
      return Q(L, "Hisoblang: (" + pw(a, m) + ")" + sp(nn) + " · " + pw(a, kk) + " : " + pw(a, j), pv(a, e),
        [pv(a, m + nn + kk - j), pv(a, e + 1), pv(a, e - 1), pv(a, -e)],
        ["(aᵐ)ⁿ = aᵐⁿ → " + pw(a, m * nn), "Ko'rsatkich: " + m * nn + (kk < 0 ? " − " + (-kk) : " + " + kk) + " − " + j + " = " + e, "Javob: " + pw(a, e) + " = " + pv(a, e)]);
    }
    if (k === 2) { // 4ᵐ · 2ᵏ
      var rr = pick([2, 3]), A = rr * rr, mm = R(2, 4), kq, ee;
      do { kq = R(-6, 2); ee = 2 * mm + kq; } while (ee < 0 || ee > (rr === 2 ? 8 : 4));
      return Q(L, "Hisoblang: " + pw(A, mm) + " · " + pw(rr, kq), pv(rr, ee), [pv(rr, mm + kq >= 0 ? mm + kq : ee + 1), pv(rr, ee + 1), pv(A, Math.max(0, mm + kq)), pv(rr, ee - 1)],
        [pw(A, mm) + " = " + pw(rr, 2 * mm), "Ko'rsatkichlar yig'indisi: " + 2 * mm + (kq < 0 ? " − " + (-kq) : " + " + kq) + " = " + ee, "Javob: " + pv(rr, ee)]);
    }
    a = R(11, 20); n = 2; v = a * a; var s3 = R(2, 4);
    return Q(L, "Hisoblang: " + pw(-a, 2) + " − " + pw(s3, 3), F(v - s3 * s3 * s3), [F(-v - s3 * s3 * s3), F(v - 3 * s3), F(-v + s3 * s3 * s3), F(v + s3 * s3 * s3)],
      [pw(-a, 2) + " = " + v, pw(s3, 3) + " = " + s3 * s3 * s3, v + " − " + s3 * s3 * s3 + " = " + (v - s3 * s3 * s3)]);
  }

  /* =============== 2. ILDIZ =============== */
  function ildiz(L) {
    var k, a, b;
    if (L === 1) {
      k = R(0, 5);
      if (k === 0) { a = pick([0, 1, 2, 3]); return Q(L, "Hisoblang: " + rt(2, a * a), F(a), [F(a * a), F(-a), F(a + 1), F(2 * a)], ["√(a²) = a, chunki " + pw(a, 2) + " = " + a * a]); }
      if (k === 1) { a = pick([2, -2, 1, -1]); var c = a * a * a; return Q(L, "Hisoblang: " + rt(3, F(c)), F(a), [F(-a), F(c), F(3 * a), F(a * a)], ["∛(a³) = a", pw(a, 3) + " = " + F(c) + " → " + F(a)]); }
      if (k === 2) { a = R(2, 10); return Q(L, "Hisoblang: √" + a + " · √" + a, F(a), [F(a * a), "√" + a, F(2 * a), F(a - 1)], ["√a · √a = a"]); }
      if (k === 3) { var pr = pick([[2, 8, 4], [2, 2, 2], [3, 3, 3], [1, 9, 3], [1, 4, 2]]); return Q(L, "Hisoblang: √" + pr[0] + " · √" + pr[1], F(pr[2]), [F(pr[0] * pr[1]), F(pr[0] + pr[1]), "√" + (pr[0] + pr[1]), F(pr[2] + 1)], ["√a · √b = √(ab)", "√" + pr[0] * pr[1] + " = " + pr[2]]); }
      if (k === 4) { var pq = pick([[1, 4], [1, 9], [4, 9], [9, 4], [1, 1]]); var p1 = Math.sqrt(pq[0]), q1 = Math.sqrt(pq[1]); return Q(L, "Hisoblang: √(" + pq[0] + "/" + pq[1] + ")", F(p1, q1), [F(pq[0], q1), F(p1, pq[1]), F(q1, p1), F(pq[0], pq[1])], ["√(a/b) = √a / √b", "√" + pq[0] + " = " + p1 + ", √" + pq[1] + " = " + q1]); }
      a = R(2, 10); return Q(L, "Hisoblang: (√" + a + ")²", F(a), [F(a * a), F(2 * a), "√" + a, F(-a)], ["(√a)² = a"]);
    }
    if (L === 2) {
      k = R(0, 4);
      if (k === 0) { a = R(4, 20); return Q(L, "Hisoblang: " + rt(2, a * a), F(a), [F(a * a / 2 === Math.floor(a * a / 2) ? a * a / 2 : a + 2), F(a + 1), F(a - 1), F(2 * a)], [a + "² = " + a * a + " → √" + a * a + " = " + a]); }
      if (k === 1) { a = R(3, 6) * pick([1, -1]); var c3 = a * a * a; return Q(L, "Hisoblang: " + rt(3, F(c3)), F(a), [F(-a), F(Math.round(c3 / 3)), F(a * a), F(a + 1)], ["∛(a³) = a", pw(a, 3) + " = " + F(c3)]); }
      if (k === 2) { var nr = pick([4, 4, 5]); a = nr === 4 ? R(2, 4) : R(2, 3) * pick([1, -1]); var v4 = Math.pow(a, nr); return Q(L, "Hisoblang: " + rt(nr, F(v4)), F(a), [F(-a), F(v4 / 2 === Math.floor(v4 / 2) ? v4 / 2 : a + 2), F(a * nr), F(a + 1)], [nr === 4 ? "Juft daraja ildizi — manfiy emas" : "Toq daraja ildizi — ishorani saqlaydi", pw(a, nr) + " = " + F(v4)]); }
      if (k === 3) { var s = pick([2, 3, 5]), x = R(1, 3), y = R(2, 4); return Q(L, "Hisoblang: √" + s * x * x + " · √" + s * y * y, F(s * x * y), [F(s * x * y * 2), F(s * x * x + s * y * y), F(x * y), F(s * x * y + s)], ["√a · √b = √(ab)", "√" + s * x * x * s * y * y + " = " + s * x * y]); }
      var p, q; do { p = R(1, 12); q = R(2, 13); } while (gcd(p, q) !== 1);
      return Q(L, "Hisoblang: √(" + p * p + "/" + q * q + ")", F(p, q), [F(q, p), F(p * p, q), F(p, q * q), F(p + 1, q)], ["√(a/b) = √a / √b", "√" + p * p + " = " + p + ",  √" + q * q + " = " + q]);
    }
    k = R(0, 2);
    var s3 = pick([2, 3, 5, 6, 7]), k3 = R(2, 6);
    if (k === 0) return Q(L, "Ildiz ostidan chiqaring: " + rt(2, k3 * k3 * s3), coef(k3, s3), [coef(k3 + 1, s3), coef(k3 * k3, s3), coef(s3, k3), F(k3 * s3), coef(k3, s3 + 1)],
      [k3 * k3 * s3 + " = " + k3 * k3 + " · " + s3, "√" + k3 * k3 + " = " + k3, "Javob: " + coef(k3, s3)], "a√b");
    if (k === 1) { var x3 = R(1, 4), y3 = R(2, 5); if (x3 === y3) y3++; return Q(L, "Soddalashtiring: " + rt(2, x3 * x3 * s3) + " + " + rt(2, y3 * y3 * s3), coef(x3 + y3, s3), [coef(x3 * y3, s3), "√" + (x3 * x3 + y3 * y3) * s3, coef(x3 + y3, 2 * s3), coef(x3 + y3 + 1, s3)],
      ["√" + x3 * x3 * s3 + " = " + coef(x3, s3), "√" + y3 * y3 * s3 + " = " + coef(y3, s3), "Javob: " + coef(x3 + y3, s3)], "a√b"); }
    return Q(L, "Maxrajni irratsionallikdan qutqaring: " + k3 * s3 + "/√" + s3, coef(k3, s3), [coef(k3 * s3, s3), F(k3 * s3), F(k3), coef(k3 + 1, s3)],
      ["Surat va maxrajni √" + s3 + " ga ko'paytiramiz", k3 * s3 + "√" + s3 + " / " + s3 + " = " + coef(k3, s3)], "a√b");
  }

  /* =============== 3. KO'RSATKICHLI TENGLAMALAR =============== */
  function korsat(L) {
    var k, a, n, b;
    if (L === 1) {
      k = R(0, 3);
      if (k === 0) { var c = pick([[2, 1], [2, 2], [2, 3], [3, 1], [3, 2], [R(2, 10), 1], [R(2, 10), 0]]); a = c[0]; n = c[1]; b = Math.pow(a, n);
        return Q(L, "Tenglamani yeching: " + a + "ˣ = " + b, F(n), [F(n + 1), F(n - 1), F(b), b % a === 0 && b / a !== n ? F(b / a) : F(-n)], [b + " = " + pw(a, n), "Asoslar teng → x = " + n], "x = ?"); }
      if (k === 1) { var c2 = pick([[2, 1], [2, 2], [2, 3], [3, 2], [R(2, 10), 1]]); a = c2[0]; n = c2[1]; b = Math.pow(a, n);
        return Q(L, "Tenglamani yeching: " + a + "ˣ = 1/" + b, F(-n), [F(n), F(1, n), F(-1, n), F(-n - 1)], ["1/" + b + " = " + pw(a, -n), "x = " + F(-n)], "x = ?"); }
      if (k === 2) { var c3 = pick([[2, 2], [2, 3], [3, 2]]); a = c3[0]; n = c3[1]; b = Math.pow(a, n);
        return Q(L, "Tenglamani yeching: (1/" + a + ")ˣ = " + b, F(-n), [F(n), F(1, n), F(-n + 1), F(b)], ["(1/" + a + ")ˣ = " + pw(a, "−x"), "−x = " + n + " → x = " + F(-n)], "x = ?"); }
      var kk = pick([1, -1]); n = R(1, 3); a = 2; b = Math.pow(2, n);
      return Q(L, "Tenglamani yeching: 2" + x2(kk > 0 ? "x+1" : "x-1") + " = " + b, F(n - kk), [F(n + kk), F(n), F(b - kk), F(-n)], [b + " = " + pw(2, n), "x " + (kk > 0 ? "+ 1" : "− 1") + " = " + n + " → x = " + (n - kk)], "x = ?");
    }
    if (L === 2) {
      k = R(0, 3);
      if (k === 0) { do { a = R(2, 9); n = R(2, 5); b = Math.pow(a, n); } while (b <= 10 || b > 3000);
        return Q(L, "Tenglamani yeching: " + a + "ˣ = " + b, F(n), [F(n + 1), F(n - 1), F(b / a), F(a * n === b ? n + 2 : Math.round(b / n))], [b + " = " + pw(a, n), "x = " + n], "x = ?"); }
      if (k === 1) { a = R(2, 5); n = R(2, 4); var kq = R(-5, 5) || 3; b = Math.pow(a, n);
        return Q(L, "Tenglamani yeching: " + a + x2("x" + (kq > 0 ? "+" : "-") + Math.abs(kq)) + " = " + b, F(n - kq), [F(n + kq), F(n), F(kq - n), F(n - kq + 1)], [b + " = " + pw(a, n), "x " + (kq > 0 ? "+ " : "− ") + Math.abs(kq) + " = " + n, "x = " + (n - kq)], "x = ?"); }
      if (k === 2) { var rp = pick([[2, 2], [2, 3], [3, 2], [5, 2]]), r = rp[0], p = rp[1], m; do { m = R(1, r === 2 ? 7 : 4); } while (m % p === 0);
        var A = Math.pow(r, p), B = Math.pow(r, m);
        return Q(L, "Tenglamani yeching: " + A + "ˣ = " + B, F(m, p), [F(p, m), F(m), F(m - p), F(m, p + 1)], [A + " = " + pw(r, p) + ",  " + B + " = " + pw(r, m), p + "x = " + m + " → x = " + F(m, p)], "x = ?"); }
      a = R(2, 5); n = R(2, 4); b = Math.pow(a, n);
      return Q(L, "Tenglamani yeching: (1/" + a + ")ˣ = " + b, F(-n), [F(n), F(1, n), F(-n + 1), F(-n - 1)], ["(1/" + a + ")ˣ = " + pw(a, "−x"), "−x = " + n + " → x = " + F(-n)], "x = ?");
    }
    k = R(0, 2);
    if (k === 0) { a = R(2, 5); n = R(1, 4); var V = (a + 1) * Math.pow(a, n);
      return Q(L, "Tenglamani yeching: " + a + x2("x+1") + " + " + a + "ˣ = " + V, F(n), [F(n + 1), F(n - 1), F(Math.pow(a, n)), F(V / a === Math.floor(V / a) ? V / a : n + 2)],
        [a + "ˣ(" + a + " + 1) = " + V, a + "ˣ = " + Math.pow(a, n), "x = " + n], "x = ?"); }
    if (k === 1) { a = pick([2, 3]); var m1 = R(0, 2), n1 = R(m1 + 1, 3), s1 = Math.pow(a, m1) + Math.pow(a, n1), pr = Math.pow(a, m1 + n1);
      return Q(L, a * a + "ˣ − " + s1 + "·" + a + "ˣ + " + pr + " = 0 tenglama ildizlari yig'indisini toping", F(m1 + n1), [F(s1), F(pr), F(m1 * n1 === m1 + n1 ? m1 + n1 + 2 : m1 * n1), F(m1 + n1 + 1)],
        [a + "ˣ = t deb belgilaymiz: t² − " + s1 + "t + " + pr + " = 0", "t₁ = " + Math.pow(a, m1) + ", t₂ = " + Math.pow(a, n1), "x₁ = " + m1 + ", x₂ = " + n1 + " → yig'indi " + (m1 + n1)], "son"); }
    a = pick([2, 3]); var kx = R(2, 3), x = R(1, 3), cc = R(-4, 2) || -1, e = kx * x + cc;
    return Q(L, "Tenglamani yeching: " + a + x2(kx + "x" + (cc < 0 ? "-" + (-cc) : "+" + cc)) + " = " + pv(a, e), F(x), [F(e), F(x + 1), F(e - cc), F(-x)],
      [pv(a, e) + " = " + pw(a, e), kx + "x " + (cc < 0 ? "− " + (-cc) : "+ " + cc) + " = " + e, "x = " + x], "x = ?");
  }

  /* =============== 4. LOGARIFM =============== */
  function logarifm(L) {
    var k, a, n, b;
    if (L === 1) {
      k = R(0, 5);
      if (k === 0) { var c = pick([[2, 1], [2, 2], [2, 3], [3, 1], [3, 2], [R(2, 10), 1], [R(2, 10), 0]]); a = c[0]; n = c[1]; b = Math.pow(a, n);
        return Q(L, "Hisoblang: " + lg(a, b), F(n), [F(n + 1), F(n - 1), F(b), F(-n)], [pw(a, n) + " = " + b + " → " + lg(a, b) + " = " + n]); }
      if (k === 1) { var c2 = pick([[2, 1], [2, 2], [3, 2], [2, 3], [10, 1]]); a = c2[0]; n = c2[1]; b = Math.pow(a, n);
        return Q(L, "Hisoblang: " + lg(a, "(1/" + b + ")"), F(-n), [F(n), F(1, n), F(-1, n), F(-n - 1)], ["1/" + b + " = " + pw(a, -n), "Javob: " + F(-n)]); }
      if (k === 2) { var t = pick([["lg 10", 1], ["lg 1", 0], ["lg (1/10)", -1], ["ln e", 1], ["ln 1", 0], ["ln e²", 2], ["ln e³", 3]]);
        return Q(L, "Hisoblang: " + t[0], F(t[1]), [F(t[1] + 1), F(t[1] - 1), "10", "e"], ["lg = log₁₀,  ln = logₑ", t[0] + " = " + F(t[1])]); }
      if (k === 3) { a = R(2, 9); b = R(2, 10); if (a === b) b = a === 10 ? 2 : a + 1;
        return Q(L, "Hisoblang: " + a + "^(" + lg(a, b) + ")", F(b), [F(a), F(a * b > 10 ? a + 1 : a * b), F(b - 1), "1"], ["Asosiy logarifmik ayniyat: a^(logₐ b) = b"]); }
      if (k === 4) { a = R(2, 10); var bb = R(2, 10);
        return Q(L, "Hisoblang: " + lg(a, a) + " + " + lg(bb, 1), "1", ["0", "2", F(a), "−1"], [lg(a, a) + " = 1", lg(bb, 1) + " = 0", "1 + 0 = 1"]); }
      return Q(L, "Hisoblang: " + lg(2, 2) + " + " + lg(2, 4), "3", ["2", "4", "6", "8"], [lg(2, 2) + " = 1, " + lg(2, 4) + " = 2", "1 + 2 = 3"]);
    }
    if (L === 2) {
      k = R(0, 4);
      if (k === 0) { do { a = R(2, 9); n = R(2, 5); b = Math.pow(a, n); } while (b <= 10 || b > 3000);
        return Q(L, "Hisoblang: " + lg(a, b), F(n), [F(n + 1), F(n - 1), F(Math.round(b / a)), F(-n)], [pw(a, n) + " = " + b, "Javob: " + n]); }
      if (k === 1) { n = R(2, 6) * pick([1, -1]); var arg = n > 0 ? String(Math.pow(10, n)) : "0," + Array(-n).join("0") + "1";
        return Q(L, "Hisoblang: lg " + arg, F(n), [F(-n), F(n + 1), F(n - 1), F(Math.abs(n) * 10)], [arg + " = " + pw(10, n), "lg " + arg + " = " + n]); }
      if (k === 2) { var rp = pick([[2, 2], [2, 3], [3, 2], [5, 2]]), r = rp[0], p = rp[1], m; do { m = R(1, r === 2 ? 7 : 4) * pick([1, 1, -1]); } while (m % p === 0);
        return Q(L, "Hisoblang: " + lg(Math.pow(r, p), pv(r, m)), F(m, p), [F(p, m), F(m), F(-m, p), F(m, p + 1)], ["logₐᵏ b = (1/k)·logₐ b", lg(r, pv(r, m)) + " = " + m, "Javob: " + F(m, p)]); }
      if (k === 3) { a = R(2, 5); n = R(2, 4); b = Math.pow(a, n);
        return Q(L, "Hisoblang: " + lg("1/" + a, b), F(-n), [F(n), F(1, n), F(-1, n), F(b)], ["(1/" + a + ")" + sp(-n) + " = " + b, "Javob: " + F(-n)]); }
      a = R(2, 9); b = R(11, 30);
      return Q(L, "Hisoblang: " + a + "^(" + lg(a, b) + ")", F(b), [F(a), F(a * b), F(b - a), F(b + a)], ["a^(logₐ b) = b"]);
    }
    k = R(0, 3);
    if (k === 0) { var cs = pick([[6, 4, 9, 2], [6, 2, 18, 2], [10, 4, 25, 2], [10, 20, 50, 3], [12, 3, 48, 2], [3, 9, 27, 5], [2, 4, 16, 6], [5, 5, 25, 3]]);
      return Q(L, "Hisoblang: " + lg(cs[0], cs[1]) + " + " + lg(cs[0], cs[2]), F(cs[3]), [F(cs[1] * cs[2]), F(cs[3] + 1), F(cs[3] - 1), F(cs[1] + cs[2])],
        ["logₐ x + logₐ y = logₐ(xy)", lg(cs[0], cs[1] * cs[2]) + " = " + cs[3]]); }
    if (k === 1) { var c = pick([2, 3, 5]), kk = R(1, 3), y = R(2, 7), x = y * Math.pow(c, kk);
      return Q(L, "Hisoblang: " + lg(c, x) + " − " + lg(c, y), F(kk), [F(x - y), F(kk + 1), F(x / y), F(kk - 1)], ["logₐ x − logₐ y = logₐ(x/y)", lg(c, x / y) + " = " + kk]); }
    if (k === 2) { a = R(2, 5); n = R(2, 4); var kq = R(-8, 8) || 5; var X = Math.pow(a, n) + kq;
      return Q(L, "Tenglamani yeching: " + lg(a, "(x " + (kq > 0 ? "− " + kq : "+ " + (-kq)) + ")") + " = " + n, F(X), [F(Math.pow(a, n)), F(Math.pow(a, n) - kq), F(a * n + kq), F(n + kq)],
        ["x " + (kq > 0 ? "− " + kq : "+ " + (-kq)) + " = " + pw(a, n) + " = " + Math.pow(a, n), "x = " + X], "x = ?"); }
    var c4 = pick([2, 3, 5]), t4 = R(2, 4);
    return Q(L, "Hisoblang: 2·" + lg(c4, c4 * t4) + " − " + lg(c4, t4 * t4), "2", ["1", "3", "4", F(c4)], ["2·" + lg(c4, c4 * t4) + " = " + lg(c4, c4 * c4 * t4 * t4), lg(c4, (c4 * c4 * t4 * t4) + "/" + t4 * t4) + " = " + lg(c4, c4 * c4) + " = 2"]);
  }

  var GEN = { dl1: daraja, dl2: ildiz, dl3: korsat, dl4: logarifm };
  GEN.dl5 = function (L) { return pick([daraja, ildiz, korsat, logarifm])(L); };
  S.registerAll(GEN, { dl1: "Daraja (qiymatini topish)", dl2: "Ildiz (qiymatini topish)", dl3: "Ko'rsatkichli tenglamalar", dl4: "Logarifm (qiymatini topish)", dl5: "Aralash: daraja, ildiz, logarifm" });
  window.KA_DLK = GEN;
})();
