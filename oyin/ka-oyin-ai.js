/*!
 * Kuvonch Academy — sinf o'yinlarida fon musiqasi va 🤖 Kuvi sharhlovchi (ka-oyin-ai.js)
 *  kaOyin.start({voice, music, greet}) — musiqa + Kuvi boshlanadi (qayta chaqirish xavfsiz); kaOyin.stop(); kaOyin.pause(true|false)
 *  kaOyin.ev(kind, {team, streak, k, robot}) — o'yin voqeasi: ok bad timeout lead near turn last30 robot win draw boom steal swap coin
 *                                        (+ lose — omadsiz katak, pick — g'ildirak tanladi, fin — kichik tugallanish)
 *  kaOyin.mute(true|false) — hammasini jim qiladi (sahifaning 🔊 tugmasi uchun)
 *  kaOyin.tugma(el, oldin, {kv:false, cls:"…"}) — 🎵 va 🤖 tugmalarini qo'yadi; kaOyin.tushuntir(box, {q, a, steps, chosen}) — xatoni tushuntiradi
 * Musiqa: to'liq Web Audio'da shu yerda yasaladi (fayl yo'q) — «ufar» usulidagi doira, dutor-rubob ohangi, bas. Kuy shu sayt uchun yozilgan.
 * Ovoz: hamma sharhlar ovoz/k/ kutubxonasidagi tayyor gaplardan (tools/ovoz-kutubxona/gen-edge.py) — server kerak emas.
 * O'quvchi telefonida (.ks-phone, viktorina #ps) ishlamaydi. ES5 — eski qurilmalarda ham xato bermaydi.
 */
