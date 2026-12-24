/*!
 * Kuvonch Academy — viktorina sertifikati (PDF), internet va kutubxonasiz.
 * Rangli (standart) yoki d.bw = true — oq-qora, oddiy printer uchun.
 * API: kaSertifikat.canvas(d, w) / .pdf([d, ...], cb?) -> Blob / .save(blob, nom) / .share(blob, nom) -> Promise<bool>
 *   d = { name, full, group, topic, rank, of, correct, total, score, date, kind? }
 */
(function () {
  "use strict";
  if (window.kaSertifikat) return;
  var SERIF = "Georgia, 'Times New Roman', 'Noto Serif', 'DejaVu Serif', serif";
  var SANS = "'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif";
  var INK = "#111";
  var VERIFY = "https://kuvonch.uz/tekshir.html#";
  var BASE = (function () { var c = document.currentScript; return c && c.src ? c.src.replace(/[^/]*$/, "") : ""; })();
  // QR kod kutubxonasi (oflayn nusxa, bo'lmasa CDN)
  var qrP = window.qrcode ? Promise.resolve() : new Promise(function (ok) {
    var srcs = [BASE + "vendor/qrcode-1.4.4.min.js", "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"], i = 0;
    (function next() { if (window.qrcode || i >= srcs.length) return ok(); var e = document.createElement("script"); e.src = srcs[i++]; e.onload = function () { ok(); }; e.onerror = next; document.head.appendChild(e); })();
  });
  // O'qituvchi imzosi (imzo.png — shaffof fon) va ismi: har bir sertifikatga avtomatik qo'yiladi
  var IMZO_ISM = "Mashrapov Quvonchbek";
  // Imzo rasmi foydalanuvchi so'rovi bilan olib tashlangan (2026-12-19): sertifikatda imzo uchun bo'sh chiziq qoladi
  var imzo = null, imzoP = Promise.resolve();
  function b64u(str) { var b = new TextEncoder().encode(str), bin = ""; for (var i = 0; i < b.length; i++) bin += String.fromCharCode(b[i]); return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function unb64u(t) { t = String(t).replace(/-/g, "+").replace(/_/g, "/"); while (t.length % 4) t += "="; var bin = atob(t), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new TextDecoder().decode(u); }
  // Sertifikat ma'lumoti -> tekshirish havolasi (QR ichida). Serversiz: raqam ma'lumotdan hisoblanadi, o'zgartirilsa mos kelmaydi.
  function packD(d) {
    var o = { n: String(d.full || d.name || ""), t: String(d.topic || ""), c: d.correct | 0, a: d.total | 0, s: d.score | 0, d: String(d.date || "") };
    if (d.full && d.name && d.name !== d.full) o.m = d.name;
    if (d.group) o.g = String(d.group); if (d.rank) { o.r = d.rank; o.o = d.of; } if (d.kind) o.k = d.kind;
    if (d.unvon && d.unvon.name) o.u = [d.unvon.name, d.unvon.stars | 0];
    if (d.theme) { o.h = d.theme; delete o.u; if (d.games) o.n2 = d.games; }
    o.x = certNo(d); return o;
  }
  function unpackD(o) {
    var d = { full: o.n, name: o.m || o.n, topic: o.t, correct: o.c, total: o.a, score: o.s, date: o.d, group: o.g || "", rank: o.r || 0, of: o.o || 0, kind: o.k || "" };
    if (o.u) d.unvon = { name: o.u[0], stars: o.u[1] };
    if (o.h) { d.theme = o.h; if (o.n2) d.games = o.n2; }
    if (!d.kind) delete d.kind; return d;
  }
  function verifyUrl(d) { return VERIFY + b64u(JSON.stringify(packD(d))); }
  function decode(hash) { try { var o = JSON.parse(unb64u(String(hash).replace(/^#/, ""))); var d = unpackD(o); return { d: d, no: o.x, ok: o.x === certNo(d) }; } catch (e) { return null; } }
  function drawQr(ctx, text, x, y, size, color) {
    if (!window.qrcode) return false;
    try { var q = window.qrcode(0, "L"); q.addData(unescape(encodeURIComponent(text))); q.make(); } catch (e) { return false; }
    var n = q.getModuleCount(), m = size / (n + 2);
    ctx.save(); ctx.fillStyle = "#fff"; ctx.fillRect(x, y, size, size); ctx.fillStyle = color;
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) ctx.fillRect(Math.floor(x + (c + 1) * m), Math.floor(y + (r + 1) * m), Math.ceil(m), Math.ceil(m));
    ctx.restore(); return true;
  }

  function spaced(ctx, text, x, y, sp) { // markazlashtirilgan, harflar orasi ochiq matn
    var chars = String(text).split(""), w = 0, i;
    for (i = 0; i < chars.length; i++) w += ctx.measureText(chars[i]).width + (i < chars.length - 1 ? sp : 0);
    var cx = x - w / 2, al = ctx.textAlign; ctx.textAlign = "left";
    for (i = 0; i < chars.length; i++) { ctx.fillText(chars[i], cx, y); cx += ctx.measureText(chars[i]).width + sp; }
    ctx.textAlign = al; return w;
  }
  function fitFont(ctx, text, maxW, size, min, fam, weight) {
    var s = size; do { ctx.font = (weight || "") + " " + s + "px " + fam; if (ctx.measureText(text).width <= maxW) break; s -= 2; } while (s > min);
    return s;
  }
  function wrap(ctx, text, maxW) {
    var words = String(text).split(/\s+/), lines = [], cur = "";
    words.forEach(function (w) { var t = cur ? cur + " " + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function diamond(ctx, x, y, r, fill) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); if (fill) ctx.fill(); else ctx.stroke(); }
  function corner(ctx, x, y, sx, sy, k) { // burchak bezagi
    ctx.lineWidth = 2 * k;
    ctx.beginPath(); ctx.moveTo(x, y + sy * 70 * k); ctx.lineTo(x, y); ctx.lineTo(x + sx * 70 * k, y); ctx.stroke();
    ctx.lineWidth = 1.2 * k;
    ctx.beginPath(); ctx.arc(x + sx * 22 * k, y + sy * 22 * k, 13 * k, 0, Math.PI * 2); ctx.stroke();
    diamond(ctx, x + sx * 22 * k, y + sy * 22 * k, 5 * k, true);
    ctx.beginPath(); ctx.moveTo(x + sx * 44 * k, y + sy * 10 * k); ctx.lineTo(x + sx * 90 * k, y + sy * 10 * k); ctx.moveTo(x + sx * 10 * k, y + sy * 44 * k); ctx.lineTo(x + sx * 10 * k, y + sy * 90 * k); ctx.stroke();
  }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul ? Math.imul(h, 16777619) : (h * 16777619) | 0; } return (h >>> 0).toString(36).toUpperCase(); }
  function certNo(d) { var h = hash([d.full || d.name, d.topic, d.date, d.score, d.correct].join("|")); return "KA-" + ("000000" + h).slice(-6); }
  // Faol ishtirokchi: 1–3-o'rin emas va natija 70% dan past (lekin kamida bitta to'g'ri javob bor)
  function isFaol(d) { var a = d.total ? (d.correct || 0) / d.total : 0; return !(d.rank >= 1 && d.rank <= 3) && d.correct > 0 && a < 0.7 && d.kind !== "KURS SERTIFIKATI"; }
  function kindOf(d) { if (d.theme === "gold") return "OLTIN SERTIFIKAT · FAXRIY"; if (isFaol(d)) return "FAOL ISHTIROKCHI SERTIFIKATI"; return d.kind || (d.correct && d.rank === 1 ? "1-O'RIN · G'OLIB" : d.correct && d.rank === 2 ? "2-O'RIN · SOVRINDOR" : d.correct && d.rank === 3 ? "3-O'RIN · SOVRINDOR" : "JONLI VIKTORINA"); }
  /* Unvon — o'quvchi nechta savolni to'g'ri yechganiga qarab (fan nomidan qat'i nazar).
     [chegara (aniqlik ulushi), unvon, yulduzlar, ekrandagi belgi] */
  var UNVON = [[1, "Mutlaq bilimdon", 5, "🏆"], [0.9, "Oltin bilimdon", 5, "🥇"], [0.75, "Kumush bilimdon", 4, "🥈"], [0.6, "Bronza bilimdon", 3, "🥉"],
    [0.4, "Zukko izlanuvchi", 2, "📘"], [1e-6, "Faol ishtirokchi", 1, "✨"], [0, "Ishtirokchi", 0, "🌱"]];
  function unvon(correct, total) {
    var a = total ? Math.max(0, correct || 0) / total : 0;
    for (var i = 0; i < UNVON.length; i++) if (a >= UNVON[i][0] - 1e-9) return { name: UNVON[i][1], stars: UNVON[i][2], icon: UNVON[i][3], pct: Math.round(a * 100) };
    return { name: "Ishtirokchi", stars: 0, icon: "🌱", pct: 0 };
  }
  function star(ctx, x, y, r, fill) { // besh qirrali yulduz: to'ldirilgan (qo'lga kiritilgan) yoki faqat chiziq (oq-qora printer uchun)
    ctx.beginPath();
    for (var i = 0; i < 10; i++) { var an = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx[i ? "lineTo" : "moveTo"](x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
    ctx.closePath(); if (fill) ctx.fill(); else ctx.stroke();
  }

  /* Ranglar: d.bw = true bo'lsa — oq-qora (printer uchun), aks holda rangli (sayt ranglari: binafsha–ko'k–to'q sariq + oltin) */
  function palette(d) {
    if (d && d.theme === "gold" && !d.bw) return { bw: false, gold3: true, ink: "#3b2604", text: "#5a3f0d", name: "#4a2c00", title: null, accent: "#8a5a00", accent2: "#a8740c", gold: "#b8860b", frame: null, line: "#c99a1e", star: "#f2b01e",
      boxes: [["#a8740c", "#fff4cc"], ["#a8740c", "#fff4cc"], ["#a8740c", "#fff4cc"], ["#a8740c", "#fff4cc"]] };
    if (d && d.bw) return { bw: true, ink: INK, text: INK, name: INK, title: INK, accent: INK, accent2: INK, gold: INK, frame: INK, line: INK, star: INK, boxes: [[INK, null], [INK, null], [INK, null], [INK, null]] };
    return { bw: false, ink: "#1d1640", text: "#3a3558", name: "#2a1a7a", title: null, accent: "#5b3df0", accent2: "#2f6df6", gold: "#c99a1e", frame: null, line: "#d4a72c", star: "#f2b01e",
      boxes: [["#6c4cf5", "#f1edff"], ["#2f6df6", "#e8f1ff"], ["#ef7a1a", "#fff2e5"], ["#1e9e5a", "#e7f8ee"]] };
  }
  function goldGrad(ctx, x0, x1) { var g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, "#a8740c"); g.addColorStop(0.3, "#f5c542"); g.addColorStop(0.5, "#fff1b0"); g.addColorStop(0.7, "#f0b72f"); g.addColorStop(1, "#a8740c"); return g; }
  function medal(ctx, x, y, r, k, pct) { // oltin rozetka + lentalar
    ctx.save();
    ctx.fillStyle = "#5b3df0"; ctx.beginPath(); ctx.moveTo(x - r * 0.55, y + r * 0.5); ctx.lineTo(x - r * 0.95, y + r * 1.75); ctx.lineTo(x - r * 0.55, y + r * 1.5); ctx.lineTo(x - r * 0.3, y + r * 1.8); ctx.lineTo(x - r * 0.05, y + r * 0.6); ctx.fill();
    ctx.fillStyle = "#ef7a1a"; ctx.beginPath(); ctx.moveTo(x + r * 0.55, y + r * 0.5); ctx.lineTo(x + r * 0.95, y + r * 1.75); ctx.lineTo(x + r * 0.55, y + r * 1.5); ctx.lineTo(x + r * 0.3, y + r * 1.8); ctx.lineTo(x + r * 0.05, y + r * 0.6); ctx.fill();
    ctx.beginPath(); for (var i = 0; i < 48; i++) { var a = i * Math.PI / 24, rr = i % 2 ? r : r * 0.9; ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath();
    var g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, "#fff3b8"); g.addColorStop(0.55, "#f2b01e"); g.addColorStop(1, "#a8740c"); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2 * k; ctx.strokeStyle = "#fff6cf"; ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#6b4505"; ctx.textAlign = "center"; ctx.font = "bold " + Math.round(r * 0.42) + "px " + SERIF; ctx.fillText(pct + "%", x, y + r * 0.14);
    ctx.font = "bold " + Math.round(r * 0.16) + "px " + SANS; ctx.fillText("NATIJA", x, y + r * 0.42);
    ctx.restore();
  }

  function canvas(d, W) {
    W = W || 1754; var Hh = Math.round(W / 1.4142), k = W / 1754, P = palette(d);
    var c = document.createElement("canvas"); c.width = W; c.height = Hh;
    var ctx = c.getContext("2d"), cx = W / 2;
    if (P.bw) { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, Hh); }
    else {
      var bg = ctx.createLinearGradient(0, 0, W, Hh);
      if (P.gold3) { bg.addColorStop(0, "#fff3c4"); bg.addColorStop(0.5, "#fffdf3"); bg.addColorStop(1, "#ffe9a8"); } else { bg.addColorStop(0, "#fffaf0"); bg.addColorStop(0.5, "#ffffff"); bg.addColorStop(1, "#f4f0ff"); }
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, Hh);
      (P.gold3 ? [[0, 0, "rgba(242,176,30,.30)"], [W, Hh, "rgba(201,154,30,.30)"], [W, 0, "rgba(255,215,90,.22)"], [0, Hh, "rgba(255,215,90,.22)"]] :
      [[0, 0, "rgba(108,76,245,.16)"], [W, Hh, "rgba(239,122,26,.14)"], [W, 0, "rgba(47,109,246,.10)"], [0, Hh, "rgba(30,158,90,.08)"]]).forEach(function (b) {
        var rg = ctx.createRadialGradient(b[0], b[1], 0, b[0], b[1], 620 * k); rg.addColorStop(0, b[2]); rg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, Hh);
      });
      // fon naqshi: xira π va formulalar
      ctx.save(); ctx.globalAlpha = P.gold3 ? 0.07 : 0.045; ctx.fillStyle = P.gold3 ? "#b8860b" : "#5b3df0"; ctx.textAlign = "center"; ctx.font = "bold " + Math.round(520 * k) + "px " + SERIF; ctx.fillText("π", cx, Hh * 0.74); ctx.restore();
    }
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    // ramka
    var fr = P.bw ? INK : P.gold3 ? goldGrad(ctx, 0, W) : (function () { var g = ctx.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, "#6c4cf5"); g.addColorStop(0.5, "#2f6df6"); g.addColorStop(1, "#ef7a1a"); return g; })();
    ctx.strokeStyle = fr; ctx.lineWidth = (P.bw ? 9 : P.gold3 ? 24 : 16) * k; ctx.strokeRect(36 * k, 36 * k, W - 72 * k, Hh - 72 * k);
    ctx.strokeStyle = P.bw ? INK : goldGrad(ctx, 0, W);
    ctx.lineWidth = (P.bw ? 2 : 3) * k; ctx.strokeRect(58 * k, 58 * k, W - 116 * k, Hh - 116 * k);
    ctx.lineWidth = 1 * k; ctx.strokeRect(66 * k, 66 * k, W - 132 * k, Hh - 132 * k);
    ctx.strokeStyle = P.accent; ctx.fillStyle = P.bw ? INK : P.gold;
    corner(ctx, 82 * k, 82 * k, 1, 1, k); corner(ctx, W - 82 * k, 82 * k, -1, 1, k); corner(ctx, 82 * k, Hh - 82 * k, 1, -1, k); corner(ctx, W - 82 * k, Hh - 82 * k, -1, -1, k);
    // gerb: doira ichida π
    var ey = 168 * k;
    if (!P.bw) { var eg = ctx.createLinearGradient(cx - 56 * k, ey - 56 * k, cx + 56 * k, ey + 56 * k); eg.addColorStop(0, P.gold3 ? "#c99a1e" : "#6c4cf5"); eg.addColorStop(1, P.gold3 ? "#7a4f00" : "#2f6df6"); ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(cx, ey, 56 * k, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = P.bw ? INK : P.gold;
    ctx.lineWidth = 4 * k; ctx.beginPath(); ctx.arc(cx, ey, 56 * k, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = P.bw ? INK : "#fff3c4"; ctx.lineWidth = 1.2 * k; ctx.beginPath(); ctx.arc(cx, ey, 47 * k, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = P.bw ? INK : P.gold;
    for (var i = 0; i < 24; i++) { var an = i * Math.PI / 12; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * 60 * k, ey + Math.sin(an) * 60 * k); ctx.lineTo(cx + Math.cos(an) * 68 * k, ey + Math.sin(an) * 68 * k); ctx.stroke(); }
    ctx.fillStyle = P.bw ? INK : "#fff"; ctx.font = "bold " + Math.round(66 * k) + "px " + SERIF; ctx.fillText("π", cx, ey + 22 * k);
    ctx.fillStyle = P.accent; ctx.font = "bold " + Math.round(25 * k) + "px " + SANS; spaced(ctx, "KUVONCH ACADEMY", cx, 272 * k, 9 * k);
    // sarlavha
    ctx.font = "bold " + Math.round(104 * k) + "px " + SERIF;
    if (!P.bw) { ctx.save(); ctx.fillStyle = P.gold3 ? "rgba(90,55,0,.28)" : "rgba(91,61,240,.18)"; spaced(ctx, "SERTIFIKAT", cx + 4 * k, 396 * k, 16 * k); ctx.restore(); ctx.fillStyle = goldGrad(ctx, cx - 420 * k, cx + 420 * k); }
    else ctx.fillStyle = INK;
    spaced(ctx, "SERTIFIKAT", cx, 392 * k, 16 * k);
    var kind = kindOf(d);
    ctx.fillStyle = P.accent2; ctx.font = "bold " + Math.round(29 * k) + "px " + SANS; var kw = spaced(ctx, kind, cx, 452 * k, 5 * k);
    ctx.strokeStyle = P.line; ctx.fillStyle = P.bw ? INK : P.gold; ctx.lineWidth = 1.5 * k;
    ctx.beginPath(); ctx.moveTo(cx - kw / 2 - 40 * k, 442 * k); ctx.lineTo(cx - kw / 2 - 210 * k, 442 * k); ctx.moveTo(cx + kw / 2 + 40 * k, 442 * k); ctx.lineTo(cx + kw / 2 + 210 * k, 442 * k); ctx.stroke();
    diamond(ctx, cx - kw / 2 - 26 * k, 442 * k, 6 * k, true); diamond(ctx, cx + kw / 2 + 26 * k, 442 * k, 6 * k, true);
    // ism
    ctx.fillStyle = P.text; ctx.font = "italic " + Math.round(25 * k) + "px " + SERIF; ctx.fillText("Taqdirlanuvchi", cx, 528 * k);
    var nm = String(d.full || d.name || "").trim() || "O'quvchi";
    ctx.fillStyle = P.name; fitFont(ctx, nm, 1260 * k, Math.round(78 * k), Math.round(36 * k), SERIF, "bold"); ctx.fillText(nm, cx, 616 * k);
    ctx.strokeStyle = P.bw ? INK : goldGrad(ctx, cx - 560 * k, cx + 560 * k);
    ctx.lineWidth = (P.bw ? 2 : 3) * k; ctx.beginPath(); ctx.moveTo(cx - 560 * k, 644 * k); ctx.lineTo(cx + 560 * k, 644 * k); ctx.stroke();
    var y = 644, nick = d.full && d.name && d.name !== d.full;
    if (nick) { ctx.fillStyle = P.text; ctx.font = Math.round(22 * k) + "px " + SANS; ctx.fillText("(" + d.name + ")", cx, 676 * k); y = 676; }
    // unvon: yulduzlar + unvon nomi
    var u = d.unvon && d.unvon.name ? d.unvon : unvon(d.correct, d.total), faol = isFaol(d);
    if (faol) u = { name: "Faol ishtirokchi", stars: Math.max(1, Math.min(3, u.stars || 1)) };
    if (d.theme === "gold") u = { name: "Oltin bilimdon", stars: 5 };
    ctx.lineWidth = 2 * k; ctx.strokeStyle = P.bw ? INK : P.gold; ctx.fillStyle = P.bw ? INK : P.star;
    for (var si = 0; si < 5; si++) star(ctx, cx + (si - 2) * 46 * k, (y + 44) * k, 17 * k, si < u.stars);
    if (!P.bw) for (si = 0; si < u.stars; si++) star(ctx, cx + (si - 2) * 46 * k, (y + 44) * k, 17 * k, false);
    ctx.fillStyle = P.bw ? INK : P.gold3 ? "#8a5a00" : "#e0661a"; ctx.font = "bold " + Math.round(38 * k) + "px " + SERIF; var uw = spaced(ctx, u.name.toUpperCase(), cx, (y + 100) * k, 6 * k);
    ctx.fillStyle = P.text; ctx.font = "italic " + Math.round(20 * k) + "px " + SERIF; ctx.fillText("unvoni", cx, (y + 126) * k);
    ctx.strokeStyle = P.line; ctx.lineWidth = 1.2 * k; ctx.beginPath(); ctx.moveTo(cx - uw / 2 - 30 * k, (y + 88) * k); ctx.lineTo(cx - uw / 2 - 120 * k, (y + 88) * k); ctx.moveTo(cx + uw / 2 + 30 * k, (y + 88) * k); ctx.lineTo(cx + uw / 2 + 120 * k, (y + 88) * k); ctx.stroke();
    // matn
    var topic = String(d.topic || "Jonli viktorina");
    var joy = d.kind === "O'YIN SERTIFIKATI" ? "o'yinda" : d.rank ? "jonli viktorinada" : "viktorinada";
    var body = d.theme === "gold" ? "«" + topic + "»da " + (d.games ? d.games + " marta ishtirok etib, " : "") + d.total + " ta savoldan " + d.correct + " tasiga to'g'ri javob berdi. Yuqori natijalari, tirishqoqligi va bilimga intilishi uchun oltin sertifikat bilan taqdirlanadi." : faol ? "«" + topic + "» bo'yicha " + joy + " faol ishtirok etib, " + d.total + " ta savoldan " + d.correct + " tasiga to'g'ri javob berdi" + (d.rank && d.of ? " (" + d.of + " nafar ishtirokchi orasida " + d.rank + "-o'rin)" : "") + ". Bilimga intilishingiz uchun rahmat!" :
      d.body ? String(d.body) : d.kind === "KURS SERTIFIKATI" ? "«" + topic.replace(/^Kurs:\s*/, "") + "» kursini muvaffaqiyatli tugatdi: " + d.total + " ta mavzuning barchasini o'zlashtirdi, o'rtacha natija " + (d.score || 0) + "%." : d.kind === "MAVZU SERTIFIKATI" ? "«" + topic + "» mavzusini mustaqil o'rganib tugatdi: yakuniy testda " + d.total + " ta savoldan " + d.correct + " tasiga to'g'ri javob berib, «" + u.name + "» unvoniga sazovor bo'ldi." : d.kind === "O'YIN SERTIFIKATI" ? "«" + topic + "» bo'yicha o'yinda " + d.total + " ta savoldan " + d.correct + " tasiga to'g'ri javob berib, «" + u.name + "» unvoniga sazovor bo'ldi." : d.correct && !d.rank ? "«" + topic + "» bo'yicha viktorinada " + d.total + " ta savoldan " + d.correct + " tasiga to'g'ri javob berib, «" + u.name + "» unvoniga sazovor bo'ldi." :
      d.correct ? "«" + topic + "» bo'yicha jonli viktorinada " + d.total + " ta savoldan " + d.correct + " tasiga to'g'ri javob berib, " +
      d.of + " nafar ishtirokchi orasida " + d.rank + "-o'rinni egalladi va «" + u.name + "» unvoniga sazovor bo'ldi." :
      "«" + topic + "» bo'yicha jonli viktorinada ishtirok etdi. Keyingi safar albatta yaxshiroq natija bo'ladi!";
    var fs = 25, lh = 35, lines;
    ctx.fillStyle = P.text; ctx.font = Math.round(fs * k) + "px " + SANS; lines = wrap(ctx, body, 1180 * k);
    if (lines.length > 2 && nick) { fs = 22; lh = 31; ctx.font = Math.round(fs * k) + "px " + SANS; lines = wrap(ctx, body, 1220 * k); }
    lines = lines.slice(0, 3);
    var ly = y + 166;
    lines.forEach(function (ln, j) { ctx.fillText(ln, cx, (ly + j * lh) * k); });
    if (d.skills) { // o'yinda rivojlangan qobiliyatlar
      var sy = Math.min(ly + lines.length * lh + 6, 896), sfs = 19;
      ctx.fillStyle = P.accent; ctx.font = "italic bold " + Math.round(sfs * k) + "px " + SANS;
      var stx = "Rivojlangan qobiliyatlar: " + d.skills;
      while (ctx.measureText(stx).width > 1300 * k && sfs > 13) { sfs--; ctx.font = "italic bold " + Math.round(sfs * k) + "px " + SANS; }
      ctx.fillText(stx, cx, sy * k);
    }
    // natija qutilari
    var acc = d.total ? Math.round(d.correct / d.total * 100) : 0;
    var boxes = d.theme === "gold" ? [["O'YINLAR", d.games ? String(d.games) : "—"], ["TO'G'RI JAVOB", d.correct + " / " + d.total], ["ANIQLIK", acc + "%"], ["GURUH", d.group || "—"]] : [["O'RIN", d.rank ? d.rank + " / " + d.of : "—"], ["TO'G'RI JAVOB", d.correct + " / " + d.total], ["ANIQLIK", acc + "%"], ["OCHKO", String(d.score || 0)]];
    var bw = 250 * k, gap = 34 * k, bx = cx - (boxes.length * bw + (boxes.length - 1) * gap) / 2, by = 912 * k, bh = 88 * k;
    boxes.forEach(function (b, j) {
      var x = bx + j * (bw + gap), bc = P.boxes[j][0], bf = P.boxes[j][1];
      if (bf) { ctx.fillStyle = bf; ctx.fillRect(x, by, bw, bh); ctx.fillStyle = bc; ctx.fillRect(x, by, bw, 8 * k); }
      ctx.strokeStyle = bc; ctx.lineWidth = 2 * k; ctx.strokeRect(x, by, bw, bh); if (P.bw) { ctx.lineWidth = 0.8 * k; ctx.strokeRect(x + 6 * k, by + 6 * k, bw - 12 * k, bh - 12 * k); }
      ctx.fillStyle = bc; ctx.font = "bold " + Math.round(16 * k) + "px " + SANS; spaced(ctx, b[0], x + bw / 2, by + 34 * k, 2.5 * k);
      ctx.fillStyle = P.ink; ctx.font = "bold " + Math.round(34 * k) + "px " + SERIF; ctx.fillText(b[1], x + bw / 2, by + 74 * k);
    });
    // oltin medal (faqat rangli)
    if (!P.bw) medal(ctx, W - 250 * k, 250 * k, 82 * k, k, acc);
    // QR kod — skaner qilinsa kuvonch.uz da sertifikat tekshiriladi
    if (!d.noQr) {
      var qs = 150 * k, qx = W - 262 * k, qy = 792 * k;
      if (drawQr(ctx, verifyUrl(d), qx, qy, qs, P.bw ? "#000" : P.gold3 ? "#3b2604" : "#2a1a7a")) {
        ctx.strokeStyle = P.bw ? INK : P.gold; ctx.lineWidth = 2 * k; ctx.strokeRect(qx - 4 * k, qy - 4 * k, qs + 8 * k, qs + 8 * k);
        ctx.fillStyle = P.text; ctx.font = "bold " + Math.round(14 * k) + "px " + SANS; ctx.fillText("Skaner qiling — tekshirish", qx + qs / 2, qy + qs + 24 * k);
      }
    }
    // pastki qism: sana, raqam, imzo
    var fy = 1062 * k;
    ctx.fillStyle = P.text; ctx.textAlign = "left"; ctx.font = Math.round(19 * k) + "px " + SANS; ctx.fillText("Sana", 170 * k, fy - 34 * k);
    ctx.fillStyle = P.ink; ctx.font = "bold " + Math.round(28 * k) + "px " + SERIF; ctx.fillText(d.date || "", 170 * k, fy);
    if (d.group) { ctx.fillStyle = P.text; ctx.font = Math.round(21 * k) + "px " + SANS; ctx.fillText("Guruh: " + d.group, 170 * k, fy + 36 * k); }
    ctx.textAlign = "center"; ctx.fillStyle = P.text; ctx.font = Math.round(19 * k) + "px " + SANS; ctx.fillText("Sertifikat raqami", cx, fy - 34 * k);
    ctx.fillStyle = P.accent; ctx.font = "bold " + Math.round(27 * k) + "px " + "ui-monospace, Menlo, Consolas, monospace"; ctx.fillText("№ " + certNo(d), cx, fy);
    ctx.fillStyle = P.accent2; ctx.font = "bold " + Math.round(20 * k) + "px " + SANS; ctx.fillText("kuvonch.uz", cx, fy + 34 * k);
    ctx.strokeStyle = P.ink; ctx.textAlign = "right"; ctx.lineWidth = 1.5 * k; ctx.beginPath(); ctx.moveTo(W - 470 * k, fy); ctx.lineTo(W - 170 * k, fy); ctx.stroke();
    if (imzo && !d.noImzo) { // imzo chiziq ustida, chiziqni biroz bosib turadi
      var iw = 270 * k, ih = iw * imzo.height / imzo.width; if (ih > 100 * k) { ih = 100 * k; iw = ih * imzo.width / imzo.height; }
      ctx.drawImage(imzo, W - 300 * k - iw / 2, fy - ih + 18 * k, iw, ih);
    }
    ctx.fillStyle = P.text; ctx.font = Math.round(19 * k) + "px " + SANS; ctx.fillText("O'qituvchi: " + IMZO_ISM, W - 170 * k, fy + 30 * k);
    ctx.textAlign = "center";
    return c;
  }

  /* ---- minimal PDF yozuvchi: har sahifada bitta JPEG rasm (A4 albom) ---- */
  function bytes(s) { var u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u; }
  function jpeg(c, q) { var b64 = c.toDataURL("image/jpeg", q || 0.9).split(",")[1], bin = atob(b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return { data: u, w: c.width, h: c.height }; }
  function build(pages) {
    var chunks = [], off = 0, xref = [], W = "841.89", Hh = "595.28", n = pages.length, i;
    function push(x) { var u = typeof x === "string" ? bytes(x) : x; chunks.push(u); off += u.length; }
    function obj(id, body) { xref[id] = off; push(id + " 0 obj\n"); if (typeof body === "function") body(); else push(body); push("\nendobj\n"); }
    push("%PDF-1.4\n%âãÏÓ\n");
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
    var kids = []; for (i = 0; i < n; i++) kids.push((4 + 3 * i) + " 0 R");
    obj(2, "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + n + " >>");
    obj(3, "<< /Title (Kuvonch Academy sertifikat) /Producer (kuvonch.uz) >>");
    pages.forEach(function (p, j) {
      var pid = 4 + 3 * j, iid = pid + 1, cid = pid + 2, cs = "q " + W + " 0 0 " + Hh + " 0 0 cm /Im" + j + " Do Q";
      obj(pid, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + W + " " + Hh + "] /Resources << /XObject << /Im" + j + " " + iid + " 0 R >> >> /Contents " + cid + " 0 R >>");
      obj(iid, function () { push("<< /Type /XObject /Subtype /Image /Width " + p.w + " /Height " + p.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + p.data.length + " >>\nstream\n"); push(p.data); push("\nendstream"); });
      obj(cid, "<< /Length " + cs.length + " >>\nstream\n" + cs + "\nendstream");
    });
    var total = 4 + 3 * n, xo = off;
    push("xref\n0 " + total + "\n0000000000 65535 f \n");
    for (i = 1; i < total; i++) push(("0000000000" + xref[i]).slice(-10) + " 00000 n \n");
    push("trailer\n<< /Size " + total + " /Root 1 0 R /Info 3 0 R >>\nstartxref\n" + xo + "\n%%EOF\n");
    return new Blob(chunks, { type: "application/pdf" });
  }
  // ko'p sahifali (o'qituvchi uchun) — brauzer qotib qolmasligi uchun bo'lib-bo'lib chiziladi
  function pdf(list, onProgress) {
    var many = list.length > 1, pages = [], i = 0;
    // har safar bitta sahifa — sahifa (va tugmalar) qotib qolmasin; xato bo'lsa tugma "⏳" holatida qolmasligi uchun reject
    return new Promise(function (res, rej) {
      (function step() {
        try {
          if (i < list.length) { pages.push(jpeg(canvas(list[i], many ? 1404 : 1754), many ? 0.82 : 0.9)); i++; }
          if (onProgress) onProgress(i, list.length);
          if (i < list.length) setTimeout(step, 16); else res(build(pages));
        } catch (e) { rej(e); }
      })();
    });
  }
  function fileName(s) { return String(s || "sertifikat").replace(/[\\\/:*?"<>|]+/g, "").replace(/\s+/g, "-").slice(0, 60) + ".pdf"; }
  function save(blob, name) {
    var url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = fileName(name); a.rel = "noopener"; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 8000);
  }
  function share(blob, name) {
    try {
      var f = new File([blob], fileName(name), { type: "application/pdf" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: "Sertifikat — Kuvonch Academy" }).then(function () { return true; }, function () { return false; });
    } catch (e) {}
    return Promise.resolve(false);
  }
  function canShareFiles() { try { return !!(navigator.canShare && window.File && navigator.canShare({ files: [new File([""], "a.pdf", { type: "application/pdf" })] })); } catch (e) { return false; } }
  window.kaSertifikat = { canvas: canvas, pdf: pdf, pdfCanvas: function (c) { return build([jpeg(c, 0.92)]); }, save: save, share: share, canShare: canShareFiles, no: certNo, verifyUrl: verifyUrl, decode: decode, ready: function () { return Promise.all([qrP, imzoP]); }, kind: kindOf, unvon: unvon };
})();
