/* YHQ 2026 + Avtotest — bitta umumiy ilova (avvalgi /yhq/ va /avtotest/ birlashtirilgan).
 * Kurs: har mavzu avval o'qiladi (asosiy so'zlar ajratilgan), keyin mavzu testi; 80% dan o'tsa keyingi mavzu ochiladi.
 * To'liq: barcha mavzular + testlari, 40 bilet, imtihon, marafon, xatolar.
 * Tahlil: natijalar qurilmada saqlanadi (Android ilovada — telefon xotirasida), qurilmaning o'zida xulosa + AI chuqur tahlil.
 * Ma'lumot: data/bank.js (BANK — 1272 savol), data/data.js (APPDATA — qoidalar, belgilar, chiziqlar, jarimalar). */
(function () {
  'use strict';
  var B = window.BANK, D = window.APPDATA;
  var Q = {}, TOP = {};
  B.q.forEach(function (q) { Q[q.id] = q; });
  B.topics.forEach(function (t) { TOP[t.id] = t; });

  /* ---------------- kurs tartibi ---------------- */
  var COURSE = [
    { id: 'umumiy', ch: ['1'], ic: 'book' },
    { id: 'haydovchi', ch: ['2', '3'], ic: 'car' },
    { id: 'piyoda', ch: ['4', '5'], ic: 'walk' },
    { id: 'svetofor', ch: ['7'], ic: 'light' },
    { id: 'ishora', ch: ['8'], ic: 'warn' },
    { id: 'belgi1', sg: '1', ic: 'sign' },
    { id: 'belgi2', sg: '2', ic: 'sign' },
    { id: 'belgi3', sg: '3', ic: 'sign' },
    { id: 'belgi4', sg: '4', ic: 'sign' },
    { id: 'belgi5', sg: '5', ic: 'sign' },
    { id: 'belgi6', sg: '6', ic: 'sign' },
    { id: 'belgi7', sg: '7', ic: 'sign' },
    { id: 'chiziq', mk: 1, ic: 'road' },
    { id: 'manyovr', ch: ['9'], ic: 'turn' },
    { id: 'joylashuv', ch: ['10'], ic: 'road' },
    { id: 'tezlik', ch: ['11'], ic: 'speed' },
    { id: 'quvish', ch: ['12'], ic: 'car' },
    { id: 'toxtash', ch: ['13'], ic: 'stop' },
    { id: 'chorraha', ch: ['14', '15', '16'], ic: 'cross' },
    { id: 'piyodaotish', ch: ['17'], ic: 'walk' },
    { id: 'temiryol', ch: ['18'], ic: 'train' },
    { id: 'magistral', ch: ['19', '20', '21'], ic: 'road' },
    { id: 'maxsus', ch: ['6'], ic: 'siren' },
    { id: 'yonalishli', ch: ['17^{1}', '22'], ic: 'bus' },
    { id: 'chiroqlar', ch: ['23'], ic: 'light' },
    { id: 'shatak', ch: ['24'], ic: 'car' },
    { id: 'tashish', ch: ['25', '26', '27'], ic: 'bus' },
    { id: 'velosiped', ch: ['28'], ic: 'bike' },
    { id: 'texnik', ch: ['29'], il3: 1, ic: 'tool' },
    { id: 'tibbiy', med: 1, ic: 'med' },
    { id: 'jarima', fine: 1, ic: 'fine' }
  ];
  var CIDX = {}; COURSE.forEach(function (c, i) { CIDX[c.id] = i; });
  var PASS = 80, LTEST = 10;

  /* ---------------- saqlash (Android ilovada — telefon xotirasi) ---------------- */
  var KEY = 'at24.state';
  var NAT = window.AT24Native || null;
  var WEB = location.protocol === 'https:' || location.protocol === 'http:';
  function defaults() { return { v: 1, set: { script: 'lat', theme: 'auto', free: false }, ans: {}, les: {}, hist: [], saved: [], ai: [], mar: 0, first: Date.now() }; }
  function load() {
    var raw = null;
    try { raw = NAT ? NAT.get(KEY) : localStorage.getItem(KEY); } catch (e) { }
    if (!raw) try { raw = localStorage.getItem(KEY); } catch (e) { }
    var s = defaults();
    try { var o = JSON.parse(raw || 'null'); if (o && o.v) { for (var k in o) s[k] = o[k]; s.set = Object.assign(defaults().set, o.set || {}); } } catch (e) { }
    if (!s.mig) migrate(s);
    return clean(s);
  }
  /* buzilgan yoki eski fayldan kelgan holatni tozalash: bazada yo'q savollar, noto'g'ri turlar */
  function clean(s) {
    var d = defaults(), num = function (x) { return typeof x === 'number' && isFinite(x) ? x : 0; }, obj = function (x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; };
    var ans = {}, a0 = obj(s.ans);
    for (var id in a0) if (Q[id] && Array.isArray(a0[id])) ans[id] = [a0[id][0] ? 1 : 0, num(a0[id][1]), num(a0[id][2])];
    s.ans = ans;
    s.saved = (Array.isArray(s.saved) ? s.saved : []).filter(function (x) { return Q[x]; });
    s.hist = (Array.isArray(s.hist) ? s.hist : []).filter(function (e) { return e && typeof e === 'object' && num(e.n) > 0; }).map(function (e) { e.d = num(e.d); e.n = num(e.n); e.ok = num(e.ok); e.sec = num(e.sec); e.title = String(e.title || ''); return e; });
    s.ai = (Array.isArray(s.ai) ? s.ai : []).filter(function (x) { return x && x.t; });
    var l0 = obj(s.les), l = {}; for (var k in l0) if (TOP[k] && l0[k]) l[k] = { read: num(l0[k].read), best: num(l0[k].best), done: !!l0[k].done, tries: num(l0[k].tries) };
    s.les = l;
    var t0 = obj(s.tk), tk = {}; for (var n in t0) if (typeof t0[n] === 'number' && B.tickets[n - 1]) tk[n] = t0[n];
    s.tk = tk; s.mar = Math.max(0, Math.floor(num(s.mar))); s.set = Object.assign(d.set, obj(s.set));
    return s;
  }
  function migrate(s) {
    // eski avtotest ilovasining natijalarini ko'chirish (localStorage 'yhqt1')
    s.mig = 1;
    try {
      var o = JSON.parse(localStorage.getItem('yhqt1') || 'null'); if (!o) return;
      for (var id in (o.ans || {})) if (!s.ans[id]) s.ans[id] = o.ans[id];
      (o.saved || []).forEach(function (x) { if (s.saved.indexOf(x) < 0) s.saved.push(x); });
      s.tk = s.tk || {};
      for (var n in (o.tk || {})) if (s.tk[n] == null && o.tk[n].best != null) s.tk[n] = 20 - o.tk[n].best;
      (o.exams || []).forEach(function (e) { s.hist.push({ d: e.ts, mode: 'imtihon', title: 'Imtihon', n: 20, ok: e.ok, sec: e.time || 0, pass: !!e.pass }); });
      s.hist.sort(function (a, b) { return a.d - b.d; });
      if (o.sim) s.sim = o.sim; if (o.simExam) s.simExam = o.simExam;
      if (o.mar) s.mar = o.mar;
      if (o.set && o.set.script) s.set.script = o.set.script;
    } catch (e) { }
  }
  var S = load();
  function save() {
    var j = JSON.stringify(S);
    try { if (NAT) NAT.set(KEY, j); } catch (e) { }
    try { localStorage.setItem(KEY, j); } catch (e) { }
  }

  /* ---------------- yordamchilar ---------------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function T(s) { return S.set.script === 'kir' && window.Translit ? Translit.toCyr(String(s)) : String(s); }
  function sup(s) { return s.replace(/\^\{?(\d+)\}?/g, '<sup>$1</sup>'); }
  function H(s) { return sup(esc(T(s))); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function dstr(t) { var d = new Date(t); return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function toast(m) { var t = document.createElement('div'); t.className = 'toast'; t.textContent = T(m); document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2300); }

  /* ---------------- ikonkalar ---------------- */
  var IC = {
    home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
    learn: 'M12 3 1 9l11 6 9-4.91V17h2V9L12 3zM5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82z',
    list: 'M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z',
    chart: 'M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z',
    back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    lock: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1s3.1 1.39 3.1 3.1v2z',
    check: 'M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    play: 'M8 5v14l11-7z',
    book: 'M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z',
    car: 'M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z',
    walk: 'M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9 7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13 19 13v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7',
    light: 'M20 10h-3V8.86c1.72-.45 3-2 3-3.86h-3V4c0-.55-.45-1-1-1H8c-.55 0-1 .45-1 1v1H4c0 1.86 1.28 3.41 3 3.86V10H4c0 1.86 1.28 3.41 3 3.86V15H4c0 1.86 1.28 3.41 3 3.86V20c0 .55.45 1 1 1h8c.55 0 1-.45 1-1v-1.14c1.72-.45 3-2 3-3.86h-3v-1.14c1.72-.45 3-2 3-3.86zm-8 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0-5a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm0-5a2 2 0 1 1 0-4 2 2 0 0 1 0 4z',
    warn: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
    sign: 'M12 2 2 12l10 10 10-10L12 2zm1 13h-2v-2h2v2zm0-4h-2V7h2v4z',
    road: 'M11 4h2v3h-2zm0 6h2v4h-2zm0 7h2v3h-2zM4 20 8 4h1.5L6 20zm16 0h-2L14.5 4H16z',
    turn: 'M14 4l2.29 2.29-2.88 2.88 1.42 1.42 2.88-2.88L20 10V4zm-4 0H4v6l2.29-2.29 4.71 4.7V20h2v-8.41l-5.29-5.3z',
    speed: 'M20.38 8.57l-1.23 1.85a8 8 0 0 1-.22 7.58H5.07A8 8 0 0 1 15.58 6.85l1.85-1.23A10 10 0 0 0 3.35 19a2 2 0 0 0 1.72 1h13.85a2 2 0 0 0 1.74-1 10 10 0 0 0-.27-10.44zm-9.79 6.84a2 2 0 0 0 2.83 0l5.66-8.49-8.49 5.66a2 2 0 0 0 0 2.83z',
    stop: 'M15.73 3H8.27L3 8.27v7.46L8.27 21h7.46L21 15.73V8.27L15.73 3zM12 17.3c-.72 0-1.3-.58-1.3-1.3s.58-1.3 1.3-1.3 1.3.58 1.3 1.3-.58 1.3-1.3 1.3zm1-4.3h-2V7h2v6z',
    cross: 'M11 2h2v7h7v2h-7v11h-2V11H4V9h7z',
    train: 'M12 2c-4 0-8 .5-8 4v9.5C4 17.43 5.57 19 7.5 19L6 20.5v.5h12v-.5L16.5 19c1.93 0 3.5-1.57 3.5-3.5V6c0-3.5-4-4-8-4zM7.5 17c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm3.5-7H6V6h5v4zm2 0V6h5v4h-5zm3.5 7c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z',
    siren: 'M12 4c-3.87 0-7 3.13-7 7v6h14v-6c0-3.87-3.13-7-7-7zM4 19h16v2H4zM11 1h2v2h-2zM3.5 4.9l1.4-1.4 1.4 1.4-1.4 1.4zm14.2 0 1.4-1.4 1.4 1.4-1.4 1.4z',
    bus: 'M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z',
    bike: 'M15.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM5 12c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5zm0 8.5c-1.9 0-3.5-1.6-3.5-3.5s1.6-3.5 3.5-3.5 3.5 1.6 3.5 3.5-1.6 3.5-3.5 3.5zm5.8-10l2.4-2.4.8.8c1.3 1.3 3 2.1 5.1 2.1V9c-1.5 0-2.7-.6-3.6-1.5l-1.9-1.9c-.5-.4-1-.6-1.6-.6s-1.1.2-1.4.6L7.8 8.4c-.4.4-.6.9-.6 1.4 0 .6.2 1.1.6 1.4L11 14v5h2v-6.2l-2.2-2.3zM19 12c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5zm0 8.5c-1.9 0-3.5-1.6-3.5-3.5s1.6-3.5 3.5-3.5 3.5 1.6 3.5 3.5-1.6 3.5-3.5 3.5z',
    tool: 'M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z',
    med: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z',
    fine: 'M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z',
    spark: 'M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z',
    ticket: 'M22 10V6c0-1.11-.9-2-2-2H4c-1.1 0-1.99.89-1.99 2v4c1.1 0 1.99.9 1.99 2s-.89 2-2 2v4c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2v-4c-1.1 0-2-.9-2-2s.9-2 2-2z',
    timer: 'M15 1H9v2h6V1zm-4 13h2V8h-2v6zm8.03-6.61 1.42-1.42c-.43-.51-.9-.99-1.41-1.41l-1.42 1.42A8.96 8.96 0 0 0 12 4a9 9 0 1 0 9 9c0-2.12-.74-4.07-1.97-5.61zM12 20a7 7 0 1 1 0-14 7 7 0 0 1 0 14z',
    redo: 'M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z',
    star: 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
    infinity: 'M18.6 6.62c-1.44 0-2.8.56-3.77 1.53L12 10.66 10.48 12h.01L7.8 14.39c-.64.64-1.49.99-2.4.99-1.87 0-3.39-1.51-3.39-3.38S3.53 8.62 5.4 8.62c.91 0 1.76.35 2.44 1.03l1.13 1 1.51-1.34L9.22 8.2A5.37 5.37 0 0 0 5.4 6.62C2.42 6.62 0 9.04 0 12s2.42 5.38 5.4 5.38c1.44 0 2.8-.56 3.77-1.53l2.83-2.5.01.01L13.52 12h-.01l2.69-2.39c.64-.64 1.49-.99 2.4-.99 1.87 0 3.39 1.51 3.39 3.38s-1.52 3.38-3.39 3.38c-.9 0-1.76-.35-2.44-1.03l-1.14-1.01-1.51 1.34 1.27 1.12a5.386 5.386 0 0 0 3.82 1.57c2.98 0 5.4-2.41 5.4-5.38s-2.42-5.37-5.4-5.37z',
    gear: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
    bookmark: 'M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z',
    search: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    vol: 'M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z',
    wheel: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2a8 8 0 0 1 7.75 6h-3.9a4 4 0 0 0-7.7 0h-3.9A8 8 0 0 1 12 4zm-1 15.93A8 8 0 0 1 4.07 13H7a4 4 0 0 0 4 3.87v3.06zM12 14a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm1 5.93v-3.06A4 4 0 0 0 17 13h2.93A8 8 0 0 1 13 19.93z',
    game: 'M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-10 7H8v3H6v-3H3v-2h3V8h2v3h3v2zm4.5 2c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm4-3c-.83 0-1.5-.67-1.5-1.5S18.67 9 19.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z',
    pc: 'M20 18c1.1 0 1.99-.9 1.99-2L22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2H0v2h24v-2h-4zM4 6h16v10H4V6z',
    daily: 'M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11zM7 11h5v5H7z',
    x: 'M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z'
  };
  function svg(n, c) { return '<svg viewBox="0 0 24 24"' + (c ? ' class="' + c + '"' : '') + ' aria-hidden="true"><path d="' + (IC[n] || IC.book) + '"/></svg>'; }

  /* ---------------- indekslar: qoidalar, belgilar ---------------- */
  var RULE = {}; D.rules.forEach(function (r) { RULE[r.n] = r; });
  var SIGNIMG = {}; // "3.1" -> "img/signs/3.1.svg"
  D.signs.groups.forEach(function (g) { g.items.forEach(function (it) { (it.nums || []).forEach(function (n, k) { var f = it.img && (it.img[k] || it.img[0]); if (f) SIGNIMG[n] = 'img/signs/' + f; }); }); });
  // har bandga nechta savol bog'langan — "imtihonda ko'p so'raladi"
  var BANDQ = {}, SIGNQ = {};
  B.q.forEach(function (q) { (q.r || []).forEach(function (r) { BANDQ[r] = (BANDQ[r] || 0) + 1; }); if (q.sn) SIGNQ[q.sn] = (SIGNQ[q.sn] || 0) + 1; });
  function topicQs(tid) { return B.q.filter(function (q) { return q.t === tid; }); }

  /* ---------------- asosiy so'zlarni ajratish ---------------- */
  var W = "[A-Za-zʻʼ'‘’`]";
  var PATS = [
    // [turi, regex] — tartib = ustuvorlik
    ['kt', /«[^«»]{2,60}»|“[^“”]{2,60}”|"[^"]{2,60}"/g],
    ['kx', new RegExp("(taqiqlan" + W + "*|man etil" + W + "*|mumkin emas|ruxsat etilmay" + W + "*|ruxsat berilmay" + W + "*|yoʻl qoʻyilmay" + W + "*|(?<!" + W + ")" + W + "+mas(?:lik)?(?:lari)?(?:i)? (?:shart|kerak))", 'gi')],
    ['kn', new RegExp("(\\d+(?:[.,]\\d+)?\\s*(?:–|-|—)\\s*)?\\d+(?:[.,]\\d+)?\\s*(?:km\\/soat|km|kilometr\\w*|metr\\w*|m(?![\\wʻ'])|sm|mm|sekund\\w*|soniya\\w*|daqiqa\\w*|soat\\w*|yosh\\w*|kg|kilogramm\\w*|tonna\\w*|t(?![\\wʻ'])|foiz\\w*|%|marta|kun\\w*|oy\\w*|yil\\w*|kishi\\w*|nafar\\w*|qator\\w*|baravar\\w*|gradus\\w*|°|volt|V(?!\\w)|lyuks|mm\\.?\\s?sim\\.\\s?ust\\.?)", 'g')],
    ['kp', new RegExp("(ruxsat etiladi|ruxsat beriladi|huquqiga ega\\w*|mumkin(?!\\s+emas)|imtiyoz\\w*)", 'gi')],
    ['ko', new RegExp("(shart(?:dir)?(?![\\wʻ'])|majbur\\w*|kerak(?:lar)?(?![\\wʻ'])|lozim|yoʻl berish\\w*|toʻxtashi kerak|amal qilish\\w*)", 'gi')]
  ];
  var SIGNREF = /(\d)\.(\d{1,2})(?:\.(\d{1,2}))?(?![\d])/g;
  function HL(src, opt) {
    src = String(src == null ? '' : src);
    var marks = [];
    function free(a, b) { for (var i = 0; i < marks.length; i++) if (a < marks[i][1] && b > marks[i][0]) return false; return true; }
    PATS.forEach(function (p) {
      var re = p[1]; re.lastIndex = 0; var m;
      while ((m = re.exec(src))) { if (!m[0]) { re.lastIndex++; continue; } var a = m.index, b = a + m[0].length; if (free(a, b)) marks.push([a, b, p[0]]); }
    });
    // belgi raqamlari ("5.1 yoʻl belgisi") — yonida belgi rasmi
    if (!opt || opt.signs !== false) {
      SIGNREF.lastIndex = 0; var m2;
      while ((m2 = SIGNREF.exec(src))) {
        var num = m2[0], a2 = m2.index, b2 = a2 + num.length;
        if (!SIGNIMG[num]) continue;
        var after = src.slice(b2, b2 + 70).toLowerCase(), bel = after.indexOf('belgi'), chz = after.indexOf('chizi');
        var before = src.slice(Math.max(0, a2 - 25), a2).toLowerCase();
        if ((bel >= 0 && (chz < 0 || bel < chz)) || /belgi\w*\s*$/.test(before)) { if (free(a2, b2)) marks.push([a2, b2, 'ks', num]); }
      }
    }
    marks.sort(function (x, y) { return x[0] - y[0]; });
    var out = '', pos = 0;
    marks.forEach(function (mk) {
      out += H(src.slice(pos, mk[0]));
      var t = src.slice(mk[0], mk[1]);
      if (mk[2] === 'ks') out += '<button class="ks" data-sn="' + esc(mk[3]) + '"><img src="' + SIGNIMG[mk[3]] + '" alt="">' + esc(t) + '</button>';
      else out += '<b class="' + mk[2] + '">' + H(t) + '</b>';
      pos = mk[1];
    });
    return out + H(src.slice(pos));
  }

  /* ---------------- holat statistikasi ---------------- */
  function mark(id, ok) {
    var r = S.ans[id] || [0, 0, 0];
    r[0] = ok ? 1 : 0; r[1]++; if (!ok) r[2]++;
    S.ans[id] = r;
  }
  function topicStat(tid) {
    var n = 0, a = 0, ok = 0;
    B.q.forEach(function (q) { if (q.t !== tid) return; n++; var r = S.ans[q.id]; if (r) { a++; if (r[0]) ok++; } });
    return { n: n, a: a, ok: ok, acc: pct(ok, a), cov: pct(a, n) };
  }
  function les(tid) { return S.les[tid] || (S.les[tid] = { read: 0, best: 0, done: false, tries: 0 }); }
  function isOpen(i) { if (S.set.free || i === 0) return true; var p = S.les[COURSE[i - 1].id]; return !!(p && p.done); }
  function courseDone() { return COURSE.filter(function (c) { var l = S.les[c.id]; return l && l.done; }).length; }
  function nextLesson() { for (var i = 0; i < COURSE.length; i++) { var l = S.les[COURSE[i].id]; if (!l || !l.done) return i; } return -1; }
  function mistakes() { return B.q.filter(function (q) { var r = S.ans[q.id]; return r && r[0] === 0; }).map(function (q) { return q.id; }); }
  function readiness() {
    // tayyorgarlik: mavzular bo'yicha aniqlik × qamrov (imtihon tarkibiga yaqin og'irlik bilan)
    var sum = 0, w = 0;
    B.topics.forEach(function (t) {
      var st = topicStat(t.id), wt = t.s === 'b' ? 0.6 : 1;
      var acc = st.a ? st.ok / st.a : 0, cov = Math.min(1, st.a / Math.max(8, st.n * 0.4));
      sum += acc * cov * wt; w += wt;
    });
    var ex = S.hist.filter(function (h) { return h.mode === 'imtihon'; }).slice(-5);
    var exr = ex.length ? ex.filter(function (h) { return h.pass; }).length / ex.length : null;
    var r = w ? sum / w : 0;
    if (exr != null) { var wx = 0.3 * Math.min(1, ex.length / 5); r = r * (1 - wx) + exr * wx; }
    return Math.round(r * 100);
  }

  /* ---------------- qobiq ---------------- */
  var NAV = [['', 'home', 'Bosh sahifa'], ['kurs', 'learn', 'Kurs'], ['toliq', 'list', 'Toʻliq'], ['tahlil', 'chart', 'Tahlil']];
  var run = null, timer = null, lastResult = null;
  function applyTheme() {
    var d = S.set.theme === 'dark' || (S.set.theme === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', d);
  }
  function shell() {
    $('#app').innerHTML =
      '<header class="bar"><button class="ib" id="bk" aria-label="Orqaga">' + svg('back') + '</button>' +
      '<div class="brand" id="brand"><img src="img/icon.png" alt=""><span>YHQ <b>+</b> Avtotest</span></div>' +
      '<h1 id="ttl"></h1><div class="sp"></div><span id="bact"></span>' +
      '<button class="ib" id="srch" aria-label="Qidiruv">' + svg('search') + '</button>' +
      '<button class="ib txt" id="scr" aria-label="Lotin / Kirill"></button></header>' +
      '<main id="view"></main><nav class="tabs" id="tabs"></nav>';
    $('#bk').onclick = goBack;
    $('#srch').onclick = function () { location.hash = '#/qidiruv'; };
    $('#scr').onclick = function () { S.set.script = S.set.script === 'kir' ? 'lat' : 'kir'; save(); route(); };
  }
  function drawNav(cur) {
    $('#tabs').innerHTML = NAV.map(function (n) { return '<a href="#/' + n[0] + '" class="' + (cur === n[0] ? 'on' : '') + '">' + svg(n[1]) + '<span>' + H(n[2]) + '</span></a>'; }).join('');
    $('#scr').textContent = S.set.script === 'kir' ? 'Lat' : 'Кир';
  }
  function head(title, back, act) {
    $('#ttl').innerHTML = H(title || '');
    $('#bk').style.display = back ? '' : 'none';
    $('#brand').style.display = back ? 'none' : '';
    $('#ttl').style.display = back ? '' : 'none';
    $('#bact').innerHTML = act || '';
  }
  function view(h) { var v = $('#view'); v.innerHTML = h; v.scrollTop = 0; window.scrollTo(0, 0); bindCommon(v); }
  function bindCommon(root) {
    $$('.ks', root).forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); signSheet(b.getAttribute('data-sn')); }; });
    $$('[data-band]', root).forEach(function (b) { b.onclick = function () { bandSheet(b.getAttribute('data-band')); }; });
  }
  function goBack() {
    if (run && !run.done) { confirmBox(run.exam ? 'Imtihonni toʻxtatasizmi? Natija saqlanmaydi.' : 'Testni toʻxtatasizmi?', function () { stopRun(); run = null; history.back(); }); return; }
    if (location.hash.length > 2) history.back(); else location.hash = '#/';
  }
  window.onAndroidBack = function () {
    if (window.YHQSim && YHQSim.isOpen()) { YHQSim.close(); return true; }
    if ($('.sheet')) { closeSheet(); return true; }
    if (location.hash && location.hash !== '#/' && location.hash !== '#') { goBack(); return true; }
    return false;
  };

  function dec(s) { try { return decodeURIComponent(s || ''); } catch (e) { return s || ''; } }
  function route() {
    applyTheme();
    var h = (location.hash || '#/').slice(2).split('/');
    var p = h[0] || '';
    if (p !== 'run' && run && !run.done) stopRun();
    if (window.YHQSim && p !== 'avtodrom' && YHQSim.isOpen()) YHQSim.close(true);
    if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) { }
    closeSheet();
    drawNav(p === 'dars' ? 'kurs' : (p === 'run' || p === 'natija') ? (run && run.lesson ? 'kurs' : 'toliq') : p);
    if (p === '') home();
    else if (p === 'kurs') course();
    else if (p === 'dars') lesson(h[1]);
    else if (p === 'toliq') full();
    else if (p === 'mavzular') topicsAll();
    else if (p === 'biletlar') tickets();
    else if (p === 'imtihon') examIntro();
    else if (p === 'run') { if (run) renderRun(); else location.replace('#/'); }
    else if (p === 'natija') { if (lastResult) result(); else location.replace('#/'); }
    else if (p === 'tahlil') analysis();
    else if (p === 'sozlama') settings();
    else if (p === 'qidiruv') search(dec(h.slice(1).join('/')));
    else if (p === 'avtodrom') simPage();
    else home();
  }

  /* ---------------- bosh sahifa ---------------- */
  function ring(p, cls) {
    var r = 26, c = 2 * Math.PI * r, o = c * (1 - p / 100);
    return '<svg class="ring ' + (cls || '') + '" viewBox="0 0 64 64"><circle cx="32" cy="32" r="' + r + '" class="rt"/><circle cx="32" cy="32" r="' + r + '" class="rv" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + o.toFixed(1) + '"/><text x="32" y="37">' + p + '%</text></svg>';
  }
  function home() {
    head('', false, '<button class="ib" id="gear" aria-label="Sozlamalar">' + svg('gear') + '</button>');
    $('#gear').onclick = function () { location.hash = '#/sozlama'; };
    var nx = nextLesson(), done = courseDone(), rd = readiness(), mis = mistakes().length;
    var c = nx >= 0 ? COURSE[nx] : null;
    var h = '<section class="hero"><div class="hero-t"><div class="kick">' + H('Yoʻl harakati qoidalari 2026') + '</div>' +
      '<h2>' + H(done ? 'Davom etamiz!' : 'Avval oʻrganing, keyin test') + '</h2>' +
      '<p>' + H(done + ' / ' + COURSE.length + ' mavzu tugallangan · tayyorgarlik ' + rd + '%') + '</p></div>' + ring(rd, 'light') + '</section>';
    if (c) {
      var t = TOP[c.id], l = S.les[c.id];
      h += '<a class="next" href="#/dars/' + c.id + '"><span class="ico">' + svg(c.ic) + '</span><span class="nx-t"><small>' + H((nx + 1) + '-mavzu · ' + (l && l.read ? 'testni topshiring' : 'oʻqishdan boshlang')) + '</small><b>' + H(t.n) + '</b></span><span class="go">' + svg('play') + '</span></a>';
    } else {
      h += '<a class="next done" href="#/imtihon"><span class="ico">' + svg('star') + '</span><span class="nx-t"><small>' + H('Kurs tugallandi') + '</small><b>' + H('Endi imtihon rejimida sinab koʻring') + '</b></span><span class="go">' + svg('play') + '</span></a>';
    }
    h += '<div class="grid4">' +
      '<button class="tile hl" id="daily">' + svg('daily') + '<b>' + H('Kunlik mashq') + '</b><small>' + H('15 savol — sizga moslab') + '</small></button>' +
      tile('#/imtihon', 'timer', 'Imtihon', '20 savol · 25 daq') +
      tile('#/biletlar', 'ticket', 'Biletlar', '40 ta bilet') +
      tile('#/avtodrom', 'wheel', 'Avtodrom', 'Amaliy mashqlar') + '</div>';
    h += '<div class="row2">' +
      '<button class="mini" id="mis">' + svg('redo') + '<span><b>' + mis + '</b> ' + H('ta xato') + '</span></button>' +
      '<button class="mini" id="mar">' + svg('infinity') + '<span>' + H('Marafon') + '</span></button>' +
      '<button class="mini" id="sav">' + svg('bookmark') + '<span><b>' + S.saved.length + '</b> ' + H('saqlangan') + '</span></button></div>';
    var last = S.hist.slice(-3).reverse();
    if (last.length) {
      h += '<div class="h2">' + H('Oxirgi natijalar') + '</div><div class="card list">' + last.map(histRow).join('') + '</div>';
    }
    h += '<p class="foot">' + H('Manba: lex.uz — VM 172-son qarori (30.10.2026 tahriri), MJtK (11.12.2026 holati). BHM: ' + fmt(B.bhm) + ' soʻm.') + '</p>';
    view(h);
    $('#mis').onclick = startMistakes; $('#mar').onclick = startMarathon; $('#sav').onclick = startSaved;
    $('#daily').onclick = startDaily;
  }
  function tile(href, ic, t, s) { return '<a class="tile" href="' + href + '">' + svg(ic) + '<b>' + H(t) + '</b><small>' + H(s) + '</small></a>'; }
  function histRow(e) {
    var p = pct(e.ok, e.n);
    return '<div class="hr"><span class="dot ' + (e.pass ? 'ok' : 'bad') + '"></span><span class="hr-t"><b>' + H(e.title) + '</b><small>' + dstr(e.d) + ' · ' + mmss(e.sec) + '</small></span><span class="hr-p ' + (e.pass ? 'ok' : 'bad') + '">' + e.ok + '/' + e.n + '</span></div>';
  }

  /* ---------------- kurs (yo'l xaritasi) ---------------- */
  function course() {
    head('Kurs: oʻrganish → test', true);
    var done = courseDone();
    var h = '<div class="card prog"><div><b>' + H(done + ' / ' + COURSE.length + ' mavzu') + '</b><small>' + H('Har mavzu: qoida matni (asosiy soʻzlar ajratilgan) → ' + LTEST + ' savollik test. ' + PASS + '% dan oʻtsangiz keyingisi ochiladi.') + '</small></div>' +
      '<div class="bar-p"><i style="width:' + pct(done, COURSE.length) + '%"></i></div></div><ol class="path">';
    COURSE.forEach(function (c, i) {
      var t = TOP[c.id], l = S.les[c.id] || {}, open = isOpen(i), st = topicStat(c.id);
      var state = l.done ? 'done' : open ? (l.read ? 'read' : 'open') : 'lock';
      var sub = l.done ? 'Tugallangan · eng yaxshi natija ' + l.best + '%' : !open ? 'Oldingi mavzu testidan oʻting' : l.read ? 'Oʻqildi — endi test' + (l.tries ? ' · ' + l.best + '%' : '') : t.c + ' savol · ' + lessonSize(c);
      h += '<li class="st-' + state + '"><a ' + (open ? 'href="#/dars/' + c.id + '"' : 'aria-disabled="true"') + '><span class="num">' + (l.done ? svg('check') : !open ? svg('lock') : (i + 1)) + '</span>' +
        '<span class="pt"><b>' + H(t.n) + '</b><small>' + H(sub) + '</small></span>' + (st.a ? '<span class="acc ' + (st.acc >= 80 ? 'ok' : st.acc >= 60 ? 'mid' : 'bad') + '">' + st.acc + '%</span>' : '') + '</a></li>';
    });
    h += '</ol><label class="sw"><input type="checkbox" id="free"' + (S.set.free ? ' checked' : '') + '><span>' + H('Erkin rejim — barcha mavzular ochiq') + '</span></label>';
    view(h);
    $$('.path a[aria-disabled]').forEach(function (a) { a.onclick = function () { toast('Avval oldingi mavzu testidan ' + PASS + '% bilan oʻting'); }; });
    $('#free').onchange = function () { S.set.free = this.checked; save(); course(); };
  }
  function lessonSize(c) {
    if (c.sg) { var g = D.signs.groups.filter(function (x) { return x.n === c.sg; })[0]; return (g ? g.items.length : 0) + ' ta belgi'; }
    if (c.mk) return 'chiziqlar';
    if (c.fine) return D.fines.length + ' ta modda';
    if (c.med) return 'asosiy qoidalar';
    var n = 0; c.ch.forEach(function (k) { var r = RULE[k]; if (r) n += r.p.filter(function (p) { return p.n; }).length; });
    return n + ' band';
  }

  /* ---------------- dars (mavzu) ---------------- */
  function legend() {
    return '<div class="legend"><b class="kn">' + H('raqam, masofa') + '</b><b class="kx">' + H('taqiq') + '</b><b class="ko">' + H('majburiyat') + '</b><b class="kp">' + H('ruxsat') + '</b><b class="kt">' + H('«atama»') + '</b></div>';
  }
  function lesson(tid) {
    var i = CIDX[tid]; if (i == null) { location.replace('#/kurs'); return; }
    var c = COURSE[i], t = TOP[tid];
    if (!isOpen(i)) { toast('Bu mavzu hali yopiq'); location.replace('#/kurs'); return; }
    head((i + 1) + '. ' + t.n, true);
    var l = S.les[tid] || {};
    var h = '<div class="lhead"><span class="ico big">' + svg(c.ic) + '</span><div><small>' + H((i + 1) + '-mavzu · ' + t.c + ' ta test savoli') + '</small><h2>' + H(t.n) + '</h2></div></div>';
    h += '<div class="steps"><span class="on">1 ' + H('Oʻqing') + '</span><i></i><span class="' + (l.read ? 'on' : '') + '">2 ' + H('Test') + '</span><i></i><span class="' + (l.done ? 'on' : '') + '">' + svg('check') + ' ' + H(PASS + '%') + '</span></div>';
    h += legend();
    if (c.sg) h += signLesson(c);
    else if (c.mk) h += markLesson();
    else if (c.fine) h += fineLesson();
    else if (c.med) h += medLesson();
    else h += ruleLesson(c);
    h += '<div class="lfoot card"><b>' + H(l.done ? 'Mavzu tugallangan (' + l.best + '%)' : 'Mavzuni oʻqib chiqdingizmi?') + '</b><small>' + H('Testda ' + Math.min(LTEST, t.c) + ' ta savol. ' + PASS + '% va undan yuqori — mavzu tugallanadi.') + '</small>' +
      '<button class="btn pri" id="lt">' + svg('play') + H(l.done ? 'Testni qayta topshirish' : 'Testga oʻtish') + '</button>' +
      (i < COURSE.length - 1 && isOpen(i + 1) ? '<a class="btn ghost" href="#/dars/' + COURSE[i + 1].id + '">' + H('Keyingi mavzu →') + '</a>' : '') + '</div>';
    view(h);
    $$('.more', $('#view')).forEach(function (b) { b.onclick = function () { b.parentNode.classList.add('all'); b.remove(); }; });
    $$('.sgc', $('#view')).forEach(function (b) { b.onclick = function () { signSheet(b.getAttribute('data-sn')); }; });
    if ($('#lsay')) $('#lsay').onclick = function () { speak(t.n + '. ' + $$('.key p, .key li', $('#view')).map(function (e) { return e.textContent; }).join('. ')); };
    $('#lt').onclick = function () {
      var L = les(tid); if (!L.read) L.read = Date.now(); save();
      var ids = pickLessonQs(tid);
      startRun({ mode: 'mavzu', lesson: tid, title: t.n + ' — test', ids: ids });
    };
  }
  function pickLessonQs(tid) {
    // avval hali yechilmagan va xato qilinganlar, keyin qolganlari
    var qs = shuffle(topicQs(tid)), a = [], b = [];
    qs.forEach(function (q) { var r = S.ans[q.id]; (!r || !r[0] ? a : b).push(q.id); });
    var ids = a.concat(b).slice(0, LTEST);
    // belgi mavzularida bir xil belgini takrorlamaslik
    return shuffle(ids);
  }
  function keyCards(list) {
    if (!list.length) return '';
    return '<div class="h2">' + svg('star', 'hi') + H('Esda tuting — imtihonda koʻp soʻraladi') + '<button class="chip say" id="lsay">' + svg('vol') + H('Tinglash') + '</button></div><div class="keys">' + list.join('') + '</div>';
  }
  function paraHtml(p, sub) {
    var t = p.t, term = '';
    // atama — ta'rif ("avtomagistral — ...")
    var m = /^([^—–]{2,60}?)\s+[—–]\s+(.+)$/.exec(t);
    if (sub && m && !/\d/.test(m[1])) { term = '<b class="term">' + H(m[1]) + '</b> — '; t = m[2]; }
    return term + HL(t);
  }
  function ruleLesson(c) {
    var paras = [];
    c.ch.forEach(function (k) {
      var r = RULE[k]; if (!r) return;
      var cur = null;
      r.p.forEach(function (p) {
        if (p.n) { cur = { n: p.n, t: p.t, sub: [], ch: r }; paras.push(cur); }
        else if (cur) cur.sub.push(p); else { cur = { n: '', t: p.t, sub: [], ch: r }; paras.push(cur); }
      });
    });
    // eng ko'p so'raladigan bandlar
    var top = paras.filter(function (p) { return BANDQ[p.n]; }).sort(function (a, b) { return BANDQ[b.n] - BANDQ[a.n]; }).slice(0, 5);
    var h = keyCards(top.map(function (p) {
      var kh = '<div class="kh"><button class="bn" data-band="' + esc(p.n) + '">' + sup(esc(p.n)) + H('-band') + '</button><span class="hot">' + H(BANDQ[p.n] + ' ta savol') + '</span></div>';
      if (p.sub.length >= 4) {
        // uzun ro'yxat (masalan, atamalar): savollarda eng ko'p uchraydigan bandlarni tanlaymiz
        var txt = B.q.filter(function (q) { return (q.r || []).indexOf(p.n) >= 0; }).map(function (q) { return (q.q + ' ' + q.o.join(' ') + ' ' + q.e).toLowerCase(); }).join(' ');
        var sc = p.sub.map(function (s) {
          var m = /^([^—–]{2,60}?)\s+[—–]/.exec(s.t), term = (m ? m[1] : s.t.slice(0, 40)).toLowerCase().replace(/[;:,.]$/, '');
          var c = 0, k = -1; while ((k = txt.indexOf(term, k + 1)) >= 0) c++;
          return { s: s, c: c };
        }).filter(function (x) { return x.c; }).sort(function (a, b) { return b.c - a.c; }).slice(0, 6);
        if (sc.length) return '<div class="key wide">' + kh + '<p>' + HL(p.t) + '</p><ul>' + sc.map(function (x) { return '<li>' + paraHtml(x.s, true) + '</li>'; }).join('') + '</ul></div>';
      }
      var full = p.t + (p.sub.length && p.sub.length < 4 ? ' ' + p.sub.map(function (s) { return s.t; }).join(' ') : '');
      if (full.length > 420) full = full.slice(0, 400).replace(/\s\S*$/, '') + '…';
      return '<div class="key">' + kh + '<p>' + HL(full) + '</p></div>';
    }));
    var lastCh = null, n = 0;
    h += '<div class="h2">' + svg('book', 'hi') + H('Qoida matni') + '</div><div class="card rules' + (paras.length > 14 ? '' : ' all') + '">';
    paras.forEach(function (p) {
      if (p.ch !== lastCh) { lastCh = p.ch; h += '<h3>' + sup(esc(p.ch.n)) + '. ' + H(p.ch.title) + '</h3>'; }
      n++;
      h += '<div class="para' + (n > 14 ? ' x' : '') + (BANDQ[p.n] >= 3 ? ' pop' : '') + '">' + (p.n ? '<span class="pn">' + sup(esc(p.n)) + '</span>' : '') + '<div class="pt"><p>' + paraHtml(p) + '</p>' +
        (p.sub.length ? '<ul>' + p.sub.map(function (s) { return '<li>' + paraHtml(s, true) + '</li>'; }).join('') + '</ul>' : '') + '</div></div>';
    });
    if (paras.length > 14) h += '<button class="more">' + H('Toʻliq matnni koʻrsatish (' + paras.length + ' band)') + '</button>';
    h += '</div>';
    if (c.il3) h += il3Html();
    return h;
  }
  function il3Html() {
    var il = D.il3; if (!il) return '';
    var h = '<div class="h2">' + H(il.title) + '</div><div class="card rules"><div class="il">';
    il.items.slice(0, 400).forEach(function (it) {
      if (it.h) h += '<h3>' + H(it.h) + '</h3>';
      else if (it.t) h += '<p><span class="pn s">' + esc(it.n || '') + '</span> ' + HL(it.t) + '</p>';
    });
    return h + '</div></div>';
  }
  function signLesson(c) {
    var g = D.signs.groups.filter(function (x) { return x.n === c.sg; })[0]; if (!g) return '';
    var h = '';
    if (g.intro && g.intro.length) h += '<div class="card intro">' + g.intro.map(function (p) { return '<p>' + HL(p, { signs: false }) + '</p>'; }).join('') + '</div>';
    var hot = g.items.filter(function (it) { return (it.nums || []).some(function (n) { return SIGNQ[n]; }); })
      .sort(function (a, b) { return sq(b) - sq(a); }).slice(0, 6);
    function sq(it) { return (it.nums || []).reduce(function (s, n) { return s + (SIGNQ[n] || 0); }, 0); }
    if (hot.length) h += '<div class="h2">' + svg('star', 'hi') + H('Esda tuting — koʻp soʻraladi') + '</div><div class="sgrid top">' + hot.map(signCard).join('') + '</div>';
    h += '<div class="h2">' + svg('sign', 'hi') + H('Barcha belgilar (' + g.items.length + ')') + '</div><div class="sgrid">' + g.items.map(signCard).join('') + '</div>';
    return h;
  }
  function signCard(it) {
    var img = it.img && it.img[0] ? 'img/signs/' + it.img[0] : '';
    var d = (it.d || []).join(' ');
    return '<button class="sgc" data-sn="' + esc(it.nums[0]) + '"><span class="si">' + (img ? '<img src="' + img + '" alt="" loading="lazy">' : '') + '</span><span class="sn">' + esc(it.nums.length > 1 ? it.nums[0] + '–' + it.nums[it.nums.length - 1] : it.nums[0]) + '</span><b>' + H(it.name) + '</b>' + (d ? '<small>' + HL(d.length > 140 ? d.slice(0, 130).replace(/\s\S*$/, '') + '…' : d, { signs: false }) + '</small>' : '') + '</button>';
  }
  var MKIMG = {}; (function () { /* chiziq rasmlari (img/markings/<id>.svg) — mavjudlari */
    ['1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '1.7', '1.8', '1.9', '1.10', '1.11', '1.12', '1.13', '1.14.1', '1.14.2', '1.14.3', '1.14.4', '1.15', '1.16.1', '1.17', '1.18', '1.19', '1.20', '1.21', '1.22', '1.23', '1.24', '1.25', '1.26', '1.27', '1.28', '1.29', '1.30', '1.31', '1.32', '2.1', '2.2', '2.3', '2.4', '2.5', '2.6', '2.7'].forEach(function (k) { MKIMG[k] = 'img/markings/' + k + '.svg'; });
  })();
  function markLesson() {
    var h = '';
    D.markings.groups.forEach(function (g) {
      h += '<div class="h2">' + H(g.title) + '</div>';
      if (g.intro) h += '<div class="card intro">' + g.intro.map(function (p) { return '<p>' + HL(p, { signs: false }) + '</p>'; }).join('') + '</div>';
      h += '<div class="mlist">' + g.items.map(function (it) {
        return '<div class="mk card">' + (MKIMG[it.id] ? '<img src="' + MKIMG[it.id] + '" alt="" loading="lazy">' : '') + '<div><span class="sn">' + esc(it.id) + '</span><p>' + HL(it.t, { signs: false }) + '</p>' +
          (it.sub ? '<ul>' + (Array.isArray(it.sub) ? it.sub : []).map(function (s) { return '<li>' + HL(typeof s === 'string' ? s : (s.t || ''), { signs: false }) + '</li>'; }).join('') + '</ul>' : '') + (it.note ? '<small>' + HL(it.note) + '</small>' : '') + '</div></div>';
      }).join('') + '</div>';
    });
    return h;
  }
  function fineAmt(bh) {
    if (!bh || !bh.length) return '';
    return bh.map(function (r) { return r.length > 1 ? fmt(r[0] * B.bhm) + ' – ' + fmt(r[1] * B.bhm) : fmt(r[0] * B.bhm); }).join(' / ') + ' soʻm';
  }
  function fineLesson() {
    var h = '<div class="card intro"><p>' + HL('Jarimalar bazaviy hisoblash miqdori (BHM) orqali belgilanadi. ' + D.meta.bhmDate + ' BHM = ' + fmt(B.bhm) + ' soʻm. Summalar shu asosda hisoblangan.') + '</p></div>';
    h += '<div class="fines">';
    D.fines.forEach(function (f) {
      h += '<div class="card fine"><h3><span class="pn s">' + esc(f.n) + '-m.</span> ' + H(f.title) + '</h3>' + f.parts.map(function (p) {
        var a = fineAmt(p.bhm);
        return '<div class="fp"><p>' + HL(p.off, { signs: false }) + '</p>' + (a ? '<span class="amt">' + H(a) + '</span>' : '<small>' + HL(p.sanc || '') + '</small>') + '</div>';
      }).join('') + '</div>';
    });
    return h + '</div>';
  }
  function medLesson() {
    var seen = {}, facts = [];
    topicQs('tibbiy').forEach(function (q) { var e = q.e.trim(); if (!seen[e]) { seen[e] = 1; facts.push({ e: e, q: q }); } });
    return '<div class="card intro"><p>' + HL('Birinchi tibbiy yordam boʻyicha imtihonda soʻraladigan asosiy qoidalar. Har biri — bitta esda qoladigan fakt.') + '</p></div>' +
      '<div class="keys">' + facts.map(function (f, k) {
        return '<div class="key"><div class="kh"><span class="bn">' + (k + 1) + '</span><span class="q">' + H(f.q.q) + '</span></div><p>' + HL(f.e) + '</p></div>';
      }).join('') + '</div>';
  }

  /* ---------------- varaqlar (sheet) ---------------- */
  function sheet(html) {
    closeSheet();
    var d = document.createElement('div'); d.className = 'sheet';
    d.innerHTML = '<div class="sh-in"><button class="ib x" aria-label="Yopish">' + svg('x') + '</button>' + html + '</div>';
    d.onclick = function (e) { if (e.target === d) closeSheet(); };
    document.body.appendChild(d); d.querySelector('.x').onclick = closeSheet; bindCommon(d);
  }
  function closeSheet() { var s = $('.sheet'); if (s) s.remove(); }
  function signSheet(num) {
    var it = null;
    D.signs.groups.forEach(function (g) { g.items.forEach(function (x) { if (x.nums.indexOf(num) >= 0) it = x; }); });
    if (!it) return;
    var k = it.nums.indexOf(num), img = 'img/signs/' + (it.img[k] || it.img[0]);
    sheet('<div class="sgbig"><img src="' + img + '" alt=""><span class="sn">' + esc(num) + '</span><h3>' + H(it.name) + '</h3>' + (it.d || []).map(function (p) { return '<p>' + HL(p, { signs: false }) + '</p>'; }).join('') +
      (SIGNQ[num] ? '<small class="hot">' + H('Testlarda ' + SIGNQ[num] + ' ta savolda uchraydi') + '</small>' : '') + '</div>');
  }
  function bandSheet(n) {
    var b = B.bands[n]; if (!b) return;
    sheet('<div class="bandv"><span class="sn">' + sup(esc(n)) + H('-band') + '</span><small>' + H(b.ct || '') + '</small>' + b.t.map(function (p) { return '<p>' + HL(p) + '</p>'; }).join('') + '</div>');
  }
  function confirmBox(msg, yes) {
    sheet('<div class="cf"><p>' + H(msg) + '</p><div class="row"><button class="btn ghost" id="cfn">' + H('Yoʻq') + '</button><button class="btn pri" id="cfy">' + H('Ha') + '</button></div></div>');
    $('#cfn').onclick = closeSheet; $('#cfy').onclick = function () { closeSheet(); yes(); };
  }

  /* ---------------- to'liq bo'lim ---------------- */
  function full() {
    head('Toʻliq: mavzular va testlar', true);
    var h = '<div class="grid2">' +
      tile('#/mavzular', 'book', 'Mavzular + testlar', '31 mavzu, barcha savollar') +
      tile('#/biletlar', 'ticket', 'Biletlar', '40 × 20 savol') +
      tile('#/imtihon', 'timer', 'Imtihon', 'Haqiqiy imtihondagidek') +
      '<button class="tile" id="mar">' + svg('infinity') + '<b>' + H('Marafon') + '</b><small>' + H('Barcha ' + B.q.length + ' savol') + '</small></button>' +
      '<button class="tile" id="mis">' + svg('redo') + '<b>' + H('Xatolarim') + '</b><small>' + H(mistakes().length + ' ta savol') + '</small></button>' +
      '<button class="tile" id="sav">' + svg('bookmark') + '<b>' + H('Saqlanganlar') + '</b><small>' + H(S.saved.length + ' ta savol') + '</small></button>' +
      '<button class="tile" id="daily">' + svg('daily') + '<b>' + H('Kunlik mashq') + '</b><small>' + H('Xatolar + kuchsiz mavzular') + '</small></button>' +
      tile('#/avtodrom', 'wheel', 'Avtodrom simulyatori', 'Amaliy imtihon mashqlari') +
      tile('#/qidiruv', 'search', 'Qidiruv', 'Qoida, belgi, savol') +
      (window.YHQ_STORE ? '<a class="tile" href="viktorina.html">' + svg('game') + '<b>' + H('Viktorina oʻyinlari') + '</b><small>' + H('Jamoaviy va yakka') + '</small></a>' : '') +
      (WEB ? '<a class="tile" href="../yhq/viktorina.html">' + svg('game') + '<b>' + H('Sinf viktorinasi') + '</b><small>' + H('Jonli, jamoaviy, yakka') + '</small></a>' +
        tile('lan/', 'pc', 'Kompyuter sinfi', 'AvtoTest24 (Windows)') : '') + '</div>';
    view(h);
    $('#daily').onclick = startDaily;
    $('#mar').onclick = startMarathon; $('#mis').onclick = startMistakes; $('#sav').onclick = startSaved;
  }
  var SECT = { q: 'Yoʻl harakati qoidalari', b: 'Yoʻl belgilari va chiziqlar', x: 'Qoʻshimcha boʻlimlar' };
  function topicsAll() {
    head('Mavzular + testlar', true);
    var h = '';
    ['q', 'b', 'x'].forEach(function (s) {
      h += '<div class="h2">' + H(SECT[s]) + '</div><div class="card list">';
      COURSE.filter(function (c) { return TOP[c.id].s === s; }).forEach(function (c) {
        var t = TOP[c.id], st = topicStat(c.id);
        h += '<div class="tr"><span class="ico">' + svg(c.ic) + '</span><span class="tr-t"><b>' + H(t.n) + '</b><small>' + H(st.a + ' / ' + st.n + ' yechilgan' + (st.a ? ' · ' + st.acc + '% toʻgʻri' : '')) + '</small><span class="bar-p s"><i style="width:' + st.cov + '%"></i></span></span>' +
          '<span class="tr-b"><button class="chip" data-read="' + c.id + '">' + H('Oʻqish') + '</button><button class="chip pri" data-test="' + c.id + '">' + H('Test') + '</button></span></div>';
      });
      h += '</div>';
    });
    view(h);
    $$('[data-read]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-read'); if (!isOpen(CIDX[id])) { S.set.free = true; save(); toast('Erkin rejim yoqildi'); } location.hash = '#/dars/' + id; }; });
    $$('[data-test]').forEach(function (b) { b.onclick = function () { var id = b.getAttribute('data-test'); startRun({ mode: 'mavzu-toliq', title: TOP[id].n, ids: shuffle(topicQs(id).map(function (q) { return q.id; })) }); }; });
  }
  function tickets() {
    head('Biletlar', true);
    var best = S.tk || {};
    var h = '<div class="tgrid">';
    B.tickets.forEach(function (ids, i) {
      var r = best[i + 1];
      h += '<button class="tk ' + (r == null ? '' : r <= 2 ? 'ok' : 'bad') + '" data-t="' + (i + 1) + '"><b>' + (i + 1) + '</b><small>' + (r == null ? H('bilet') : H(r + ' xato')) + '</small></button>';
    });
    view(h + '</div>');
    $$('.tk').forEach(function (b) { b.onclick = function () { var n = +b.getAttribute('data-t'); startRun({ mode: 'bilet', n: n, title: n + '-bilet', ids: B.tickets[n - 1].slice(), limit: B.exam.min * 60 }); }; });
  }
  function examIntro() {
    head('Imtihon', true);
    var ex = S.hist.filter(function (e) { return e.mode === 'imtihon'; }).slice(-5).reverse();
    var h = '<div class="card exam"><span class="ico big">' + svg('timer') + '</span><h2>' + H('Haqiqiy imtihon sinovi') + '</h2><ul class="facts">' +
      '<li><b class="kn">' + B.exam.n + '</b> ' + H('ta savol: qoidalar, belgilar, chiziqlar, texnik holat, tibbiy yordam') + '</li>' +
      '<li><b class="kn">' + B.exam.min + ' ' + H('daqiqa') + '</b> ' + H('vaqt') + '</li>' +
      '<li>' + H('Koʻpi bilan') + ' <b class="kx">' + B.exam.err + ' ' + H('ta xato') + '</b> — ' + H('3-xatoda imtihon tugaydi') + '</li></ul>' +
      '<button class="btn pri" id="go">' + svg('play') + H('Boshlash') + '</button></div>';
    if (ex.length) h += '<div class="h2">' + H('Oxirgi imtihonlar') + '</div><div class="card list">' + ex.map(histRow).join('') + '</div>';
    view(h);
    $('#go').onclick = function () { startRun({ mode: 'imtihon', title: 'Imtihon', ids: makeExam(), limit: B.exam.min * 60, exam: true }); };
  }
  function makeExam() {
    var rule = [], scene = [], sign = [], mk = [], tx = [], md = [];
    B.q.forEach(function (q) {
      var s = TOP[q.t] && TOP[q.t].s;
      if (q.t === 'chiziq') mk.push(q.id);
      else if (q.t === 'texnik') tx.push(q.id);
      else if (q.t === 'tibbiy') md.push(q.id);
      else if (q.t.indexOf('belgi') === 0) sign.push(q.id);
      else if (q.t !== 'jarima' && s === 'q') (q.sc ? scene : rule).push(q.id);
    });
    var ids = shuffle(scene).slice(0, 2).concat(shuffle(rule).slice(0, 10));
    var signs = [], seen = {};
    shuffle(sign).forEach(function (id) { if (signs.length < 5 && !seen[Q[id].sn]) { seen[Q[id].sn] = 1; signs.push(id); } });
    return shuffle(ids.concat(signs, shuffle(mk).slice(0, 1), shuffle(tx).slice(0, 1), shuffle(md).slice(0, 1)));
  }
  function startMistakes() { var ids = mistakes(); if (!ids.length) { toast('Xatolar yoʻq — ajoyib!'); return; } startRun({ mode: 'xato', title: 'Xatolar ustida ishlash', ids: shuffle(ids) }); }
  function startSaved() { var ids = S.saved.filter(function (x) { return Q[x]; }); if (!ids.length) { toast('Saqlangan savollar yoʻq'); return; } startRun({ mode: 'saqlangan', title: 'Saqlanganlar', ids: ids }); }
  function startMarathon() {
    var all = B.q.map(function (q) { return q.id; }), from = S.mar % all.length;
    startRun({ mode: 'marafon', title: 'Marafon', ids: all.slice(from).concat(all.slice(0, from)), mar: from });
  }

  function startDaily() {
    // moslashuvchan kunlik mashq: xatolar (eng ko'p xato qilinganlar oldin) + kuchsiz mavzular + hali ko'rilmaganlar
    var used = {}, ids = [];
    function add(id) { if (!used[id] && ids.length < 15) { used[id] = 1; ids.push(id); } }
    mistakes().sort(function (a, b) { return (S.ans[b][2] || 0) - (S.ans[a][2] || 0); }).slice(0, 6).forEach(add);
    var ts = COURSE.map(function (c) { return { id: c.id, s: topicStat(c.id) }; }).filter(function (x) { return x.s.a >= 3; }).sort(function (a, b) { return a.s.acc - b.s.acc; }).slice(0, 2);
    ts.forEach(function (t) { shuffle(topicQs(t.id)).slice(0, 3).forEach(function (q) { add(q.id); }); });
    var started = COURSE.filter(function (c) { return S.les[c.id] && S.les[c.id].read; }).map(function (c) { return c.id; });
    shuffle(B.q.filter(function (q) { return !S.ans[q.id] && (!started.length || started.indexOf(q.t) >= 0); })).forEach(function (q) { add(q.id); });
    shuffle(B.q).forEach(function (q) { add(q.id); });
    startRun({ mode: 'kunlik', title: 'Kunlik mashq', ids: shuffle(ids) });
  }

  /* ---------------- qidiruv ---------------- */
  // lotin/kirill va apostrofdan qat'i nazar: «тезлик» = «tezlik», «yol» = «yoʻl»
  function norm(s) { return Translit.norm(s); }
  function search(qs) {
    head('Qidiruv', true);
    view('<div class="sbox"><input id="sq" type="search" placeholder="' + esc(T('Masalan: tezlik, quvib oʻtish, 3.24, avtomagistral')) + '" value="' + esc(qs) + '" autocomplete="off"></div><div id="sres"></div>');
    var inp = $('#sq'), tm = null;
    inp.oninput = function () { clearTimeout(tm); tm = setTimeout(function () { try { history.replaceState(null, '', '#/qidiruv/' + encodeURIComponent(inp.value)); } catch (e) { } doSearch(inp.value); }, 200); };
    if (!qs) inp.focus(); doSearch(qs);
  }
  function snip(t, w) {
    var i = norm(t).indexOf(w); if (i < 0) return t.slice(0, 160);
    for (var p = 0, k = 0; p < t.length && k < i; p++) if (!/[ʻʼ‘’'`]/.test(t[p])) k++; // norm() apostroflarni olib tashlaydi
    var a = Math.max(0, p - 60), b = Math.min(t.length, p + w.length + 100);
    return (a ? '…' : '') + t.slice(a, b) + (b < t.length ? '…' : '');
  }
  function doSearch(qs) {
    var out = $('#sres'); if (!out) return;
    var w = norm(qs.trim());
    if (w.length < 2) { out.innerHTML = '<p class="mut sh">' + H('Kamida 2 ta harf yozing. Qoidalar, belgilar va ' + B.q.length + ' ta savol ichidan qidiriladi.') + '</p>'; return; }
    var bands = [], signs = [], qs2 = [];
    Object.keys(B.bands).forEach(function (k) { var t = B.bands[k].t.join(' '); if (norm(t).indexOf(w) >= 0 || k === w) bands.push({ k: k, t: t }); });
    D.signs.groups.forEach(function (g) { g.items.forEach(function (it) { if (norm(it.name + ' ' + (it.d || []).join(' ') + ' ' + it.nums.join(' ')).indexOf(w) >= 0) signs.push(it); }); });
    B.q.forEach(function (q) { if (norm(q.q + ' ' + q.e).indexOf(w) >= 0) qs2.push(q); });
    var h = '';
    if (signs.length) h += '<div class="h2">' + H('Belgilar (' + signs.length + ')') + '</div><div class="sgrid">' + signs.slice(0, 12).map(signCard).join('') + '</div>';
    if (bands.length) h += '<div class="h2">' + H('Qoidalar (' + bands.length + ')') + '</div><div class="card list">' + bands.slice(0, 25).map(function (b) {
      return '<button class="hr" data-band="' + esc(b.k) + '"><span class="pn">' + sup(esc(b.k)) + '</span><span class="hr-t"><small>' + H(B.bands[b.k].ct || '') + '</small><span>' + HL(snip(b.t, w), { signs: false }) + '</span></span></button>';
    }).join('') + '</div>';
    if (qs2.length) h += '<div class="h2">' + H('Savollar (' + qs2.length + ')') + '</div><div class="card list">' + qs2.slice(0, 25).map(function (q) {
      return '<button class="hr" data-q="' + q.id + '"><span class="hr-t"><b>' + H(q.q) + '</b><small>' + H(TOP[q.t].n) + '</small></span></button>';
    }).join('') + '</div>' + (qs2.length > 1 ? '<button class="btn pri wide" id="sqall">' + H('Topilgan ' + Math.min(qs2.length, 60) + ' ta savolni yechish') + '</button>' : '');
    out.innerHTML = h || '<p class="mut sh">' + H('Hech narsa topilmadi') + '</p>';
    bindCommon(out);
    $$('.sgc', out).forEach(function (b) { b.onclick = function () { signSheet(b.getAttribute('data-sn')); }; });
    $$('[data-q]', out).forEach(function (b) { b.onclick = function () { startRun({ mode: 'qidiruv', title: 'Qidiruv', ids: [b.getAttribute('data-q')] }); }; });
    if ($('#sqall')) $('#sqall').onclick = function () { startRun({ mode: 'qidiruv', title: 'Qidiruv: ' + qs, ids: qs2.slice(0, 60).map(function (q) { return q.id; }) }); };
  }

  /* ---------------- avtodrom ---------------- */
  function simPage() {
    head('Avtodrom simulyatori', true);
    if (!window.YHQSim) { view('<p class="mut sh">' + H('Simulyator yuklanmadi') + '</p>'); return; }
    view('<div class="simmenu" id="simm"></div>');
    YHQSim.menu($('#simm'), { T: T, H: H });
  }

  /* ---------------- ovozli o'qish ---------------- */
  function speak(text, again) {
    text = String(text).replace(/[«»“”]/g, '').replace(/\^\{?(\d)\}?/g, '$1');
    if (NAT && NAT.speak) { try { NAT.speak(Translit.toCyr(text)); return; } catch (e) { } }
    var ss = window.speechSynthesis; if (!ss) { toast('Bu qurilmada ovozli oʻqish yoʻq'); return; }
    if (ss.speaking) { ss.cancel(); return; }
    var vs = ss.getVoices();
    if (!vs.length && !again) { setTimeout(function () { speak(text, true); }, 400); return; } // ovozlar roʻyxati kech yuklanadi
    var pick = function (re) { for (var i = 0; i < vs.length; i++) if (re.test(vs[i].lang)) return vs[i]; return null; };
    var v = pick(/^uz/i), t = text;
    if (!v) v = pick(/^tr/i);
    if (!v) { v = pick(/^ru/i); if (v) t = Translit.toCyr(text); }
    if (!v) { toast('Bu qurilmada mos ovoz (oʻzbek, turk yoki rus) oʻrnatilmagan'); return; }
    var u = new SpeechSynthesisUtterance(t); if (v) { u.voice = v; u.lang = v.lang; } u.rate = 0.95;
    ss.speak(u);
  }

  /* ---------------- test dvigateli ---------------- */
  function startRun(o) {
    stopRun();
    run = Object.assign({ i: 0, ch: {}, t0: Date.now(), done: false }, o);
    location.hash = '#/run';
    if (location.hash === '#/run') route();
  }
  function stopRun() { if (timer) { clearInterval(timer); timer = null; } if (run && run.mode === 'marafon') { S.mar = (run.mar + Object.keys(run.ch).length) % B.q.length; save(); } }
  function errN() { var e = 0; for (var k in run.ch) if (run.ch[k] !== Q[run.ids[k]].a) e++; return e; }
  function okN() { var c = 0; for (var k in run.ch) if (run.ch[k] === Q[run.ids[k]].a) c++; return c; }
  var KEYS = ['A', 'B', 'C', 'D', 'E'];
  function figure(q) {
    if (q.sc && window.YHQScene) return '<div class="qfig">' + YHQScene.render(q.sc) + '</div>';
    if (q.img) return '<div class="qfig"><img src="' + q.img + '" alt="" class="' + (q.wide ? 'wide' : '') + '"></div>';
    return '';
  }
  function renderRun() {
    var q = Q[run.ids[run.i]], ans = run.ch[run.i], answered = ans != null, n = run.ids.length;
    head(run.title, true, run.limit ? '<span class="tm" id="tm"></span>' : '');
    var nav = '';
    if (n <= 60) {
      nav = '<div class="qnav">' + run.ids.map(function (id, k) {
        var a = run.ch[k], c = a == null ? '' : a === Q[id].a ? 'ok' : 'bad';
        return '<button class="' + c + (k === run.i ? ' cur' : '') + '" data-i="' + k + '">' + (k + 1) + '</button>';
      }).join('') + '</div>';
    } else nav = '<div class="qcount">' + H((run.i + 1) + ' / ' + n + ' · toʻgʻri ' + okN() + ' · xato ' + errN()) + '</div>';
    var img4 = q.k === 'img4';
    var opts = '<div class="opts' + (img4 ? ' img4' : '') + '">' + q.o.map(function (o, k) {
      var cls = 'opt';
      if (answered) { if (k === q.a) cls += ' ok'; else if (k === ans) cls += ' bad'; }
      var body = img4 ? '<img src="' + o + '" alt="">' : '<span>' + H(o) + (q.fb && q.fb[k] ? '<em class="fa">' + H(fineAmt([q.fb[k]])) + '</em>' : '') + '</span>';
      return '<button class="' + cls + '" data-k="' + k + '"' + (answered ? ' disabled' : '') + '><span class="k">' + KEYS[k] + '</span>' + body + '</button>';
    }).join('') + '</div>';
    var exp = '';
    if (answered) {
      var ok = ans === q.a;
      exp = '<div class="exp ' + (ok ? 'ok' : 'bad') + '"><b>' + H(ok ? 'Toʻgʻri!' : 'Notoʻgʻri. Toʻgʻri javob: ' + KEYS[q.a]) + '</b><p>' + HL(q.e) + '</p>' +
        ((q.r || []).length ? '<div class="refs">' + q.r.map(function (r) { return '<button data-band="' + esc(r) + '">' + sup(esc(r)) + H('-bandni oʻqish') + '</button>'; }).join('') + '</div>' : '') + '</div>';
    }
    var last = run.i === n - 1, allDone = Object.keys(run.ch).length === n;
    view(nav + '<div class="qcard"><div class="qmeta"><span>' + H((run.i + 1) + '-savol') + '</span><span>' + H(TOP[q.t] ? TOP[q.t].n : '') + '</span><button class="ib sm" id="say" aria-label="Tinglash">' + svg('vol') + '</button><button class="ib sm' + (S.saved.indexOf(q.id) >= 0 ? ' on' : '') + '" id="sv" aria-label="Saqlash">' + svg('bookmark') + '</button></div>' +
      figure(q) + '<h2 class="qq">' + H(q.q) + '</h2>' + opts + exp + '</div>' +
      '<div class="qbtns"><button class="btn ghost" id="pv"' + (run.i ? '' : ' disabled') + '>←</button>' +
      (allDone || (last && answered) ? '<button class="btn pri" id="end">' + H('Natijani koʻrish') + '</button>' : '<button class="btn pri" id="nx">' + H(answered ? 'Keyingi →' : 'Oʻtkazib yuborish →') + '</button>') +
      (!allDone && !last ? '<button class="btn ghost sm" id="fin">' + H('Tugatish') + '</button>' : '') + '</div>');
    $$('.qnav button').forEach(function (b) { b.onclick = function () { go(+b.getAttribute('data-i')); }; });
    $$('.opt').forEach(function (b) { b.onclick = function () { choose(+b.getAttribute('data-k')); }; });
    $('#pv').onclick = function () { go(run.i - 1); };
    if ($('#nx')) $('#nx').onclick = function () { go(nextIdx()); };
    if ($('#end')) $('#end').onclick = finish;
    if ($('#fin')) $('#fin').onclick = function () { confirmBox('' + (run.mode === 'marafon' ? 'Marafonni hozircha tugatasizmi? Keyingi safar shu joydan davom etadi.' : 'Testni hozir tugatasizmi? Javob berilmaganlar toʻgʻri hisoblanmaydi.'), finish); };
    $('#say').onclick = function () {
      var t = q.q + '. '; if (q.k !== 'img4') q.o.forEach(function (o, k) { t += KEYS[k] + ': ' + o + '. '; });
      if (answered && !(run.exam && !run.done)) t += (ans === q.a ? 'Toʻgʻri. ' : 'Toʻgʻri javob: ' + KEYS[q.a] + '. ') + q.e;
      speak(t);
    };
    $('#sv').onclick = function () { var k = S.saved.indexOf(q.id); if (k >= 0) S.saved.splice(k, 1); else S.saved.push(q.id); save(); renderRun(); };
    var cur = $('.qnav .cur'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
    if (run.limit && !timer) startTimer(); else tick();
  }
  function nextIdx() {
    var n = run.ids.length;
    for (var k = 1; k <= n; k++) { var j = (run.i + k) % n; if (run.ch[j] == null) return j; }
    return Math.min(run.i + 1, n - 1);
  }
  function go(i) { if (i < 0 || i >= run.ids.length) return; run.i = i; renderRun(); }
  function choose(k) {
    if (!run || run.done || run.ch[run.i] != null) return;
    var q = Q[run.ids[run.i]];
    run.ch[run.i] = k; mark(q.id, k === q.a); save();
    if (navigator.vibrate && k !== q.a) try { navigator.vibrate(60); } catch (e) { }
    if (run.exam && errN() > B.exam.err) { renderRun(); var me = run; setTimeout(function () { if (run !== me || me.done || location.hash !== '#/run') return; toast('3-xato — imtihon tugadi'); finish(); }, 900); return; }
    renderRun();
  }
  function startTimer() { tick(); timer = setInterval(tick, 1000); }
  function tick() {
    if (!run || !run.limit) return;
    var left = run.limit - (Date.now() - run.t0) / 1000, el = $('#tm');
    if (el) { el.textContent = mmss(left); el.classList.toggle('low', left < 120); }
    if (left <= 0 && !run.done) { toast('Vaqt tugadi'); finish(); }
  }
  function finish() {
    if (!run || run.done) return;
    run.done = true; if (timer) { clearInterval(timer); timer = null; }
    if (run.mode === 'marafon') { // faqat javob berilganlari hisoblanadi, qolgani keyingi safar davom etadi
      if (!Object.keys(run.ch).length) { stopRun(); location.replace('#/toliq'); return; }
      S.mar = (run.mar + Object.keys(run.ch).length) % B.q.length;
      var mi = [], mc = {}; run.ids.forEach(function (id, k) { if (run.ch[k] != null) { mc[mi.length] = run.ch[k]; mi.push(id); } });
      run.ids = mi; run.ch = mc; run.mar = S.mar - mi.length;
    }
    var n = run.ids.length, ok = okN(), err = n - ok, sec = (Date.now() - run.t0) / 1000;
    var answeredN = Object.keys(run.ch).length;
    var pass = run.exam || run.mode === 'bilet' ? err <= B.exam.err && answeredN === n : pct(ok, n) >= PASS;
    var tops = {};
    run.ids.forEach(function (id, k) { var t = Q[id].t; tops[t] = tops[t] || [0, 0]; tops[t][0]++; if (run.ch[k] === Q[id].a) tops[t][1]++; });
    var e = { d: Date.now(), mode: run.mode, title: run.title, n: n, ok: ok, sec: Math.round(sec), pass: pass, tp: tops, skip: n - answeredN };
    S.hist.push(e); if (S.hist.length > 200) S.hist = S.hist.slice(-200);
    if (run.mode === 'bilet') { S.tk = S.tk || {}; var prev = S.tk[run.n]; if (prev == null || err < prev) S.tk[run.n] = err; }
    var unlocked = null;
    if (run.lesson) {
      var L = les(run.lesson), p = pct(ok, n); L.tries++; if (p > L.best) L.best = p;
      if (p >= PASS && !L.done) { L.done = true; var ni = CIDX[run.lesson] + 1; if (ni < COURSE.length) unlocked = COURSE[ni].id; }
    }
    save();
    lastResult = { run: run, e: e, unlocked: unlocked };
    stopRun();
    location.replace('#/natija');
  }
  function result() {
    var R = lastResult, r = R.run, e = R.e, p = pct(e.ok, e.n);
    head('Natija', true);
    var wrong = r.ids.map(function (id, k) { return { q: Q[id], a: r.ch[k] }; }).filter(function (x) { return x.a !== x.q.a; });
    var msg = r.lesson ? (e.pass ? 'Mavzu tugallandi!' : PASS + '% ga yetmadi — mavzuni yana koʻrib chiqing') : r.exam || r.mode === 'bilet' ? (e.pass ? 'Imtihondan oʻtdingiz!' : 'Imtihondan oʻtolmadingiz') : (e.pass ? 'Yaxshi natija!' : 'Yana mashq qiling');
    var h = '<div class="card res ' + (e.pass ? 'ok' : 'bad') + '">' + ring(p, e.pass ? 'ok' : 'bad') + '<div><h2>' + H(msg) + '</h2><p>' + H(e.ok + ' / ' + e.n + ' toʻgʻri · ' + (e.n - e.ok - (e.skip || 0)) + ' xato · ' + (e.skip ? e.skip + ' javobsiz · ' : '') + mmss(e.sec)) + '</p></div></div>';
    h += '<div class="rbtns">';
    if (r.lesson) {
      if (e.pass && R.unlocked) h += '<a class="btn pri" href="#/dars/' + R.unlocked + '">' + H('Keyingi mavzu: ' + TOP[R.unlocked].n) + '</a>';
      else if (!e.pass) h += '<a class="btn pri" href="#/dars/' + r.lesson + '">' + H('Mavzuni qayta oʻqish') + '</a>';
      h += '<button class="btn ghost" id="again">' + svg('redo') + H('Testni qayta') + '</button>';
    } else h += '<button class="btn ghost" id="again">' + svg('redo') + H(r.mode === 'marafon' ? 'Davom etish' : 'Qayta') + '</button>';
    if (wrong.length) h += '<button class="btn ghost" id="wr">' + H('Xatolarni qayta yechish (' + wrong.length + ')') + '</button>';
    h += '</div>';
    h += '<div id="aires"></div>';
    if (wrong.length) {
      h += '<div class="h2">' + H('Xatolar tahlili') + '</div>' + wrong.map(function (x) {
        return '<div class="card wq"><p class="qq">' + H(x.q.q) + '</p>' + (x.q.k === 'img4' ? '' :
          (x.a != null ? '<p class="wa bad">✗ ' + H(x.q.o[x.a]) + '</p>' : '<p class="wa bad">✗ ' + H('Javob berilmagan') + '</p>') + '<p class="wa ok">✓ ' + H(x.q.o[x.q.a]) + '</p>') +
          '<p class="we">' + HL(x.q.e) + '</p>' + ((x.q.r || []).length ? '<div class="refs">' + x.q.r.map(function (b) { return '<button data-band="' + esc(b) + '">' + sup(esc(b)) + H('-band') + '</button>'; }).join('') + '</div>' : '') + '</div>';
      }).join('');
    }
    view(h);
    if ($('#again')) $('#again').onclick = function () {
      if (r.lesson) startRun({ mode: 'mavzu', lesson: r.lesson, title: r.title, ids: pickLessonQs(r.lesson) });
      else if (r.exam) startRun({ mode: 'imtihon', title: 'Imtihon', ids: makeExam(), limit: r.limit, exam: true });
      else if (r.mode === 'marafon') startMarathon();
      else startRun({ mode: r.mode, title: r.title, ids: shuffle(r.ids), limit: r.limit, n: r.n });
    };
    if ($('#wr')) $('#wr').onclick = function () { startRun({ mode: 'xato', title: 'Xatolar', ids: wrong.map(function (x) { return x.q.id; }) }); };
    if (window.AT24AI) AT24AI.resultCard($('#aires'), R);
  }

  /* ---------------- tahlil ---------------- */
  function analysis() {
    head('Tahlil', true);
    var rd = readiness(), ans = Object.keys(S.ans).length, okc = 0;
    for (var k in S.ans) if (S.ans[k][0]) okc++;
    var stats = COURSE.map(function (c) { return { c: c, s: topicStat(c.id) }; });
    var weak = stats.filter(function (x) { return x.s.a >= 4; }).sort(function (a, b) { return a.s.acc - b.s.acc; }).slice(0, 3);
    var ex = S.hist.filter(function (e) { return e.mode === 'imtihon' || e.mode === 'bilet'; });
    var h = '<div class="card ov">' + ring(rd) + '<div class="ovs"><div><b>' + ans + '</b><small>' + H('savol yechilgan') + '</small></div><div><b>' + pct(okc, ans) + '%</b><small>' + H('toʻgʻri') + '</small></div><div><b>' + courseDone() + '/' + COURSE.length + '</b><small>' + H('mavzu') + '</small></div><div><b>' + ex.filter(function (e) { return e.pass; }).length + '/' + ex.length + '</b><small>' + H('imtihon/bilet') + '</small></div></div></div>';
    h += '<div id="aibox"></div>';
    if (weak.length) h += '<div class="h2">' + H('Eng kuchsiz mavzular') + '</div><div class="card list">' + weak.map(function (x) {
      return '<div class="tr"><span class="ico">' + svg(x.c.ic) + '</span><span class="tr-t"><b>' + H(TOP[x.c.id].n) + '</b><small>' + H(x.s.acc + '% toʻgʻri · ' + x.s.a + ' ta yechilgan') + '</small></span><span class="tr-b"><a class="chip" href="#/dars/' + x.c.id + '">' + H('Takrorlash') + '</a></span></div>';
    }).join('') + '</div>';
    var last = S.hist.slice(-14);
    if (last.length > 1) {
      var w = 300, hh = 80, step = w / (last.length - 1);
      var pts = last.map(function (e, i) { return (i * step).toFixed(1) + ',' + (hh - pct(e.ok, e.n) * hh / 100).toFixed(1); }).join(' ');
      h += '<div class="h2">' + H('Oxirgi ' + last.length + ' ta natija') + '</div><div class="card"><svg class="spark" viewBox="-6 -6 312 92"><line x1="0" x2="300" y1="' + (hh - PASS * hh / 100) + '" y2="' + (hh - PASS * hh / 100) + '" class="pl"/><polyline points="' + pts + '"/>' +
        last.map(function (e, i) { return '<circle cx="' + (i * step).toFixed(1) + '" cy="' + (hh - pct(e.ok, e.n) * hh / 100).toFixed(1) + '" r="4" class="' + (e.pass ? 'ok' : 'bad') + '"/>'; }).join('') + '</svg><small class="mut">' + H('Chiziq — ' + PASS + '% oʻtish chegarasi') + '</small></div>';
    }
    h += '<div class="h2">' + H('Mavzular boʻyicha') + '</div><div class="card bars">' + stats.map(function (x) {
      return '<a class="br" href="#/dars/' + x.c.id + '"><span>' + H(TOP[x.c.id].n) + '</span><span class="bar-p"><i class="' + (x.s.acc >= 80 ? 'ok' : x.s.acc >= 60 ? 'mid' : x.s.a ? 'bad' : '') + '" style="width:' + (x.s.a ? x.s.acc : 0) + '%"></i></span><em>' + (x.s.a ? x.s.acc + '%' : '—') + '</em></a>';
    }).join('') + '</div>';
    if (S.hist.length) h += '<div class="h2">' + H('Tarix') + '</div><div class="card list">' + S.hist.slice(-20).reverse().map(histRow).join('') + '</div>';
    view(h);
    if (window.AT24AI) AT24AI.overallCard($('#aibox'));
  }

  /* ---------------- sozlamalar ---------------- */
  function settings() {
    head('Sozlamalar', true);
    var h = '<div class="card list set">' +
      '<label class="tr"><span class="tr-t"><b>' + H('Yozuv') + '</b></span><select id="scr2"><option value="lat">Lotin</option><option value="kir">Кирилл</option></select></label>' +
      '<label class="tr"><span class="tr-t"><b>' + H('Mavzu (rang)') + '</b></span><select id="thm"><option value="auto">' + H('Avtomatik') + '</option><option value="light">' + H('Yorugʻ') + '</option><option value="dark">' + H('Tungi') + '</option></select></label>' +
      '<label class="tr"><span class="tr-t"><b>' + H('Erkin rejim') + '</b><small>' + H('Barcha mavzular ochiq') + '</small></span><input type="checkbox" id="fr"' + (S.set.free ? ' checked' : '') + '></label></div>' +
      '<div class="card list set"><button class="tr" id="exp"><span class="tr-t"><b>' + H('Natijalarni faylga saqlash') + '</b><small>' + H('Boshqa qurilmaga koʻchirish uchun') + '</small></span></button>' +
      '<label class="tr" style="cursor:pointer"><span class="tr-t"><b>' + H('Fayldan tiklash') + '</b></span><span class="chip">' + H('Faylni tanlash') + '</span><input type="file" id="imp" accept=".json,application/json" hidden></label>' +
      '<button class="tr" id="rst"><span class="tr-t"><b class="kx">' + H('Barcha natijalarni oʻchirish') + '</b></span></button></div>' +
      (WEB && !NAT ? '<div class="card dl"><b>' + H('Telefonga oʻrnatish (Android)') + '</b><small>' + H('YHQ 2026, versiya 2.0.0. Toʻliq internetsiz ishlaydi. AI tahlil faqat shu saytda bor.') + '</small><a class="btn pri" href="yuklab/YHQ-2026-2.0.0.apk" download>' + H('Android ilovani yuklab olish (1 MB)') + '</a>' +
        '<b>' + H('Kompyuter sinfi uchun (Windows)') + '</b><small>' + H('Oʻqituvchi serveri va oʻquvchi kompyuterlari — lokal tarmoqda imtihon.') + '</small><a class="btn ghost" href="lan/">AvtoTest24</a></div>' : '') +
      '<p class="foot">' + H('YHQ 2026 + Avtotest · savollar bazasi ' + B.v + ' (' + B.built + '). Natijalaringiz faqat shu qurilmada saqlanadi.') + '</p>' +
      '<p class="foot">' + H('Bu — mustaqil (norasmiy) oʻquv ilova: davlat organi yoki YHXX ilovasi emas. Qoidalar matni ochiq manba — lex.uz dan olingan, savollar mustaqil tuzilgan. Bahsli holatda rasmiy matnga tayaning.') + '</p>';
    view(h);
    $('#scr2').value = S.set.script; $('#thm').value = S.set.theme;
    $('#scr2').onchange = function () { S.set.script = this.value; save(); settings(); };
    $('#thm').onchange = function () { S.set.theme = this.value; save(); applyTheme(); };
    $('#fr').onchange = function () { S.set.free = this.checked; save(); };
    $('#exp').onclick = function () {
      if (NAT && NAT.share) { NAT.share(JSON.stringify(S)); return; }
      var blob = new Blob([JSON.stringify(S)], { type: 'application/json' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'avtotest24-natijalar.json'; document.body.appendChild(a); a.click(); a.remove();
    };
    $('#imp').onchange = function () {
      var f = this.files && this.files[0]; if (!f) return;
      var rd = new FileReader(); rd.onload = function () { try { var o = JSON.parse(rd.result); if (!o || !o.v || !o.ans) throw 0; S = clean(Object.assign(defaults(), o)); save(); applyTheme(); toast('Natijalar tiklandi'); settings(); } catch (e) { toast('Fayl notoʻgʻri'); } }; rd.readAsText(f);
    };
    $('#rst').onclick = function () { confirmBox('Barcha natijalar, kurs holati va AI tahlillari oʻchiriladi. Davom etasizmi?', function () { var set = S.set; S = defaults(); S.set = set; save(); toast('Oʻchirildi'); location.hash = '#/'; }); };
  }

  /* ---------------- AI moduli uchun ochiq API ---------------- */
  window.AT24 = {
    state: function () { return S; }, save: save, H: H, HL: HL, T: T, esc: esc, Q: Q, TOP: TOP, COURSE: COURSE, PASS: PASS,
    topicStat: topicStat, readiness: readiness, mistakes: mistakes, courseDone: courseDone, pct: pct, bandSheet: bandSheet, svg: svg, toast: toast, dstr: dstr
  };

  document.addEventListener('keydown', function (e) {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === 'Escape' && $('.sheet')) { closeSheet(); return; }
    if ($('.sheet') || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === 'Enter' && e.target && /BUTTON|^A$/.test(e.target.tagName)) return;
    if (!run || run.done || location.hash !== '#/run' || (window.YHQSim && YHQSim.isOpen())) return;
    if (/^[1-5]$/.test(e.key)) { var k = +e.key - 1; if (k < Q[run.ids[run.i]].o.length) choose(k); }
    else if (e.key === 'ArrowRight' || e.key === 'Enter') go(nextIdx());
    else if (e.key === 'ArrowLeft') go(run.i - 1);
  });
  // imtihon vaqtida menyu bosilsa — bilmasdan chiqib ketmaslik uchun so'raymiz
  document.addEventListener('click', function (e) {
    if (!run || run.done || !run.exam || location.hash !== '#/run' || !e.target.closest) return;
    var a = e.target.closest('a[href^="#/"], #srch'); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    var to = a.id === 'srch' ? '#/qidiruv' : a.getAttribute('href');
    confirmBox('Imtihonni toʻxtatasizmi? Natija saqlanmaydi.', function () { stopRun(); run = null; location.hash = to; });
  }, true);
  var tx0 = null, ty0 = null;
  document.addEventListener('touchstart', function (e) { if (!run || location.hash !== '#/run' || e.touches.length !== 1) return; tx0 = e.touches[0].clientX; ty0 = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (tx0 == null || !run || run.done) return;
    var dx = e.changedTouches[0].clientX - tx0, dy = e.changedTouches[0].clientY - ty0; tx0 = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6 && !e.target.closest('.qnav')) go(dx < 0 ? nextIdx() : run.i - 1);
  }, { passive: true });
  // avtodrom simulyatori (js/sim.js) shu nom orqali holatni o'qiydi va saqlaydi
  window.YHQApp = { T: T, H: H, esc: esc, svg: svg, toast: toast, save: save, state: function () { return S; } };

  shell();
  window.addEventListener('hashchange', route);
  if (window.matchMedia) try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme); } catch (e) { }
  route();
})();
