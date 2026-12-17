/*!
 * Kuvonch Academy — Mahsulot yaroqlilik muddatlari (ka-savol-muddat.js)
 * Hayotiy matematika: sana, kun, oy, foiz va chegirma — toifalar bo'yicha.
 * ym1 Sut mahsulotlari, ym2 Non va qandolat, ym3 Go'sht va baliq,
 * ym4 Konserva va quruq oziq-ovqat, ym5 Dori, gigiena va kosmetika, ym6 Aralash.
 * 1-daraja: bir oy ichida, kunlar bilan (sonlar kichik). 2-daraja: oy/yil o'tishi, oylar bilan, foiz.
 * 3-daraja: chegirma, ochilgandan keyingi muddat, kabisa yili. Hisob qoidasi: oxirgi kun = ishlab chiqarilgan sana + muddat.
 * kaSavol.register orqali barcha sinf o'yinlari va viktorinaga ulanadi. ES5.
 */
(function () {
  "use strict";
  var S = window.kaSavol; if (!S) return;

  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var OY = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
  function D(y, m, d) { return new Date(Date.UTC(y, m, d)); }
  function addD(t, n) { return new Date(t.getTime() + n * 864e5); }
  function addM(t, n) { var y = t.getUTCFullYear(), m = t.getUTCMonth() + n, d = t.getUTCDate(); var last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return D(y, m, Math.min(d, last)); }
  function diff(a, b) { return Math.round((b.getTime() - a.getTime()) / 864e5); }
  function short(t) { return t.getUTCDate() + "-" + OY[t.getUTCMonth()]; }
  function full(t) { function z(n) { return (n < 10 ? "0" : "") + n; } return z(t.getUTCDate()) + "." + z(t.getUTCMonth() + 1) + "." + t.getUTCFullYear(); }
  function som(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm"; }
  function fill(a, w, alt) {
    var out = [], seen = {}; seen[a] = 1;
    w.concat(alt || []).forEach(function (v) { v = String(v); if (!seen[v] && out.length < 6) { seen[v] = 1; out.push(v); } });
    return out;
  }
  function Q(q, a, w, steps, hint, alt) { return { q: q, a: a, w: fill(a, w, alt), steps: steps, hint: hint || "javob", type: "text" }; }

  // Toifalar: [nomi, muddat, birlik("kun"|"oy"), narx]
  var T = {
    ym1: { n: "Sut mahsulotlari", p: [["Sut", 5, "kun", 9000], ["Kefir", 7, "kun", 8000], ["Qatiq", 5, "kun", 7000], ["Tvorog", 7, "kun", 18000], ["Smetana", 14, "kun", 12000], ["Yogurt", 21, "kun", 6000], ["Sariyog'", 35, "kun", 24000], ["Pishloq", 2, "oy", 45000]] },
    ym2: { n: "Non va qandolat", p: [["Non", 3, "kun", 4000], ["Bulochka", 2, "kun", 3000], ["Lavash", 5, "kun", 5000], ["Tort", 3, "kun", 120000], ["Pirojnoe", 2, "kun", 15000], ["Pechenye", 6, "oy", 14000], ["Shokolad", 12, "oy", 16000], ["Vafli", 9, "oy", 11000]] },
    ym3: { n: "Go'sht va baliq", p: [["Qiyma", 2, "kun", 95000], ["Tovuq go'shti", 5, "kun", 38000], ["Sosiska", 20, "kun", 42000], ["Kolbasa", 30, "kun", 60000], ["Dudlangan baliq", 10, "kun", 70000], ["Muzlatilgan go'sht", 6, "oy", 90000], ["Muzlatilgan baliq", 4, "oy", 55000], ["Muzlatilgan chuchvara", 3, "oy", 35000]] },
    ym4: { n: "Konserva va quruq oziq-ovqat", p: [["Go'sht konservasi", 24, "oy", 30000], ["No'xat konservasi", 18, "oy", 15000], ["Guruch", 18, "oy", 20000], ["Makaron", 24, "oy", 10000], ["Un", 12, "oy", 8000], ["Choy", 36, "oy", 25000], ["Meva sharbati", 12, "oy", 14000], ["Mineral suv", 12, "oy", 4000]] },
    ym5: { n: "Dori, gigiena va kosmetika", p: [["Vitamin", 24, "oy", 60000], ["Yo'tal siropi", 36, "oy", 32000], ["Shampun", 36, "oy", 35000], ["Tish pastasi", 24, "oy", 18000], ["Yuz kremi", 30, "oy", 50000], ["Quyosh kremi", 24, "oy", 80000], ["Ko'z tomchisi", 24, "oy", 28000], ["Sovun", 36, "oy", 7000]] }
  };
  // ochilgandan keyingi muddat (3-daraja)
  var OPEN = { ym1: [["Sut", 3], ["Kefir", 3], ["Smetana", 5]], ym2: [["Shokolad", 30], ["Pechenye", 30]], ym3: [["Kolbasa", 5], ["Sosiska", 3]], ym4: [["Meva sharbati", 2], ["Mineral suv", 3], ["Go'sht konservasi", 2]], ym5: [["Ko'z tomchisi", 28], ["Yo'tal siropi", 30], ["Yuz kremi", 180]] };

  function yo(n) { return n < 12 ? "Muddat " + n + " oy" : n + " oy = " + Math.floor(n / 12) + " yil" + (n % 12 ? " " + (n % 12) + " oy" : ""); }
  function gen(id, L) {
    var c = T[id], k, pr, prod, end;
    var dayP = c.p.filter(function (x) { return x[2] === "kun" && x[1] <= 10; });
    var anyD = c.p.filter(function (x) { return x[2] === "kun"; });
    var monP = c.p.filter(function (x) { return x[2] === "oy"; });
    if (L === 1) {
      k = R(0, 2);
      if (!dayP.length && k !== 1) { // faqat oylik mahsulotlar: qaysi oy va yilgacha
        pr = pick(monP); var m0 = R(0, 11); prod = D(2026, m0, 1); end = addM(prod, pr[1]);
        var my = function (t) { return t.getUTCFullYear() + "-yil " + OY[t.getUTCMonth()]; };
        return Q(pr[0] + " 2026-yil " + OY[m0] + " oyida ishlab chiqarilgan. Yaroqlilik muddati — " + pr[1] + " oy. Qaysi oy va yilgacha yaroqli?",
          my(end), [my(addM(end, -1)), my(addM(end, 1)), my(addM(end, -12)), my(addM(end, 12))],
          [pr[1] + " oy = " + (pr[1] / 12 === Math.floor(pr[1] / 12) ? pr[1] / 12 + " yil" : Math.floor(pr[1] / 12) + " yil " + pr[1] % 12 + " oy"), "Javob: " + my(end) + " gacha"], "oy, yil");
      }
      if (k === 0) { // oxirgi kun (bir oy ichida)
        pr = pick(dayP); var m = R(0, 11); prod = D(2026, m, R(1, 18)); end = addD(prod, pr[1]);
        return Q(pr[0] + " " + short(prod) + " kuni ishlab chiqarilgan. Yaroqlilik muddati — " + pr[1] + " kun. Qaysi kungacha yaroqli?",
          short(end), [short(addD(end, -1)), short(addD(end, 1)), short(addD(end, 2)), short(addD(prod, pr[1] * 2))],
          [prod.getUTCDate() + " + " + pr[1] + " = " + end.getUTCDate(), "Javob: " + short(end) + " gacha"], "sana");
      }
      if (k === 1) { // necha kun qoldi
        pr = pick(dayP.length ? dayP : c.p); if (pr[2] !== "kun") pr = [pr[0], R(5, 10)]; prod = D(2026, R(0, 11), R(1, 15)); end = addD(prod, pr[1]); var left = R(0, pr[1] - 1), today = addD(end, -left);
        return Q(pr[0] + "ning yaroqlilik muddati " + short(end) + " kuni tugaydi. Bugun " + short(today) + ". Muddat tugashiga necha kun qoldi?",
          left + " kun", [(left + 1) + " kun", (left > 0 ? left - 1 : left + 2) + " kun", pr[1] + " kun", (left + 3) + " kun"],
          [end.getUTCDate() + " − " + today.getUTCDate() + " = " + left, "Javob: " + left + " kun"], "kun");
      }
      // yaroqlimi?
      pr = pick(dayP); prod = D(2026, R(0, 11), R(1, 12)); end = addD(prod, pr[1]); var sh = R(-3, 3), day = addD(end, sh);
      var ok = sh <= 0;
      return Q(pr[0] + " " + short(prod) + " kuni ishlab chiqarilgan, muddati " + pr[1] + " kun. " + short(day) + " kuni uni iste'mol qilish mumkinmi?",
        ok ? "Ha, mumkin" : "Yo'q, muddati o'tgan", [ok ? "Yo'q, muddati o'tgan" : "Ha, mumkin", "Faqat qaynatib", "Aniqlab bo'lmaydi"],
        ["Oxirgi kun: " + short(end), short(day) + (ok ? " — muddat ichida" : " — muddatdan " + sh + " kun keyin")], "ha/yo'q");
    }
    if (L === 2) {
      k = R(0, 3);
      if (k === 0 && monP.length) { // oylar bilan, yil o'tishi
        pr = pick(monP); prod = D(R(2025, 2026), R(0, 11), R(1, 28)); end = addM(prod, pr[1]);
        return Q(pr[0] + " " + full(prod) + " da ishlab chiqarilgan. Yaroqlilik muddati — " + pr[1] + " oy. Qaysi sanagacha yaroqli?",
          full(end), [full(addM(prod, pr[1] - 1)), full(addM(prod, pr[1] + 1)), full(addD(end, -1)), full(addM(prod, pr[1] * 2 > 60 ? pr[1] + 12 : pr[1] * 2))],
          [yo(pr[1]), full(prod) + " + " + pr[1] + " oy = " + full(end)], "sana");
      }
      if (!anyD.length && k <= 2) { // oylik mahsulotlar: muddatning necha foizi o'tdi
        pr = pick(monP); var Nm = pr[1], gm = []; for (var j = 1; j < Nm; j++) if ((j * 100) % Nm === 0) gm.push(j); var pm = pick(gm), pc = pm * 100 / Nm;
        prod = D(2026, R(0, 11), 1);
        return Q(pr[0] + "ning yaroqlilik muddati " + Nm + " oy. U " + full(prod) + " da ishlab chiqarilgan. " + full(addM(prod, pm)) + " da muddatning necha foizi o'tgan bo'ladi?",
          pc + "%", [(100 - pc) + "%", pm + "%", Math.round((pm + 1) * 100 / Nm) + "%"], ["O'tgan oylar: " + pm, pm + " / " + Nm + " · 100% = " + pc + "%"], "foiz", ["50%", "25%", "75%", "20%"]);
      }
      if (k <= 1) { // kunlar bilan, oy o'tishi
        pr = pick(anyD); var mm = R(0, 11), last = new Date(Date.UTC(2026, mm + 1, 0)).getUTCDate(); prod = D(2026, mm, R(Math.max(1, last - pr[1] + 1), last)); end = addD(prod, pr[1]);
        return Q(pr[0] + " " + short(prod) + " kuni ishlab chiqarilgan, muddati " + pr[1] + " kun. Qaysi kungacha yaroqli?",
          short(end), [short(addD(end, -1)), short(addD(end, 1)), (prod.getUTCDate() + pr[1]) + "-" + OY[mm], short(addD(end, 2))],
          [OY[mm] + " oyida " + last + " kun bor", "Oy oxirigacha: " + (last - prod.getUTCDate()) + " kun, qolgani: " + (pr[1] - (last - prod.getUTCDate())) + " kun", "Javob: " + short(end)], "sana");
      }
      if (k === 2) { // necha foizi o'tdi
        pr = pick(anyD.filter(function (x) { return x[1] % 5 === 0 || x[1] === 14; })); var N = pr[1], ps;
        var good = []; for (var i = 1; i < N; i++) if ((i * 100) % N === 0) good.push(i); ps = good.length ? pick(good) : 1; var pct = Math.round(ps * 100 / N);
        prod = D(2026, R(0, 11), R(1, 20));
        return Q(pr[0] + "ning yaroqlilik muddati " + N + " kun. U " + short(prod) + " kuni ishlab chiqarilgan. " + short(addD(prod, ps)) + " kuni muddatning necha foizi o'tgan bo'ladi?",
          pct + "%", [(100 - pct) + "%", ps + "%", Math.round((ps + 1) * 100 / N) + "%", Math.min(99, pct + 10) + "%"],
          ["O'tgan kunlar: " + ps, ps + " / " + N + " · 100% = " + pct + "%"], "foiz", ["50%", "25%", "75%"]);
      }
      // ikki mahsulotdan qaysi biri oldin
      var a1 = pick(c.p), a2 = pick(c.p.filter(function (x) { return x !== a1; }));
      var p1 = D(2026, R(0, 11), R(1, 28)), p2 = addD(p1, R(-20, 20));
      function tugash(a, p) { return a[2] === "kun" ? addD(p, a[1]) : addM(p, a[1]); }
      var e1 = tugash(a1, p1), e2 = tugash(a2, p2);
      while (diff(e1, e2) === 0) { p2 = addD(p2, 1); e2 = tugash(a2, p2); } // bir kunda tugasa, ikkinchisining sanasi ham suriladi
      var first = diff(e1, e2) > 0 ? a1[0] : a2[0];
      return Q((id === "ym4" || id === "ym5" ? "Javonda: " : id === "ym2" ? "Oshxonada: " : "Muzlatgichda: ") + a1[0] + " (ishlab chiqarilgan " + full(p1) + ", muddati " + a1[1] + " " + a1[2] + ") va " + a2[0] + " (" + full(p2) + ", " + a2[1] + " " + a2[2] + "). Qaysi birining muddati oldin tugaydi?",
        first, [first === a1[0] ? a2[0] : a1[0], "Ikkalasi bir kunda", "Aniqlab bo'lmaydi"],
        [a1[0] + ": " + full(e1), a2[0] + ": " + full(e2), "Oldin tugaydi: " + first], "nomi");
    }
    // L3
    k = R(0, 2);
    if (k === 0) { // chegirma
      pr = pick(c.p); var price = pr[3], disc = pick([20, 25, 30, 40, 50]), dl = pick([2, 3, 5, 7]);
      prod = D(2026, R(0, 11), R(1, 25)); end = pr[2] === "kun" ? addD(prod, pr[1]) : addM(prod, pr[1]);
      var inDisc = Math.random() < 0.65, day = inDisc ? addD(end, -R(0, dl)) : addD(end, -R(dl + 1, dl + 8));
      var newP = inDisc ? price * (100 - disc) / 100 : price;
      return Q("Do'kon qoidasi: muddat tugashiga " + dl + " kun yoki undan kam qolganda " + disc + "% chegirma. " + pr[0] + " narxi " + som(price) + ", muddati " + full(end) + " da tugaydi. " + full(day) + " kuni uning narxi qancha?",
        som(newP), [som(inDisc ? price : price * (100 - disc) / 100), som(price * disc / 100), som(price - disc * 100), som(Math.round(newP * 1.1 / 100) * 100)],
        ["Qolgan kunlar: " + diff(day, end), diff(day, end) <= dl ? "Chegirma bor: " + som(price) + " · " + (100 - disc) + "% = " + som(newP) : "Chegirma yo'q — " + som(price)], "narx",
        [som(price * (100 - disc / 2) / 100), som(newP + 1000), som(Math.max(500, newP - 1000)), som(price * (100 - disc - 10) / 100)]);
    }
    if (k === 1 && OPEN[id]) { // ochilgandan keyin
      var op = pick(OPEN[id]), base = c.p.filter(function (x) { return op[0].indexOf(x[0]) === 0; })[0] || [op[0], 24, "oy"];
      prod = D(2026, R(0, 11), R(1, 28)); var totalEnd = base[2] === "kun" ? addD(prod, base[1]) : addM(prod, base[1]);
      var span = diff(prod, totalEnd), openDay = addD(prod, R(0, Math.max(0, span - 1))), openEnd = addD(openDay, op[1]);
      var useEnd = diff(openEnd, totalEnd) < 0 ? totalEnd : openEnd;
      return Q(op[0] + ": umumiy muddat — ishlab chiqarilgandan " + base[1] + " " + base[2] + " (" + full(prod) + " dan), ochilgandan keyin esa " + op[1] + " kun. U " + full(openDay) + " da ochildi. Qaysi sanagacha ishlatish mumkin?",
        full(useEnd), [full(useEnd === totalEnd ? openEnd : totalEnd), full(addD(useEnd, -1)), full(addD(useEnd, 1)), full(addD(prod, op[1]))],
        ["Umumiy muddat tugashi: " + full(totalEnd), "Ochilgandan keyin: " + full(openDay) + " + " + op[1] + " kun = " + full(openEnd), "Qaysi biri oldin bo'lsa, o'sha: " + full(useEnd)], "sana", [full(addD(useEnd, 2)), full(addD(useEnd, -2)), full(addD(useEnd, 3))]);
    }
    // kabisa yili / necha kun yaroqli
    pr = pick(monP.length ? monP : c.p); var yy = pick([2027, 2028, 2029]); prod = D(yy, R(0, 1), R(1, 28)); end = pr[2] === "kun" ? addD(prod, pr[1]) : addM(prod, pr[1]);
    var days = diff(prod, end);
    return Q(pr[0] + " " + full(prod) + " da ishlab chiqarilgan, muddati " + pr[1] + " " + pr[2] + ". Mahsulot jami necha kun yaroqli bo'ladi?",
      days + " kun", [(days + 1) + " kun", (days - 1) + " kun", (pr[2] === "oy" ? pr[1] * 30 : days + 2) + " kun", (pr[2] === "oy" ? pr[1] * 31 : days - 2) + " kun"],
      ["Oxirgi kun: " + full(end), "Oylardagi kunlar soni har xil (28/29, 30, 31) — " + (yy % 4 === 0 ? yy + "-yil kabisa, fevralda 29 kun" : "fevralda 28 kun"), "Jami: " + days + " kun"], "kun");
  }

  var GEN = {}, NAMES = {};
  Object.keys(T).forEach(function (id) { GEN[id] = function (L) { return gen(id, L); }; NAMES[id] = "📅 " + T[id].n + " — yaroqlilik muddati"; });
  GEN.ym6 = function (L) { return gen(pick(Object.keys(T)), L); }; NAMES.ym6 = "📅 Aralash: mahsulot muddatlari";
  S.registerAll(GEN, NAMES);
  window.KA_MUDDAT = { GEN: GEN, T: T };
})();
