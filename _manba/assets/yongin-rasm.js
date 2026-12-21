/* texnikum1son.uz — «Yong‘in xavfsizligi» bo‘limi uchun vaziyat rasmlari (o‘zimiz chizgan SVG, internetsiz ishlaydi).
   window.YXR[nom] -> SVG satri. Barchasi viewBox 0 0 320 200. */
(function () {
  "use strict";
  var SKIN = "#f2c29b", HAIR = "#3b2a20", RED = "#d63a2c", DRED = "#a8261b", ORG = "#f39c12", YEL = "#f7d046",
      GRN = "#2e9e5b", BLU = "#2f6fb5", GRY = "#8a94a3", LG = "#e9edf2", INK = "#2b2f36", WALL = "#f6efe6", FLOOR = "#d9cbb8";

  function svg(body, bg) {
    return '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">' +
      '<rect width="320" height="200" rx="14" fill="' + (bg || WALL) + '"/>' + body + "</svg>";
  }
  function floor(y) { return '<rect x="0" y="' + y + '" width="320" height="' + (200 - y) + '" fill="' + FLOOR + '"/>'; }
  function L(x1, y1, x2, y2, c, w) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="' + (w || 8) + '" stroke-linecap="round"/>'; }
  /* Odam: oyoqlari (x,y) da; o = {c: kiyim, arm: [dx,dy] chap qo‘l uchi, arm2: o‘ng qo‘l uchi, walk, s: masshtab} */
  function man(x, y, o) {
    o = o || {}; var s = o.s || 1, c = o.c || BLU;
    var g = '<g transform="translate(' + x + "," + y + ") scale(" + s + ')">';
    var lw = 9;
    if (o.walk) g += L(-2, -40, -14, 0, INK, lw) + L(2, -40, 14, -2, INK, lw);
    else g += L(-5, -40, -7, 0, INK, lw) + L(5, -40, 7, 0, INK, lw);
    var a1 = o.arm || [-16, -30], a2 = o.arm2 || [16, -30];
    g += L(-9, -66, a1[0], a1[1], SKIN, 7) + L(9, -66, a2[0], a2[1], SKIN, 7);
    g += '<path d="M-13 -70 Q0 -76 13 -70 L11 -38 L-11 -38 Z" fill="' + c + '"/>';
    g += '<circle cx="0" cy="-84" r="11" fill="' + SKIN + '"/><path d="M-11 -86 Q-10 -97 0 -97 Q11 -97 11 -86 Q6 -91 0 -91 Q-6 -91 -11 -86Z" fill="' + HAIR + '"/>';
    if (o.mask) g += '<rect x="-9" y="-82" width="18" height="8" rx="3" fill="#7fb3e0"/>';
    return g + "</g>";
  }
  function flame(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + "," + y + ") scale(" + s + ')"><path d="M0 0 C-22 0 -26 -22 -14 -38 C-12 -26 -6 -24 -4 -30 C-6 -44 4 -56 10 -62 C8 -46 22 -40 22 -22 C22 -8 14 0 0 0Z" fill="' + ORG + '"/>' +
      '<path d="M0 0 C-11 0 -13 -12 -6 -20 C-4 -12 2 -12 2 -18 C8 -12 11 -8 11 -4 C11 -1 6 0 0 0Z" fill="' + YEL + '"/></g>';
  }
  function smoke(y) {
    return '<g opacity=".78" fill="#9aa1aa"><ellipse cx="40" cy="' + y + '" rx="60" ry="22"/><ellipse cx="120" cy="' + (y - 6) + '" rx="70" ry="26"/><ellipse cx="210" cy="' + y + '" rx="70" ry="24"/><ellipse cx="290" cy="' + (y - 4) + '" rx="55" ry="22"/></g>' +
      '<rect x="0" y="0" width="320" height="' + (y - 10) + '" fill="#9aa1aa" opacity=".78"/>';
  }
  function ext(x, y, s, col) { /* o‘t o‘chirgich, tagi (x,y) */
    s = s || 1;
    return '<g transform="translate(' + x + "," + y + ") scale(" + s + ')"><rect x="-11" y="-50" width="22" height="50" rx="9" fill="' + (col || RED) + '"/>' +
      '<rect x="-6" y="-60" width="12" height="11" rx="2" fill="' + INK + '"/><path d="M-4 -60 L-16 -66" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M6 -56 Q20 -56 20 -40" stroke="' + INK + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<rect x="-8" y="-38" width="16" height="16" rx="2" fill="#fff" opacity=".9"/><circle cx="0" cy="-30" r="4" fill="' + GRN + '"/></g>';
  }
  function badge(ok, x, y) {
    return ok ? '<g transform="translate(' + x + "," + y + ')"><circle r="17" fill="' + GRN + '"/><path d="M-8 0 L-2 7 L9 -7" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>'
      : '<g transform="translate(' + x + "," + y + ')"><circle r="17" fill="' + RED + '"/><path d="M-7 -7 L7 7 M7 -7 L-7 7" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>';
  }
  function txt(x, y, t, size, col, anchor) { return '<text x="' + x + '" y="' + y + '" font-family="Arial,sans-serif" font-weight="700" font-size="' + (size || 16) + '" fill="' + (col || INK) + '" text-anchor="' + (anchor || "middle") + '">' + t + "</text>"; }
  function exitSign(x, y) {
    return '<g transform="translate(' + x + "," + y + ')"><rect x="-34" y="-16" width="68" height="32" rx="4" fill="' + GRN + '"/>' +
      '<circle cx="-18" cy="-6" r="3.5" fill="#fff"/><path d="M-18 -2 L-20 6 M-19 0 L-25 4 M-19 0 L-12 2 M-20 6 L-25 12 M-20 6 L-14 11" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="-6" y="-9" width="12" height="20" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M12 1 L28 1 M22 -5 L28 1 L22 7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>';
  }
  function phone(x, y, num) {
    return '<g transform="translate(' + x + "," + y + ')"><rect x="-20" y="-34" width="40" height="68" rx="7" fill="' + INK + '"/><rect x="-16" y="-27" width="32" height="50" rx="3" fill="#fff"/>' +
      txt(0, 4, num || "101", 15, RED) + '<circle cx="0" cy="29" r="2.6" fill="#fff"/></g>';
  }

  var R = {};

  /* 1. Signal bering va 101 ga qo‘ng‘iroq */
  R.signal = svg(floor(165) +
    '<rect x="40" y="40" width="54" height="64" rx="6" fill="' + RED + '"/><rect x="48" y="50" width="38" height="38" rx="4" fill="#fff"/><circle cx="67" cy="69" r="12" fill="' + DRED + '"/>' + txt(67, 100, "YONG‘IN", 9, "#fff") +
    '<path d="M100 52 q10 17 0 34 M110 44 q16 25 0 50" stroke="' + RED + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    man(150, 165, { c: BLU, arm: [-70, -98], arm2: [22, -76] }) +
    phone(250, 92) + '<path d="M280 60 q8 8 0 16 M288 54 q14 14 0 28" stroke="' + GRN + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    flame(300, 165, .55));

  /* 2. Evakuatsiya: zinadan, liftdan emas */
  R.evak = svg(floor(165) +
    exitSign(262, 36) +
    '<rect x="16" y="60" width="54" height="105" rx="3" fill="#c9d1db"/><line x1="43" y1="62" x2="43" y2="165" stroke="#9aa4b1" stroke-width="3"/>' +
    '<path d="M30 46 l6 -8 6 8z M44 38 l6 8 6 -8z" fill="' + INK + '"/>' +
    '<g transform="translate(43,112)"><circle r="22" fill="none" stroke="' + RED + '" stroke-width="6"/><line x1="-15" y1="-15" x2="15" y2="15" stroke="' + RED + '" stroke-width="6"/></g>' +
    man(128, 165, { c: ORG, walk: 1, arm: [-22, -48], arm2: [20, -50] }) +
    man(178, 165, { c: GRN, walk: 1, s: .9, arm: [-20, -50], arm2: [22, -48] }) +
    man(222, 165, { c: BLU, walk: 1, s: .95, arm: [-18, -50], arm2: [24, -52] }) +
    '<path d="M250 150 L300 150 M286 138 L300 150 L286 162" stroke="' + GRN + '" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');

  /* 3. Elektrni uzing */
  R.elektr = svg(floor(170) +
    '<rect x="150" y="26" width="120" height="126" rx="8" fill="#b7c0cb"/><rect x="160" y="36" width="100" height="106" rx="5" fill="#e6eaef"/>' +
    '<path d="M216 44 L200 72 L214 72 L204 98 L230 64 L215 64 L226 44Z" fill="' + YEL + '" stroke="' + INK + '" stroke-width="2"/>' +
    '<rect x="172" y="108" width="20" height="26" rx="3" fill="' + INK + '"/><rect x="176" y="122" width="12" height="9" rx="2" fill="' + RED + '"/>' +
    '<rect x="200" y="108" width="20" height="26" rx="3" fill="' + INK + '"/><rect x="204" y="122" width="12" height="9" rx="2" fill="' + RED + '"/>' +
    '<rect x="228" y="108" width="20" height="26" rx="3" fill="' + INK + '"/><rect x="232" y="122" width="12" height="9" rx="2" fill="' + RED + '"/>' +
    txt(210, 166, "O‘CHIQ", 13, DRED) +
    man(105, 170, { c: GRN, arm: [80, -50], arm2: [-20, -30] }) +
    '<path d="M60 70 l-12 -8 M58 86 h-16 M60 102 l-12 8" stroke="' + GRY + '" stroke-width="3" stroke-linecap="round"/>');

  /* 4. O‘t o‘chirgich bilan olov ASOSIga */
  R.ochirgich = svg(floor(165) +
    flame(250, 165, 1.35) +
    '<g transform="translate(118,118) rotate(-18)">' + ext(0, 30, 1).replace('<g transform="translate(0,30) scale(1)">', '<g>') + "</g>" +
    '<path d="M150 116 Q180 150 226 160" stroke="#fff" stroke-width="14" fill="none" stroke-linecap="round" opacity=".95"/>' +
    '<g fill="#fff" opacity=".9"><circle cx="232" cy="158" r="8"/><circle cx="246" cy="152" r="6"/><circle cx="240" cy="146" r="5"/><circle cx="256" cy="160" r="6"/></g>' +
    man(78, 165, { c: BLU, arm: [36, -64], arm2: [46, -52] }) +
    txt(245, 40, "ASOSIGA!", 18, DRED) + '<path d="M245 48 L245 108 M236 98 L245 110 L254 98" stroke="' + DRED + '" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');

  /* 5. Tutunda engashib, og‘izni ho‘l mato bilan to‘sib */
  R.tutun = svg(floor(170) + smoke(70) +
    '<g transform="translate(150,168)">' +
    '<path d="M-60 -6 L-18 -6" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/>' +
    '<path d="M-58 -2 L-36 -2" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/>' +
    '<path d="M-26 -22 Q0 -34 28 -30 L26 -14 Q0 -14 -24 -8Z" fill="' + ORG + '"/>' +
    L(18, -28, 34, -2, SKIN, 7) + L(4, -24, 8, 0, SKIN, 7) +
    '<circle cx="44" cy="-34" r="11" fill="' + SKIN + '"/><path d="M33 -36 Q34 -47 44 -47 Q55 -47 55 -36 Q50 -41 44 -41 Q38 -41 33 -36Z" fill="' + HAIR + '"/>' +
    '<rect x="44" y="-34" width="16" height="12" rx="3" fill="#6fa8dc"/>' + "</g>" +
    txt(160, 36, "Pastda havo tozaroq", 15, "#fff") +
    exitSign(276, 120) + '<path d="M210 150 L252 150 M240 140 L252 150 L240 160" stroke="' + GRN + '" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');

  /* 6. Eshikni qo‘l orqasi bilan tekshiring */
  R.eshik = svg(floor(172) +
    '<rect x="150" y="22" width="96" height="150" rx="4" fill="#a0673e"/><rect x="160" y="34" width="76" height="56" rx="3" fill="#8c5732"/><rect x="160" y="100" width="76" height="60" rx="3" fill="#8c5732"/><circle cx="234" cy="104" r="6" fill="' + YEL + '"/>' +
    '<path d="M262 60 q8 -10 0 -20 q-8 -10 0 -20 M278 70 q8 -10 0 -20 q-8 -10 0 -20 M294 60 q8 -10 0 -20 q-8 -10 0 -20" stroke="' + RED + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    flame(282, 172, .7) +
    man(96, 172, { c: GRN, arm: [52, -80], arm2: [-18, -30] }) +
    txt(70, 40, "Issiq bo‘lsa —", 14, DRED) + txt(70, 58, "OCHMANG!", 16, DRED));

  /* 7. Kiyimga o‘t tushsa: to‘xta, yot, dumala */
  R.dumala = svg(floor(160) +
    txt(54, 40, "1. TO‘XTA", 14, DRED) + txt(160, 40, "2. YOT", 14, DRED) + txt(266, 40, "3. DUMALA", 14, DRED) +
    man(54, 160, { c: ORG, s: .85, arm: [-14, -26], arm2: [14, -26] }) + flame(66, 130, .35) +
    '<g transform="translate(160,152) rotate(-90)">' + man(0, 0, { c: ORG, s: .8, arm: [-10, -96], arm2: [10, -96] }).replace(/^<g transform="translate\(0,0\) scale\(0.8\)">/, '<g transform="scale(0.8)">') + "</g>" +
    '<g transform="translate(266,150)"><circle r="26" fill="' + ORG + '"/><circle cx="12" cy="-12" r="11" fill="' + SKIN + '"/>' +
    '<path d="M-38 -6 a40 40 0 0 1 20 -30 M38 8 a40 40 0 0 1 -20 30" stroke="' + GRY + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<path d="M-22 -40 l4 10 -10 -2z M22 40 l-4 -10 10 2z" fill="' + GRY + '"/></g>' +
    txt(160, 190, "Yugurmang — olov kuchayadi", 13, INK));

  /* 8. Uzaytirgich ortiqcha yuklangan — mumkin emas */
  R.rozetka = svg(floor(160) +
    '<rect x="60" y="112" width="200" height="34" rx="8" fill="#f4f4f4" stroke="' + INK + '" stroke-width="3"/>' +
    [80, 115, 150, 185, 220].map(function (x, i) {
      return '<rect x="' + (x - 11) + '" y="96" width="22" height="24" rx="4" fill="' + [INK, "#555", INK, "#555", INK][i] + '"/>' +
        '<path d="M' + x + " 96 Q" + (x + (i % 2 ? 20 : -20)) + " " + (60 - i * 4) + " " + (x + (i - 2) * 22) + ' 20" stroke="' + INK + '" stroke-width="4" fill="none"/>';
    }).join("") +
    '<path d="M240 108 l14 -12 -2 10 14 -8 -8 16 10 -2 -18 14" fill="' + YEL + '" stroke="' + ORG + '" stroke-width="2"/>' +
    '<g fill="' + ORG + '"><circle cx="250" cy="90" r="3"/><circle cx="264" cy="100" r="2.5"/><circle cx="238" cy="94" r="2"/></g>' +
    badge(false, 40, 40) + txt(160, 184, "Bitta uzaytirgichga ko‘p jihoz ulamang", 14, DRED));

  /* 9. Laboratoriya: yonuvchi suyuqlik — bir smenalik */
  R.lab = svg(
    '<rect x="0" y="120" width="320" height="80" fill="#cfd8e3"/><rect x="0" y="112" width="320" height="12" fill="#9fb0c4"/>' +
    '<path d="M60 112 L60 60 L72 60 L72 74 L92 112Z" fill="#cdeaf7" stroke="' + INK + '" stroke-width="3"/><path d="M62 98 L86 98 L92 112 L60 112Z" fill="' + GRN + '" opacity=".7"/>' +
    '<rect x="112" y="64" width="30" height="48" rx="5" fill="#e8f4fb" stroke="' + INK + '" stroke-width="3"/><rect x="118" y="56" width="18" height="10" fill="' + INK + '"/>' +
    '<g transform="translate(127,90)"><path d="M0 -14 L13 9 L-13 9Z" fill="' + ORG + '" stroke="' + INK + '" stroke-width="2"/>' + flame(0, 6, .22) + "</g>" +
    '<rect x="170" y="88" width="36" height="24" rx="4" fill="#d8dee5" stroke="' + INK + '" stroke-width="3"/><rect x="183" y="76" width="10" height="14" fill="' + INK + '"/>' + flame(188, 76, .4) +
    '<rect x="228" y="40" width="70" height="72" rx="4" fill="' + RED + '"/><rect x="236" y="48" width="54" height="56" rx="3" fill="#fff"/>' + txt(263, 70, "1", 18, DRED) + txt(263, 90, "smena", 12, DRED) +
    txt(160, 150, "Yonuvchi suyuqlik — bir smenalik ehtiyojdan", 13, INK) + txt(160, 168, "ortiq emas, olovdan uzoqda, yopiq idishda", 13, INK) +
    badge(true, 34, 34));

  /* 10. Payvand — faqat ruxsatnoma bilan, yonida o‘t o‘chirgich */
  R.payvand = svg(floor(165) +
    '<rect x="120" y="128" width="110" height="12" fill="#6c757d"/><rect x="128" y="140" width="8" height="25" fill="#6c757d"/><rect x="214" y="140" width="8" height="25" fill="#6c757d"/>' +
    man(96, 165, { c: "#5d6d7e", arm: [44, -44], arm2: [50, -54], mask: 1 }) +
    '<rect x="84" y="-0" width="0" height="0"/>' +
    '<g transform="translate(96,165)"><rect x="-14" y="-98" width="28" height="22" rx="4" fill="#2c3e50"/><rect x="-10" y="-92" width="20" height="7" rx="2" fill="#5dade2"/></g>' +
    '<g stroke="' + YEL + '" stroke-width="3" stroke-linecap="round"><line x1="150" y1="122" x2="168" y2="104"/><line x1="150" y1="122" x2="176" y2="118"/><line x1="150" y1="122" x2="160" y2="98"/><line x1="150" y1="122" x2="136" y2="104"/></g>' +
    '<circle cx="150" cy="122" r="6" fill="#fff"/>' +
    ext(298, 165, .8) +
    '<g transform="translate(250,30)"><rect x="-28" y="0" width="56" height="64" rx="4" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>' +
    '<line x1="-18" y1="16" x2="18" y2="16" stroke="' + GRY + '" stroke-width="3"/><line x1="-18" y1="28" x2="18" y2="28" stroke="' + GRY + '" stroke-width="3"/><line x1="-18" y1="40" x2="8" y2="40" stroke="' + GRY + '" stroke-width="3"/>' +
    '<circle cx="12" cy="52" r="9" fill="none" stroke="' + RED + '" stroke-width="2.5"/></g>' + txt(250, 112, "Ruxsatnoma", 12, INK));

  /* 11. Xonada qolib ketsangiz */
  R.qolib = svg(floor(172) +
    '<rect x="196" y="30" width="96" height="84" rx="4" fill="#bfe1f5" stroke="#fff" stroke-width="8"/><line x1="244" y1="30" x2="244" y2="114" stroke="#fff" stroke-width="6"/>' +
    man(244, 172, { c: BLU, arm: [-12, -116], arm2: [24, -36] }) +
    '<path d="M232 50 q10 -16 22 -6 q10 8 22 -4 l2 20 q-12 12 -22 4 q-12 -10 -22 6z" fill="#fff" stroke="' + GRY + '" stroke-width="2"/>' +
    '<rect x="28" y="40" width="74" height="132" rx="3" fill="#a0673e"/><circle cx="92" cy="110" r="5" fill="' + YEL + '"/>' +
    '<rect x="22" y="160" width="88" height="12" rx="5" fill="#5dade2"/>' + txt(66, 192, "eshik tagiga ho‘l mato", 12, BLU) +
    phone(150, 110, "101") + txt(150, 30, "Joyingizni ayting", 13, DRED));

  /* 12. Yig‘ilish joyi va sanoq */
  R.yigilish = svg('<rect x="0" y="130" width="320" height="70" fill="#9fcf7c"/>' +
    '<g transform="translate(46,62)"><rect x="-4" y="0" width="8" height="72" fill="' + GRY + '"/><rect x="-34" y="-30" width="68" height="40" rx="5" fill="' + GRN + '"/>' +
    '<circle cx="-12" cy="-10" r="5" fill="#fff"/><circle cx="0" cy="-10" r="5" fill="#fff"/><circle cx="12" cy="-10" r="5" fill="#fff"/><path d="M-20 4 h40" stroke="#fff" stroke-width="4"/></g>' +
    man(126, 172, { c: ORG, s: .8 }) + man(156, 172, { c: GRN, s: .8 }) + man(186, 172, { c: BLU, s: .8 }) + man(216, 172, { c: RED, s: .8 }) +
    man(276, 172, { c: "#6c3483", arm: [-30, -60], arm2: [10, -36] }) +
    '<rect x="282" y="112" width="20" height="26" rx="2" fill="#fff" stroke="' + INK + '" stroke-width="2"/><path d="M286 120 l3 3 5 -6 M286 130 l3 3 5 -6" stroke="' + GRN + '" stroke-width="2" fill="none"/>' +
    txt(96, 34, "Hammasi shu yerdami?", 15, INK, "start"));

  /* PASS — 4 qadam (kichik rasmlar) */
  function mini(inner) { return '<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="120" height="100" rx="12" fill="' + WALL + '"/>' + inner + "</svg>"; }
  R.p1 = mini(ext(50, 92, 1.15) + '<circle cx="34" cy="20" r="8" fill="none" stroke="' + INK + '" stroke-width="4"/><path d="M40 24 L70 28" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M76 20 l14 -8 M78 30 l16 2" stroke="' + RED + '" stroke-width="4" stroke-linecap="round"/>');
  R.p2 = mini(flame(86, 92, .8) + '<path d="M20 70 Q44 70 70 86" stroke="' + INK + '" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M62 78 L74 90 L58 90" fill="' + INK + '"/>' + '<circle cx="86" cy="88" r="5" fill="none" stroke="' + RED + '" stroke-width="3"/>');
  R.p3 = mini('<g transform="translate(60,90) scale(1.15)">' + ext(0, 0, 1).replace('<g transform="translate(0,0) scale(1)">', "<g>") + "</g>" + '<path d="M30 14 L46 26" stroke="' + SKIN + '" stroke-width="12" stroke-linecap="round"/><path d="M40 6 l0 10 M50 4 l-4 10" stroke="' + RED + '" stroke-width="3" stroke-linecap="round"/>');
  R.p4 = mini(flame(60, 92, .75) + '<path d="M24 60 Q60 40 96 60" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M24 60 Q60 40 96 60" stroke="' + BLU + '" stroke-width="3" fill="none" stroke-dasharray="6 6"/><path d="M90 50 l8 10 -12 2z M30 50 l-8 10 12 2z" fill="' + BLU + '"/>');

  /* O‘t o‘chirgich turlari */
  R.turlar = svg(floor(150) + txt(160, 28, "Qaysi yong‘inga qaysi biri?", 15, INK) +
    ext(60, 140, 1.3) + txt(60, 166, "Kukunli (OP)", 12) + txt(60, 184, "A, B, C, E", 11, GRY) +
    '<g transform="translate(160,140) scale(1.3)"><rect x="-10" y="-56" width="20" height="56" rx="6" fill="' + RED + '"/><rect x="-6" y="-66" width="12" height="11" rx="2" fill="' + INK + '"/><path d="M6 -62 L22 -62 L30 -50" stroke="' + INK + '" stroke-width="4" fill="none"/><path d="M26 -54 l8 6 -4 6z" fill="' + INK + '"/><rect x="-7" y="-40" width="14" height="12" fill="#fff"/></g>' +
    txt(160, 166, "Karbonatli (OU)", 12) + txt(160, 184, "B, C, E", 11, GRY) +
    ext(260, 140, 1.3).replace('fill="' + GRN + '"', 'fill="' + BLU + '"') + txt(260, 166, "Suvli / ko‘pikli", 12) + txt(260, 184, "Elektrga emas!", 11, DRED));

  /* Nazorat varaqasi bandlari uchun ikonkalar (24x24) */
  function ic(inner) { return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">' + inner + "</svg>"; }
  R.ic = [
    ic('<rect x="8" y="5" width="8" height="17" rx="3" fill="' + RED + '"/><rect x="9" y="2" width="6" height="4" fill="' + INK + '"/>'),
    ic('<rect x="5" y="3" width="11" height="19" fill="none" stroke="' + GRN + '" stroke-width="2"/><path d="M14 12 h8 M19 9 l3 3 -3 3" stroke="' + GRN + '" stroke-width="2" fill="none"/>'),
    ic('<rect x="2" y="6" width="20" height="12" rx="2" fill="' + GRN + '"/><path d="M12 12 h6 M16 10 l2 2 -2 2" stroke="#fff" stroke-width="1.8" fill="none"/>'),
    ic('<path d="M13 2 L6 13 h5 l-2 9 8 -12 h-5 l3 -8z" fill="' + YEL + '" stroke="' + INK + '" stroke-width="1"/>'),
    ic('<circle cx="12" cy="13" r="8" fill="none" stroke="' + INK + '" stroke-width="2"/><path d="M12 3 v9" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>'),
    ic('<path d="M5 16 a7 7 0 0 1 14 0z" fill="' + RED + '"/><rect x="3" y="16" width="18" height="3" fill="' + INK + '"/><path d="M12 4 v3 M5 7 l2 2 M19 7 l-2 2" stroke="' + ORG + '" stroke-width="2" stroke-linecap="round"/>'),
    ic('<path d="M9 3 h6 M10 3 v6 L5 20 h14 L14 9 V3" fill="#cdeaf7" stroke="' + INK + '" stroke-width="1.8"/><path d="M7 16 h10 l2 4 H5z" fill="' + GRN + '"/>'),
    ic('<path d="M4 20 L14 10" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/><g stroke="' + ORG + '" stroke-width="2" stroke-linecap="round"><path d="M15 9 l5 -4 M15 9 l6 1 M15 9 l1 -6"/></g>'),
    ic('<path d="M2 12 L12 3 L22 12 v9 H2z" fill="#d7c1a3" stroke="' + INK + '" stroke-width="1.6"/><rect x="9" y="14" width="6" height="7" fill="' + INK + '"/>'),
    ic('<circle cx="12" cy="12" r="9" fill="' + RED + '"/><circle cx="12" cy="12" r="4" fill="#fff"/><path d="M12 21 v2" stroke="' + INK + '" stroke-width="2"/>')
  ];


  /* ===== Jihozlar ===== */
  R.kran = svg(floor(170) +
    '<rect x="40" y="30" width="110" height="110" rx="6" fill="' + RED + '"/><rect x="48" y="38" width="94" height="94" rx="4" fill="#f9e3df"/>' +
    '<circle cx="95" cy="88" r="32" fill="none" stroke="#e8e0c8" stroke-width="12"/><circle cx="95" cy="88" r="20" fill="none" stroke="#d9cfb0" stroke-width="8"/>' +
    '<g transform="translate(66,52)"><circle r="9" fill="none" stroke="' + INK + '" stroke-width="3"/><path d="M-9 0 h18 M0 -9 v18" stroke="' + INK + '" stroke-width="2"/></g>' +
    txt(95, 24, "Yong‘in krani (PK)", 13, DRED) +
    '<path d="M120 112 Q170 150 220 120" stroke="#e8e0c8" stroke-width="9" fill="none" stroke-linecap="round"/>' +
    man(240, 170, { c: BLU, arm: [-22, -52], arm2: [30, -64] }) +
    '<path d="M268 108 l22 -8" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/><path d="M292 98 q18 -4 22 10" stroke="#7fc4f0" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="4 5"/>');

  R.gidrant = svg('<rect x="0" y="150" width="320" height="50" fill="#9aa3ad"/><rect x="0" y="146" width="320" height="6" fill="#c8ced6"/>' +
    '<g transform="translate(90,150)"><rect x="-16" y="-70" width="32" height="70" rx="6" fill="' + RED + '"/><rect x="-22" y="-78" width="44" height="12" rx="5" fill="' + DRED + '"/>' +
    '<rect x="-28" y="-50" width="12" height="14" rx="3" fill="' + DRED + '"/><rect x="16" y="-50" width="12" height="14" rx="3" fill="' + DRED + '"/><circle cy="-30" r="8" fill="' + DRED + '"/></g>' +
    '<g transform="translate(90,30)"><rect x="-30" y="0" width="60" height="30" rx="3" fill="#fff" stroke="' + RED + '" stroke-width="3"/>' + txt(0, 21, "PG", 16, RED) + "</g>" +
    '<g transform="translate(232,150)"><rect x="-56" y="-38" width="112" height="28" rx="10" fill="' + BLU + '"/><path d="M-40 -38 L-26 -60 L26 -60 L40 -38Z" fill="' + BLU + '"/><path d="M-22 -56 L-14 -42 L14 -42 L22 -56Z" fill="#cfe6f7"/>' +
    '<circle cx="-30" cy="-8" r="11" fill="' + INK + '"/><circle cx="30" cy="-8" r="11" fill="' + INK + '"/></g>' + badge(false, 232, 60) +
    txt(232, 30, "Oldiga mashina qo‘ymang", 13, DRED));

  R.mashina = svg('<rect x="0" y="140" width="320" height="60" fill="#8f98a3"/><path d="M0 172 h320" stroke="#fff" stroke-width="4" stroke-dasharray="18 14"/>' +
    '<g transform="translate(150,160)"><rect x="-100" y="-62" width="132" height="52" rx="4" fill="' + RED + '"/><path d="M32 -62 L62 -62 L84 -34 L84 -10 L32 -10Z" fill="' + RED + '"/><path d="M38 -56 L60 -56 L76 -36 L38 -36Z" fill="#cfe6f7"/>' +
    '<rect x="-96" y="-76" width="118" height="8" fill="#bfc6cf"/><g stroke="#bfc6cf" stroke-width="3">' + [-86, -70, -54, -38, -22, -6, 10].map(function (x) { return '<line x1="' + x + '" y1="-76" x2="' + x + '" y2="-68"/>'; }).join("") + "</g>" +
    '<rect x="44" y="-70" width="16" height="8" rx="2" fill="' + BLU + '"/><path d="M40 -78 l-6 -6 M64 -78 l6 -6 M52 -80 v-8" stroke="' + BLU + '" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="-90" y="-50" width="50" height="26" rx="3" fill="#fff" opacity=".85"/>' + txt(-65, -32, "101", 15, RED) +
    '<circle cx="-66" cy="-8" r="15" fill="' + INK + '"/><circle cx="-66" cy="-8" r="6" fill="#bfc6cf"/><circle cx="54" cy="-8" r="15" fill="' + INK + '"/><circle cx="54" cy="-8" r="6" fill="#bfc6cf"/></g>' +
    '<path d="M250 120 L304 120 M290 108 L304 120 L290 132" stroke="' + GRN + '" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    txt(160, 30, "Darvoza va yo‘l doim ochiq, bo‘sh bo‘lsin", 14, INK));

  R.shit = svg(floor(176) +
    '<rect x="30" y="20" width="170" height="140" rx="6" fill="' + RED + '"/><rect x="38" y="28" width="154" height="124" rx="4" fill="#fbe7e3"/>' +
    txt(115, 46, "Yong‘in shiti", 13, DRED) +
    '<g transform="translate(64,120) rotate(-10)"><rect x="-3" y="-60" width="6" height="66" rx="2" fill="#8d5a34"/><path d="M-3 -60 L-20 -56 L-20 -44 L-3 -48Z" fill="#9aa4b1"/></g>' +
    '<g transform="translate(100,100)"><path d="M-14 -26 L14 -26 L0 16Z" fill="' + RED + '" stroke="' + DRED + '" stroke-width="2"/></g>' +
    '<g transform="translate(140,140)"><rect x="-3" y="-82" width="6" height="66" rx="2" fill="#8d5a34"/><path d="M-12 -16 L12 -16 L10 6 Q0 12 -10 6Z" fill="#9aa4b1"/></g>' +
    '<g transform="translate(172,110)"><rect x="-3" y="-60" width="6" height="64" rx="2" fill="#8d5a34"/><path d="M3 -60 q12 2 10 14" stroke="#9aa4b1" stroke-width="4" fill="none"/></g>' +
    '<g transform="translate(260,176)"><rect x="-44" y="-54" width="88" height="54" rx="3" fill="' + RED + '"/>' + txt(0, -20, "QUM", 18, "#fff") + '<rect x="-44" y="-62" width="88" height="10" rx="3" fill="' + DRED + '"/></g>' +
    ext(260, 110, .75));

  R.kigiz = svg(floor(165) +
    '<rect x="30" y="26" width="64" height="80" rx="6" fill="' + RED + '"/><rect x="40" y="40" width="44" height="40" rx="3" fill="#fff"/>' + flame(62, 76, .3) +
    '<path d="M44 106 l-6 18 M80 106 l6 18" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M38 124 h56" stroke="' + INK + '" stroke-width="4"/>' + txt(62, 144, "tortib oling", 11, INK) +
    '<rect x="150" y="120" width="140" height="10" rx="3" fill="#6c757d"/><rect x="170" y="130" width="100" height="35" fill="#cfd5dc"/>' +
    '<path d="M180 120 L184 100 L256 100 L260 120Z" fill="' + INK + '"/>' +
    '<path d="M168 100 Q220 70 270 100 L268 112 Q220 92 170 112Z" fill="#e7dcc4" stroke="#bfb08e" stroke-width="2"/>' +
    man(118, 165, { c: GRN, arm: [56, -74], arm2: [62, -66] }) +
    txt(222, 40, "Kigiz bilan yoping —", 13, DRED) + txt(222, 58, "yog‘ga suv sepmang!", 13, DRED));

  R.datchik = svg('<rect x="0" y="0" width="320" height="26" fill="#e3d8c8"/>' +
    '<g transform="translate(160,26)"><path d="M-40 0 h80 v10 q0 18 -40 18 q-40 0 -40 -18z" fill="#fff" stroke="' + GRY + '" stroke-width="2"/><circle cy="16" r="4" fill="' + RED + '"/>' +
    '<path d="M-56 18 q-10 10 0 22 M-68 12 q-16 18 0 36 M56 18 q10 10 0 22 M68 12 q16 18 0 36" stroke="' + RED + '" stroke-width="4" fill="none" stroke-linecap="round"/></g>' +
    '<g fill="#9aa1aa" opacity=".8"><circle cx="160" cy="120" r="16"/><circle cx="150" cy="96" r="13"/><circle cx="168" cy="78" r="10"/></g>' +
    '<rect x="130" y="150" width="60" height="30" rx="3" fill="#6c757d"/>' + flame(160, 152, .45) + floor(180) +
    txt(62, 104, "Tutun datchigi", 14, INK) + txt(62, 122, "oyiga 1 marta", 12, GRY) + txt(62, 138, "sinab ko‘ring", 12, GRY) +
    '<g transform="translate(262,100)"><rect x="-26" y="-34" width="52" height="68" rx="6" fill="' + RED + '"/><circle r="15" fill="#fff"/><circle r="9" fill="' + DRED + '"/></g>' + txt(262, 152, "Signal tugmasi", 12, INK));

  /* ===== Bolalar va oila ===== */
  R.gugurt = svg(floor(170) +
    man(210, 170, { c: "#6c3483", arm: [-56, -70], arm2: [18, -30] }) +
    man(110, 170, { c: YEL, s: .62, arm: [26, -64], arm2: [-14, -30] }) +
    '<g transform="translate(150,88)"><rect x="-14" y="-9" width="28" height="18" rx="2" fill="' + ORG + '" stroke="' + INK + '" stroke-width="2"/><rect x="-14" y="-3" width="28" height="4" fill="#8d5a34"/></g>' +
    '<g transform="translate(252,60)"><rect x="-26" y="-18" width="52" height="36" rx="4" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' + flame(0, 12, .3) + '<path d="M-16 -8 L16 12 M16 -8 L-16 12" stroke="' + RED + '" stroke-width="4"/></g>' +
    txt(70, 40, "Gugurt va zajigalka —", 13, DRED) + txt(70, 58, "bolalardan uzoqda", 13, DRED));

  R.uy = svg('<rect x="0" y="150" width="320" height="50" fill="#9fcf7c"/>' +
    '<g transform="translate(90,150)"><rect x="-58" y="-70" width="116" height="70" fill="#f3e3c8" stroke="' + INK + '" stroke-width="2"/><path d="M-70 -70 L0 -122 L70 -70Z" fill="' + DRED + '"/>' +
    '<rect x="-14" y="-40" width="28" height="40" fill="#a0673e"/><rect x="-46" y="-56" width="24" height="20" fill="#bfe1f5"/><rect x="22" y="-56" width="24" height="20" fill="#bfe1f5"/>' +
    '<g transform="translate(0,-100)"><path d="M-12 0 h24 v4 q0 6 -12 6 q-12 0 -12 -6z" fill="#fff" stroke="' + GRY + '"/><path d="M-18 4 q-6 6 0 12 M18 4 q6 6 0 12" stroke="' + RED + '" stroke-width="3" fill="none"/></g></g>' +
    '<g transform="translate(272,150)"><rect x="-5" y="-40" width="10" height="40" fill="#8d5a34"/><circle cy="-58" r="30" fill="' + GRN + '"/></g>' +
    man(190, 172, { c: BLU, s: .8 }) + man(214, 172, { c: ORG, s: .55 }) + man(234, 172, { c: "#c0392b", s: .78 }) +
    '<path d="M150 136 L176 136 M166 128 L176 136 L166 144" stroke="' + GRN + '" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    txt(225, 30, "Oila uchrashuv joyi:", 13, INK) + txt(225, 48, "oldindan kelishib oling", 12, GRY));

  R.gaz = svg(floor(170) +
    '<rect x="40" y="92" width="110" height="78" rx="4" fill="#e6eaef" stroke="' + INK + '" stroke-width="2"/><rect x="40" y="84" width="110" height="10" fill="#bfc6cf"/>' +
    '<circle cx="70" cy="80" r="11" fill="none" stroke="' + INK + '" stroke-width="3"/><circle cx="120" cy="80" r="11" fill="none" stroke="' + INK + '" stroke-width="3"/>' +
    '<path d="M60 60 q8 -10 0 -20 q-8 -10 0 -20 M95 60 q8 -10 0 -20 q-8 -10 0 -20 M130 60 q8 -10 0 -20 q-8 -10 0 -20" stroke="#95a5a6" stroke-width="3" fill="none" stroke-dasharray="4 4"/>' +
    '<rect x="190" y="30" width="96" height="84" rx="4" fill="#bfe1f5" stroke="#fff" stroke-width="8"/><path d="M238 34 L262 44 L262 104 L238 110Z" fill="#fff" opacity=".7"/>' +
    '<g transform="translate(206,150)"><rect x="-14" y="-22" width="28" height="40" rx="3" fill="#fff" stroke="' + INK + '" stroke-width="2"/><rect x="-6" y="-12" width="12" height="16" rx="2" fill="' + GRY + '"/></g>' + badge(false, 230, 132) +
    phone(286, 150, "104"));

  R.kuyish = svg(floor(170) +
    '<g transform="translate(120,90)"><path d="M-30 -10 Q-26 -40 0 -40 Q26 -40 30 -10Z" fill="#c9d1db"/><rect x="-6" y="-56" width="12" height="18" fill="#9aa4b1"/>' +
    '<path d="M-2 -10 q-4 10 0 20 M6 -10 q-4 12 0 24 M-10 -10 q-4 8 0 18" stroke="#5dade2" stroke-width="4" fill="none" stroke-linecap="round"/></g>' +
    '<g transform="translate(120,138)"><path d="M-40 0 Q-30 -14 -6 -14 L30 -14 Q40 -14 40 -6 L40 6 Q40 14 30 14 L-30 14 Q-40 14 -40 0Z" fill="' + SKIN + '"/><ellipse cx="6" cy="-2" rx="12" ry="7" fill="#e8806c"/></g>' +
    '<rect x="70" y="160" width="100" height="10" rx="3" fill="#bfc6cf"/>' +
    txt(120, 32, "15–20 daqiqa sovuq suv", 13, BLU) +
    '<g transform="translate(250,100)"><rect x="-40" y="-30" width="80" height="60" rx="8" fill="#fff" stroke="' + RED + '" stroke-width="3"/><rect x="-6" y="-18" width="12" height="36" fill="' + RED + '"/><rect x="-18" y="-6" width="36" height="12" fill="' + RED + '"/></g>' +
    txt(250, 156, "Moy, yog‘ surmang", 12, DRED) + txt(250, 172, "Og‘ir bo‘lsa — 103", 12, DRED));

  /* Telefon kartasi uchun kichik ikonka */
  R.tel = function (num, col) { return '<svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="' + (col || RED) + '"/><text x="32" y="40" text-anchor="middle" font-family="Arial" font-weight="700" font-size="' + (num.length > 3 ? 16 : 22) + '" fill="#fff">' + num + "</text></svg>"; };


  /* ===== Kengaytirish (2026-12): yangi vaziyat, jihoz va oila rasmlari ===== */
  /* Oshxonada yog‘ yonsa */
  R.oshxona = svg(floor(165) +
    '<rect x="30" y="110" width="150" height="55" fill="#e6eaef" stroke="' + INK + '" stroke-width="2"/><rect x="30" y="102" width="150" height="10" fill="#bfc6cf"/>' +
    '<ellipse cx="80" cy="100" rx="34" ry="7" fill="' + INK + '"/><rect x="112" y="96" width="46" height="6" rx="3" fill="' + INK + '"/>' + flame(80, 96, .9) +
    '<g transform="translate(80,56)"><rect x="-38" y="-12" width="76" height="22" rx="4" fill="#c9b27a" opacity=".92" stroke="#8a7440" stroke-width="2"/></g>' +
    '<path d="M80 22 L80 40 M70 30 L80 40 L90 30" stroke="' + GRN + '" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    man(232, 165, { c: "#fff", arm: [-36, -60], arm2: [-30, -52] }) +
    '<g transform="translate(286,70)"><path d="M-14 -18 h28 l-4 34 h-20z" fill="#5dade2"/><path d="M-6 -30 q6 -10 12 0" stroke="#5dade2" stroke-width="4" fill="none"/></g>' + badge(false, 286, 112) +
    txt(160, 190, "Yog‘ga suv sepmang — kigiz yoki qopqoq bilan yoping", 12, DRED));

  /* Telefon va powerbank zaryadi */
  R.zaryad = svg(floor(160) +
    '<rect x="40" y="128" width="150" height="32" rx="4" fill="#d4b48c" stroke="#8d6a43" stroke-width="2"/>' +
    '<g transform="translate(112,120)"><rect x="-28" y="-8" width="56" height="12" rx="4" fill="#f4f4f4" stroke="' + INK + '" stroke-width="2"/></g>' +
    '<path d="M70 120 q-24 0 -26 -30 q0 -18 -20 -20" stroke="' + INK + '" stroke-width="3" fill="none"/>' +
    '<g transform="translate(112,96)"><path d="M-26 -14 Q-30 -26 -18 -28 L18 -28 Q30 -26 26 -14 Q30 0 18 8 L-18 8 Q-30 0 -26 -14Z" fill="#596273"/><path d="M-14 -24 l6 10 -4 0 6 10" stroke="' + YEL + '" stroke-width="3" fill="none"/></g>' +
    flame(140, 92, .45) + badge(false, 60, 44) +
    '<g transform="translate(250,110)"><rect x="-20" y="-40" width="40" height="70" rx="7" fill="' + INK + '"/><rect x="-16" y="-33" width="32" height="52" rx="3" fill="#bfe1f5"/><rect x="-8" y="-12" width="16" height="14" rx="2" fill="' + GRN + '"/><rect x="-3" y="-15" width="6" height="3" fill="' + GRN + '"/></g>' +
    badge(true, 282, 64) + txt(160, 186, "Shishgan batareya — darhol uzing", 13, DRED));

  /* Yotoqxonada kechasi */
  R.yotoq = svg('<rect x="0" y="0" width="320" height="200" rx="14" fill="#25304a"/>' + '<rect x="0" y="160" width="320" height="40" fill="#3a4560"/>' +
    '<rect x="30" y="118" width="150" height="34" rx="6" fill="#8fa3c7"/><rect x="30" y="108" width="40" height="18" rx="6" fill="#fff"/><rect x="30" y="150" width="8" height="12" fill="#5c6a88"/><rect x="172" y="150" width="8" height="12" fill="#5c6a88"/>' +
    '<g transform="translate(160,26)"><path d="M-22 0 h44 v6 q0 10 -22 10 q-22 0 -22 -10z" fill="#fff"/><circle cy="10" r="3" fill="' + RED + '"/>' +
    '<path d="M-32 18 q-8 10 0 20 M32 18 q8 10 0 20 M-42 14 q-12 16 0 30 M42 14 q12 16 0 30" stroke="' + YEL + '" stroke-width="3" fill="none"/></g>' +
    '<g opacity=".7" fill="#9aa1aa"><ellipse cx="270" cy="40" rx="50" ry="18"/><ellipse cx="230" cy="30" rx="40" ry="14"/></g>' +
    man(250, 160, { c: ORG, walk: 1, arm2: [26, -50] }) + exitSign(270, 100) +
    txt(160, 188, "Datchik ovozi — darhol turib chiqing", 13, "#fff"));

  /* Avtomobil ustaxonasi / mashinada yong‘in */
  R.avto = svg('<rect x="0" y="150" width="320" height="50" fill="#9ba3ad"/>' +
    '<g transform="translate(120,150)"><path d="M-90 -14 L-84 -40 Q-80 -48 -70 -48 L-40 -48 L-20 -72 L40 -72 L60 -48 L86 -44 Q96 -42 96 -30 L96 -14Z" fill="' + BLU + '"/>' +
    '<rect x="-14" y="-68" width="24" height="20" fill="#bfe1f5"/><rect x="14" y="-68" width="22" height="20" fill="#bfe1f5"/>' +
    '<circle cx="-56" cy="-12" r="16" fill="' + INK + '"/><circle cx="-56" cy="-12" r="6" fill="#ccc"/><circle cx="62" cy="-12" r="16" fill="' + INK + '"/><circle cx="62" cy="-12" r="6" fill="#ccc"/></g>' +
    '<g opacity=".8" fill="#7c848e"><ellipse cx="54" cy="70" rx="30" ry="16"/><ellipse cx="40" cy="46" rx="22" ry="12"/><ellipse cx="64" cy="28" rx="18" ry="10"/></g>' + flame(52, 104, .55) +
    man(268, 172, { c: GRN, arm: [-24, -44] }) + ext(236, 168, .8) +
    '<path d="M228 112 Q190 100 160 110" stroke="#fff" stroke-width="5" stroke-dasharray="3 6" fill="none" opacity=".8"/>' +
    txt(160, 30, "Kapotni to‘liq ochmang!", 14, DRED));

  /* Ochiq joyda quruq o‘t yonsa */
  R.ochiq = svg('<rect x="0" y="0" width="320" height="200" rx="14" fill="#cfe7f7"/>' + '<rect x="0" y="130" width="320" height="70" fill="#d8c07a"/>' +
    [30, 60, 95, 130, 165].map(function (x, i) { return flame(x, 140 + (i % 2) * 4, .55 + (i % 3) * .1); }).join("") +
    '<g opacity=".6" fill="#8d949c"><ellipse cx="80" cy="80" rx="70" ry="22"/><ellipse cx="130" cy="50" rx="60" ry="18"/></g>' +
    '<path d="M210 70 L250 70 M240 60 L252 70 L240 80" stroke="#5d6d7e" stroke-width="4" fill="none" stroke-linecap="round"/>' + txt(232, 56, "shamol", 12, "#5d6d7e") +
    man(280, 168, { c: RED, walk: 1 }) +
    '<path d="M300 110 L300 130 M292 122 L300 130" stroke="' + GRN + '" stroke-width="4" fill="none"/>' +
    txt(160, 190, "Shamolga qarshi tomonga uzoqlashing", 13, DRED));

  /* Zal / ommaviy tadbir */
  R.tadbir = svg(floor(170) +
    '<rect x="20" y="20" width="200" height="60" rx="4" fill="#7b4a8f"/>' + txt(120, 56, "Tadbir", 18, "#fff") +
    [40, 70, 100, 130, 160, 190].map(function (x, i) { return man(x, 170, { c: [BLU, ORG, GRN, RED, BLU, "#8e44ad"][i], s: .62 }); }).join("") +
    '<rect x="252" y="80" width="50" height="90" fill="#a0673e" stroke="' + INK + '" stroke-width="2"/><rect x="256" y="84" width="42" height="82" fill="#fff" opacity=".25"/>' +
    exitSign(277, 60) + '<path d="M210 140 L244 140 M234 130 L244 140 L234 150" stroke="' + GRN + '" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    txt(130, 196, "Avval eng yaqin chiqishni toping", 12, INK));

  /* Ko‘p qavatli bino — zinadan tushish */
  R.zina = svg(
    [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<rect x="' + (40 + i * 30) + '" y="' + (50 + i * 20) + '" width="' + (240 - i * 30) + '" height="20" fill="' + (i % 2 ? "#d9cbb8" : "#cdbda7") + '"/>'; }).join("") +
    '<path d="M40 50 L250 190" stroke="' + INK + '" stroke-width="4"/>' +
    man(120, 104, { c: BLU, walk: 1, s: .8 }) + man(170, 136, { c: ORG, walk: 1, s: .8 }) +
    '<g transform="translate(270,70)"><rect x="-26" y="-34" width="52" height="68" fill="#bfc6cf" stroke="' + INK + '" stroke-width="2"/><path d="M0 -34 V34" stroke="' + INK + '" stroke-width="2"/>' + txt(0, -4, "LIFT", 13, INK) + "</g>" + badge(false, 296, 40) +
    '<path d="M60 40 L60 70 M50 60 L60 70 L70 60" stroke="' + GRN + '" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    txt(110, 30, "Faqat zinadan, pastga", 15, GRN));

  /* Sprinkler — avtomatik o‘chirish */
  R.sprinkler = svg(floor(170) +
    '<rect x="0" y="0" width="320" height="26" fill="#e3e7ec"/><rect x="20" y="22" width="280" height="8" fill="' + RED + '"/>' +
    [80, 160, 240].map(function (x, i) {
      return '<g transform="translate(' + x + ',30)"><rect x="-4" y="0" width="8" height="12" fill="#b0b8c2"/><path d="M-12 14 h24" stroke="#b0b8c2" stroke-width="4"/>' +
        (i === 1 ? '<path d="M0 16 L-50 120 M0 16 L-25 130 M0 16 L0 134 M0 16 L25 130 M0 16 L50 120" stroke="#5dade2" stroke-width="3" stroke-dasharray="5 6"/>' : "") + "</g>";
    }).join("") + flame(160, 168, .7) + txt(160, 194, "Sprinkler issiqdan o‘zi ochiladi", 13, BLU));

  /* Favqulodda yoritish */
  R.yoritish = svg('<rect x="0" y="0" width="320" height="200" rx="14" fill="#2f3747"/>' + '<rect x="0" y="160" width="320" height="40" fill="#454f63"/>' +
    '<path d="M60 40 L20 160 L140 160 L100 40Z" fill="#fff6c2" opacity=".18"/><g transform="translate(80,30)"><rect x="-26" y="-10" width="52" height="20" rx="4" fill="#fff"/><rect x="-20" y="-5" width="40" height="10" rx="2" fill="#fff6c2"/></g>' +
    exitSign(230, 50) + '<path d="M196 50 L170 160 L290 160 L264 50Z" fill="#7ee2a5" opacity=".14"/>' +
    man(200, 160, { c: ORG, walk: 1, s: .8 }) + txt(160, 190, "Tok o‘chsa ham yonadi", 14, "#fff"));

  /* Yong‘inga qarshi eshik */
  R.yeshik = svg(floor(170) +
    '<rect x="100" y="30" width="120" height="140" fill="#d9dde3" stroke="' + INK + '" stroke-width="3"/><rect x="110" y="40" width="100" height="130" fill="' + RED + '" opacity=".85"/>' +
    '<rect x="186" y="100" width="18" height="6" rx="3" fill="' + INK + '"/><path d="M110 46 L150 30" stroke="' + INK + '" stroke-width="5"/><rect x="140" y="24" width="30" height="10" rx="3" fill="' + INK + '"/>' +
    '<g transform="translate(160,80)"><rect x="-32" y="-12" width="64" height="24" rx="4" fill="#fff"/>' + txt(0, 5, "EI 30", 13, DRED) + "</g>" +
    '<g transform="translate(60,150)"><path d="M-14 0 h28 l-6 -16 h-16z" fill="#a0673e"/></g>' + badge(false, 60, 110) +
    txt(160, 194, "Yopiq tursin, tirgak qo‘ymang", 13, DRED));

  /* Nafas himoya vositasi (o‘zini qutqargich) */
  R.niqob = svg(floor(170) + smoke(70) +
    man(110, 170, { c: BLU, walk: 1 }) +
    '<g transform="translate(110,170)"><path d="M-17 -80 Q-20 -102 0 -103 Q20 -102 17 -80 L14 -68 L-14 -68Z" fill="' + ORG + '"/><rect x="-11" y="-94" width="22" height="11" rx="4" fill="#bfe1f5"/>' +
    '<circle cx="0" cy="-74" r="5" fill="' + INK + '"/></g>' +
    '<g transform="translate(240,120)"><rect x="-30" y="-36" width="60" height="72" rx="8" fill="' + RED + '"/><rect x="-20" y="-20" width="40" height="22" rx="3" fill="#fff"/>' + txt(0, -4, "GDZK", 11, DRED) + "</g>" +
    txt(240, 180, "Tutundan himoya", 13, INK));

  /* Yangi yil archasi va girlyanda */
  R.archa = svg(floor(170) +
    '<g transform="translate(110,170)"><rect x="-8" y="-20" width="16" height="20" fill="#8d5a34"/><path d="M0 -150 L-50 -70 L-30 -70 L-66 -20 L66 -20 L30 -70 L50 -70Z" fill="' + GRN + '"/>' +
    '<path d="M-40 -80 Q0 -60 40 -84 M-56 -36 Q0 -14 58 -40" stroke="' + YEL + '" stroke-width="3" fill="none"/>' +
    [[-30, -76], [0, -66], [30, -82], [-44, -34], [-10, -24], [24, -28], [50, -38]].map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + [RED, BLU, ORG, RED, "#fff", BLU, ORG][i] + '"/>'; }).join("") +
    '<path d="M0 -160 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z" fill="' + YEL + '"/></g>' +
    '<g transform="translate(240,140)"><rect x="-26" y="-14" width="52" height="28" rx="6" fill="#f4f4f4" stroke="' + INK + '" stroke-width="2"/><circle cx="-12" r="4" fill="' + INK + '"/><circle cx="2" r="4" fill="' + INK + '"/><circle cx="16" r="4" fill="' + INK + '"/></g>' +
    '<path d="M170 120 Q200 100 216 130" stroke="' + INK + '" stroke-width="3" fill="none"/>' +
    '<g transform="translate(250,70)"><circle r="20" fill="#fff" stroke="' + INK + '" stroke-width="2"/><path d="M0 -12 V0 L9 6" stroke="' + INK + '" stroke-width="3" fill="none"/></g>' +
    txt(160, 194, "Uxlashdan oldin girlyandani uzing", 13, DRED));

  /* Isitgich */
  R.isitgich = svg(floor(165) +
    '<rect x="40" y="20" width="16" height="145" fill="#c0392b" opacity=".75"/><rect x="56" y="20" width="16" height="145" fill="#e74c3c" opacity=".6"/>' +
    '<g transform="translate(110,150)"><rect x="-30" y="-50" width="60" height="50" rx="6" fill="#ecf0f1" stroke="' + INK + '" stroke-width="2"/>' +
    [-18, -6, 6, 18].map(function (x) { return '<rect x="' + (x - 3) + '" y="-44" width="6" height="38" rx="2" fill="' + ORG + '"/>'; }).join("") + "</g>" + badge(false, 110, 70) +
    '<path d="M150 100 L172 100" stroke="' + GRN + '" stroke-width="4"/>' +
    '<g transform="translate(240,150)"><rect x="-40" y="-56" width="80" height="56" rx="6" fill="#ecf0f1" stroke="' + INK + '" stroke-width="2"/>' +
    [-24, -8, 8, 24].map(function (x) { return '<rect x="' + (x - 4) + '" y="-48" width="8" height="40" rx="2" fill="#bfc6cf"/>'; }).join("") + "</g>" + badge(true, 290, 70) +
    '<path d="M200 160 h80" stroke="' + GRN + '" stroke-width="3" stroke-dasharray="4 4"/>' + txt(240, 182, "1 metr bo‘sh joy", 12, GRN) +
    txt(90, 186, "Parda, kiyim yaqin emas", 12, DRED));

  /* Is gazi (uglerod oksidi) */
  R.isgaz = svg(floor(165) +
    '<g transform="translate(80,165)"><rect x="-34" y="-70" width="68" height="70" rx="4" fill="#5d6d7e"/><rect x="-10" y="-150" width="20" height="82" fill="#7f8c8d"/><rect x="-20" y="-40" width="40" height="26" rx="3" fill="' + INK + '"/>' + flame(0, -16, .4) + "</g>" +
    '<g opacity=".35" fill="#7f8c8d"><ellipse cx="170" cy="70" rx="80" ry="28"/><ellipse cx="200" cy="110" rx="70" ry="24"/></g>' +
    txt(185, 96, "CO", 30, "#566573") + txt(185, 116, "hidsiz, rangsiz", 11, "#566573") +
    man(268, 165, { c: BLU, arm: [-10, -98], arm2: [14, -96] }) +
    txt(160, 190, "Bosh og‘rig‘i, ko‘ngil aynishi — darhol toza havo", 12, DRED));

  /* Pirotexnika */
  R.piro = svg('<rect x="0" y="0" width="320" height="200" rx="14" fill="#1f2a44"/>' + '<rect x="0" y="160" width="320" height="40" fill="#3a4560"/>' +
    [[80, 50, RED], [150, 34, YEL], [220, 56, "#5dade2"]].map(function (f) {
      return '<g transform="translate(' + f[0] + "," + f[1] + ')">' + [0, 45, 90, 135, 180, 225, 270, 315].map(function (a) { var r = a * Math.PI / 180; return '<line x1="0" y1="0" x2="' + (Math.cos(r) * 22).toFixed(1) + '" y2="' + (Math.sin(r) * 22).toFixed(1) + '" stroke="' + f[2] + '" stroke-width="3" stroke-linecap="round"/>'; }).join("") + "</g>";
    }).join("") +
    '<g transform="translate(110,150)"><rect x="-6" y="-40" width="12" height="40" fill="' + RED + '"/><path d="M-8 -40 L0 -52 L8 -40Z" fill="' + YEL + '"/><path d="M0 0 q4 8 -2 12" stroke="' + ORG + '" stroke-width="2" fill="none"/></g>' +
    man(200, 160, { c: ORG, s: .7, arm: [-26, -40] }) + badge(false, 250, 100) +
    txt(160, 190, "Bolalarga pirotexnika bermang", 13, "#fff"));

  window.YXR = R;
})();
