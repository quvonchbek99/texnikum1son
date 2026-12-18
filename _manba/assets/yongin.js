/* texnikum1son.uz — «Yong‘in xavfsizligi» bo‘limi: qoidalar, oylik ichki tekshiruv (nazorat varaqasi + elektron jurnal),
   test va Gemini yordamchi (t1Bulut.ai — Firebase AI Logic). Asos: D.Shermuhammedovning «Yong‘in xavfsizligi talablariga
   rioya etilishini ichki tekshirish tizimini yo‘lga qo‘yish» loyihasi, VM 649-son qarori (20.10.2020), O‘RQ-226. */
(function () {
  "use strict";
  var root = document.getElementById("yx");
  if (!root) return;
  var R = document.body.getAttribute("data-root") || "../";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var LS = { get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
             set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };

  /* ---------- Ma'lumot ---------- */
  var BANDLAR = [
    "O‘t o‘chirgichlar joyida, muddati o‘tmagan, bosim ko‘rsatkichi yashil zonada",
    "Chiqish yo‘llari va eshiklari ochiq, narsa bilan to‘silmagan",
    "«Chiqish» belgilari va evakuatsiya rejasi ko‘rinib turibdi",
    "Elektr simlari va rozetkalar butun, uzaytirgichlar ortiqcha yuklanmagan",
    "Dars tugagach elektr jihozlari o‘chirilgan",
    "Yong‘in signalizatsiyasi ishlaydi (sinovda ovoz chiqadi)",
    "Laboratoriyada yonuvchi suyuqlik bir smenalik ehtiyojdan ortiq saqlanmaydi",
    "Ustaxonada payvand va olovli ishlar faqat ruxsatnoma bilan bajariladi",
    "Chordoq va yerto‘lada keraksiz yonuvchi narsalar yo‘q",
    "Yong‘in kranlari va shlanglari to‘liq, qulflab qo‘yilmagan"
  ];
  var XONALAR = ["Bosh bino", "O‘quv binosi", "Ustaxona", "Payvandlash ustaxonasi", "Avtomobil ustaxonasi", "Oshxona (o‘quv)", "Kimyo laboratoriyasi", "Kompyuter xonasi", "Kutubxona", "Faollar zali", "Sport zali", "Yotoqxona", "Chordoq / yerto‘la"];
  var TEST = [
    ["Yong‘in xizmatining qisqa raqami qaysi?", ["101", "102", "103", "104"], 0],
    ["Yong‘in chiqqanda birinchi navbatda nima qilinadi?", ["Signal beriladi va 101 (yoki 112) ga xabar qilinadi", "Avval narsalar yig‘iladi", "Derazalar ochiladi", "Rahbarning ruxsati kutiladi"], 0],
    ["Yong‘in paytida binodan chiqishda nimadan foydalanib bo‘lmaydi?", ["Liftdan", "Zinadan", "Asosiy eshikdan", "Zaxira chiqishdan"], 0],
    ["Ichki tekshiruv qachon o‘tkaziladi?", ["Har oyning birinchi haftasida, isitish mavsumida — har hafta", "Yiliga bir marta", "Faqat FVV kelganda", "Faqat yong‘indan keyin"], 0],
    ["Kuchlanish ostidagi elektr jihozini nima bilan o‘chirib bo‘lmaydi?", ["Suv bilan", "Kukunli o‘t o‘chirgich bilan", "Karbonat angidridli o‘t o‘chirgich bilan", "Qum bilan"], 0],
    ["O‘t o‘chirgichdan foydalanishda birinchi qadam qaysi?", ["Plombani (chekani) sug‘urib olish", "Dastakni bosish", "Shlangni olov tepasiga qaratish", "Ballonni silkitib turish"], 0],
    ["O‘t o‘chirgich shlangi qayerga qaratiladi?", ["Olov asosiga", "Olov tepasiga", "Tutunga", "Shiftga"], 0],
    ["O‘t o‘chirgich bosim ko‘rsatkichi qaysi zonada bo‘lishi kerak?", ["Yashil", "Qizil", "Sariq", "Ahamiyati yo‘q"], 0],
    ["Laboratoriyada yonuvchi suyuqlik qancha saqlanadi?", ["Bir smenalik ehtiyojdan ortiq emas", "Bir oylik zaxira", "Cheklanmagan", "Faqat yozda"], 0],
    ["Ustaxonada payvand va olovli ishlar qanday bajariladi?", ["Faqat ruxsatnoma (naryad-ruxsatnoma) bilan", "Istalgan vaqtda", "Faqat tanaffusda", "O‘quvchi xohlaganda"], 0],
    ["Chiqish yo‘llari va eshiklari qanday holatda bo‘lishi kerak?", ["Ochiq, narsa bilan to‘silmagan", "Qulflangan", "Jihozlar bilan to‘silgan bo‘lsa ham bo‘ladi", "Faqat dam olish kunlari ochiq"], 0],
    ["Ichki tekshiruv natijasi qayerga yoziladi?", ["Elektron jurnalga; har bir kamchilikka mas’ul va muddat qo‘yiladi", "Hech qayerga", "Faqat og‘zaki aytiladi", "Faqat FVVga yuboriladi"], 0],
    ["Ichki tekshiruv natijasini kim qanday ko‘rib chiqadi?", ["Direktor o‘rinbosari — har oy, direktor — har chorakda", "Faqat qorovul", "O‘quvchilar", "Hech kim"], 0],
    ["Evakuatsiya mashqi qanchalik tez-tez o‘tkazilishi taklif etiladi?", ["Har semestrda", "Besh yilda bir marta", "Hech qachon", "Faqat yozgi ta’tilda"], 0],
    ["PDCA siklidagi «Tuzat» bosqichi nimani bildiradi?", ["Kamchilikni muddatida bartaraf etish", "Tekshiruv jadvalini tuzish", "Xonalarni tekshirish", "Natijani unutish"], 0],
    ["Rahbarning yong‘in xavfsizligi bo‘yicha majburiyatlari qaysi hujjatda belgilangan?", ["VM 649-son qarori (Yong‘in xavfsizligi qoidalari), 6-band", "Yo‘l harakati qoidalari", "Mehnat kodeksi ilovasi", "Ta’lim to‘g‘risidagi qonun"], 0],
    ["«Yong‘in xavfsizligi to‘g‘risida»gi Qonun raqami qaysi?", ["O‘RQ-226 (30.09.2009)", "O‘RQ-637", "O‘RQ-100", "VM-272"], 0],
    ["Kichik yong‘inni o‘zingiz o‘chirishga qachon urinasiz?", ["Faqat xavfsiz bo‘lsa va yo‘l orqangizda ochiq bo‘lsa", "Har doim", "Tutun ko‘p bo‘lsa ham", "Hech kim ko‘rmasa"], 0],
    ["Qutqaruvchilar kelganda ularga nima aytiladi?", ["Yong‘in joyi va binoda qolganlar haqida", "Hech narsa", "Faqat ism-familiya", "Dars jadvali"], 0],
    ["Tutunli yo‘lakdan qanday o‘tiladi?", ["Engashib, og‘iz-burunni ho‘l mato bilan to‘sib", "Yugurib, tik turib", "Ko‘zni yumib", "Lift orqali"], 0],
    ["Dars tugagach elektr jihozlari bilan nima qilinadi?", ["O‘chiriladi", "Yoqiq qoldiriladi", "Zaryadga qo‘yiladi", "Faqat chiroq o‘chiriladi"], 0],
    ["Chordoq va yerto‘lada nima bo‘lmasligi kerak?", ["Keraksiz yonuvchi narsalar", "Elektr hisoblagich", "Shamollatish", "Yorug‘lik"], 0],
    ["Ichki tekshirish tizimining asosiy g‘oyasi nima?", ["Yong‘inni o‘chirishdan ko‘ra uning oldini olish arzon va xavfsiz", "Faqat jarimadan qochish", "Hujjat ko‘paytirish", "Tashqi tekshiruvni kutish"], 0],
    ["Har bir bino, ustaxona va laboratoriyaga mas’ul qanday biriktiriladi?", ["Direktor buyrug‘i bilan", "Og‘zaki kelishuv bilan", "O‘quvchilar ovozi bilan", "Biriktirilmaydi"], 0]
  ];

  /* ---------- Bo'limlar ---------- */
  var TABS = [["qoida", "🔥 Asosiy"], ["vaziyat", "🖼 Vaziyatlar"], ["jihoz", "🧯 Jihozlar"], ["oila", "👨‍👩‍👧 Bola va oila"], ["murojaat", "📞 Kimga murojaat"], ["tekshir", "📋 Ichki tekshiruv"], ["jurnal", "📒 Jurnal"], ["test", "✅ Test"], ["ai", "✨ Gemini yordamchi"]];
  var cur = (location.hash || "").replace("#", "");
  if (!TABS.some(function (t) { return t[0] === cur; })) cur = "qoida";

  root.innerHTML = '<div class="yx-tabs" role="tablist">' + TABS.map(function (t) {
    return '<button role="tab" data-t="' + t[0] + '">' + t[1] + "</button>";
  }).join("") + '</div><div id="yx-v"></div>';
  var V = document.getElementById("yx-v");
  root.querySelector(".yx-tabs").addEventListener("click", function (ev) {
    var b = ev.target.closest("button[data-t]"); if (!b) return;
    cur = b.getAttribute("data-t"); history.replaceState(null, "", "#" + cur); show();
  });
  function show() {
    [].forEach.call(root.querySelectorAll(".yx-tabs button"), function (b) { b.setAttribute("aria-selected", b.getAttribute("data-t") === cur ? "true" : "false"); });
    var a = root.querySelector('.yx-tabs button[aria-selected="true"]'); if (a && a.scrollIntoView) a.scrollIntoView({ block: "nearest", inline: "nearest" });
    ({ qoida: qoida, vaziyat: vaziyat, jihoz: jihoz, oila: oila, murojaat: murojaat, tekshir: tekshir, jurnal: jurnal, test: test, ai: aiView })[cur]();
  }

  /* ---------- 1. Qoidalar ---------- */
  function qoida() {
    V.innerHTML =
      '<div class="yx-alarm"><b>Yong‘in chiqsa:</b> <a href="tel:101">101</a> yoki <a href="tel:112">112</a> ga qo‘ng‘iroq qiling. Manzilni, nima yonayotganini va odam bor-yo‘qligini ayting.</div>' +
      '<h2 class="yx-h">Yong‘in chiqsa: harakat tartibi</h2><ol class="yx-steps">' +
      [["Signal bering", "Yong‘in signal tugmasini bosing, 101 (yoki 112) ga qo‘ng‘iroq qiling: manzil, nima yonayotgani, odamlar bormi."],
       ["Odamlarni olib chiqing", "Evakuatsiya rejasi bo‘yicha chiqaring, liftdan foydalanmang. Guruh rahbari o‘quvchilarni ro‘yxat bo‘yicha sanaydi."],
       ["Elektrni o‘chiring", "Xona yoki qavat elektr ta’minotini uzing."],
       ["Kichik yong‘inni o‘chiring", "O‘t o‘chirgich, yong‘in krani yoki qum bilan — faqat xavfsiz bo‘lsa va orqangizda chiqish yo‘li ochiq bo‘lsa."],
       ["Qutqaruvchilarni kutib oling", "Yong‘in joyi va binoda qolganlar haqida FVBga ayting."]]
        .map(function (s, i) { return '<li><div class="yx-im">' + IMG(["signal", "evak", "elektr", "ochirgich", "mashina"][i]) + "</div><b>" + s[0] + "</b><span>" + s[1] + "</span></li>"; }).join("") + "</ol>" +
      '<div class="yx-g2"><div class="card"><h3>O‘t o‘chirgichdan foydalanish</h3><div class="yx-p4 sm">' + [["p1", "Plombani sug‘uring"], ["p2", "Asosiga qarating"], ["p3", "Dastagini bosing"], ["p4", "U yoq-bu yoqqa seping"]].map(function (x, i) { return "<figure>" + IMG(x[0]) + "<figcaption>" + (i + 1) + ". " + x[1] + "</figcaption></figure>"; }).join("") + '</div><p class="yx-warn">⚠ Kuchlanish ostidagi elektr jihozlarini suv bilan o‘chirmang!</p></div>' +
      '<div class="card"><h3>Tutun va olov ichida</h3><ul class="yx-ol"><li>Engashib yuring — pastda havo tozaroq</li><li>Og‘iz-burunni ho‘l mato bilan to‘sing</li><li>Eshikni ochishdan oldin qo‘l orqasi bilan tekshiring: issiq bo‘lsa ochmang</li><li>Kiyimga o‘t tushsa — yugurmang: yotib, dumalang</li><li>Yig‘ilish joyiga boring va o‘zingizni sanoqdan o‘tkazing</li></ul></div></div>' +
      '<h2 class="yx-h">Ichki tekshirish qanday ishlaydi?</h2><div class="yx-g5">' +
      [["Kim?", "Har bir bino, ustaxona va laboratoriyaga buyruq bilan mas’ul biriktiriladi"],
       ["Qachon?", "Har oyning birinchi haftasida; isitish mavsumida — har hafta"],
       ["Nimani?", "Nazorat varaqasidagi 10 band: elektr, o‘t o‘chirgich, chiqish yo‘llari va boshqalar"],
       ["Natija qayerga?", "Elektron jurnalga; har bir kamchilikka mas’ul va muddat qo‘yiladi"],
       ["Kim nazorat qiladi?", "Direktor o‘rinbosari har oy, direktor har chorakda ko‘rib chiqadi"]]
        .map(function (s, i) { return '<div class="yx-k"><i>' + (i + 1) + "</i><b>" + s[0] + "</b><span>" + s[1] + "</span></div>"; }).join("") +
      '</div><p class="yx-idea">Asosiy g‘oya: yong‘inni o‘chirishdan ko‘ra, uning oldini olish arzon va xavfsiz.</p>' +
      '<h2 class="yx-h">PDCA sikli</h2><div class="yx-g4">' +
      [["Reja", "Tekshiruv jadvali va nazorat varaqasini tuzish"], ["Bajar", "Xonalarni belgilangan kunda tekshirish"], ["Tekshir", "Topilgan kamchiliklarni tahlil qilish"], ["Tuzat", "Kamchilikni muddatida bartaraf etish"]]
        .map(function (s) { return '<div class="card"><b>' + s[0] + "</b><p>" + s[1] + "</p></div>"; }).join("") + "</div>" +
      '<h2 class="yx-h">Ta’lim muassasalaridagi yong‘inlar va saboqlar</h2><div class="tbl-w"><table class="yx-t"><thead><tr><th>Sana va joy</th><th>Hodisa</th><th>Biz uchun saboq</th></tr></thead><tbody>' +
      [["17.07.2026 — Jizzax vil., G‘allaorol tumani, 42-maktab", "Yong‘in qisqa vaqtda o‘chirilib, 450 kv.m maydon saqlab qolingan. Jabrlanganlar yo‘q.", "Tez xabar berish va o‘chirish vositalarining sozligi zararni keskin kamaytiradi."],
       ["14.09.2026 — Qarshi davlat texnika universiteti", "Yong‘in bino tomi qismida chiqqan.", "Tom, chordoq va elektr tarmoqlari nazorat varaqasiga albatta kiritiladi."],
       ["18.10.2026 — Namangan davlat pedagogika instituti", "Soat 05:10 da faollar zalida yong‘in chiqqan, yarim soatda bartaraf etilgan.", "Bino bo‘sh paytda ham signalizatsiya va navbatchilik ishlashi zarur."],
       ["30.09.2024 — Toshkent davlat agrar universiteti", "Yirik yong‘in; JK 259-moddasi 2-qismi bo‘yicha jinoyat ishi qo‘zg‘atilgan.", "Qoidalar buzilsa, rahbar va mas’ullar javob beradi — ichki nazorat hujjatlashtiriladi."]]
        .map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td><td>" + r[2] + "</td></tr>"; }).join("") + "</tbody></table></div>" +
      '<h2 class="yx-h">Me’yoriy-huquqiy asos</h2><ul class="yx-ol"><li>«Yong‘in xavfsizligi to‘g‘risida»gi Qonun, 30.09.2009, O‘RQ-226</li><li>VM «Yong‘in xavfsizligi qoidalarini tasdiqlash to‘g‘risida»gi qarori, 20.10.2020, 649-son (6-band — rahbar majburiyatlari; 395–407-bandlar — laboratoriya va o‘quv binolari)</li><li>VM «Davlat yong‘in nazorati to‘g‘risidagi nizom», 04.10.2013, 272-son (23.11.2023 dagi 615-son tahririda)</li><li>ShNQ 2.01.02-04 «Bino va inshootlarning yong‘in xavfsizligi»</li></ul>';
  }

  /* ---------- Vaziyatlar, jihozlar, bola-oila, murojaat (rasmlar: yongin-rasm.js) ---------- */
  var IMG = function (k) { return (window.YXR && window.YXR[k]) || ""; };
  var VAZ = [
    ["signal", "Yong‘inni sezdingiz", ["Signal tugmasini bosing", "101 yoki 112 ga qo‘ng‘iroq qiling: manzil, nima yonayapti, ichkarida odam bormi", "Atrofdagilarga baland ovozda «Yong‘in!» deb ayting"], ["«O‘zim o‘chiraman» deb xabar berishni kechiktirmang", "Vahima qilmang, baqirib yugurmang", "Qutqaruvchi so‘ramaguncha go‘shakni qo‘ymang"]],
    ["evak", "Binodan chiqish (evakuatsiya)", ["Evakuatsiya rejasidagi yo‘l bilan, zinadan chiqing", "O‘qituvchi guruhini sanab olib chiqadi", "Kichiklar va nogironligi bor odamlarga yordam bering"], ["Liftga minmang — tok o‘chsa, ichida qolasiz", "Narsa yig‘ish uchun orqaga qaytmang", "Itarishmang, zinada yugurmang"]],
    ["elektr", "Elektr bilan bog‘liq yong‘in", ["Elektr shitidan xona yoki qavatni uzing", "O‘chirish uchun kukunli (OP) yoki karbonatli (OU) o‘t o‘chirgich oling"], ["Tok ostidagi jihozga suv sepmang", "Uchqun chiqayotgan simga qo‘l tekkizmang"]],
    ["ochirgich", "Kichik yong‘inni o‘chirish", ["Chiqish yo‘li orqangizda qolsin", "2–3 metr naridan, olov ASOSIGA seping", "O‘chgach ham kuzating — qayta yonishi mumkin"], ["Olov tepasiga sepmang", "Olov katta bo‘lsa yoki tutun ko‘p bo‘lsa urinmang — chiqib keting", "Ishlatilgan o‘t o‘chirgichni joyiga indamay qo‘ymang — mas’ulga ayting"]],
    ["tutun", "Yo‘lakda tutun", ["Engashib yoki emaklab yuring — pastda havo toza", "Og‘iz-burunni ho‘l mato bilan to‘sing", "Devor bo‘ylab chiqish tomon yuring"], ["Tik turib yugurmang", "Tutun to‘la xonaga kirmang", "Shkaf yoki parta ostiga yashirinmang — sizni topa olmaydi"]],
    ["eshik", "Yopiq eshik oldida", ["Eshik va dastani qo‘l orqasi bilan tekshiring", "Sovuq bo‘lsa, ehtiyot bo‘lib sekin oching"], ["Issiq eshikni ochmang — ortida olov bor", "Eshik ortidan tutun kelsa, darhol yoping"]],
    ["dumala", "Kiyimga o‘t tushsa", ["To‘xta — yot — yuzni qo‘l bilan yop — dumala", "Boshqa odamni kigiz yoki adyol bilan o‘rang"], ["Yugurmang — havo olovni kuchaytiradi", "Teriga yopishgan kiyimni yulib olmang"]],
    ["rozetka", "Rozetka va uzaytirgich", ["Bitta rozetkaga bitta kuchli jihoz", "Qizigan vilka yoki uchqun ko‘rsangiz — darhol uzing va xabar bering"], ["Uzaytirgichni uzaytirgichga ulamang", "Simni gilam yoki eshik ostidan o‘tkazmang", "Qo‘lbola isitgich ishlatmang, qarovsiz qoldirmang"]],
    ["lab", "Laboratoriyada", ["Yonuvchi suyuqlik — yopiq idishda, maxsus shkafda", "Ish oxirida hammasini joyiga qo‘ying"], ["Spirtovka yonida suyuqlik quymang", "Yonuvchi suyuqlikni lavaboga to‘kmang", "Yonib turgan spirtovkani qoldirib ketmang"]],
    ["payvand", "Payvand va olovli ishlar", ["Faqat ruxsatnoma bilan ishlang", "Atrofdagi yonuvchi narsalarni olib qo‘ying", "Yoningizda o‘t o‘chirgich bo‘lsin, ishdan keyin joyni tekshiring"], ["Ruxsatsiz payvand qilmang", "Gaz ballonlarini olov yonida qoldirmang", "Moyli qo‘l bilan kislorod ballonini ushlamang"]],
    ["qolib", "Xonada qolib ketsangiz", ["Eshikni yoping, tagiga ho‘l mato qo‘ying", "101 ga qayerdaligingizni ayting", "Derazadan mato silkitib belgi bering"], ["Yuqori qavatdan sakramang", "Yashirinmang — qutqaruvchilar topishi kerak"]],
    ["yigilish", "Yig‘ilish joyida", ["Belgilangan joyga boring va o‘qituvchiga ko‘rining", "Kim yo‘qligini darhol ayting"], ["Binoga qaytmang", "Ruxsatsiz uyga ketmang — sizni ichkarida deb qidirishadi"]],
    ["mashina", "O‘t o‘chirish mashinasi kelganda", ["Darvozani oching, mashinani kutib oling", "Yong‘in joyi va qolgan odamlar haqida ayting"], ["Yo‘l va darvozani mashina bilan to‘smang", "Tomosha uchun to‘planmang, ishga xalaqit bermang"]]
  ];
  var JIH = [
    ["turlar", "O‘t o‘chirgich", "Boshlanayotgan kichik yong‘inni o‘chirish uchun.",
      ["Plombani sug‘uring", "Shlangni olov asosiga qarating", "Dastagini bosing", "U yoq-bu yoqqa seping"],
      ["Suvli yoki ko‘pikli o‘t o‘chirgichni elektrga ishlatmang", "Karbonatli (OU) o‘t o‘chirgich shoxini yalang qo‘l bilan ushlamang — sovuqdan kuydiradi", "Eshik tirgovichi yoki o‘yinchoq qilmang"],
      "Bosim ko‘rsatkichi yashilda, plomba butun, muddati o‘tmagan, ko‘rinadigan joyda"],
    ["kran", "Yong‘in krani (PK)", "Bino ichidagi suv tarmog‘i — kattaroq yong‘inni o‘chirish uchun.",
      ["Shkafni oching", "Shlangni burmasdan yoying", "Stvolni olovga qarating", "Ventilni oching — 2 kishi bilan ishlang"],
      ["Tok bor joyda ishlatmang", "Shlangni pol yuvish yoki gul sug‘orishga olmang", "Shkafni qulflamang va to‘smang"],
      "Shlang butun, stvol joyida, shkaf ochiladi"],
    ["gidrant", "Gidrant (PG)", "Ko‘chadagi suv nuqtasi — o‘t o‘chirish mashinasi uchun.",
      ["Uni faqat FVV xodimlari ochadi", "Joyini «PG» belgisi ko‘rsatadi"],
      ["Oldiga mashina qo‘ymang", "Qor, axlat yoki qurilish materiali bilan to‘smang", "Undan xo‘jalik uchun suv olmang"],
      "Yo‘l ochiq, belgi ko‘rinib turadi"],
    ["shit", "Yong‘in shiti va qum", "Chelak, bolta, belkurak, ilmoq va qum — kichik olovni ko‘mish uchun.",
      ["Yerdagi yoki to‘kilgan suyuqlikdagi olovni qum bilan ko‘ming", "Asboblarni darhol olib, keyin joyiga qaytaring"],
      ["Asboblarni xo‘jalik ishlariga olmang", "Qum yashigiga axlat tashlamang"],
      "Hamma asbob joyida, qum quruq"],
    ["kigiz", "Yong‘in kigizi (yopinchiq)", "Idishdagi yog‘ yoki kiyimdagi kichik olovni bo‘g‘ish uchun.",
      ["Lentalarni tortib oling", "Qo‘lingizni kigiz bilan himoyalab, olovni yoping", "Gaz yoki tokni o‘chiring, sovuguncha olmang"],
      ["Yonayotgan yog‘ga suv sepmang — portlab sachraydi", "Ishlatilgan kigizni qayta ilmang"],
      "Oshxona va laboratoriyada, qo‘l yetadigan joyda"],
    ["datchik", "Datchik va signal tugmasi", "Tutunni sezib, hammani ogohlantiradi.",
      ["Yong‘in ko‘rsangiz, signal tugmasini bosing", "Datchik oyiga bir marta sinab ko‘riladi"],
      ["Datchikni yopmang, bo‘yamang, olib qo‘ymang", "Hazil uchun tugmani bosmang — bu yolg‘on chaqiruv"],
      "Chirog‘i yonadi, sinovda ovoz chiqadi"],
    ["evak", "Evakuatsiya rejasi va «Chiqish» belgilari", "Qayerdan chiqishni ko‘rsatadi.",
      ["Har qavatdagi rejani bir marta o‘qib chiqing", "Yashil belgilar bo‘yicha yuring"],
      ["Belgini yopmang, olib tashlamang", "Zaxira chiqishni qulflamang, narsa bilan to‘smang"],
      "Reja ko‘rinadigan joyda, belgilar yonadi"],
    ["kuyish", "Birinchi yordam qutisi", "Kuyish va jarohatda birinchi yordam uchun.",
      ["Kuygan joyni 15–20 daqiqa sovuq suvda tuting", "Toza mato bilan yoping, og‘ir bo‘lsa — 103"],
      ["Moy, yog‘ yoki tish pastasi surmang", "Pufakchalarni yormang, muz qo‘ymang"],
      "Har bir ustaxona va laboratoriyada, dorilar muddati o‘tmagan"]
  ];
  var OILA = [
    ["gugurt", "Bolalar va olov", ["Gugurt va zajigalkani bola yetolmaydigan joyda saqlang", "Bolaga 101 va uy manzilini yodlating", "«Yong‘inda yashirinma — chiq va katta odamga ayt» deb o‘rgating"], ["Bolani plita yoki isitgich yonida qarovsiz qoldirmang", "Olov bilan o‘ynashga yo‘l qo‘ymang"]],
    ["uy", "Oila rejasi", ["Uydan ikki chiqish yo‘lini belgilang", "Tashqarida uchrashuv joyini kelishib oling", "Uyda tutun datchigi va kichik o‘t o‘chirgich bo‘lsin"], ["Kechasi isitgich va jihozlarni yoqiq qoldirmang", "Yong‘in paytida uy hayvoni yoki narsa uchun qaytmang"]],
    ["gaz", "Gaz hidi kelsa", ["Gaz kranini yoping", "Deraza va eshiklarni oching", "Tashqariga chiqib, 104 ga qo‘ng‘iroq qiling"], ["Chiroq yoki jihozni yoqmang, o‘chirmang", "Gugurt chaqmang", "Uy ichidan telefon qilmang"]],
    ["kuyish", "Kuyganda", ["15–20 daqiqa sovuq oqar suv", "Toza, nam mato bilan yoping", "Bola yoki og‘ir kuyish — darhol 103"], ["Moy, yog‘, tish pastasi surmang", "Pufakchalarni yormang"]]
  ];
  function ro(a, cls) { return '<ul class="' + cls + '">' + a.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>"; }
  function vzCard(v) {
    return '<article class="card yx-vc"><div class="yx-im">' + IMG(v[0]) + '</div><h3>' + v[1] + '</h3><div class="yx-ql"><b class="yx-ok">✅ Nima qilish kerak</b>' + ro(v[2], "yx-ha") +
      '<b class="yx-no">⛔ Nima qilmaslik kerak</b>' + ro(v[3], "yx-yoq") + "</div></article>";
  }
  function vaziyat() {
    V.innerHTML = '<p class="yx-lead">Har bir holat uchun: nima qilish va nima qilmaslik kerak. Rasmni o‘quvchilarga ko‘rsatib tushuntiring.</p><div class="yx-vz">' + VAZ.map(vzCard).join("") + "</div>";
  }
  function jihoz() {
    V.innerHTML = '<p class="yx-lead">Texnikumdagi yong‘inga qarshi jihozlar: nima uchun kerak, qanday ishlatiladi, nima qilish mumkin emas va qanday tekshiriladi.</p>' +
      '<div class="card yx-pass"><h3>O‘t o‘chirgichdan foydalanish — 4 qadam</h3><div class="yx-p4">' +
      [["p1", "1. Plombani sug‘uring"], ["p2", "2. Olov asosiga qarating"], ["p3", "3. Dastagini bosing"], ["p4", "4. U yoq-bu yoqqa seping"]]
        .map(function (s) { return "<figure>" + IMG(s[0]) + "<figcaption>" + s[1] + "</figcaption></figure>"; }).join("") + "</div></div>" +
      '<div class="yx-vz">' + JIH.map(function (j) {
        return '<article class="card yx-vc"><div class="yx-im">' + IMG(j[0]) + "</div><h3>" + j[1] + '</h3><p class="yx-nima">' + j[2] + '</p><div class="yx-ql"><b class="yx-ok">🛠 Qanday ishlatiladi</b>' + ro(j[3], "yx-ha yx-num") +
          '<b class="yx-no">⛔ Mumkin emas</b>' + ro(j[4], "yx-yoq") + '<p class="yx-tk"><b>🔎 Tekshirish:</b> ' + j[5] + "</p></div></article>";
      }).join("") + "</div>";
    numerate();
  }
  function numerate() { [].forEach.call(V.querySelectorAll(".yx-num"), function (u) { u.outerHTML = "<ol class=\"yx-ha\">" + u.innerHTML + "</ol>"; }); }
  function oila() {
    V.innerHTML = '<p class="yx-lead">Bu qism o‘quvchilar va ularning oilasi uchun: uyda ham xuddi shunday qoidalar.</p><div class="yx-vz">' + OILA.map(vzCard).join("") + "</div>" +
      '<div class="card yx-pass"><h3>Uyda har oy 5 daqiqa tekshiring</h3><ul class="yx-ha"><li>Tutun datchigi ovoz beradimi?</li><li>Rozetkalar qizimayaptimi, simlar butunmi?</li><li>Gaz kranlari yopiqmi, hid yo‘qmi?</li><li>Chiqish yo‘lida narsa to‘siq emasmi?</li><li>Oila a’zolari 101 va uchrashuv joyini biladimi?</li></ul></div>';
  }
  function murojaat() {
    var T = [["101", "Yong‘in xavfsizligi xizmati", "Yong‘in, tutun, odam qolib ketsa", "#d63a2c"], ["112", "Yagona favqulodda xizmat", "Qaysi raqamga qilishni bilmasangiz", "#2f6fb5"], ["103", "Tez tibbiy yordam", "Kuyish, zaharlanish, jarohat", "#2e9e5b"], ["104", "Gaz xizmati", "Gaz hidi, gaz quvuri shikasti", "#f39c12"], ["102", "Ichki ishlar (politsiya)", "Qasddan o‘t qo‘yish, tartibbuzarlik", "#34495e"]];
    V.innerHTML = '<p class="yx-lead">Favqulodda raqamlarga qo‘ng‘iroq bepul, mobil telefondan ham ishlaydi.</p><div class="yx-tels">' +
      T.map(function (t) { return '<a class="card yx-tel" href="tel:' + t[0] + '">' + IMG("tel")(t[0], t[3]) + "<div><b>" + t[1] + "</b><span>" + t[2] + "</span></div></a>"; }).join("") + "</div>" +
      '<div class="yx-g2"><div class="card"><h3>Telefonda nima deyiladi?</h3><ol class="yx-ha"><li>Manzil: tuman, ko‘cha, bino, qavat</li><li>Nima yonayapti, tutun ko‘pmi</li><li>Ichkarida odam qolganmi</li><li>Ismingiz va telefon raqamingiz</li></ol><p class="yx-warn">Go‘shakni birinchi bo‘lib qo‘ymang — savollarga javob bering.</p></div>' +
      '<div class="card"><h3>Texnikum ichida kimga aytiladi?</h3><ol class="yx-ha"><li>Yaqindagi o‘qituvchi yoki usta</li><li>Navbatchi va qo‘riqchi</li><li>Bino yoki xona mas’uli (buyruq bilan biriktirilgan)</li><li>Direktorning xo‘jalik ishlari bo‘yicha o‘rinbosari</li><li>Direktor — u tuman FVB bilan bog‘lanadi</li></ol><p class="small muted">Kamchilik ko‘rsangiz (singan rozetka, bo‘sh o‘t o‘chirgich, to‘silgan chiqish) — mas’ulga ayting yoki «Ichki tekshiruv» bo‘limida yozib qo‘ying.</p></div></div>';
  }

  /* ---------- 2. Ichki tekshiruv (nazorat varaqasi) ---------- */
  function bugun() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function qoshKun(s, n) { var d = new Date(s + "T00:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  function tekshir() {
    var oxirgi = LS.get("yx_mas", {});
    V.innerHTML =
      '<div class="note">Oylik nazorat varaqasi (namuna, 10 band). To‘ldiring va «Jurnalga yozish»ni bosing — natija shu qurilmadagi elektron jurnalga tushadi, uni chop etish yoki Excel (CSV) qilib yuklab olish mumkin. «Yo‘q» belgilangan har bir bandga mas’ul va tuzatish muddati qo‘yiladi.</div>' +
      '<form id="yx-f" class="card yx-form"><div class="yx-row">' +
      '<label>Sana<input type="date" name="sana" value="' + bugun() + '" required></label>' +
      '<label>Bino / xona<input name="xona" list="yx-xl" placeholder="Masalan: Ustaxona" value="' + esc(oxirgi.xona || "") + '" required><datalist id="yx-xl">' + XONALAR.map(function (x) { return '<option value="' + esc(x) + '">'; }).join("") + "</datalist></label>" +
      '<label>Tekshiruvchi (mas’ul)<input name="masul" placeholder="F.I.Sh." value="' + esc(oxirgi.masul || "") + '" required></label></div>' +
      '<div class="tbl-w"><table class="yx-t yx-chk"><thead><tr><th>№</th><th>Nimani tekshiramiz</th><th>Ha</th><th>Yo‘q</th><th>Izoh / kim tuzatadi</th></tr></thead><tbody>' +
      BANDLAR.map(function (b, i) {
        return "<tr><td>" + (i + 1) + '</td><td><span class="yx-ic">' + ((window.YXR && YXR.ic && YXR.ic[i]) || "") + "</span>" + b + '</td><td><input type="radio" name="b' + i + '" value="1" aria-label="Ha"></td><td><input type="radio" name="b' + i + '" value="0" aria-label="Yo‘q"></td><td><input name="i' + i + '" placeholder="—"></td></tr>';
      }).join("") + "</tbody></table></div>" +
      '<div class="yx-row"><label>Kamchilikni tuzatish muddati<input type="date" name="muddat" value="' + qoshKun(bugun(), 7) + '"></label><label class="yx-wide">Umumiy izoh<input name="izoh" placeholder="Ixtiyoriy"></label></div>' +
      '<div class="yx-btns"><button type="button" class="btn ghost sm" id="yx-hammasi">Hammasi «Ha»</button><button type="button" class="btn ghost sm" id="yx-gx">✨ Gemini xulosasi</button><button class="btn sm">Jurnalga yozish</button></div>' +
      '<div id="yx-gxo"></div></form>';
    var F = document.getElementById("yx-f");
    document.getElementById("yx-hammasi").onclick = function () { BANDLAR.forEach(function (_, i) { F.querySelector('input[name="b' + i + '"][value="1"]').checked = true; }); };
    document.getElementById("yx-gx").onclick = function () {
      var y = yigF(F, true); if (!y) return;
      var O = document.getElementById("yx-gxo");
      gemini("Ichki yong‘in xavfsizligi tekshiruvi natijasi:\n" + tavsif(y) + "\n\nQisqa xulosa yoz: 1) asosiy xavflar, 2) har bir «Yo‘q» band uchun aniq tuzatish choralari (kim, qanday, qancha muddatda), 3) VM 649-son qaroridagi tegishli talab (bilsang, umumiy shaklda). 120–200 so‘z, ro‘yxat ko‘rinishida.", O);
    };
    F.onsubmit = function (ev) {
      ev.preventDefault();
      var y = yigF(F, false); if (!y) return;
      var J = LS.get("yx_jurnal", []); J.unshift(y);
      if (!LS.set("yx_jurnal", J)) { alertQ("Brauzer xotirasiga yozib bo‘lmadi."); return; }
      LS.set("yx_mas", { xona: y.xona, masul: y.masul });
      cur = "jurnal"; history.replaceState(null, "", "#jurnal"); show();
    };
  }
  function alertQ(t) { var n = document.getElementById("yx-gxo") || V; n.innerHTML = '<p class="yx-warn">' + esc(t) + "</p>"; }
  function yigF(F, yumshoq) {
    var fd = new FormData(F), b = [], bosh = 0;
    for (var i = 0; i < BANDLAR.length; i++) { var v = fd.get("b" + i); if (v === null) bosh++; b.push({ h: v === null ? null : v === "1", i: (fd.get("i" + i) || "").trim() }); }
    if (!yumshoq && (!fd.get("xona") || !fd.get("masul"))) { alertQ("Bino/xona va tekshiruvchini yozing."); return null; }
    if (!yumshoq && bosh) { alertQ(bosh + " ta band belgilanmagan — har biriga «Ha» yoki «Yo‘q» qo‘ying."); return null; }
    return { id: Date.now(), sana: fd.get("sana"), xona: (fd.get("xona") || "").trim(), masul: (fd.get("masul") || "").trim(), b: b, muddat: fd.get("muddat") || "", izoh: (fd.get("izoh") || "").trim(), tuz: {} };
  }
  function tavsif(y) {
    return "Sana: " + y.sana + "; joy: " + (y.xona || "—") + "\n" + y.b.map(function (x, i) {
      return (i + 1) + ". " + BANDLAR[i] + " — " + (x.h === null ? "tekshirilmagan" : x.h ? "Ha" : "YO‘Q") + (x.i ? " (" + x.i + ")" : "");
    }).join("\n") + (y.izoh ? "\nIzoh: " + y.izoh : "");
  }

  /* ---------- 3. Jurnal ---------- */
  function jurnal() {
    var J = LS.get("yx_jurnal", []);
    var kam = 0, ochiq = 0, kech = 0, b = bugun();
    J.forEach(function (y) { y.b.forEach(function (x, i) { if (x.h === false) { kam++; if (!y.tuz[i]) { ochiq++; if (y.muddat && y.muddat < b) kech++; } } }); });
    V.innerHTML =
      '<div class="yx-stat"><div><b>' + J.length + '</b><span>tekshiruv</span></div><div><b>' + kam + '</b><span>kamchilik topilgan</span></div><div><b>' + ochiq + '</b><span>hali tuzatilmagan</span></div><div class="' + (kech ? "yx-red" : "") + '"><b>' + kech + "</b><span>muddati o‘tgan</span></div></div>" +
      '<div class="yx-btns"><button class="btn sm" id="yx-pr">🖨 Chop etish</button><button class="btn ghost sm" id="yx-csv">⬇ Excel (CSV)</button><button class="btn ghost sm" id="yx-gj">✨ Gemini: oylik tahlil</button><button class="btn ghost sm" id="yx-yangi">+ Yangi tekshiruv</button></div><div id="yx-gxo"></div>' +
      (J.length ? '<div class="tbl-w"><table class="yx-t yx-j"><thead><tr><th>Sana</th><th>Bino / xona</th><th>Tekshiruvchi</th><th>Natija</th><th>Kamchiliklar</th><th>Muddat</th><th></th></tr></thead><tbody>' +
        J.map(function (y, k) {
          var yoq = []; y.b.forEach(function (x, i) { if (x.h === false) yoq.push(i); });
          var hammasi = yoq.every(function (i) { return y.tuz[i]; });
          return "<tr><td>" + esc(y.sana) + "</td><td>" + esc(y.xona) + "</td><td>" + esc(y.masul) + "</td><td>" + (10 - yoq.length) + "/10</td><td>" +
            (yoq.length ? yoq.map(function (i) {
              return '<label class="yx-kam' + (y.tuz[i] ? " ok" : "") + '"><input type="checkbox" data-k="' + k + '" data-i="' + i + '"' + (y.tuz[i] ? " checked" : "") + "> " + (i + 1) + ". " + esc(BANDLAR[i]) + (y.b[i].i ? " — <i>" + esc(y.b[i].i) + "</i>" : "") + (y.tuz[i] ? ' <small>(tuzatildi ' + esc(y.tuz[i]) + ")</small>" : "") + "</label>";
            }).join("") : '<span class="yx-okt">Kamchilik yo‘q</span>') + (y.izoh ? '<div class="small muted">' + esc(y.izoh) + "</div>" : "") +
            "</td><td" + (!hammasi && y.muddat && y.muddat < b ? ' class="yx-red"' : "") + ">" + (yoq.length ? esc(y.muddat) : "—") + '</td><td><button class="yx-del" data-del="' + k + '" aria-label="O‘chirish">✕</button></td></tr>';
        }).join("") + "</tbody></table></div><p class=\"small muted\">Kamchilik tuzatilgach, uning yonidagi katakchani belgilang. Jurnal shu brauzerda saqlanadi — muntazam CSV qilib yuklab oling.</p>"
        : '<div class="note">Jurnal hozircha bo‘sh. «Ichki tekshiruv» bo‘limida nazorat varaqasini to‘ldiring.</div>');
    document.getElementById("yx-yangi").onclick = function () { cur = "tekshir"; history.replaceState(null, "", "#tekshir"); show(); };
    document.getElementById("yx-pr").onclick = function () { window.print(); };
    document.getElementById("yx-csv").onclick = function () { csv(J); };
    document.getElementById("yx-gj").onclick = function () {
      if (!J.length) { alertQ("Avval kamida bitta tekshiruvni jurnalga yozing."); return; }
      gemini("Texnikumdagi ichki yong‘in xavfsizligi tekshiruvlari jurnali (bugun " + b + "):\n\n" + J.slice(0, 30).map(function (y) {
        return tavsif(y) + "\nTuzatish muddati: " + (y.muddat || "—") + "; tuzatilganlar: " + (Object.keys(y.tuz).map(function (i) { return +i + 1; }).join(", ") || "yo‘q");
      }).join("\n---\n") + "\n\nDirektor uchun qisqa oylik tahlil yoz: eng ko‘p takrorlanayotgan kamchiliklar, muddati o‘tganlar, xavfli joylar va keyingi oy uchun 3–5 ta aniq chora. 150–250 so‘z.", document.getElementById("yx-gxo"));
    };
    V.onchange = function (ev) {
      var c = ev.target; if (!c.matches || !c.matches("input[data-k]")) return;
      var J2 = LS.get("yx_jurnal", []), y = J2[+c.getAttribute("data-k")]; if (!y) return;
      if (c.checked) y.tuz[c.getAttribute("data-i")] = bugun(); else delete y.tuz[c.getAttribute("data-i")];
      LS.set("yx_jurnal", J2); jurnal();
    };
    V.onclick = function (ev) {
      var d = ev.target.closest && ev.target.closest("[data-del]"); if (!d) return;
      if (!confirm("Bu tekshiruv yozuvi jurnaldan o‘chirilsinmi?")) return;
      var J2 = LS.get("yx_jurnal", []); J2.splice(+d.getAttribute("data-del"), 1); LS.set("yx_jurnal", J2); jurnal();
    };
  }
  function csv(J) {
    var q = function (s) { return '"' + String(s == null ? "" : s).replace(/"/g, '""') + '"'; };
    var rows = [["Sana", "Bino/xona", "Tekshiruvchi"].concat(BANDLAR.map(function (_, i) { return "Band " + (i + 1); })).concat(["Kamchiliklar", "Muddat", "Tuzatilgan bandlar", "Izoh"])];
    J.forEach(function (y) {
      rows.push([y.sana, y.xona, y.masul].concat(y.b.map(function (x) { return x.h === null ? "" : x.h ? "Ha" : "Yo‘q"; }))
        .concat([y.b.map(function (x, i) { return x.h === false ? (i + 1) + (x.i ? " (" + x.i + ")" : "") : null; }).filter(Boolean).join("; "), y.muddat, Object.keys(y.tuz).map(function (i) { return +i + 1; }).join(", "), y.izoh]));
    });
    var blob = new Blob(["\ufeff" + rows.map(function (r) { return r.map(q).join(";"); }).join("\r\n")], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "yongin-ichki-tekshiruv-jurnali-" + bugun() + ".csv"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  /* ---------- 4. Test ---------- */
  var T = null;
  function aralash(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function test() {
    if (!T) {
      V.innerHTML = '<div class="card yx-tst"><h3>Yong‘in xavfsizligi bo‘yicha test</h3><p>' + TEST.length + ' ta savoldan tasodifiy tanlanadi. Xodimlar va o‘quvchilar uchun yo‘riqnomadan keyin bilimni tekshirish.</p><label>Ism-familiya (ixtiyoriy) <input id="yx-ism" placeholder="Masalan: Aliyev Vali"></label><div class="yx-btns"><button class="btn sm" data-n="10">10 ta savol</button><button class="btn ghost sm" data-n="' + TEST.length + '">Hammasi (' + TEST.length + ")</button></div></div>";
      V.querySelector(".yx-btns").onclick = function (ev) {
        var b = ev.target.closest("[data-n]"); if (!b) return;
        T = { ism: document.getElementById("yx-ism").value.trim(), q: aralash(TEST).slice(0, +b.getAttribute("data-n")).map(function (s) {
          var v = aralash(s[1].map(function (t, i) { return { t: t, ok: i === s[2] }; })); return { s: s[0], v: v };
        }), i: 0, ball: 0, javob: null };
        test();
      };
      return;
    }
    if (T.i >= T.q.length) {
      var foiz = Math.round(T.ball * 100 / T.q.length);
      V.innerHTML = '<div class="card yx-tst"><h3>' + (T.ism ? esc(T.ism) + ", natija" : "Natija") + '</h3><p class="yx-big ' + (foiz >= 80 ? "yx-okt" : "yx-red") + '">' + T.ball + " / " + T.q.length + " (" + foiz + "%)</p><p>" + (foiz >= 80 ? "Yaxshi! Yo‘riqnoma o‘zlashtirilgan." : "Qoidalarni qayta o‘qib, testni yana bir bor ishlang.") + '</p><div class="yx-btns"><button class="btn sm" id="yx-qayta">Qayta boshlash</button><a class="btn ghost sm" href="#qoida" id="yx-q2">Qoidalarni o‘qish</a></div></div>';
      document.getElementById("yx-qayta").onclick = function () { T = null; test(); };
      document.getElementById("yx-q2").onclick = function (ev) { ev.preventDefault(); T = null; cur = "qoida"; history.replaceState(null, "", "#qoida"); show(); };
      return;
    }
    var q = T.q[T.i];
    V.innerHTML = '<div class="card yx-tst"><div class="small muted">' + (T.i + 1) + " / " + T.q.length + " · to‘g‘ri: " + T.ball + '</div><div class="prog" style="margin:8px 0 14px"><i style="width:' + (T.i * 100 / T.q.length) + '%"></i></div><h3>' + esc(q.s) + '</h3><div class="yx-var">' +
      q.v.map(function (v, k) { return '<button data-k="' + k + '">' + esc(v.t) + "</button>"; }).join("") + '</div><div class="yx-btns" id="yx-keyin"></div></div>';
    V.querySelector(".yx-var").onclick = function (ev) {
      var b = ev.target.closest("[data-k]"); if (!b || T.javob !== null) return;
      T.javob = +b.getAttribute("data-k");
      var ok = q.v[T.javob].ok; if (ok) T.ball++;
      [].forEach.call(V.querySelectorAll(".yx-var button"), function (x, k) { x.disabled = true; if (q.v[k].ok) x.className = "ok"; else if (k === T.javob) x.className = "no"; });
      var n = document.getElementById("yx-keyin");
      n.innerHTML = '<button class="btn sm">' + (T.i + 1 < T.q.length ? "Keyingi savol →" : "Natijani ko‘rish") + "</button>";
      n.firstChild.onclick = function () { T.i++; T.javob = null; test(); };
    };
  }

  /* ---------- 5. Gemini yordamchi ---------- */
  var SYS = "Sen Toshkent tuman 1-son texnikumi saytidagi «Yong‘in xavfsizligi» yordamchisisan (Google Gemini). Faqat o‘zbek tilida (lotin yozuvida), aniq, qisqa va amaliy javob ber. " +
    "Mavzu: ta’lim muassasasida yong‘in xavfsizligi, ichki tekshiruv tizimi, evakuatsiya, o‘t o‘chirgichlar, elektr xavfsizligi, ustaxona va laboratoriya talablari, yo‘riqnoma va mashqlar. " +
    "Tayanch hujjatlar: «Yong‘in xavfsizligi to‘g‘risida»gi Qonun (O‘RQ-226, 30.09.2009), VM 649-son qarori (20.10.2020, Yong‘in xavfsizligi qoidalari), VM 272-son qarori (Davlat yong‘in nazorati nizomi), ShNQ 2.01.02-04. " +
    "Aniq band raqamini bilmasang, o‘ylab topma — «qoidalarning tegishli bandiga qarang» de. Favqulodda holatda doim 101 yoki 112 ga qo‘ng‘iroq qilishni eslat. Mavzudan tashqari savolga muloyim rad javob ber.";
  var CHAT = [];
  function aiView() {
    V.innerHTML = '<div class="card yx-ai"><div class="yx-aih"><span class="yx-gem">✨</span><div><b>Gemini yordamchi</b><div class="small muted">Yong‘in xavfsizligi bo‘yicha savol bering: qoidalar, tekshiruv, buyruq, yo‘riqnoma, evakuatsiya mashqi.</div></div></div>' +
      '<div id="yx-log" class="yx-log"></div><div class="chips yx-tez">' +
      ["Yong‘in xavfsizligi bo‘yicha mas’ul tayinlash haqida buyruq loyihasini yoz", "Evakuatsiya mashqi stsenariysini tuz", "O‘quvchilar uchun 10 daqiqalik yo‘riqnoma matni", "Ustaxonada payvand ishlari uchun qanday talablar bor?", "O‘t o‘chirgich turlari va qaysi yong‘inga qaysi biri?"]
        .map(function (t) { return '<button class="chip" type="button">' + t + "</button>"; }).join("") +
      '</div><form id="yx-af" class="yx-af"><textarea id="yx-aq" rows="2" placeholder="Savolingizni yozing…" required></textarea><button class="btn sm">Yuborish</button></form><p class="small muted">Javoblarni Google Gemini tayyorlaydi (Gemini band bo‘lsa — Kuvi serveri); rasmiy hujjat sifatida ishlatishdan oldin tekshiring.</p></div>';
    var L = document.getElementById("yx-log");
    CHAT.forEach(function (m) { qator(L, m.r, m.t); });
    V.querySelector(".yx-tez").onclick = function (ev) { var b = ev.target.closest("button"); if (b) { document.getElementById("yx-aq").value = b.textContent; so(); } };
    document.getElementById("yx-af").onsubmit = function (ev) { ev.preventDefault(); so(); };
    document.getElementById("yx-aq").onkeydown = function (ev) { if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); so(); } };
    function so() {
      var A = document.getElementById("yx-aq"), t = A.value.trim(); if (!t) return;
      A.value = ""; CHAT.push({ r: "u", t: t }); qator(L, "u", t);
      var tarix = CHAT.slice(-8).map(function (m) { return (m.r === "u" ? "Foydalanuvchi: " : "Yordamchi: ") + m.t; }).join("\n\n");
      var n = qator(L, "a", "…");
      gemini(tarix + "\n\nYordamchi:", n, function (javob) { CHAT.push({ r: "a", t: javob }); });
    }
  }
  function qator(L, r, t) {
    var d = document.createElement("div"); d.className = "yx-m " + r; d.innerHTML = r === "u" ? esc(t) : md(t); L.appendChild(d); L.scrollTop = L.scrollHeight; return d;
  }
  function md(t) {
    var s = esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/^#{1,4}\s*(.+)$/gm, "<b>$1</b>");
    var out = [], ul = false;
    s.split("\n").forEach(function (l) {
      var m = /^\s*(?:[-*•]|\d+[.)])\s+(.*)/.exec(l);
      if (m) { if (!ul) { out.push("<ul>"); ul = true; } out.push("<li>" + m[1] + "</li>"); }
      else { if (ul) { out.push("</ul>"); ul = false; } if (l.trim()) out.push("<p>" + l + "</p>"); }
    });
    if (ul) out.push("</ul>");
    return out.join("");
  }
  /* Gemini: avval Firebase AI Logic (t1Bulut.ai), u ishlamasa — Kuvi serveri (miya: gemini; serverda Gemini kaliti bo'lmasa boshqa model javob beradi). */
  var KUVI = "https://kuvi-ovoz.quvonchmash12.workers.dev/chat";
  function firebaseGemini(prompt) {
    if (!window.t1Bulut) return Promise.reject(new Error("modul yo'q"));
    return Promise.race([window.t1Bulut.ai(prompt, { sys: SYS }).then(function (t) { return { t: t, m: "Google Gemini" }; }),
      new Promise(function (_, rej) { setTimeout(function () { rej(new Error("vaqt tugadi")); }, 25000); })]);
  }
  function serverAI(prompt) {
    return fetch(KUVI, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: [{ role: "system", content: SYS }, { role: "user", content: prompt.slice(-7800) }], miya: "gemini", stream: false, max: 1800, effort: "low" }) })
      .then(function (r) { if (!r.ok) throw new Error("server " + r.status); return r.json(); })
      .then(function (j) {
        var t = String(j.text || "").replace(/<think>[\s\S]*?<\/think>/g, "").trim(); if (!t) throw new Error("bo'sh javob");
        var m = String(j.model || ""); return { t: t, m: /gemini/i.test(m) ? "Google Gemini" : "Kuvi serveri" + (m ? " · " + m.split("/").pop() : "") };
      });
  }
  function gemini(prompt, node, done) {
    node.innerHTML = '<p class="yx-wait">✨ Gemini o‘ylayapti…</p>';
    firebaseGemini(prompt)["catch"](function () { return serverAI(prompt); }).then(function (r) {
      node.innerHTML = '<div class="yx-gout">' + md(r.t) + '<div class="yx-mdl">' + esc(r.m) + "</div></div>"; if (done) done(r.t);
      var L = document.getElementById("yx-log"); if (L) L.scrollTop = L.scrollHeight;
    })["catch"](function (e) {
      node.innerHTML = '<p class="yx-warn">AI javob bermadi (' + esc(e && e.message || e) + "). Internetni tekshirib, qayta urinib ko‘ring.</p>";
    });
  }

  show();
})();