(function () {
  "use strict";
  if (window.kaOyin) return;
  var D = document, W = window;
  var BASE = ((D.currentScript && D.currentScript.src) || "").replace(/[^\/?#]*([?#].*)?$/, "");
  var ACC = W.AudioContext || W.webkitAudioContext;
  var BAR = /arqon/i.test(location.pathname); // arqon.html: Kuvi yuqoridagi panel ichida turadi
  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function safe(f) { return function () { try { return f.apply(null, arguments); } catch (e) { try { console.warn("[kaOyin]", e && e.message); } catch (x) {} } }; }
  function phone() { var ps = D.getElementById("ps"), ph = D.getElementById("phone"); return !!(D.querySelector(".ks-phone") || (ps && ps.classList.contains("on")) || (ph && !ph.hidden && ph.firstChild)); }
  var S = { on: false, paused: false, muted: false, rest: false, tense: false, voice: true, music: true, mus: ls("ka.oyin.mus") !== "0", kv: ls("ka.oyin.kv") !== "0" };

  /* ================= 🎵 MUSIQA ================= */
  // 6/8 o'lchov, 1 takt = 12 o'n oltitalik. Pardalar: D mikso-lad (D E F# G A B C); raqam — parda tartibi (0 = D4)
  var SC = [0, 2, 4, 5, 7, 9, 10], _ = null;
  function midi(d) { var o = Math.floor(d / 7); return 62 + o * 12 + SC[d - o * 7]; }
  var SEC = {
    A: { m: [[0, 1, 2, 4, _, 3], [2, 3, 1, 2, _, _], [4, 6, 5, 4, 3, 2], [3, 1, 2, _, _, _]], b: [0, 0, -4, 0] },
    A2: { m: [[0, 1, 2, 4, _, 5], [6, 5, 4, 5, _, _], [4, 3, 2, 3, 2, 1], [2, -1, 0, _, _, 0]], b: [0, -4, -1, 0] },
    B: { m: [[7, _, 6, 7, 8, 6], [5, 6, 4, 5, _, _], [6, _, 5, 6, 7, 5], [4, 5, 3, 4, _, _]], b: [0, -4, -1, -3] },
    B2: { m: [[7, 9, 8, 7, 6, 7], [6, 8, 7, 6, 5, 6], [5, 4, 3, 4, 2, 3], [1, -1, 1, 0, _, _]], b: [0, -1, -4, 0] },
    C: { m: [[0, _, 4, _, 3, _], [2, 3, 1, _, 2, _], [0, _, 4, _, 5, _], [6, 5, 4, _, 4, _]], b: [0, 0, 0, -1] },
    C2: { m: [[2, _, 6, _, 5, _], [4, 5, 3, _, 4, _], [3, 2, 1, 2, 3, 1], [0, _, _, 0, 0, _]], b: [-1, 0, -3, 0] },
    D: { m: [[0, _, _, 0, _, 4], [0, _, _, 2, 1, _], [0, _, _, 0, _, 4], [5, 4, 3, 2, 1, -1]], b: [0, 0, 0, -3], drum: 1 }
  };
  var FORM = ["A", "A2", "B", "B2", "A", "A2", "C", "C2", "D", "B", "B2", "C", "C2", "A", "A2"]; // 60 takt ≈ 70 soniya, har aylanishda bezaklar va parda o'zgaradi
  // doira: B — bum (markaz), k — bak (chet), . — dam
  var DRUM = ["B.k.kkB...k.", "B.k.k.B.k.k.", "B..kk.B.k.k.", "B.k.kkB.kkk."], FILL = ["BkkBkkB.kkkk", "B.kkk.BkBkkk", "k.kkB.k.kkBB"], HARD = ["B.kkkkB.k.kk", "BkkkB.BkkkB."];
  function Mus(ac, out) {
    var sr = 22050, buf = {}, me = this, v = {};
    function mk(n, f) { var b = ac.createBuffer(1, n, sr), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = f(i / sr, i, d); return b; }
    // Karplus–Strong: chertilgan tor (dutor)
    function str(m) {
      if (buf[m]) return buf[m];
      var f = 440 * Math.pow(2, (m - 69) / 12), N = Math.max(8, Math.round(sr / f - .5)), n = Math.floor(sr * 1.15), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), i, p = 0, mx = 0;
      for (i = 0; i < N; i++) { p = p * .45 + (Math.random() * 2 - 1) * .55; d[i] = p * (i % Math.max(2, Math.round(N / 5)) === 0 ? 1.5 : 1); }
      var dc = 0; for (i = 0; i < N; i++) dc += d[i]; dc /= N; for (i = 0; i < N; i++) d[i] -= dc;
      for (i = N; i < n; i++) d[i] = .996 * .5 * (d[i - N] + (i > N ? d[i - N - 1] : d[0]));
      for (i = 0; i < n; i++) { if (i > n - 2000) d[i] *= (n - i) / 2000; mx = Math.max(mx, Math.abs(d[i])); }
      for (i = 0; i < n; i++) d[i] /= mx || 1;
      return (buf[m] = { b: b, r: f * (N + .5) / sr });
    }
    var bum = mk(Math.floor(sr * .42), function (t) { var ph = 2 * Math.PI * (78 * t + 62 * .045 * (1 - Math.exp(-t / .045))); return (Math.sin(ph) * Math.exp(-t * 11) + (Math.random() * 2 - 1) * .16 * Math.exp(-t * 130)) * Math.min(1, t * 900); });
    var lp = 0, bak = mk(Math.floor(sr * .14), function (t) { var x = Math.random() * 2 - 1, y = x - lp; lp = lp * .72 + x * .28; return (y * .55 * Math.exp(-t * 60) + Math.sin(2 * Math.PI * 415 * t) * .4 * Math.exp(-t * 48)) * Math.min(1, t * 2500); });
    var hp = 0, zir = mk(Math.floor(sr * .12), function (t) { var x = Math.random() * 2 - 1, y = (x - hp) * .5; hp = x; return (y + .3 * Math.sin(2 * Math.PI * 6100 * t) + .25 * Math.sin(2 * Math.PI * 7900 * t)) * Math.exp(-t * 38); });
    this.g = ac.createGain(); this.g.gain.value = 1;
    var tone = ac.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 5200;
    var dry = ac.createGain(), dl = ac.createDelay(.5), fb = ac.createGain(), wet = ac.createGain(); dl.delayTime.value = .19; fb.gain.value = .26; wet.gain.value = .16;
    dry.connect(tone); dry.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(tone); tone.connect(this.g);
    var comp = ac.createDynamicsCompressor ? ac.createDynamicsCompressor() : null;
    if (comp) { comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .16; this.g.connect(comp); comp.connect(out); } else this.g.connect(out);
    function hit(b, t, vol, rate, len) {
      var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate || 1;
      t = Math.max(t, ac.currentTime); g.gain.setValueAtTime(vol, t);
      if (len) { g.gain.setValueAtTime(vol, t + len * .7); g.gain.linearRampToValueAtTime(.0001, t + len); s.start(t); s.stop(t + len + .02); } else s.start(t);
      s.connect(g); g.connect(dry); v.n = (v.n || 0) + 1; me.live.push(s); s.onended = function () { var i = me.live.indexOf(s); if (i > -1) me.live.splice(i, 1); };
    }
    function note(m, t, vol, len) { var x = str(m); hit(x.b, t, vol, x.r, len); }
    this.live = []; this.bar = 0; this.t = 0; this.key = 0; this.tense = false;
    this.barLen = function () { return this.tense ? .9 : 1.16; };
    this.silence = function () { me.live.slice().forEach(function (s) { try { s.stop(); } catch (e) {} }); me.live = []; };
    // bitta taktni yozadi
    this.one = function () {
      var L = this.barLen(), q = L / 12, t = this.t, si = Math.floor(this.bar / 4) % FORM.length, sec = SEC[FORM[si]], bi = this.bar % 4, pass = Math.floor(this.bar / (4 * FORM.length)), i, r = Math.random;
      if (this.bar % (4 * FORM.length) === 0) this.key = [0, 2, -2, 3][pass % 4];
      var key = this.key + (this.tense ? 2 : 0), mel = sec.m[bi], hi = /^A/.test(FORM[si]) && si > 3 && r() < .6;
      var dr = bi === 3 ? pick(FILL) : this.tense ? pick(HARD) : sec.drum ? pick(FILL) : DRUM[(si + (bi === 1 ? 1 : 0)) % DRUM.length];
      for (i = 0; i < 12; i++) {
        var tt = t + i * q + (i % 2 ? q * .08 : 0), c = dr.charAt(i);
        if (c === "B") hit(bum, tt, .46, 1); else if (c === "k") hit(bak, tt, (i % 2 ? .2 : .3) * (.85 + r() * .3), .96 + r() * .08);
        if (i % 4 === 2 || (this.tense && i % 2 === 0)) hit(zir, tt, .055 + r() * .03, 1);
      }
      for (i = 0; i < 6; i++) {
        if (mel[i] === null) continue;
        var n = 1; while (i + n < 6 && mel[i + n] === null) n++;
        var d = mel[i], tn = t + i * 2 * q + r() * .006, acc = i === 0 || i === 3 ? .66 : .52, len = Math.min(1.1, n * 2 * q * 1.5);
        if (n >= 3 && r() < .65) { for (var k = 0; k < Math.min(6, n * 2); k++) note(midi(d) + key, tn + k * q, acc * (k ? .5 + .08 * (k % 2) : 1), q * 1.7); } // dutor «rez»i — tez takror
        else note(midi(d) + key, tn, acc, len);
        if (n === 1 && i % 3 === 0 && r() < .18) note(midi(d + 1) + key, tn - q * .42, acc * .4, q * .6); // bezak
        if (hi) note(midi(d + 7) + key, tn + .012, acc * .34, len);
        if (/^B/.test(FORM[si]) && i % 3 === 0) note(midi(d - 2) + key, tn + .01, acc * .42, len);
      }
      var root = midi(sec.b[bi]) + key - 24; if (root < 36) root += 12;
      note(root, t, .44, 5 * q); note(root + (r() < .4 ? 12 : 7), t + 6 * q, .32, 3 * q); if (r() < .5) note(root, t + 10 * q, .26, 2 * q);
      [4, 8, 10].forEach(function (x) { if (r() < .72) { note(root + 19, t + x * q, .12, q * 2); note(root + 24, t + x * q + .012, .12, q * 2); } }); // dutor jo'r tovushi
      this.t += L; this.bar++;
    };
    this.until = function (T) { var g = 0; while (this.t < T && g++ < 64) this.one(); };
    // qisqa tantana: ko'tariluvchi yugurik, doira gulduros, yakuniy uchtovush
    this.win = function (t, small) {
      var run = small ? [4, 5, 7, 9] : [0, 2, 4, 5, 7, 6, 7, 9, 11], st = .105, i;
      for (i = 0; i < run.length; i++) { note(midi(run[i]), t + i * st, .4, .3); if (!small) note(midi(run[i] - 2), t + i * st, .2, .3); hit(bak, t + i * st, .2, 1); if (i % 3 === 0) hit(bum, t + i * st, .5, 1); }
      t += run.length * st + .03;
      [0, 4, 7, 9, 11].forEach(function (d, j) { note(midi(d), t + j * .018, .34, 1.1); }); note(38, t, .5, 1.1); hit(bum, t, .62, 1); hit(zir, t, .12, 1);
      if (!small) { for (i = 0; i < 6; i++) hit(i % 2 ? bak : zir, t + .42 + i * .09, .16, 1); [7, 9, 11, 14].forEach(function (d, j) { note(midi(d), t + .98 + j * .02, .34, 1.1); }); note(38, t + .98, .5, 1.1); hit(bum, t + .98, .62, 1); hit(zir, t + .98, .14, 1); }
    };
  }
  var VOL = .3, DUCK = .3; // fon — past; Kuvi gapirganda yana pasayadi
  var ac = null, mus = null, master = null, duckG = null, tick = 0, restT = 0;
  function audio() {
    if (!ac) {
      if (!ACC) return null;
      ac = new ACC(); master = ac.createGain(); master.gain.value = 0; duckG = ac.createGain(); duckG.gain.value = 1;
      duckG.connect(master); master.connect(ac.destination); mus = new Mus(ac, duckG);
    }
    return ac;
  }
  function wake() { if (!ac || ac.state === "running" || ac.state === "closed" || D.hidden) return; try { var p = ac.resume(); if (p && p["catch"]) p["catch"](function () {}); } catch (e) {} }
  function ramp(g, v, s) { var t = ac.currentTime; try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + s); } catch (e) { g.gain.value = v; } }
  function want() { return S.on && S.music && S.mus && !S.muted && !S.paused && !D.hidden; }
  function musSync() { // holatga qarab musiqani yoqadi yoki to'xtatadi
    if (want()) {
      if (!audio()) return; wake();
      ramp(master, VOL, .25);
      if (!tick && !S.rest) { mus.t = Math.max(mus.t, ac.currentTime + .08); tick = setInterval(safe(loop), 120); loop(); }
    } else {
      if (tick) { clearInterval(tick); tick = 0; }
      if (ac) { ramp(master, 0, .12); setTimeout(function () { if (!want() && mus) { mus.silence(); mus.t = 0; if (ac.state === "running") try { var p = ac.suspend(); if (p && p["catch"]) p["catch"](function () {}); } catch (e) {} } }, 200); }
    }
  }
  function loop() { if (!mus || ac.state !== "running") { wake(); return; } if (mus.t < ac.currentTime) mus.t = ac.currentTime + .05; mus.until(ac.currentTime + .5); }
  function gesture() { if (S.on && want()) { wake(); try { if (W.kaAI && kaAI.unmute) kaAI.unmute(); } catch (e) {} } }
  ["pointerdown", "touchend", "keydown", "click"].forEach(function (n) { D.addEventListener(n, safe(gesture), true); });
  D.addEventListener("visibilitychange", safe(function () { if (S.on) musSync(); if (D.hidden) hush(); }));
  function flourish(small) {
    if (!want() || !audio()) return;
    if (tick) { clearInterval(tick); tick = 0; }
    mus.silence(); wake(); ramp(master, VOL * 1.5, .03); mus.win(ac.currentTime + .06, small);
    clearTimeout(restT); S.rest = true;
    if (small) restT = setTimeout(function () { unrest(); }, 1900);
  }
  function unrest() { clearTimeout(restT); if (!S.rest) return; S.rest = false; if (mus) { mus.t = 0; mus.bar = 4 * Math.floor(Math.random() * 4); } musSync(); }
  function tense(on) { S.tense = !!on; if (mus) mus.tense = S.tense; clearTimeout(tense.t); if (on) tense.t = setTimeout(function () { tense(false); }, 45000); }
  // Kuvi (istalgan sahifada kaYuz.say orqali) gapirayotganda musiqa pasayadi
  var duckN = 0;
  function duckOn() { var done = false, t; duckN++; if (ac) ramp(duckG, DUCK, .15); function off() { if (done) return; done = true; clearTimeout(t); duckN--; if (!duckN && ac) ramp(duckG, 1, .6); } t = setTimeout(off, 45000); return off; }

  /* ================= 🤖 KUVI ================= */
  var loading = {};
  function js(src) {
    if (!loading[src]) loading[src] = new Promise(function (ok, no) { var s = D.createElement("script"); s.src = BASE + src; s.async = true; s.onload = ok; s.onerror = function () { delete loading[src]; no(new Error(src)); }; (D.head || D.documentElement).appendChild(s); });
    return loading[src];
  }
  var hooked = false;
  function kuvi() {
    if (!W.Promise) return { then: function () {} };
    return Promise.all([W.kaYuz ? 1 : js("ka-kuvi.js?v=20261217d"), W.kaAI ? 1 : js("ka-ai.js?v=20261217a")]).then(function () {
      if (!hooked && W.kaYuz) {
        hooked = true; var s0 = kaYuz.say;
        kaYuz.say = function (t, m, g, cb) { var off = duckOn(); return s0.call(kaYuz, t, m, g, function () { off(); if (cb) cb(); }); };
      }
      return kaAI.libLoad ? kaAI.libLoad() : null;
    });
  }
  // gap faqat tayyor yozuvlardan iboratmi (aks holda sharh ovozsiz — faqat pufakchada)
  function inLib(t) { try { return kaAI.libReady() && kaAI.libSplit(t, "f").every(function (x) { return !!x.url; }); } catch (e) { return false; } }

  /* Sharhlar: [pufakchadagi qo'shimcha, ovoz]. Har gap alohida yozilgan (gen-edge.py). {x} — jamoa nomi */
  var T = {
    start: ["O'yin boshlandi! Hammaga omad!"],
    ok: ["To'g'ri topdingiz!", "Juda zo'r javob!", "Ajoyib, shunday davom eting!", "Aqlingizga balli!", "Juda aniq javob!", "Mana buni bilim deydilar!", "Yashang!", "Barakalla!", "Qoyil!", "To'g'ri topdingiz! Barakalla!", "Yashang! Qani, keyingi savolga!"],
    streak: ["Bu jamoani to'xtatish qiyin!", "To'g'ri javoblar ketma-ket kelyapti!"],
    s3: ["Ketma-ket uch ta to'g'ri javob!", "Ketma-ket uch ta to'g'ri javob! Qoyil!"], s4: ["Ketma-ket to'rt ta to'g'ri javob!"], s5: ["Ketma-ket besh ta to'g'ri javob! Bu jamoani to'xtatish qiyin!"],
    bad: ["Hechqisi yo'q, keyingisini topasiz!", "Xato ham o'rgatadi!", "Shoshilmang, yaxshilab o'ylang.", "Dadil bo'ling, hali imkoniyat bor!", "Yechimga bir nazar tashlang.", "Hechqisi yo'q, keyingisini topasiz! Yechimga bir nazar tashlang."],
    timeout: ["Vaqt tugadi! Keyingi safar albatta ulgurasiz!", "Vaqt tugadi!", "Keyingi safar albatta ulgurasiz!"],
    lead: ["{x} oldinda!", "Yetakchi o'zgardi! {x} oldinda!", "{x} oldinda! Ortda qolganlar, bo'shashmang!", "Kurash qizib ketdi! {x} oldinda!"], lead0: ["Yetakchi o'zgardi!", "Kurash qizib ketdi!", "Yetakchi o'zgardi! Ortda qolganlar, bo'shashmang!"],
    near: ["{x} g'alabaga juda yaqin!", "{x} g'alabaga juda yaqin! Oxirgi kuchni yig'ing!"], near0: ["G'alabaga juda oz qoldi!", "Endi har bir javob muhim!", "G'alabaga juda oz qoldi! Oxirgi kuchni yig'ing!"],
    turn: ["Navbat sizga, {x}!", "Navbat sizga, {x}! Tayyormisiz?"], turn0: ["Navbat keyingi jamoaga!", "Navbat keyingi jamoaga! Tayyormisiz?"], turnR: ["Endi navbat robotga!"],
    last30: ["Oxirgi o'ttiz soniya!", "Oxirgi o'ttiz soniya! Vaqt oz qoldi, dadil harakat qiling!"],
    robot: ["Robot javob berdi!", "Robot bo'sh kelmayapti!", "Robot javob berdi! Qani, robotga yetib olamiz!", "Qani, robotga yetib olamiz!"],
    win: ["{x} g'olib! Ajoyib o'yin bo'ldi!", "{x} g'olib! Qarsaklar bo'lsin!", "{x} g'olib! Hammangizga katta rahmat!"], win0: ["G'oliblarni tabriklaymiz! Ajoyib o'yin bo'ldi!", "G'oliblarni tabriklaymiz! Qarsaklar bo'lsin!"],
    winR: ["Bu safar robot yutdi! Keyingi safar albatta siz yutasiz!"], winH: ["Robotni yengdingiz! Qarsaklar bo'lsin!", "Robotni yengdingiz! Ajoyib o'yin bo'ldi!"],
    draw: ["Durang! Kuchlar teng ekan!", "Durang! Do'stlik g'alaba qozondi!"],
    fin: ["Ajoyib o'yin bo'ldi!", "Hammangizga katta rahmat!", "Qarsaklar bo'lsin!"],
    boom: ["Voy, bomba chiqdi!", "Voy, bomba chiqdi! Xafa bo'lmang, o'yin hali davom etadi!"], lose: ["Xafa bo'lmang, o'yin hali davom etadi!"],
    steal: ["Mana bu kutilmagan burilish!", "Hisob o'zgardi!"], swap: ["Hisoblar almashdi!", "Hisoblar almashdi! Mana bu kutilmagan burilish!"], coin: ["Omad kulib boqdi!", "Zo'r sovg'a chiqdi!"], pick: ["Omad kulib boqdi! Tayyormisiz?", "Tayyormisiz?"]
  };
  var PR = { win: 9, draw: 9, near: 8, last30: 7, lead: 6, streak: 5, start: 4, fin: 4, boom: 4, steal: 4, swap: 4, lose: 3, robot: 3, timeout: 3, coin: 3, pick: 3, bad: 2, ok: 2, turn: 1 };
  var MO = { start: "happy", ok: "happy", streak: "love", bad: "shy", timeout: "sleepy", lead: "wow", near: "wow", turn: "wink", last30: "wow", robot: "think", win: "love", draw: "laugh", fin: "happy", boom: "wow", lose: "sad", steal: "wow", swap: "wow", coin: "laugh", pick: "wink" };
  var GAP = { lead: 12000, near: 15000, last30: 40000, turn: 12000, robot: 12000, streak: 9000 }; // shu turdagi sharhlar orasi (ms)
  var last = {}, lastText = {}, cur = null, endAt = 0, pend = null, pendT = 0, seq = 0;
  function nm(t) { return t == null ? "" : String(typeof t === "object" ? t.name || "" : t).replace(/\s+/g, " ").trim().slice(0, 24); }
  function isRobot(n) { return /^\W*robot\b/i.test(n); }
  // matn: {say — ovoz uchun, show — pufakcha uchun}
  function line(kind, d) {
    var x = nm(d.team), key = kind, gk = kind + "0";
    if (kind === "streak") { var n = d.streak | 0; key = n >= 3 && n <= 5 ? "s" + n : "streak"; }
    if (kind === "turn" && isRobot(x)) { key = "turnR"; x = ""; }
    if (kind === "win") { if (isRobot(x)) { key = "winR"; } else if (d.robot) key = "winH"; }
    if (T[gk] && !x && key === kind) key = gk;
    var a = T[key], t = a[0], i; for (i = 0; i < 5; i++) { t = pick(a); if (t !== lastText[key] || a.length < 2) break; } lastText[key] = t;
    var show = t.replace(/\{x\}/g, x), say = show;
    if (/\{x\}/.test(t) && !inLib(show)) say = T[gk] ? pick(T[gk]) : ""; // yozilmagan jamoa nomi: ovozda umumiy gap, pufakchada nomi bilan
    else if (x && (kind === "ok" || kind === "streak" || key === "winH")) show = x + ": " + show;
    return { say: say, show: show };
  }
  function comment(kind, d) {
    if (!S.on || S.paused || !S.voice || !S.kv || S.muted || phone() || D.hidden) return false;
    var now = Date.now(), pr = PR[kind] || 2;
    if (GAP[kind] && now - (last[kind] || 0) < GAP[kind]) return false;
    if (cur) {
      if (pr >= 9 && cur.pr < 9) { hush(); } // g'alaba — darhol
      else if (pr >= 6 && (!pend || pr >= pend.pr)) { pend = { kind: kind, d: d, pr: pr, till: now + (pr >= 9 ? 15000 : 5000) }; return true; }
      else { face(MO[kind] || "happy"); return false; }
    } else if (pr < 6 && now - endAt < (pr >= 5 ? 2500 : 5000)) { face(MO[kind] || "happy"); return false; }
    last[kind] = now; speak(line(kind, d), MO[kind] || "happy", pr); return true;
  }
  function speak(c, mood, pr, done) {
    var my = ++seq, t0 = Date.now(); cur = { pr: pr, id: my }; pend = null;
    stat.n++; stat.log.push([t0, c.show]); if (stat.log.length > 60) stat.log.shift();
    joy(); face(mood, 1); bubble(c.show);
    var over = false, guard;
    function end() { if (over) return; over = true; clearTimeout(guard); if (!cur || cur.id !== my) return; cur = null; endAt = Date.now(); clearTimeout(bubble.t); bubble.t = setTimeout(function () { bubble(""); face("neutral", 1); }, Math.max(900, 2600 - (endAt - t0))); if (done) done(); if (pend) { clearTimeout(pendT); pendT = setTimeout(flush, 350); } }
    guard = setTimeout(end, 14000);
    kuvi().then(function () {
      if (!cur || cur.id !== my) return;
      if (!c.say || !S.kv || S.muted || (!c.any && !inLib(c.say))) { clearTimeout(guard); guard = setTimeout(end, 1800); return; }
      stat.said++; if (c.any) { clearTimeout(guard); guard = setTimeout(end, 60000); }
      kaYuz.say(c.say, mood === "shy" || mood === "sleepy" ? "sad" : mood, c.g || "", end);
    })["catch"](function () { clearTimeout(guard); guard = setTimeout(end, 1800); });
  }
  function flush() { var p = pend; pend = null; if (p && Date.now() < p.till && !cur) comment(p.kind, p.d); }
  function hush() { var was = cur; cur = null; pend = null; clearTimeout(pendT); seq++; if (was) { try { if (W.kaYuz) kaYuz.stop(); } catch (e) {} } bubble(""); }
  var stat = { n: 0, said: 0, log: [] };

  /* ---------------- yuz va pufakcha ---------------- */
  var box = null, bar = null;
  function css() {
    if (D.getElementById("kao-css")) return;
    var s = D.createElement("style"); s.id = "kao-css";
    s.textContent = ".kao{position:fixed;left:calc(8px + env(safe-area-inset-left,0px));bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:9500;display:flex;flex-direction:column-reverse;align-items:flex-start;gap:8px;pointer-events:none;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
      ".kao *{pointer-events:none}.kao .kao-f{width:66px;height:66px;transition:transform .3s cubic-bezier(.34,1.56,.64,1);transform-origin:0 100%;filter:drop-shadow(0 4px 10px rgba(0,0,0,.45))}.kao .kao-f svg{width:100%;height:100%}" +
      ".kao.say .kao-f{transform:scale(1.28)}.kao .kao-b{box-sizing:border-box;max-width:clamp(122px,calc(50vw - 562px),300px);width:max-content;background:#fff;color:#1d2230;font-weight:800;font-size:15px;line-height:1.25;padding:8px 11px;border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.35);opacity:0;transform:translateY(8px) scale(.92);transition:opacity .2s,transform .2s;overflow-wrap:anywhere;text-align:left;white-space:normal}" +
      ".kao.say .kao-b{opacity:1;transform:none;margin:0 0 20px}" +
      ".kao.bar{position:relative;left:auto;bottom:auto;z-index:60;display:inline-flex;flex-direction:row;align-items:center;vertical-align:middle;flex:0 0 auto}.kao.bar .kao-f{width:44px;height:44px;transform-origin:50% 50%}.kao.bar.say .kao-f{transform:scale(1.12)}" +
      ".kao.bar .kao-b{position:absolute;top:calc(100% + 6px);left:50%;width:max-content;max-width:min(270px,70vw);transform:translate(-50%,-6px) scale(.92);margin:0}.kao.bar.say .kao-b{margin:0;transform:translate(-50%,0)}" +
      ".kao-off{opacity:.42;filter:grayscale(1)}.kao[hidden]{display:none!important}" +
      "@media (max-width:700px),(max-height:460px){.kao:not(.bar){display:none}}" +
      ".kao-tx{margin:10px auto 0;max-width:900px;background:#0e172b;color:#eaf0ff;border:1px solid #5ee6c7;border-radius:14px;padding:10px 14px;font-size:clamp(16px,2vw,21px);line-height:1.45;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere}" +
      "@media (prefers-reduced-motion:reduce){.kao *{transition:none!important}}";
    (D.head || D.documentElement).appendChild(s);
  }
  function host() {
    if (bar && D.contains(bar)) return bar;
    if (BAR) return null;
    if (!box) { css(); box = D.createElement("div"); box.className = "kao"; box.setAttribute("aria-hidden", "true"); box.innerHTML = '<div class="kao-f"></div><div class="kao-b"></div>'; }
    if (!box.parentNode && D.body) D.body.appendChild(box);
    return box;
  }
  var mood0 = "", moodAt = 0;
  function face(m, now) {
    var h = host(); if (!h || !W.kaYuz || m === mood0) return;
    if (!now && Date.now() - moodAt < 900) return; // juda tez almashmasin (mol ur)
    mood0 = m; moodAt = Date.now(); h.firstChild.innerHTML = kaYuz.svg(m);
    if (m !== "neutral" && !now) { clearTimeout(face.t); face.t = setTimeout(function () { if (!cur) face("neutral", 1); }, 1800); }
  }
  function bubble(t) { var h = host(); if (!h) return; clearTimeout(bubble.t); if (t) h.lastChild.textContent = t; h.classList.toggle("say", !!t); }
  // pastki chap burchakda «✏️ doska» tugmasi ko'rinib turgan bo'lsa — Kuvi uning yoniga suriladi
  function joy() {
    var f = D.getElementById("kd-fab"), r = f && box ? f.getBoundingClientRect() : null, on = false;
    if (r && r.width && r.left < 90 && r.bottom > innerHeight - 120) { var t = D.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); on = !!t && (t === f || f.contains(t)); }
    if (box) box.style.left = on ? Math.round(r.right + 8) + "px" : "";
  }
  function seen() { // Kuvi ko'rinsinmi
    var v = S.on && S.voice && S.kv && !phone(), h = v || box || bar ? host() : null; if (!h) return;
    h.hidden = !v; if (v) joy(); if (v) kuvi().then(function () { if (!mood0) face("neutral", 1); })["catch"](function () {});
  }

  /* ---------------- tugmalar ---------------- */
  var btns = [];
  function draw() {
    btns = btns.filter(function (b) { return D.contains(b.el) || Date.now() - b.at < 5000; });
    btns.forEach(function (b) { var on = b.k === "mus" ? S.mus : S.kv; b.el.classList.toggle("kao-off", !on); b.el.setAttribute("aria-pressed", String(on)); b.el.title = (b.k === "mus" ? "Fon musiqasi" : "Kuvi sharhlari") + (on ? ": yoqiq" : ": o'chiq"); });
  }
  function toggle(k) {
    S[k] = !S[k]; lsSet("ka.oyin." + k, S[k] ? "1" : "0"); draw();
    if (k === "mus") { if (S.mus) S.rest = false; musSync(); gesture(); }
    else { if (!S.kv) hush(); seen(); if (S.kv && S.on) comment("start", {}); }
  }
  function tugma(el, before, o) {
    if (!el || phone()) return; o = o || {};
    if (typeof el === "string") el = D.querySelector(el); if (!el) return;
    if (el.querySelector("[data-kao]")) { draw(); return; }
    css(); before = before && before.parentNode === el ? before : null;
    var sib = before && /^button$/i.test(before.tagName) ? before : el.querySelector("button"), cls = sib ? String(sib.className || "").split(/\s+/).filter(function (c) { return c && !/^(on|off|active|primary|gold|go|big|danger|kao-off)$/.test(c); }).join(" ") : ""; if (o.cls) cls = o.cls;
    function mk(k, ic, lab) {
      var b = D.createElement("button"); b.type = "button"; b.className = cls; b.setAttribute("data-kao", k); b.textContent = ic; b.setAttribute("aria-label", lab);
      b.addEventListener("click", safe(function (e) { e.stopPropagation(); toggle(k); try { b.blur(); } catch (x) {} })); // Enter/Space o'yin tugmasi bo'lib qolsin
      btns.push({ el: b, k: k, at: Date.now() }); el.insertBefore(b, before); return b;
    }
    if (o.mus !== false) mk("mus", "🎵", "Fon musiqasi");
    if (o.kv !== false) {
      mk("kv", "🤖", "Kuvi sharhlari");
      if (BAR && !bar) { bar = D.createElement("span"); bar.className = "kao bar"; bar.setAttribute("aria-hidden", "true"); bar.innerHTML = '<div class="kao-f"></div><div class="kao-b"></div>'; bar.hidden = true; el.insertBefore(bar, before); mood0 = ""; if (S.on) seen(); }
    }
    // 📢 AI ovozini kuchaytirish (tor ekranda joy yo'q — u yerda telefon tugmasi bor)
    if (o.kuch !== false && W.innerWidth >= 700) {
      var kb = D.createElement("button"); kb.type = "button"; kb.className = cls; kb.setAttribute("data-kuch", "1"); kb.textContent = "📢"; kb.style.cssText = "width:auto;min-width:44px;padding-left:9px;padding-right:9px;white-space:nowrap"; el.insertBefore(kb, before);
      kuvi().then(function () { if (W.kaAI && kaAI.kuchTugma) kaAI.kuchTugma(kb); else kb.remove(); });
      var hb = D.createElement("button"); hb.type = "button"; hb.className = cls; hb.setAttribute("data-hazil", "1"); hb.textContent = "😂"; el.insertBefore(hb, before);
      js("ka-kulgi.js?v=20261217c").then(function () { kaKulgi.tugma(hb); }, function () { hb.remove(); });
    }
    draw();
  }

  /* ---------------- yengil rejim: to'liq ekranli o'yinda orqa fon bezaklari to'xtaydi; kompyuter sust bo'lsa og'ir effektlar ham ----------------
     html.ka-oyinda — qor va barg animatsiyasi yo'q (ka-fasl.js, ka-qish.js);  html.ka-sust — 3D pol, xiralashtirish va katta soyalar yo'q */
  var ylT = 0;
  function yengil(on) {
    var H = D.documentElement; H.classList.toggle("ka-oyinda", !!on); clearTimeout(ylT);
    if (!on || H.classList.contains("ka-sust")) return;
    if (!D.getElementById("kao-sust")) { var st = D.createElement("style"); st.id = "kao-sust"; st.textContent = "html.ka-sust *{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}html.ka-sust .ov.d3::before{animation:none!important}"; D.head.appendChild(st); }
    ylT = setTimeout(function olch() { // 2,5 soniya kadrlarni sanaymiz: sekundiga 32 tadan kam bo'lsa — yengil ko'rinish
      var n = 0, t0 = performance.now();
      (function k(t) { if (!H.classList.contains("ka-oyinda")) return; if (D.hidden) { ylT = setTimeout(olch, 4000); return; } n++; if (t - t0 < 2500) return W.requestAnimationFrame(k); if (n / ((t - t0) / 1000) < 32) H.classList.add("ka-sust"); })(t0);
    }, 4000);
  }

  /* ---------------- asosiy ---------------- */
  function start(o) {
    o = o || {}; yengil(true); if (phone()) return;
    var was = S.on; S.on = true; S.paused = false; S.voice = o.voice !== false; S.music = o.music !== false;
    if (!was) { last = {}; endAt = 0; }
    var ended = S.ended; S.ended = false; tense(false);
    if (S.rest) unrest(); else musSync(); gesture(); seen();
    if ((!was || ended) && o.greet !== false) comment("start", {});
  }
  function stop() { yengil(false); if (W.kaKulgi) kaKulgi.toxta(); S.on = false; S.paused = false; S.rest = false; S.ended = false; clearTimeout(restT); tense(false); hush(); musSync(); seen(); }
  function pause(p) { p = !!p; if (S.paused === p) return; S.paused = p; if (p) hush(); if (S.on) musSync(); }
  function mute(m) { S.muted = !!m; if (m) hush(); musSync(); if (!m) gesture(); }
  function ev(kind, d) {
    if (!S.on || S.paused || phone()) return;
    d = d || {}; if (!PR[kind]) return;
    if (kind === "win" || kind === "draw") { if (S.ended) return; S.ended = true; S.endT = Date.now(); tense(false); flourish(false); if (kind === "win" && S.kv && !S.muted && W.kaKulgi) kaKulgi.zal(); }
    else if (kind === "fin" || kind === "pick") flourish(true);
    else { if (S.ended && Date.now() - S.endT < 2500) return; S.ended = false; if (S.rest && !restSmall()) unrest(); }
    if (kind === "last30") tense(true);
    if (kind === "ok" && (d.streak | 0) >= 3 && comment("streak", d)) return;
    comment(kind, d);
  }
  function restSmall() { return S.rest && !S.ended && mus && mus.live.length > 0; }

  /* ---------------- 🤖 nega bu javob to'g'ri? ---------------- */
  // DOMParser hujjati «o'lik»: rasm yuklanmaydi, skript ishlamaydi — faqat matnini olamiz
  function plain(h) { var e = new DOMParser().parseFromString(String(h == null ? "" : h).replace(/<\/(p|li|div|tr)>|<br\s*\/?>/gi, " ").replace(/<sup>([^<]*)<\/sup>/gi, "^($1)"), "text/html").body; return (e.textContent || "").replace(/\^\((\w)\)/g, "^$1").replace(/\s+/g, " ").trim(); }
  var txN = 0, txOn = false;
  function late(p, ms) { return new Promise(function (ok, no) { var t = setTimeout(function () { no(new Error("vaqt tugadi")); }, ms); p.then(function (x) { clearTimeout(t); ok(x); }, function (e) { clearTimeout(t); no(e); }); }); }
  function clean(t) { t = String(t || "").replace(/<think>[\s\S]*?<\/think>/gi, "").replace(/^\s*\[\w+\]\s*/, "").replace(/[*#`_]+/g, "").replace(/\s+/g, " ").trim(); try { if (W.KuviSoz && KuviSoz.tozala) t = KuviSoz.tozala(t); } catch (e) {} t = t.slice(0, 700); if (!/[.!?…»")]$/.test(t)) t = t.replace(/([.!?…])[^.!?…]*$/, "$1"); return t; } // chala qolgan oxirgi gap kesiladi
  function tushuntir(el, o) {
    if (!el || phone() || !W.Promise) return; o = o || {};
    var my = ++txN, t0 = Date.now(), q = plain(o.q).slice(0, 600), a = plain(o.a).slice(0, 200), st = (o.steps || []).map(plain).filter(Boolean).slice(0, 6);
    css(); el.classList.add("kao-tx"); el.setAttribute("role", "status"); el.textContent = "🤖 Kuvi o'ylayapti… bir necha soniya kuting.";
    var sys = "Sen Kuvi — maktab o'quvchilariga yordam beradigan mehribon ustozsan. Faqat o'zbek tilida (lotin yozuvida), 2–3 ta qisqa va sodda gap bilan javob ber. Ohang muloyim, «siz» deb murojaat qil; laqab, masxara va tanqid yo'q. Faqat berilgan savol, to'g'ri javob va yechim qadamlariga tayan: yangi fakt, sana yoki son o'ylab topma. Yechim qadamlari berilgan bo'lsa, faqat o'sha qadamlardagi amallarni tartib bilan so'z bilan ayt; qadamda yo'q amalni yozma, qadam sababini bilmasang, qadamning o'zini takrorla. To'g'ri javobni o'zgartirma. Ro'yxat, markdown va emoji ishlatma.";
    var usr = "Savol: " + q + "\nTo'g'ri javob: " + a + (st.length ? "\nYechim qadamlari: " + st.join(" | ") : "") + "\nNega aynan shu javob to'g'ri ekanini tushuntir.";
    function chat() {
      var url = (W.kaAI && kaAI.azUrl && kaAI.azUrl()) || "https://kuvi-ovoz.quvonchmash12.workers.dev", c = W.AbortController ? new AbortController() : null;
      if (c) setTimeout(function () { c.abort(); }, 8200);
      return fetch(url + "/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ stream: false, max: 300, messages: [{ role: "system", content: sys }, { role: "user", content: usr }] }), signal: c ? c.signal : undefined })
        .then(function (r) { if (!r.ok) throw new Error("chat " + r.status); return r.json(); }).then(function (j) { var t = clean(j && j.text); if (t.length < 12) throw new Error("bo'sh javob"); return t; });
    }
    function gem() { var m = 12000 - (Date.now() - t0); if (m < 800) throw new Error("vaqt tugadi"); return late(kuvi().then(function () { return kaAI.text(usr, sys); }), m).then(function (t) { t = clean(t); if (t.length < 12) throw new Error("bo'sh javob"); return t; }); }
    function local() { return "To'g'ri javob: " + a + ". " + (st.length ? st.slice(0, 3).map(function (s) { return /[.!?…]$/.test(s) ? s : s + "."; }).join(" ") : "Savolni yana bir marta diqqat bilan o'qib, javob bilan solishtirib ko'ring."); }
    // Yechim qadami bo'lmasa AI'dan so'ramaymiz: tayanadigan narsasi yo'q, fakt (sana, ism) o'ylab topishi mumkin. Xato variantni ham yubormaymiz — shu sababdan.
    return (st.length ? late(chat(), 8400)["catch"](gem)["catch"](local) : Promise.resolve(local())).then(function (t) {
      if (my !== txN || !D.contains(el)) return "";
      el.textContent = "🤖 " + t;
      if (!S.muted && S.kv) { hush(); txOn = true; speak({ say: t, show: "Mana, birga ko'rib chiqamiz!", any: 1 }, "happy", 8, function () { txOn = false; }); }
      return t;
    });
  }
  // tushuntirish oynasi yopildi — gapni to'xtatamiz
  function jim() { txN++; if (txOn) { txOn = false; hush(); } }

  W.kaOyin = { yengil: safe(yengil), duck: duckOn, muted: function () { return !!S.muted; }, start: safe(start), stop: safe(stop), pause: safe(pause), ev: safe(ev), mute: safe(mute), tugma: safe(tugma), tushuntir: safe(tushuntir), jim: safe(jim),
    _t: { S: S, T: T, stat: stat, line: line, inLib: inLib, ac: function () { return ac; }, mus: function () { return mus; }, out: function () { return master; },
      render: function (sec, tn) { var o = new (W.OfflineAudioContext || W.webkitOfflineAudioContext)(1, 44100 * sec, 44100), g = o.createGain(); g.gain.value = VOL; g.connect(o.destination); var m = new Mus(o, g); m.tense = !!tn; m.until(sec); return o.startRendering(); },
      renderWin: function () { var o = new (W.OfflineAudioContext || W.webkitOfflineAudioContext)(1, 44100 * 4, 44100), g = o.createGain(); g.gain.value = VOL * 1.5; g.connect(o.destination); new Mus(o, g).win(.05); return o.startRendering(); } } };

  /* ================= Fan sahifalaridagi umumiy o'yin shabloni (#sGame: geometriya-7.html va h.k.) =================
     Sahifaning global funksiyalari (startGame, nextQ, sOk, sBad, timeUp, steal, show, endGame) o'raladi — sahifa kodi o'zgarmaydi. */
  function ulash() {
    var sg = D.getElementById("sGame"); if (!sg || W.KSO || W.__kaOyinHook || typeof W.startGame !== "function" || typeof W.show !== "function") return;
    W.__kaOyinHook = 1;
    var inTime = 0, ending = 0, str = {}, lead = null, fresh = false, O = W.kaOyin;
    function G() { return W.G && W.G.teams ? W.G : null; }
    function sim() { return !!(W.S && W.S.mode === "sim"); }
    function wrap(n, f) { var o = W[n]; if (typeof o !== "function") return; W[n] = function () { return f(o, this, arguments); }; }
    function after(n, f) { wrap(n, function (o, t, a) { var r = o.apply(t, a); safe(f).apply(null, a); return r; }); }
    function who() { var g = G(); if (!g || sim()) return null; return g.teams[g.stealing && g.stealer != null ? g.stealer : g.turn]; }
    function top() { var g = G(); if (!g) return null; var a = g.teams.slice().sort(function (x, y) { return y.sc - x.sc; }); return a.length && a[0].sc > 0 ? { t: a[0], tie: a.length > 1 && a[1].sc === a[0].sc } : null; }
    function hud() { var h = sg.querySelector(".hud"); if (h) { var b = h.querySelectorAll("button"); tugma(h, D.getElementById("bMap") || (b.length ? b[b.length - 1] : null)); } }
    wrap("startGame", function (o, t, a) { fresh = true; str = {}; lead = null; try { return o.apply(t, a); } finally { fresh = false; } });
    after("show", function (id) { if (id === "sGame") { hud(); O.start({ greet: fresh }); } else if (id !== "sEnd" || !ending) O.stop(); });
    after("sOk", function () {
      if (ending) return; var w = who(), n = w ? w.name : "", c = top();
      if (w) str[n] = (str[n] || 0) + 1;
      if (c && !c.tie) { if (lead && lead !== c.t.name && G().teams.length > 1) O.ev("lead", { team: c.t.name }); lead = c.t.name; }
      O.ev("ok", { team: G() && G().teams.length > 1 ? n : "", streak: w ? str[n] : 0 });
    });
    after("sBad", function () { if (ending || inTime) return; var w = who(); if (w) str[w.name] = 0; O.ev("bad", { team: w ? w.name : "" }); });
    wrap("timeUp", function (o, t, a) { var g = G(), done = g && g.done; inTime++; try { return o.apply(t, a); } finally { inTime--; if (!done) { var w = who(); if (w) str[w.name] = 0; O.ev("timeout", { team: w ? w.name : "" }); } } });
    after("nextQ", function () { var g = G(), w = who(); if (w && g.teams.length > 1 && !g.done && sg.classList.contains("on")) O.ev("turn", { team: w.name }); });
    after("steal", function () { var w = who(); if (w) O.ev("turn", { team: w.name }); });
    wrap("endGame", function (o, t, a) { var g = G(); ending = 1; try { return o.apply(t, a); } finally { if (g) { var c = top(); O.ev(c && c.tie ? "draw" : "win", { team: c && g.teams.length > 1 ? c.t.name : "" }); } ending = 0; } });
    hud(); if (sg.classList.contains("on") && G()) O.start({ greet: false });
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", safe(ulash)); else safe(ulash)();
})();
