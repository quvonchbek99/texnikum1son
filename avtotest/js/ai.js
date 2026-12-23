/* YHQ 2026 + Avtotest — AI tahlil va PDF.
 * 1) Qurilmaning o'zida (internetsiz) — natijalar ma'lumotidan xulosa: kuchsiz mavzular, ko'p takrorlangan xatolar, reja.
 * 2) AI chuqur tahlil (internet bilan) — texnikum1son.uz umumiy bulut moduli (../assets/bulut.js → t1Bulut.ai, Gemini).
 * Har bir AI tahlil ilovada saqlanadi (S.ai) — keyin qayta ochish mumkin. AI ga ism-familiya yuborilmaydi: faqat statistika va savollar. */
(function () {
  'use strict';
  var SRC = window.AT24_AI_SRC || '../assets/bulut.js';
  var DAY_LIMIT = 30, TIMEOUT = 70000;
  var SYS = 'Sen — Oʻzbekistonda haydovchilik guvohnomasi imtihoniga tayyorlaydigan tajribali, mehribon avtomaktab oʻqituvchisisan. ' +
    'Oʻzbekiston Respublikasi Yoʻl harakati qoidalari (VM 2022-yil 12-apreldagi 172-son qarori) boʻyicha gapirasan. ' +
    'Faqat oʻzbek tilida, lotin yozuvida yoz. Qisqa, aniq, ragʻbatlantiruvchi boʻl, oʻquvchiga «siz» deb murojaat qil. ' +
    'Faqat berilgan maʼlumotlarga tayan: «toʻgʻri javob» va «izoh» har doim toʻgʻri. Band raqamlarini faqat berilganlardan ol («104-band»); raqam toʻqima. ' +
    'Formatlash: oddiy matn; roʻyxat uchun satr boshida «- »; muhim soʻzlarni **...** bilan ajrat; sarlavha, jadval, emoji ishlatma.';
  var loading = null;

  function A() { return window.AT24; }
  function today() { return new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10); }
  function used() { var S = A().state(); return S.aiDay && S.aiDay.d === today() ? S.aiDay.n : 0; }
  function inc() { var S = A().state(); S.aiDay = { d: today(), n: used() + 1 }; A().save(); }
  function online() { return location.protocol === 'https:' && navigator.onLine !== false; }

  function loadBulut() {
    if (window.t1Bulut && window.t1Bulut.ai) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = SRC; s.async = true;
      s.onload = function () { window.t1Bulut && window.t1Bulut.ai ? res() : rej(new Error('AI moduli topilmadi')); };
      s.onerror = function () { rej(new Error('AI moduli yuklanmadi — internetni tekshiring')); };
      document.head.appendChild(s);
    });
    loading['catch'](function () { loading = null; });
    return loading;
  }
  function ask(prompt) {
    if (!online()) return Promise.reject(new Error('Internet yoʻq — AI tahlil uchun internetni yoqing'));
    if (used() >= DAY_LIMIT) return Promise.reject(new Error('Bugungi AI soʻrovlar chegarasi tugadi (' + DAY_LIMIT + ' ta)'));
    return loadBulut().then(function () {
      return new Promise(function (res, rej) {
        var t = setTimeout(function () { rej(new Error('AI javob bermadi — vaqt tugadi')); }, TIMEOUT);
        window.t1Bulut.ai(prompt, { sys: SYS }).then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); });
      });
    }).then(function (txt) { inc(); return String(txt || '').trim(); });
  }
  function errText(e) {
    var raw = String(e && e.message || e || '');
    if (/fetch|network|internet|load failed|err_/i.test(raw)) return 'Internet bilan aloqa yoʻq yoki AI serveri javob bermadi.';
    return window.t1Bulut && window.t1Bulut.uzXato ? window.t1Bulut.uzXato(e) : raw;
  }

  /* --- AI matnini HTML ga --- */
  function md(t) {
    var H = A().H, lines = String(t).split(/\n+/), out = '', ul = false;
    lines.forEach(function (l) {
      l = l.trim(); if (!l) return;
      var li = /^[-*•]\s+/.test(l); if (li) l = l.replace(/^[-*•]\s+/, '');
      var h = H(l).replace(/\*\*(.+?)\*\*/g, '<b class="kt">$1</b>').replace(/(\d+(?:\^\{\d\})?)-band/g, '<a class="bnd" data-band="$1">$1-band</a>');
      if (li) { if (!ul) { out += '<ul>'; ul = true; } out += '<li>' + h + '</li>'; }
      else { if (ul) { out += '</ul>'; ul = false; } out += '<p>' + h + '</p>'; }
    });
    return out + (ul ? '</ul>' : '');
  }

  /* --- ma'lumotni yig'ish --- */
  function overview() {
    var a = A(), S = a.state(), list = [];
    a.COURSE.forEach(function (c) { var s = a.topicStat(c.id); if (s.a) list.push({ id: c.id, n: a.TOP[c.id].n, s: s, l: S.les[c.id] || {} }); });
    var rep = [];
    for (var id in S.ans) { var r = S.ans[id]; if (a.Q[id] && (r[2] >= 2 || (r[0] === 0 && r[2] >= 1))) rep.push({ q: a.Q[id], w: r[2], last: r[0] }); }
    rep.sort(function (x, y) { return y.w - x.w; });
    var ex = S.hist.filter(function (e) { return e.mode === 'imtihon' || e.mode === 'bilet'; });
    return { list: list, rep: rep, ex: ex, hist: S.hist, ready: a.readiness(), done: a.courseDone(), total: a.COURSE.length };
  }
  function localSummary(o) {
    var a = A(), p = [], H = a.H;
    if (!o.list.length) return 'Hali maʼlumot yoʻq. Kursdagi birinchi mavzuni oʻqib, testini topshiring — shundan keyin tahlil paydo boʻladi.';
    var weak = o.list.filter(function (x) { return x.s.a >= 4 && x.s.acc < 75; }).sort(function (x, y) { return x.s.acc - y.s.acc; });
    var strong = o.list.filter(function (x) { return x.s.a >= 6 && x.s.acc >= 90; });
    p.push('Tayyorgarlik darajangiz: **' + o.ready + '%**. Kursda ' + o.done + ' / ' + o.total + ' mavzu tugallangan.');
    if (strong.length) p.push('- Kuchli tomonlaringiz: ' + strong.slice(0, 3).map(function (x) { return x.n + ' (' + x.s.acc + '%)'; }).join(', ') + '.');
    if (weak.length) p.push('- Koʻproq eʼtibor bering: ' + weak.slice(0, 3).map(function (x) { return '**' + x.n + '** (' + x.s.acc + '%)'; }).join(', ') + '. Avval mavzu matnini qayta oʻqing, keyin testini yeching.');
    if (o.rep.length) p.push('- Bir necha marta xato qilingan ' + o.rep.length + ' ta savol bor — «Xatolarim» boʻlimida ularni qayta yeching.');
    if (o.ex.length) { var ps = o.ex.filter(function (e) { return e.pass; }).length; p.push('- Imtihon va biletlar: ' + ps + ' / ' + o.ex.length + ' tasidan oʻtgansiz.' + (ps / o.ex.length < 0.8 ? ' Haqiqiy imtihonga chiqishdan oldin ketma-ket 5 ta imtihonni 2 tadan kam xato bilan topshirishga harakat qiling.' : ' Juda yaxshi — shu darajani saqlang.')); }
    else if (o.done >= 10) p.push('- Endi «Imtihon» rejimida oʻzingizni sinab koʻring.');
    var unl = o.list.filter(function (x) { return x.l.read && !x.l.done; });
    if (unl.length) p.push('- Oʻqilgan, lekin testi topshirilmagan mavzu: **' + unl[0].n + '**.');
    return p.join('\n');
  }
  function overallPrompt(o) {
    var L = [];
    L.push('Oʻquvchining YHQ imtihoniga tayyorgarligi maʼlumotlari (AvtoTest24 ilovasi):');
    L.push('Tayyorgarlik bahosi: ' + o.ready + '%. Kurs: ' + o.done + '/' + o.total + ' mavzu tugallangan.');
    L.push('Mavzular boʻyicha (yechilgan / toʻgʻri %):');
    o.list.forEach(function (x) { L.push('- ' + x.n + ': ' + x.s.a + '/' + x.s.n + ', ' + x.s.acc + '%'); });
    if (o.ex.length) L.push('Imtihon/bilet natijalari (oxirgi 10): ' + o.ex.slice(-10).map(function (e) { return (e.n - e.ok) + ' xato' + (e.pass ? ' (oʻtdi)' : ' (yiqildi)'); }).join('; '));
    if (o.rep.length) {
      L.push('Eng koʻp xato qilingan savollar:');
      o.rep.slice(0, 10).forEach(function (r) { L.push('- «' + r.q.q + '» — toʻgʻri javob: «' + (r.q.k === 'img4' ? 'rasmli variant' : r.q.o[r.q.a]) + '»; izoh: ' + r.q.e + ' (' + r.w + ' marta xato)'); });
    }
    L.push('Vazifa: 1) umumiy holatni 2 gapda baholang; 2) eng kuchsiz 3 ta mavzu va ulardagi asosiy chalkashlikni tushuntiring (koʻp xato qilingan savollarga tayanib, qoidani oddiy soʻz bilan, esda qoladigan misol bilan); 3) imtihongacha 5 kunlik aniq reja bering (har kuni qaysi mavzu, nechta test). Jami 220 soʻzdan oshmasin.');
    return L.join('\n');
  }
  function resultPrompt(R) {
    var a = A(), r = R.run, e = R.e, L = [];
    L.push('Test: «' + e.title + '». Natija: ' + e.ok + '/' + e.n + ' toʻgʻri, ' + Math.round(e.sec / 60) + ' daqiqa, ' + (e.pass ? 'oʻtdi' : 'oʻtmadi') + '.');
    var wr = r.ids.map(function (id, k) { return { q: a.Q[id], ch: r.ch[k] }; }).filter(function (x) { return x.ch !== x.q.a; }).slice(0, 12);
    if (wr.length) {
      L.push('Xatolar:');
      wr.forEach(function (x) {
        var q = x.q, img = q.k === 'img4';
        L.push('- Savol: «' + q.q + '»' + (img ? '' : '; tanlangan: «' + (x.ch != null ? q.o[x.ch] : 'javob yoʻq') + '»; toʻgʻri: «' + q.o[q.a] + '»') + '; izoh: ' + q.e + ((q.r || []).length ? ' (band: ' + q.r.join(', ') + ')' : ''));
      });
      L.push('Vazifa: har bir xato uchun nega adashgan boʻlishi mumkinligini va toʻgʻri qoidani bitta qisqa, esda qoladigan gap bilan tushuntiring; oxirida 2 ta amaliy maslahat bering. 180 soʻzdan oshmasin.');
    } else L.push('Xato yoʻq. Qisqa tabrik va keyingi qadam boʻyicha 2 ta maslahat bering (60 soʻz).');
    return L.join('\n');
  }

  /* --- kartalar --- */
  function card(el, title, localTxt, promptFn, saveAs, docFn) {
    var a = A(), H = a.H, S = a.state(), aiTxt = null;
    var prev = S.ai.filter(function (x) { return x.k === saveAs; }).slice(-1)[0];
    el.innerHTML = '<div class="card ai"><div class="ai-hd">' + a.svg('spark') + '<b>' + H(title) + '</b></div>' +
      '<div class="ai-loc">' + md(localTxt) + '</div>' +
      '<div class="ai-out" id="aiout">' + (prev && saveAs === 'umumiy' ? '<div class="ai-prev"><small>' + H('Oxirgi AI tahlil · ' + a.dstr(prev.d)) + '</small>' + md(prev.t) + '</div>' : '') + '</div>' +
      '<div class="ai-acts">' + (window.YHQ_STORE ? '' : '<button class="btn pri sm" id="aigo">' + a.svg('spark') + H(prev && saveAs === 'umumiy' ? 'Yangi AI tahlil' : 'AI bilan chuqur tahlil') + '</button>') +
      '<button class="btn ghost sm" id="aipdf">' + H('PDF (chop etish)') + '</button>' +
      (S.ai.length ? '<button class="btn ghost sm" id="aihist">' + H('Saqlangan tahlillar (' + S.ai.length + ')') + '</button>' : '') + '</div>' +
      '<small class="mut">' + H('Natijalaringiz shu qurilmada saqlanadi.' + (window.YHQ_STORE ? '' : ' AI ga faqat statistika va savollar yuboriladi.')) + '</small></div>';
    bind(el);
    if (el.querySelector('#aigo')) el.querySelector('#aigo').onclick = function () {
      var out = el.querySelector('#aiout'), btn = this;
      btn.disabled = true;
      out.innerHTML = '<div class="ai-load"><i></i>' + H('AI tahlil qilmoqda…') + '</div>';
      ask(promptFn()).then(function (t) {
        S.ai.push({ d: Date.now(), k: saveAs, title: title, t: t }); if (S.ai.length > 30) S.ai = S.ai.slice(-30); a.save();
        aiTxt = t; out.innerHTML = md(t); bind(out); btn.disabled = false;
      }, function (e) {
        out.innerHTML = '<div class="ai-err">' + H(errText(e)) + '</div>'; btn.disabled = false;
      });
    };
    var hb = el.querySelector('#aihist'); if (hb) hb.onclick = showHistory;
    if (prev && saveAs === 'umumiy') aiTxt = prev.t;
    el.querySelector('#aipdf').onclick = function () { savePdf(this, title, aiTxt, localTxt, docFn()); };
  }

  /* --- PDF (js/pdf.js, faqat qora matn — oq-qora printerga mos) --- */
  var pdfLoading = null;
  function loadPdf() {
    if (window.YHQPDF) return Promise.resolve();
    if (pdfLoading) return pdfLoading;
    pdfLoading = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = 'js/pdf.js'; s.async = true;
      s.onload = function () { window.YHQPDF ? res() : rej(new Error('PDF moduli topilmadi')); };
      s.onerror = function () { rej(new Error('PDF moduli yuklanmadi')); };
      document.head.appendChild(s);
    });
    pdfLoading['catch'](function () { pdfLoading = null; });
    return pdfLoading;
  }
  function plain(t) { return String(t).replace(/\*\*/g, ''); }
  function savePdf(btn, title, aiTxt, localTxt, dc) {
    if (btn.disabled) return;
    var a = A(), old = btn.innerHTML; btn.disabled = true; btn.innerHTML = a.H('PDF tayyorlanmoqda…');
    var now = new Date(), p2 = function (x) { return (x < 10 ? '0' : '') + x; };
    var stamp = now.getFullYear() + '-' + p2(now.getMonth() + 1) + '-' + p2(now.getDate()) + '_' + p2(now.getHours()) + '-' + p2(now.getMinutes());
    var sec = [aiTxt ? { h: 'AI xulosa', ai: aiTxt } : { h: 'Qisqa xulosa', ai: plain(localTxt) }];
    if (dc.wrong && dc.wrong.length) sec.push({ h: 'Xatolar tahlili', items: dc.wrong });
    if (dc.topics && dc.topics.length) sec.push({ h: 'Mavzular boʻyicha natijalar', list: dc.topics });
    var spec = {
      file: 'YHQ-' + dc.kind + '-' + stamp + '.pdf', title: dc.title,
      sub: p2(now.getDate()) + '.' + p2(now.getMonth() + 1) + '.' + now.getFullYear() + ', ' + p2(now.getHours()) + ':' + p2(now.getMinutes()), url: 'texnikum1son.uz/avtotest',
      meta: dc.meta, sections: sec,
      note: (aiTxt ? 'AI xulosa sunʼiy intellekt tomonidan tuzilgan va xato qilishi mumkin — shubhali joyni YHQ matnidan tekshiring. ' : '') + 'Savollar rasmiy manbalar (VM 172-son qarori, MJtK, VM 272-son qarori) asosida mustaqil tuzilgan.',
      footer: 'YHQ 2026 + Avtotest'
    };
    loadPdf().then(function () { return window.YHQPDF.save(spec); }).then(function () { a.toast('PDF fayl saqlandi'); },
      function (e) { a.toast('PDF yaratib boʻlmadi: ' + ((e && e.message) || e)); }).then(function () { btn.disabled = false; btn.innerHTML = old; });
  }
  function resultDoc(R) {
    var a = A(), r = R.run, e = R.e, K = ['A', 'B', 'C', 'D', 'E'];
    var wrong = r.ids.map(function (id, k) { return { q: a.Q[id], ch: r.ch[k] }; }).filter(function (x) { return x.ch !== x.q.a; }).map(function (x) {
      var q = x.q, img = q.k === 'img4';
      return { head: q.q, rows: [['Siz tanlagan', x.ch == null ? 'javob berilmagan' : img ? K[x.ch] + ' (rasm)' : K[x.ch] + ') ' + q.o[x.ch]], ['Toʻgʻri javob', img ? K[q.a] + ' (rasm)' : K[q.a] + ') ' + q.o[q.a]], ['Izoh', q.e]] };
    });
    return { kind: 'natija', title: e.title + ' — natija', meta: [['Natija', e.ok + ' / ' + e.n + ' toʻgʻri (' + a.pct(e.ok, e.n) + '%)'], ['Holat', e.pass ? 'oʻtdi' : 'oʻtmadi'], ['Vaqt', Math.floor(e.sec / 60) + ' daqiqa ' + (e.sec % 60) + ' soniya']], wrong: wrong };
  }
  function overallDoc() {
    var a = A(), o = overview();
    return { kind: 'tahlil', title: 'YHQ imtihoniga tayyorgarlik tahlili', meta: [['Tayyorgarlik', o.ready + '%'], ['Kurs', o.done + ' / ' + o.total + ' mavzu'], ['Imtihon/bilet', o.ex.filter(function (e) { return e.pass; }).length + ' / ' + o.ex.length + ' oʻtgan']],
      topics: o.list.map(function (x) { return x.n + ' — ' + x.s.acc + '% toʻgʻri (' + x.s.a + '/' + x.s.n + ')'; }),
      wrong: o.rep.slice(0, 15).map(function (r) { return { head: r.q.q, rows: [['Toʻgʻri javob', r.q.k === 'img4' ? 'rasmli variant' : r.q.o[r.q.a]], ['Xato soni', String(r.w)], ['Izoh', r.q.e]] }; }) };
  }
  function bind(root) { Array.prototype.forEach.call(root.querySelectorAll('[data-band]'), function (b) { b.onclick = function () { A().bandSheet(b.getAttribute('data-band')); }; }); }
  function showHistory() {
    var a = A(), H = a.H, S = a.state();
    var d = document.createElement('div'); d.className = 'sheet';
    d.innerHTML = '<div class="sh-in"><button class="ib x" aria-label="Yopish">' + a.svg('x') + '</button><h3>' + H('Saqlangan AI tahlillar') + '</h3>' +
      S.ai.slice().reverse().map(function (x) { return '<details class="aih"><summary>' + H(x.title) + ' · ' + a.dstr(x.d) + '</summary>' + md(x.t) + '</details>'; }).join('') + '</div>';
    d.onclick = function (e) { if (e.target === d) d.remove(); };
    document.body.appendChild(d); d.querySelector('.x').onclick = function () { d.remove(); }; bind(d);
  }

  window.AT24AI = {
    overallCard: function (el) { var o = overview(); card(el, 'Shaxsiy tahlil', localSummary(o), function () { return overallPrompt(overview()); }, 'umumiy', overallDoc); },
    resultCard: function (el, R) {
      var a = A(), wr = R.run.ids.filter(function (id, k) { return R.run.ch[k] !== a.Q[id].a; }).length;
      var sk = R.e.skip || 0, er = wr - sk;
      var loc = wr ? (er ? er + ' ta xato' : 'Xato yoʻq') + (sk ? ', ' + sk + ' ta savol javobsiz qoldi' : '') + '. Pastdagi izohlarni oʻqing va asosiy soʻzlarga eʼtibor bering; keyin «Xatolarni qayta yechish» tugmasini bosing.' : 'Barcha javoblar toʻgʻri — ajoyib!';
      card(el, 'Test xulosasi', loc, function () { return resultPrompt(R); }, 'test', function () { return resultDoc(R); });
    }
  };
})();
