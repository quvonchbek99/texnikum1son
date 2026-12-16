/*! Kuvonch Academy — milliy libosdagi (do'ppi, chopon, atlas) odam figuralari, SVG.
    kaOdam.defs(teams) — gradient va matolar (sahifada bir marta); kaOdam.odam(o), kaOdam.bust(o), kaOdam.robot(o).
    Mahalliy koordinata: o'ngga qaragan, oyoq y≈+6, bosh tepasi y≈−78, arqon y=−31. */
(function () {
  "use strict";
  var P = "ko-";
  var SKIN = [["#f6cfae", "#e0a67e", "#b9744f"], ["#eebd95", "#d2925f", "#a2643c"], ["#e0a678", "#bd7c4d", "#8a5230"], ["#f9d9c0", "#e6b08e", "#c17f5f"]];
  var HAIR = [["#2a1d18", "#120b09"], ["#3b261b", "#1d110b"], ["#1c1a1f", "#08080b"], ["#4a2f1f", "#26160d"]];
  // bekasam yo'llari: [asos, yo'l1, yo'l2, yo'l3, astar/hoshiya]
  var BEK = [["#22418f", "#f1c75b", "#7a1f4b", "#e9edf7", "#b5283c"], ["#6d2a7d", "#f2c14e", "#1f4f8f", "#f3e6ee", "#1d6b5c"], ["#17694f", "#f3dfa0", "#0d3a52", "#d95d39", "#e0a52e"], ["#9b2335", "#f4d58d", "#2b2d5b", "#f7efe2", "#24508f"]];
  // qizlar do'ppisi: [asos, gul1, gul2, barg]
  var DQ = [["#8e1b3f", "#ffd166", "#ff8fab", "#57cc99"], ["#14594f", "#ff9e6d", "#ffe08a", "#f25c78"], ["#3b2a7a", "#ff7aa8", "#ffd166", "#6fe0c4"], ["#b23a1e", "#ffe29a", "#7fd1ff", "#b7e36b"]];

  function f(n) { return String(Math.round(n * 100) / 100); }
  function hex(c) { c = String(c || "#7c9bff").replace("#", ""); if (c.length === 3) c = c.replace(/./g, "$&$&"); return [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16) || 0; }); }
  function mix(a, b, k) { var x = hex(a), y = hex(b); return "#" + x.map(function (v, i) { v = Math.round(v + (y[i] - v) * k); return (v < 16 ? "0" : "") + v.toString(16); }).join(""); }
  function key(c) { return String(c || "#7c9bff").replace("#", "").toLowerCase(); }
  function u(id) { return "url(#" + P + id + ")"; }
  function pth(d, fill, extra) { return '<path d="' + d + '" fill="' + (fill || "none") + '"' + (extra ? " " + extra : "") + "/>"; }
  function ln(d, col, w, op) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (op ? ' opacity="' + op + '"' : "") + "/>"; }
  function lg(id, st, dir) { return '<linearGradient id="' + P + id + '" ' + (dir || 'x1="0" y1="0" x2="0" y2="1"') + ">" + st.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : "") + "/>"; }).join("") + "</linearGradient>"; }

  function defs(teams) {
    var s = "<defs>";
    SKIN.forEach(function (k, i) {
      s += '<radialGradient id="' + P + "sk" + i + '" cx=".66" cy=".42" r=".75"><stop offset="0" stop-color="' + mix(k[0], "#ffffff", .18) + '"/><stop offset=".5" stop-color="' + k[0] + '"/><stop offset="1" stop-color="' + k[1] + '"/></radialGradient>';
    });
    HAIR.forEach(function (k, i) { s += lg("hr" + i, [[0, mix(k[0], "#ffffff", .12)], [.5, k[0]], [1, k[1]]]); });
    // yorug'-soya qoplamalari (filtrsiz)
    s += lg("limb", [[0, "#fff", .22], [.4, "#fff", 0], [.6, "#000", .05], [1, "#000", .42]]);
    s += lg("tor", [[0, "#000", .5], [.3, "#000", .12], [.62, "#fff", .14], [1, "#000", .12]], 'x1="0" y1="0" x2="1" y2=".12"');
    s += lg("skirt", [[0, "#000", .38], [.45, "#000", .04], [.7, "#fff", .1], [1, "#000", .3]], 'x1="0" y1=".2" x2="1" y2="0"');
    s += lg("boot", [[0, "#5a3a2a"], [.5, "#33201a"], [1, "#160d0a"]]);
    s += lg("trous", [[0, "#39435c"], [.5, "#232b40"], [1, "#121726"]]);
    s += lg("dop", [[0, "#3a3d4b"], [.45, "#171920"], [1, "#08090d"]], 'x1=".7" y1="0" x2=".2" y2="1"');
    s += lg("dopS", [[0, "#fff", .25], [.45, "#fff", 0], [1, "#000", .4]], 'x1=".75" y1="0" x2=".15" y2="1"');
    s += lg("met", [[0, "#f3f7ff"], [.45, "#a9b6cf"], [1, "#56617d"]]);
    s += lg("metd", [[0, "#7d89a6"], [1, "#2b3349"]]);
    s += lg("rope", [[0, "#f0cf95"], [.45, "#c89b5b"], [1, "#7b5426"]]);
    s += '<pattern id="' + P + 'ropeP" width="6" height="5.2" patternUnits="userSpaceOnUse" y="-33.6"><rect width="6" height="5.2" fill="' + u("rope") + '"/><path d="M-1 5.6 C1 4.4 2.6 1.4 4 -.6 M5 5.6 C7 4.4 8.6 1.4 10 -.6" stroke="#6d481d" stroke-width="1" fill="none" opacity=".75"/><path d="M.6 5.6 C2.6 4.4 4.2 1.4 5.6 -.6" stroke="#fff0cf" stroke-width=".5" fill="none" opacity=".5"/></pattern>';
    BEK.forEach(function (b, i) {
      s += '<pattern id="' + P + "bk" + i + '" width="10" height="7" patternUnits="userSpaceOnUse"><rect width="10" height="7" fill="' + b[0] + '"/>' +
        '<rect y=".6" width="10" height=".9" fill="' + b[1] + '"/><rect y="1.9" width="10" height=".35" fill="' + b[3] + '"/><rect y="2.8" width="10" height="1.3" fill="' + b[2] + '"/><rect y="4.6" width="10" height=".35" fill="' + b[3] + '"/><rect y="5.4" width="10" height=".7" fill="' + b[1] + '" opacity=".85"/></pattern>' +
        '<pattern id="' + P + "bkT" + i + '" href="#' + P + "bk" + i + '" patternTransform="rotate(77)"/><pattern id="' + P + "bkS" + i + '" href="#' + P + "bk" + i + '" patternTransform="rotate(64)"/>';
    });
    var seen = {};
    (teams || []).forEach(function (t) {
      var c = t.color || t, k = key(c); if (seen[k]) return; seen[k] = 1;
      var d = mix(c, "#10131f", .62), m = mix(c, "#a3123f", .28), lt = mix(c, "#ffffff", .72);
      // atlas (ikat): cho'zilgan, qirralari "oqqan" naqsh
      s += '<pattern id="' + P + "at" + k + '" width="11" height="15" patternUnits="userSpaceOnUse"><rect width="11" height="15" fill="' + m + '"/>' +
        pth("M0 0H2.2L1.7 2 2.5 4 1.6 6 2.4 8 1.5 10 2.3 12 1.8 14 2.2 15H0Z", d) +
        pth("M5.6 .4 L6.6 2 7.9 3 7.5 4.6 9 6.4 8 8 8.4 9.6 7 11 6.6 12.8 5.6 14.4 4.6 12.8 4.2 11 2.9 9.6 3.4 8 2.4 6.4 3.8 4.6 3.4 3 4.7 2Z", lt) +
        pth("M5.6 2.4 L6.3 3.8 7.2 5 7 6.6 7.6 7.4 6.9 8.6 6.6 10.2 5.6 12 4.7 10.2 4.4 8.6 3.6 7.4 4.3 6.6 4.1 5 5 3.8Z", "#f7c948") +
        pth("M5.6 4.6 L6.5 6 6.2 7.4 6.4 8.4 5.6 10 4.9 8.4 5.1 7.4 4.8 6Z", d) +
        pth("M9.7 0 L10.4 1.6 10 3.4 10.5 5 9.9 7 9.2 5.4 9.5 3.2 9.1 1.6Z M9.8 9 L10.4 10.6 10 12.4 10.3 14 9.7 15 9.2 13 9.5 11Z", "#fff", 'opacity=".85"') + "</pattern>" +
        '<pattern id="' + P + "atT" + k + '" href="#' + P + "at" + k + '" patternTransform="rotate(-13)"/><pattern id="' + P + "atL" + k + '" href="#' + P + "at" + k + '" patternTransform="rotate(90) scale(.8)"/>' +
        lg("bl" + k, [[0, mix(c, "#ffffff", .35)], [.5, c], [1, mix(c, "#0b1020", .45)]]) +
        lg("lz" + k, [[0, mix(c, "#ffffff", .5)], [.5, mix(c, "#ffffff", .12)], [1, mix(c, "#0b1020", .4)]]);
    });
    s += '<clipPath id="' + P + 'bc"><circle r="25"/></clipPath>';
    return s + "</defs>";
  }

  /* Konussimon a'zo: (x1,y1,r1) → (x2,y2,r2); mato o'qi bo'ylab yotadi */
  function limb(x1, y1, r1, x2, y2, r2, fill, noShade) {
    var L = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    var d = "M0 " + f(-r1) + "C" + f(L * .3) + " " + f(-r1 * 1.08) + " " + f(L * .7) + " " + f(-r2 * 1.05) + " " + f(L) + " " + f(-r2) +
      "A" + f(r2) + " " + f(r2) + " 0 0 1 " + f(L) + " " + f(r2) + "C" + f(L * .7) + " " + f(r2 * 1.05) + " " + f(L * .3) + " " + f(r1 * 1.08) + " 0 " + f(r1) + "A" + f(r1) + " " + f(r1) + " 0 0 1 0 " + f(-r1) + "Z";
    return '<g transform="translate(' + f(x1) + " " + f(y1) + ") rotate(" + f(a) + ')">' + pth(d, fill) + (noShade ? "" : pth(d, u("limb"))) + "</g>";
  }

  /* ---------- bosh (100 birlik balandlik, markaz 0,0; 3/4 burilish o'ngga) ---------- */
  var FACE = "M-27 -30C-16 -50 24 -50 33 -24C34.5 -17 32.5 -12 33.5 -7C36.5 0 37 8 34.5 16C34 28 29 40 20 47C14 51.5 5 51 -3 46.5C-14 40 -23 30 -27 14Z";
  function head(g, v, o) {
    var si = (v + (g === "girl" ? 3 : 0)) % 4, sk = SKIN[si], hi = (v * 3 + (g === "girl" ? 1 : 0)) % 4, hr = u("hr" + hi), hd = HAIR[hi][1], s = "", girl = g === "girl";
    // orqa soch
    s += girl ? pth("M-18 -44C-44 -42 -50 -14 -46 10C-44 26 -38 36 -27 40L-14 20Z", hr) : pth("M-18 -42C-42 -38 -47 -14 -43 8C-41 18 -36 27 -27 28L-18 10Z", hr);
    s += pth(FACE, u("sk" + si));
    // yuz soyalari
    s += pth("M-27 14C-23 30 -14 40 -3 46.5C5 51 14 51.5 20 47C12 46 2 42 -6 34C-14 26 -19 14 -20 -6L-27 -6Z", sk[2], 'opacity=".28"');
    s += pth("M-27 -22C-8 -14 18 -15 33 -22L33.5 -18C18 -12 -8 -11 -26 -16Z", "#000", 'opacity=".13"');
    s += '<ellipse cx="0" cy="16" rx="9" ry="6.5" fill="#e2523f" opacity=".26"/><ellipse cx="30" cy="15" rx="4" ry="5.5" fill="#e2523f" opacity=".24"/>';
    // quloq
    if (!girl) s += '<g transform="translate(-26 5) rotate(-8)"><ellipse rx="6.6" ry="10.5" fill="' + sk[1] + '"/><ellipse cx="1" rx="5" ry="8.6" fill="' + sk[0] + '"/>' + ln("M2.4 -6C-3 -6.5 -3.4 2 0 4.5", sk[2], 1.5) + "</g>";
    // ko'zlar
    var iris = ["#3a2414", "#4b2f17", "#2c1b10", "#51401f"][v % 4];
    s += pth("M-9 -2.5C-5 -8.8 6 -9.2 11.5 -2.6C7 2.4 -4 2.6 -9 -2.5Z", "#fdfaf4") + '<circle cx="4" cy="-3.2" r="4.5" fill="' + iris + '"/><circle cx="4.3" cy="-3.2" r="2.2" fill="#0a0605"/><circle cx="5.9" cy="-5" r="1.3" fill="#fff"/>';
    s += pth("M18.5 -3C21 -8.6 28 -9 31.5 -3.6C29 1.4 22 2 18.5 -3Z", "#fdfaf4") + '<ellipse cx="26.6" cy="-3.6" rx="3.6" ry="4.4" fill="' + iris + '"/><ellipse cx="26.8" cy="-3.6" rx="1.8" ry="2.2" fill="#0a0605"/><circle cx="28" cy="-5.2" r="1.1" fill="#fff"/>';
    s += ln("M-10 -2C-6 -9.6 6 -10 12 -3", hd, girl ? 2.6 : 2) + ln("M18 -3.4C21 -9.6 28.5 -10 32 -4", hd, girl ? 2.3 : 1.8);
    s += ln("M-6 2.6C-2 4.6 5 4.6 9 2", sk[2], .9, ".6") + ln("M21 2.2C24 3.6 28 3.2 30 1.4", sk[2], .8, ".6");
    if (girl) s += ln("M-9 -3.4L-13.4 -6.6M-6.6 -6.2L-10 -10M-3 -8.2L-5 -12M31 -5L34.6 -8M28.6 -7.6L31 -11", hd, 1.3);
    // qoshlar — zo'riqish: ichkari uchi pastda
    s += girl ? ln("M-11.5 -15.5C-6 -19.6 4 -19.4 11 -15.6", hd, 2.1) + ln("M19.5 -15C24 -18 29 -18.2 33 -15.6", hd, 1.9) : ln("M-12 -14C-5 -18.6 4 -17.4 12 -11", hd, 3.7) + ln("M19 -11.4C23 -16 29 -16.8 33 -14", hd, 3.2);
    s += ln("M14.4 -12.6L15 -8.6M17 -12.4L16.8 -9.4", sk[2], .9, girl ? ".25" : ".45");
    // burun
    s += pth("M16 -6C15 4 11 10 12.5 15C14.5 19 21 19.5 25 16.5C27.6 13.5 25 10 22.6 6C20.6 2 19 -3 18.6 -7Z", sk[1], 'opacity=".5"') + pth("M18.4 -5C20 3 25.6 8 26 12.6C26 16 22 17.6 18.6 16.4C20 10 19 4 18.4 -5Z", mix(sk[0], "#ffffff", .3), 'opacity=".8"');
    s += ln("M12.8 13.4C12 17 15.4 18.4 17.4 16.8M19 18C22 19 25.8 16.8 26.3 13", sk[2], 1.5);
    // og'iz
    var mt = v % 3, lip = girl ? "#c23a50" : mix(sk[2], "#b5483f", .5);
    if (mt === 0) s += pth("M7 29C12 24 24 23.6 29.6 27.4C29.6 34 24 38.4 18 38.4C12 38.4 7.6 35 7 29Z", lip) + pth("M9 29.4C13 26.4 23.6 26 28 28.4C27.6 33 23.6 35.8 18 35.8C13 35.8 9.6 33.4 9 29.4Z", "#fffdf8") + ln("M9.6 31.6C15 31 23 30.8 27.6 30.6M13 27.8V34.6M16.8 27V35.6M20.6 26.8V35.6M24.4 27V34.2", "#b9a9a0", .8);
    else if (mt === 1) s += pth("M8 27C13 23.6 24 23.4 29 26.4C29.4 35 25 42 18.4 42C11.6 42 7.8 35 8 27Z", lip) + pth("M9.8 27.6C14 25.4 23.4 25.2 27.4 27.2C27.6 34.4 24 39.8 18.4 39.8C13 39.8 9.6 34.4 9.8 27.6Z", "#4a1218") + pth("M10 27.6C14 25.4 23.4 25.2 27.3 27.2L26.6 30.4C22 31 15 31.2 10.6 30.8Z", "#fffdf8") + pth("M12.6 36.4C15 33.4 22 33.2 24.6 36C22.6 40.4 15.4 41 12.6 36.4Z", "#d7636b");
    else s += pth("M7.6 31C12 26.6 16 28 18.6 28.6C21 27.8 25 26.4 29 29.6C26 34.6 22 36 18.4 36C14 36 10.4 34.6 7.6 31Z", lip) + ln("M8 31C13 30 23 30 28.6 29.8", "#5b1d20", 1.5) + ln("M12.6 39.6C16 41 21 41 24 39.4", sk[2], 1.3, ".6");
    s += ln("M4.6 22C2.6 26 3 31 5 34.6M31.4 22.6C32.6 26 32.4 29.6 31 32.4", sk[2], 1.1, girl ? ".22" : ".32");
    if (!girl && v % 4 === 2) s += pth("M9 25.4C13 21 24 21 28 24.2C24 23.4 13 23.6 9 25.4Z", hd, 'opacity=".32"');
    // ter tomchisi
    if (v % 2 === 0) s += pth("M-15 -8C-18.6 -2 -18.6 1.4 -15.4 1.8C-12 1.6 -12.4 -2.6 -15 -8Z", "#bfe8ff", 'opacity=".9"');
    // chakka sochi
    if (girl) {
      s += pth("M33 -24C20 -35 2 -32 -8 -23C-16 -15 -18 -4 -19 10C-20 20 -23 30 -29 37C-39 26 -44 4 -42 -14C-39 -34 -24 -46 2 -47C20 -47 31 -38 33 -24Z", hr);
      s += ln("M-12 -24C-22 -14 -25 4 -28 24M-18 -27C-30 -16 -33 4 -34 20M10 -31C0 -30 -8 -25 -13 -18", mix(HAIR[hi][0], "#ffffff", .25), 1.1, ".6");
      s += '<circle cx="-19.5" cy="21" r="2.4" fill="#ffd166"/><path d="M-19.5 23.4L-23.4 32H-15.6Z" fill="#f2b632"/><circle cx="-19.5" cy="33.6" r="1.8" fill="' + (o.color || "#e23b5a") + '"/>';
    } else s += pth("M-42 -20L-10 -27C-12 -18 -17 -12 -18.6 1C-21 -4 -25 -6 -29 -4C-33 -1 -33 6 -33 12C-40 6 -44 -6 -42 -20Z", hr) + ln("M-38 -14C-39 -4 -37 4 -35 8M-32 -18C-35 -12 -36 -6 -35.6 -2M-20 -20C-22 -14 -22 -10 -21.6 -6", mix(HAIR[hi][0], "#ffffff", .25), 1, ".55");
    // DO'PPI — to'rt qirrali, buklangan tepa
    var cap = "M-44 -19C-47 -36 -44 -52 -36 -58C-24 -66 -6 -71 6 -71C18 -70 30 -64 35 -57C38 -48 38 -36 35.6 -25C16 -15.6 -20 -11 -44 -19Z";
    var q = DQ[v % 4];
    s += '<g transform="translate(0 -5.5)">' + pth(cap, girl ? q[0] : u("dop"));
    s += pth("M-44 -19C-47 -36 -44 -52 -36 -58C-24 -66 -6 -71 6 -71C8 -54 8 -32 6.4 -16C-12 -13 -30 -14.6 -44 -19Z", "#000", 'opacity=".2"');
    function boteh(x, y, r, k, c1, c2) { // qalampir naqshi
      return '<g transform="translate(' + x + " " + y + ") rotate(" + r + ") scale(" + k + ')">' + pth("M0 9C-7 9 -9 1 -5 -4C-2 -8 4 -9 8 -14C9 -6 8 8 0 9Z", "none", 'stroke="' + c1 + '" stroke-width="2.3" stroke-linejoin="round"') + pth("M0 5.4C-3.8 5 -4.4 .6 -1.8 -1.8C.4 -3.8 3 -4.6 4.8 -7C5 -2 4 5 0 5.4Z", c2) + ln("M-7 -8C-5.6 -10 -3.6 -10.6 -1.8 -10.4M-9.6 -2.6L-11.8 -4M-9.4 3L-12 3.6M9.6 -4L12 -5M9 2L11.6 2.6", c1, 1.4) + "</g>";
    }
    function gul(x, y, k, c1, c2) { var r = "<g transform=\"translate(" + x + " " + y + ") scale(" + k + ')">'; for (var i = 0; i < 6; i++) r += '<ellipse cy="-5" rx="3" ry="4.4" fill="' + c1 + '" transform="rotate(' + i * 60 + ')"/>'; return r + '<circle r="2.8" fill="' + c2 + '"/></g>'; }
    var i, t;
    if (girl) {
      s += gul(-20, -42, 1.25, q[1], q[2]) + gul(22, -44, 1.1, q[2], q[1]) + gul(-36, -50, .6, q[2], q[1]) + gul(1, -60, .62, q[2], q[1]) + gul(-2, -34, .6, q[3], q[1]);
      s += pth("M-33 -36C-38 -38 -40 -42 -39 -45C-34 -44 -32 -41 -33 -36ZM-9 -50C-8 -55 -11 -58 -15 -59C-16 -54 -13 -51 -9 -50ZM11 -38C8 -35 9 -31 12 -29C15 -32 15 -36 11 -38ZM32 -40C34 -37 34 -33 32 -31C29 -33 29 -37 32 -40Z", q[3]);
    } else s += boteh(-20, -41, 12, 1.22, "#f7f5ee", "#f7f5ee") + boteh(22, -42, -4, 1.08, "#f7f5ee", "#f7f5ee") + ln("M-36 -52L-34 -46M1 -62L-1 -56M11 -60L12 -55M31 -54L30 -50", "#f7f5ee", 1.4);
    // qirra chizig'i va jiyak
    s += ln("M6 -71C8.4 -54 8.4 -32 6.6 -17", girl ? "#fff1c9" : "#aeb3c2", 1, ".55") + ln("M-36 -58C-22 -60 -8 -63 6 -71C14 -64 26 -60 35 -57", girl ? "#fff1c9" : "#aeb3c2", 1, ".4");
    s += pth("M-44.6 -27C-26 -20 14 -23 37 -33.6C37.2 -30.6 36.6 -27.6 35.6 -25C16 -15.6 -20 -11 -44 -19C-44.6 -21.6 -44.8 -24 -44.6 -27Z", girl ? mix(q[0], "#000000", .35) : "#0b0c11");
    for (i = 0; i < 11; i++) { // jiyakdagi mehrob-kungiralar
      t = i / 10; var bx = -41 + 75 * t, by = -20.4 + 5.6 * Math.sin(Math.PI * Math.min(1, t * .95)) - 9.4 * t * t + 1.2 * (1 - t);
      s += ln("M" + f(bx - 2.6) + " " + f(by + 2.2 - t * .8) + "Q" + f(bx) + " " + f(by - 5) + " " + f(bx + 2.6) + " " + f(by + 2 - t * 1.6), girl ? (i % 2 ? q[1] : q[2]) : "#f7f5ee", 1.5);
    }
    s += pth(cap, u("dopS")) + "</g>";
    return s;
  }

  function fist(x, y, sk, r) { // arqonni ushlagan musht
    var s = '<g transform="translate(' + x + " " + y + ") rotate(" + (r || 0) + ')">';
    s += pth("M-4.2 -2.6C-4.4 -4.4 -2.6 -5 -.6 -4.8L2.6 -4.4C4.4 -4 4.7 -2.4 4.6 0C4.6 2.8 3.4 3.9 1 4L-2 3.9C-4 3.6 -4.4 1.6 -4.2 -2.6Z", sk[1]);
    for (var i = 0; i < 4; i++) s += '<rect x="' + f(-3.5 + i * 1.95) + '" y="' + f(-3.9 + Math.abs(i - 1.3) * .32) + '" width="1.95" height="' + f(7.2 - Math.abs(i - 1.3) * .7) + '" rx=".97" fill="' + sk[0] + '" stroke="' + sk[2] + '" stroke-width=".28"/>';
    s += pth("M-4 -3.2C-2.4 -5.4 1.2 -5.2 3 -4C3.4 -3 2.6 -2.4 1.4 -2.6C-.6 -3 -2 -2.4 -3.4 -1.4Z", mix(sk[0], "#ffffff", .14), 'stroke="' + sk[2] + '" stroke-width=".25"');
    return s + "</g>";
  }
  function boot(x, y, r, girl, c) {
    var s = '<g transform="translate(' + x + " " + y + ") rotate(" + r + ')">';
    if (girl) s += pth("M-2.8 -2.2C-3.6 .4 -3.4 2.6 -3 3.6L9.4 3.6C10.2 2 8.6 .6 6 0C4 -.6 2.8 -1.4 2.2 -2.6Z", mix(c, "#2a0f18", .45)) + pth("M-3.1 2.7H9.8L9.4 3.9H-3Z", "#2a1710") + ln("M2.4 -1.8C4 -.4 6 .2 8 .9", "#ffd166", .55) + '<circle cx="5.6" cy="1.4" r=".7" fill="#ffd166"/>';
    else s += pth("M-3.4 -11C-3.2 -6 -4 -1 -3.4 3.4L10 3.4C11 1.2 9 -.6 6 -1.2C4.2 -1.6 3.2 -2.8 3.2 -5L3.6 -11Z", u("boot")) + pth("M-3.5 2.6H10.2L9.9 4H-3.4Z", "#0c0705") + ln("M-.4 -9.6C-.6 -6 -.8 -3 .8 -1", "#a9795c", .7, ".7") + ln("M2.8 -3.4C1 -2.6 0 -2.2 -1.6 -2.2M2.8 -5C1.4 -4.4 .4 -4 -1 -4", "#0c0705", .5, ".7") + ln("M6 .2C7.6 .4 8.8 1 9.4 1.8", "#b98a6c", .6, ".6");
    return s + "</g>";
  }
  function braid(x0, y0, x1, y1, bend, hr, hl, tie) { // mayda o'rilgan soch
    var cx = (x0 + x1) / 2 + bend, cy = (y0 + y1) / 2, d = "M" + x0 + " " + y0 + "Q" + f(cx) + " " + f(cy) + " " + x1 + " " + y1;
    return ln(d, hr, 1.7) + '<path d="' + d + '" fill="none" stroke="' + hl + '" stroke-width="1.15" stroke-dasharray=".45 1" opacity=".38"/>' + '<circle cx="' + x1 + '" cy="' + y1 + '" r="1" fill="' + tie + '"/>' + ln("M" + x1 + " " + (y1 + .8) + "l-.5 2.4M" + x1 + " " + (y1 + .8) + "l.6 2.3", tie, .6);
  }

  function boyBody(v, c, sk, si) {
    var bk = v % 4, B = BEK[bk], s = "";
    // uzoq qo'l, oyoqlar
    s += limb(-8, -25, 5.4, 9.5, -13.5, 4.2, u("trous")) + limb(9.5, -13.5, 4.2, 20.5, -4, 3.2, u("trous")) + boot(22.5, 1.6, -16);
    s += limb(-9, -51.5, 4.4, 2, -41, 4, u("bk" + bk)) + limb(2, -41, 4, 10.6, -33, 3.2, u("bk" + bk));
    s += pth("M-12 -56C-8 -55 -5 -52 -4 -46L-4 -28L-16 -28Z", "#000", 'opacity=".25"');
    s += limb(-9, -24, 6, 6.2, -15, 4.8, u("trous")) + limb(6.2, -15, 4.8, 9.6, -5, 3.6, u("trous")) + boot(10, 2.2, -7);
    // ko'ylak ko'kragi va bo'yin
    s += pth("M-17 -62L-9.6 -60L-8.4 -54C-10 -52 -15 -52 -18 -55Z", sk[1]) + pth("M-17 -58.5C-14 -55.6 -11 -55.8 -9.2 -57.4L-8.6 -54C-11 -52.4 -15 -52.6 -17.6 -54.6Z", sk[2], 'opacity=".55"');
    s += pth("M-14 -56C-10 -54 -7 -54 -6.6 -55C-4.4 -50 -2.6 -42 -1.6 -32L-10 -32Z", "#f6f3ea") + ln("M-8.6 -53C-6.6 -47 -5 -40 -4.4 -34", "#c9c3b4", .5) + ln("M-9.4 -54.6C-8.6 -54 -7.4 -54 -6.4 -54.6", "#b5283c", .9);
    // chopon etagi
    var sk1 = "M-20.4 -30C-21 -22 -18.4 -13 -13.6 -6.4C-6 -5 1 -6 8.4 -8.4C13 -10 15.6 -12 16.4 -14.6C12 -21 7 -26.6 .6 -30.6Z";
    s += pth(sk1, u("bkS" + bk)) + pth(sk1, u("skirt"));
    s += ln("M.8 -30C6 -25.6 12 -20 16.2 -14.4C15 -11.8 12 -9.8 8.4 -8.4", B[4], 1.3) + ln("M8.4 -8.4C1 -6 -6 -5 -13.6 -6.4", B[4], 1.1);
    s += ln("M-9 -28C-8 -20 -7 -13 -4 -7M-14.6 -28C-15 -21 -13.4 -13 -10.4 -7.6M-3 -28C1 -22 5 -16 7 -9.6", "#000", .8, ".28");
    // chopon ko'kragi
    var t1 = "M-18.6 -57.4C-23 -54 -25 -48 -24.4 -42C-24 -37 -22.4 -33 -20.6 -29L-3.4 -29.6C-5 -38 -7.4 -48 -11.6 -54.6C-13.6 -54 -16.4 -55 -18.6 -57.4Z";
    s += pth(t1, u("bkT" + bk)) + pth(t1, u("tor"));
    s += ln("M-18.4 -57.2C-16.6 -55 -13.8 -54 -11.6 -54.4C-7.6 -48 -5.2 -38 -3.6 -30", B[4], 1.7) + ln("M-11.4 -53.6C-7.6 -47 -5.4 -38 -4 -31", "#ffd479", .4, ".9");
    s += pth("M-4 -54C-1.6 -50 .2 -42 .8 -30.4L-2 -30C-2.8 -40 -5 -49 -7.6 -54.6Z", u("bkT" + bk)) + ln("M-7.2 -54.4C-4.8 -49 -2.8 -40 -2 -30.4", B[4], 1.3);
    // belbog'
    s += pth("M-21.4 -31.6C-15 -29 -6 -29 1.4 -32L2 -27.6C-5 -24.6 -14 -24.4 -20.8 -27Z", u("bl" + key(c))) + ln("M-21 -30C-14 -27.6 -6 -27.4 1.4 -30.4M-20.8 -28.6C-14 -26.2 -6 -26 1.6 -29", "#000", .4, ".35") + ln("M-20 -29.2C-14 -27 -6 -26.8 1 -29.6", "#fff", .5, ".55");
    s += pth("M-1.6 -28.4C1.4 -27 3.4 -23 3.8 -17.6L.4 -16.6C0 -20 -1.2 -24 -3.6 -27ZM-3 -28C-2.6 -24 -3.4 -19.6 -5.4 -16L-8.2 -18C-6.4 -21 -5.8 -25 -5.6 -28Z", u("bl" + key(c)), 'stroke="' + mix(c, "#0b1020", .5) + '" stroke-width=".3"');
    s += ln("M.6 -18.4L3.6 -19.2M-7.6 -18.8L-5 -17.2", "#fff", .6, ".8") + '<ellipse cx="-2.8" cy="-28.2" rx="2.5" ry="2.2" fill="' + c + '" stroke="' + mix(c, "#0b1020", .5) + '" stroke-width=".35"/>';
    return s;
  }
  function girlBody(v, c, sk, hi) {
    var k = key(c), s = "", hr = HAIR[hi][0], hl = mix(hr, "#ffffff", .4), gold = "#ffd166", i;
    // orqadagi mayda sochlar
    for (i = 0; i < 5; i++) s += braid(-15.6 - i * .9, -61, -20 - i * 2.3, -26 + (i % 3) * 2.2, -3 - i * .5, hr, hl, i % 2 ? gold : c);
    // uzoq oyoq, qo'l
    function leg(a) { return limb(a[0], a[1], 4.4, a[2], a[3], 3.8, u("lz" + k)) + limb(a[2], a[3], 3.8, a[4], a[5], 2.7, u("lz" + k)); }
    s += leg([-7, -24, 9.5, -13.5, 20.6, -2]) + ln("M18.2 -.6L21.8 -4.6", gold, 1.1) + limb(20.6, -1.8, 1.9, 22, 0, 1.9, sk[1], 1) + boot(22.6, 1.8, -16, 1, c);
    s += limb(-9, -51, 4, 2, -41, 4, u("atL" + k)) + limb(2, -41, 4, 10, -33.6, 3.6, u("atL" + k));
    s += leg([-8, -23, 6.4, -14.6, 9.4, -2]) + ln("M6.8 -3L12 -3.6", gold, 1.1) + limb(9.4, -1.4, 2, 9.8, .6, 2, sk[1], 1) + boot(10, 2.2, -7, 1, c);
    // bo'yin
    s += pth("M-16.4 -62L-10 -60L-9 -55C-11 -53 -15 -53.4 -17.4 -55.6Z", sk[1]) + pth("M-16.6 -58.8C-14 -56 -11.4 -56 -9.6 -57.6L-9 -55C-11 -53.2 -15 -53.4 -17.2 -55.4Z", sk[2], 'opacity=".5"');
    // atlas ko'ylak: etak + ko'krak
    var e = "M-19 -33C-21.6 -24 -21.8 -14 -18.6 -6.6C-11 -3.6 2 -4.6 12.8 -9.6C15.4 -11 16.6 -13 16.8 -15C12.4 -22 6 -29 -.4 -33.6Z";
    s += pth(e, u("atT" + k)) + pth(e, u("skirt"));
    s += ln("M-15.6 -31C-17 -22 -16 -13 -13 -5.8M-10.6 -31C-10 -22 -8 -13 -4.6 -5.6M-5.4 -32C-2 -25 2.4 -16 4.6 -7.4M-2 -32C4 -26 9 -19 11.6 -10", "#000", .9, ".26") + ln("M-13 -31C-13.4 -22 -12 -13 -9 -6M-7.6 -31C-5.6 -24 -2 -14 .4 -7", "#fff", .7, ".28");
    s += ln("M-18.6 -6.8C-11 -3.8 2 -4.8 12.8 -9.8C15.2 -11 16.4 -13 16.7 -14.8", gold, 1);
    var t = "M-18.4 -56.8C-22.6 -53.6 -23.8 -48 -23 -42.4C-22.4 -38 -20.6 -35.4 -19.6 -31.6L-.4 -32.4C-.6 -37 .4 -40 -.6 -44C-1.8 -49.4 -4.8 -53.4 -8.4 -55.4C-11 -54 -15.4 -54.4 -18.4 -56.8Z";
    s += pth(t, u("atT" + k));
    if (v % 2) { // baxmal nimcha
      var n = "M-18.4 -56.8C-22.6 -53.6 -23.8 -48 -23 -42.4C-22.4 -37 -20.8 -33 -20 -28.6C-14 -26.6 -10 -26.8 -6.6 -27.4C-7 -36 -8 -47 -12.4 -54.8C-14.6 -54.8 -16.6 -55.4 -18.4 -56.8Z", nc = v % 4 === 1 ? "#3a1230" : "#123a37";
      s += pth(n, nc) + ln("M-12.4 -54.4C-8.4 -47 -7.2 -36 -6.8 -27.8C-10.4 -27 -14 -27 -19.8 -28.8", gold, 1.1) + ln("M-13.4 -52C-10 -45 -9 -36 -8.8 -29.6", gold, .45, ".8");
      for (i = 0; i < 3; i++) s += ln("M" + f(-13.6 + i * 1.1) + " " + f(-46 + i * 6) + "c-1.6 -1.6 -3.4 -.4 -2.6 1.2c.8 1.2 2.6 .4 2.6 -1.2", gold, .5, ".9");
    } else s += ln("M-19.4 -33.4C-13 -31.4 -6 -31.6 -.4 -33.8", mix(c, "#0b1020", .5), .9, ".8");
    s += pth(t, u("tor"));
    // yoqa, munchoq
    s += ln("M-18 -56.6C-15 -54 -11 -53.8 -8.4 -55.4", gold, 1.2);
    for (i = 0; i < 7; i++) s += '<circle cx="' + f(-16 + i * 1.45) + '" cy="' + f(-53.6 + Math.sin(i / 6 * Math.PI) * 2.8) + '" r=".8" fill="' + (i % 2 ? "#ffffff" : "#e8384f") + '"/>';
    return s;
  }
  function arms(g, v, c, sk) {
    var girl = g === "girl", k = key(c), bk = v % 4, s = "", ho = girl ? "#ffd166" : BEK[bk][4], fill = u(girl ? "atL" + k : "bk" + bk), r = girl ? [4.9, 4.4, 3.7] : [5.6, 4.7, 3.5];
    s += ln("M11.6 -36.6L7.8 -31.6", ho, 1.3) + fist(13, -31, sk, 4);
    s += ln("M-16.4 -46C-14 -41 -12 -38 -9 -36.4", "#000", 3, ".18");
    s += limb(-15.6, -51, r[0], -10.8, -37.4, r[1], fill) + limb(-10.8, -37.4, r[1], -1.4, -32.8, r[2], fill);
    s += ln("M-12.6 -41.4C-10.6 -41 -8.6 -40 -7.4 -38.6M-14 -38C-12.4 -38.6 -10.6 -38.4 -9 -37.4", "#000", .7, ".35");
    s += limb(-.6, -32.6, 2.2, 1.6, -31.8, 2.2, sk[1], 1) + ln("M-2.6 -36.2C-1.4 -34.4 -1 -31.6 -1.8 -29.4", ho, 1.4) + fist(3.8, -31, sk, 0);
    if (girl) { s += braid(-16, -59, -19, -33, 2.6, HAIR[(v * 3 + 1) % 4][0], mix(HAIR[(v * 3 + 1) % 4][0], "#ffffff", .4), c) + braid(-17.6, -59, -21.6, -35, 1.6, HAIR[(v * 3 + 1) % 4][0], mix(HAIR[(v * 3 + 1) % 4][0], "#ffffff", .4), "#ffd166"); }
    return s;
  }

  /* o.part: "tana" — arqon ortidagi qism, "qol" — arqon oldidagi qo'llar; berilmasa ikkalasi */
  var LEAN = 7.5, TL = Math.tan(LEAN * Math.PI / 180);
  function lean(s) { return '<g transform="translate(0 6) skewX(' + LEAN + ') translate(0 -6)">' + s + "</g>"; } // arqon gorizontal qoladi, gavda orqaga og'adi
  function odam(o) {
    var g = o.g === "girl" ? "girl" : "boy", v = Math.abs(o.v | 0), c = o.color || "#7c9bff", si = (v + (g === "girl" ? 3 : 0)) % 4, sk = SKIN[si], hi = (v * 3 + (g === "girl" ? 1 : 0)) % 4, s = "";
    if (o.part !== "qol") {
      s += lean(g === "girl" ? girlBody(v, c, sk, hi) : boyBody(v, c, sk, si));
      s += '<g transform="translate(' + f(-12.4 - 72.2 * TL) + ' -66.4) rotate(-9) scale(.174)">' + head(g, v, { color: c }) + "</g>";
    }
    if (o.part !== "tana") s += lean(arms(g, v, c, sk));
    return "<g" + (o.id ? ' id="' + o.id + '"' : "") + ' class="odam">' + s + "</g>";
  }

  /* Bosh va yelka, markaz 0,0, doira r=25 ichiga mo'ljallangan; o.x — siljitish, o.k — masshtab */
  function bust(o) {
    var g = o.g === "girl" ? "girl" : "boy", v = Math.abs(o.v | 0), c = o.color || "#7c9bff", k = key(c), bk = v % 4, B = BEK[bk], si = (v + (g === "girl" ? 3 : 0)) % 4, sk = SKIN[si], hi = (v * 3 + (g === "girl" ? 1 : 0)) % 4, s = "", i, gold = "#ffd166";
    if (g === "girl") for (i = 0; i < 4; i++) s += braid(-9 - i * 1.5, 4, -12 - i * 2.4, 27, -2, HAIR[hi][0], mix(HAIR[hi][0], "#ffffff", .4), gold);
    s += pth("M-7 6L5 8L6 18L-9 18Z", sk[1]) + pth("M-7 10C-2 15 3 14.6 5.4 12L6 18L-9 18Z", sk[2], 'opacity=".5"');
    var d = "M-8 14C-16 16 -22 19 -24 30H24C22 20 14 16 6 14C3 19 -4 19 -8 14Z";
    if (g === "girl") {
      s += pth(d, u("at" + k)) + pth(d, u("skirt")) + ln("M-8 14C-4 19 3 19 6 14", gold, 1.5);
      for (i = 0; i < 8; i++) s += '<circle cx="' + f(-8.6 + i * 2.3) + '" cy="' + f(16.6 + Math.sin(i / 7 * Math.PI) * 5) + '" r="1.2" fill="' + (i % 2 ? "#fff" : "#e8384f") + '"/>';
      s += braid(-8, 4, -11, 29, 1.6, HAIR[hi][0], mix(HAIR[hi][0], "#ffffff", .4), c) + braid(-10, 4, -15, 29, 1, HAIR[hi][0], mix(HAIR[hi][0], "#ffffff", .4), c);
    } else {
      s += pth("M-8 14C-4 19 3 19 6 14L9 30H-8Z", "#f6f3ea") + ln("M-7 15C-3 19 2.4 19 5.6 15", "#b5283c", 1.1);
      s += pth("M-8 14C-16 16 -22 19 -24 30H1C-1 24 -4 19 -8 14Z", u("bkT" + bk)) + pth("M6 14C14 16 22 20 24 30H5C6.6 24 7 19 6 14Z", u("bkT" + bk)) + pth(d, u("skirt"));
      s += ln("M-8 14C-4 19 -1 24 1 30M6 14C7 19 6.6 24 5 30", B[4], 2) + pth("M-12 28H14V31H-12Z", c);
    }
    s += '<g transform="translate(-1 -3) rotate(-3) scale(.3)">' + head(g, v, { color: c }) + "</g>";
    return '<g class="odam"' + (o.id ? ' id="' + o.id + '"' : "") + ' transform="translate(' + (o.x || 0) + " " + (o.y || 0) + ") scale(" + (o.k || 1) + ')">' + s + "</g>";
  }

  /* Robot — odamlar bilan bir xil pozada */
  function robot(o) {
    var c = o.color || "#ff8585", d = mix(c, "#0b1020", .5), s = "", m = u("met"), md = u("metd"), v = o.v | 0;
    function jt(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + md + '"/><circle cx="' + x + '" cy="' + y + '" r="' + f(r * .5) + '" fill="' + c + '"/>'; }
    function foot(x, y, r) { return '<g transform="translate(' + x + " " + y + ") rotate(" + r + ')">' + pth("M-4 -3.4H3.4C7 -3 10.4 -.6 10.6 3.4H-4.4Z", m) + pth("M-4.6 2.2H10.8V4H-4.6Z", "#262d41") + ln("M-2 -1.4H3", c, 1) + "</g>"; }
    function grip(x) { return '<g transform="translate(' + x + ' -31)">' + pth("M-4 -4.2H4L4.6 -1V4H-4.6V-1Z", m, 'stroke="#2b3349" stroke-width=".4"') + ln("M-1.6 -3.8V3.8M1.4 -3.8V3.8", "#2b3349", .6) + ln("M-3.4 -2.6H3.4", "#fff", .6, ".7") + "</g>"; }
    if (o.part !== "qol") {
      s += limb(-7, -24, 3.6, 9.5, -13.5, 3.2, md) + limb(9.5, -13.5, 3.4, 21, -1, 2.8, md) + jt(9.5, -13.5, 3.6) + foot(22.5, 2, -15);
      s += limb(-8, -50, 3, 3, -41, 2.6, md) + limb(3, -41, 2.6, 12, -32, 2.6, md);
      s += limb(-9, -23, 4.2, 6.4, -15, 3.6, m) + limb(6.4, -15, 3.8, 9.8, 0, 3, m) + jt(6.4, -15, 3.9) + foot(10, 2.2, -6);
      s += pth("M-21 -26C-20 -21 2 -20 3 -27L1 -32L-20 -32Z", md);
      s += '<g transform="rotate(-13 -10 -30)">' + '<rect x="-20" y="-55" width="21" height="26" rx="5.5" fill="' + m + '" stroke="#3c4763" stroke-width=".5"/><rect x="-20" y="-55" width="21" height="26" rx="5.5" fill="' + u("tor") + '" opacity=".7"/><rect x="-11.6" y="-50.4" width="10" height="8.4" rx="2" fill="#0d1630"/>' + ln("M-10.4 -46H-8.4L-7.2 -48.6L-5.6 -43.8L-4.6 -46H-2.8", c, .9) + '<rect x="-11.6" y="-39.6" width="10" height="1.6" rx=".8" fill="' + c + '"/><rect x="-11.6" y="-36.6" width="6.6" height="1.6" rx=".8" fill="' + d + '"/>' + "</g>";
      s += '<rect x="-17" y="-60" width="6" height="5" rx="1.6" fill="' + md + '"/>' + ln("M-17 -58.2H-11M-17 -56.6H-11", "#8d99b6", .5);
      s += '<g transform="translate(-12.4 -67) rotate(-5)">' + ln("M-3 -8L-4.4 -12", "#8d99b6", .9) + '<circle cx="-4.6" cy="-12.6" r="1.6" fill="' + c + '"/><rect x="-11" y="-2.4" width="3" height="5" rx="1.2" fill="' + c + '"/><rect x="-9.4" y="-8.4" width="19" height="15.6" rx="5" fill="' + m + '" stroke="#3c4763" stroke-width=".5"/><rect x="-4.4" y="-5.4" width="13" height="9.8" rx="3.4" fill="#0d1630"/>' +
        '<ellipse cx="-.2" cy="-1.8" rx="1.8" ry="' + (v % 2 ? 1.2 : 1.9) + '" fill="#7ff5ff"/><ellipse cx="5.4" cy="-1.8" rx="1.6" ry="' + (v % 2 ? 1.2 : 1.9) + '" fill="#7ff5ff"/>' + ln("M-2.6 -5L1.2 -4M7.4 -5L4.2 -4", c, .9) + ln("M.2 2.4H5", "#7ff5ff", 1) + ln("M-7.6 -6.6C-4 -7.6 2 -7.6 6 -7", "#fff", .8, ".8") + "</g>";
    }
    if (o.part !== "tana") s += grip(13) + limb(-15.4, -50, 3.6, -11, -37.4, 3, m) + limb(-11, -37.4, 3, 0, -31.8, 2.8, m) + jt(-15.4, -50.4, 4.8) + jt(-11, -37.4, 3.5) + grip(3.6);
    return "<g" + (o.id ? ' id="' + o.id + '"' : "") + ' class="odam">' + lean(s) + "</g>";
  }

  window.kaOdam = { defs: defs, odam: odam, bust: bust, robot: robot };
})();
