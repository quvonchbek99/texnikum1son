/*! Kuvonch Academy — fanlar ro'yxati (ka-fanlar-royxat.js)
 *  Bosh menyu qatoridagi har bir fan → fan.html?f=<kalit> bo'limi.
 *  fans  — ka-mavzular.js dagi umumiy fan kalitlari (viktorina mavzulari)
 *  bolim — ka-bolimlar.js MANIFEST kalitlari uchun RegExp (sinflar bo'yicha darslik §§ mavzulari)
 *  extra — fan bo'limidagi qo'shimcha sahifalar
 *  o     — shu fanga moslangan 5 ta o'yin nomi: [pufak, poyga, juft, minora, blits]
 *  ES5 — eski telefonlarda ham ishlaydi. */
(function () {
  "use strict";
  var L = [
    { k: "fizika", nom: "Fizika", i: "⚛️", c: "bl", fans: ["fizika"], bolim: /^fizika/, extra: [["fizika.html", "🧪 Fizika laboratoriyasi"], ["tarozi.html", "⚖️ Tarozi lab"], ["futbol.html", "⚽ Futbol fizikasi"]],
      o: ["⚛️ Atom pufaklari", "🚀 Raketa poygasi", "🔌 Zanjir juftliklari", "🗼 Energiya minorasi", "⚡ Chaqmoq blits"], v: ["🚀", "🛸"] },
    { k: "kimyo", nom: "Kimyo", i: "🧪", c: "rs", fans: ["kimyo"], bolim: /^kimyo/, extra: [],
      o: ["🫧 Kolba pufaklari", "🔥 Reaksiya poygasi", "⚗️ Element juftliklari", "🧪 Laboratoriya minorasi", "💥 Portlash blits"], v: ["🔥", "💨"] },
    { k: "biologiya", nom: "Biologiya", i: "🧬", c: "rs", fans: ["biologiya", "ekologiya"], bolim: /^(biologiya|tabiiy)/, extra: [],
      o: ["🦠 Hujayra pufaklari", "🐆 Gepard poygasi", "🌿 Tabiat juftliklari", "🌳 Hayot daraxti", "🐝 Ari blits"], v: ["🐆", "🐢"] },
    { k: "geografiya", nom: "Geografiya", i: "🌍", c: "bl", fans: ["geografiya"], bolim: /^geografiya/, extra: [["kamera-olchov.html", "📏 Kamera bilan o'lchash"]],
      o: ["🎈 Havo sharlari", "🧭 Sayohat poygasi", "🗺️ Xarita juftliklari", "🏔️ Cho'qqiga chiqish", "🌋 Vulqon blits"], v: ["🚙", "🐫"] },
    { k: "tarix", nom: "Tarix", i: "📜", c: "gd", fans: ["tarix"], bolim: /^(tarix[a-z]$|jahon|uztarix|dinlar|ibrohim)/, extra: [["ibrohim-tarix.html", "🏛️ Ibrohim tarix"], ["gipertarix.html", "🔥 Gipertarix"], ["ibrohim.html", "📚 Tarix va Tarbiya"]],
      o: ["🏺 Xazina pufaklari", "🐎 Chopqir poygasi", "📜 Davr juftliklari", "🏰 Qal'a minorasi", "⏳ Vaqt mashinasi blits"], v: ["🐎", "🐪"] },
    { k: "ona", nom: "Ona tili", i: "📝", c: "pr", fans: ["ona"], bolim: /^(onatili|ozbek|alifbe|oqish)/, extra: [],
      o: ["🔤 Harf pufaklari", "✍️ Qalam poygasi", "🧩 So'z juftliklari", "📚 Kitob minorasi", "💬 So'z blits"], v: ["✏️", "🖍️"] },
    { k: "adabiyot", nom: "Adabiyot", i: "📖", c: "pr", fans: ["adabiyot"], bolim: /^adabiyot/, extra: [["ezop-oyin.html", "🦊 Ezop masallari"]],
      o: ["🪶 Pero pufaklari", "🐎 Doston poygasi", "📖 Asar juftliklari", "🏛️ Adiblar minorasi", "✨ Misra blits"], v: ["🐎", "🦄"] },
    { k: "informatika", nom: "Informatika", i: "💻", c: "bl", fans: ["informatika"], bolim: /^informatika/, extra: [["robototexnika.html", "🤖 Robototexnika"], ["dron.html", "🚁 Dronlar"]],
      o: ["💾 Bayt pufaklari", "🤖 Robot poygasi", "🔗 Kod juftliklari", "🖥️ Server minorasi", "⚡ Prosessor blits"], v: ["🤖", "🐌"] },
    { k: "huquq", nom: "Huquq", i: "⚖️", c: "gd", fans: ["huquq"], bolim: /^(huquq|umidahuquq)/, extra: [["umida-huquq.html", "⚖️ Umida huquq"]],
      o: ["🎈 Huquq pufaklari", "🏃 Adolat poygasi", "📑 Modda juftliklari", "🏛️ Sud minorasi", "⚖️ Tarozi blits"], v: ["🏃", "🚶"] },
    { k: "iqtisod", nom: "Iqtisodiyot", i: "💰", c: "gd", fans: ["iqtisod"], bolim: /^(iqtisod|tadbirkorlik)/, extra: [["dokon.html", "🛒 Do'kon"], ["bozor-oyin.html", "🧺 Bozor o'yini"], ["kommunal.html", "💡 Kommunal hisob"]],
      o: ["🪙 Tanga pufaklari", "📈 Birja poygasi", "💳 Bozor juftliklari", "🏦 Bank minorasi", "💰 Savdo blits"], v: ["🚚", "🛺"] },
    { k: "astronomiya", nom: "Astronomiya", i: "🔭", c: "pr", fans: ["astronomiya"], bolim: /^astronomiya/, extra: [["raketa.html", "🚀 Raketa"]],
      o: ["🪐 Sayyora pufaklari", "🚀 Kosmik poyga", "🌌 Yulduz juftliklari", "🛰️ Orbita minorasi", "☄️ Kometa blits"], v: ["🚀", "☄️"] },
    { k: "tarbiya", nom: "Tarbiya", i: "🤝", c: "rs", fans: ["tarbiya"], bolim: /^(tarbiya|sinftarbiya|odob|vatan)/, extra: [["ibrohim.html", "📚 Tarix va Tarbiya"]],
      o: ["🎈 Odob pufaklari", "🏃 Ezgulik poygasi", "🤝 Do'stlik juftliklari", "🌟 Fazilat minorasi", "💡 Hikmat blits"], v: ["🏃", "🚶"] },
    { k: "chqbt", nom: "ChQBT", i: "🎖️", c: "rd", fans: ["chqbt"], bolim: /^chaqiruv/, extra: [["chqbt-avtomat.html", "🎖️ Avtomat qismlari"]],
      o: ["🎯 Nishon pufaklari", "🪖 Marsh poygasi", "🧰 Yordam juftliklari", "🏅 Unvon minorasi", "🚨 Signal blits"], v: ["🪖", "🚶"] },
    { k: "chizma", nom: "Chizmachilik", i: "✏️", c: "bl", fans: ["chizma"], bolim: /^chizma/, extra: [["masshtab.html", "📏 Masshtab"]],
      o: ["📐 Chizma pufaklari", "📏 Chizg'ich poygasi", "🧊 Proyeksiya juftliklari", "🏗️ Loyiha minorasi", "✏️ Qalam blits"], v: ["✏️", "📏"] },
    { k: "texnologiya", nom: "Texnologiya", i: "🛠️", c: "gd", fans: [], bolim: /^texno/, extra: [["tamir.html", "🔧 Ta'mir"]],
      o: ["🔩 Vint pufaklari", "🚜 Traktor poygasi", "🧰 Asbob juftliklari", "🏗️ Ustaxona minorasi", "🛠️ Usta blits"], v: ["🚜", "🛵"] },
    { k: "sanat", nom: "San'at va musiqa", i: "🎨", c: "pr", fans: [], bolim: /^(tasviriy|musiqa)/, extra: [["rang-soz.html", "🎨 Rang soz"]],
      o: ["🎨 Bo'yoq pufaklari", "🎻 Ohang poygasi", "🖼️ Rasm juftliklari", "🎼 Nota minorasi", "🥁 Ritm blits"], v: ["🎻", "🥁"] },
    { k: "sport", nom: "Jismoniy tarbiya", i: "🏃", c: "rs", fans: ["sport"], bolim: /^jismoniy/, extra: [["futbol.html", "⚽ Futbol fizikasi"]],
      o: ["⚽ To'p pufaklari", "🏃 Marafon poygasi", "🏅 Sport juftliklari", "🏆 Shohsupa minorasi", "⏱️ Sekundomer blits"], v: ["🏃", "🚴"] },
    { k: "nemis", nom: "Nemis tili", i: "🇩🇪", c: "gd", fans: [], bolim: /^nemis/, extra: [],
      o: ["🥨 Brezel pufaklari", "🚄 Poyezd poygasi", "🔤 Wörter juftliklari", "🏰 Qasr minorasi", "⚡ Blitz!"], v: ["🚄", "🚲"] },
    { k: "fransuz", nom: "Fransuz tili", i: "🇫🇷", c: "bl", fans: [], bolim: /^fransuz/, extra: [],
      o: ["🥐 Kruassan pufaklari", "🚴 Tur de Frans poygasi", "🔤 Mots juftliklari", "🗼 Eyfel minorasi", "⚡ Vite blits"], v: ["🚴", "🛴"] },
    { k: "mantiq", nom: "Mantiq", i: "🧠", c: "pr", fans: ["mantiq", "zakovat"], bolim: /^iq$/, extra: [["iq.html", "💡 IQ markazi"], ["sherlock.html", "🔍 Sherlok ishlari"], ["eynshteyn.html", "🦓 Eynshteyn jumbog'i"], ["sudoku.html", "🔢 Sudoku"], ["shulte.html", "👀 Shulte jadvali"]],
      o: ["🫧 Fikr pufaklari", "🧠 Aql poygasi", "🧩 Jumboq juftliklari", "🗼 Zakovat minorasi", "⚡ Tezkor fikr blits"], v: ["🧠", "🐢"] }
  ];
  var BY = {}; L.forEach(function (s) { BY[s.k] = s; });
  // 5 o'yin mexanikasi (fan-oyin.html?o=...)
  var MEX = [
    ["pufak", "Pufaklar ko'tariladi — to'g'ri javobli pufakni yorib ulguring"],
    ["poyga", "Har to'g'ri javob — oldinga! Raqibdan oldin marraga yeting"],
    ["juft", "Savolni o'z javobi bilan juftlang — tez va xatosiz"],
    ["minora", "12 qavatli minora: savollar qiyinlashib boradi, 3 ta yordam bor"],
    ["blits", "60 soniya: berilgan javob to'g'rimi? Ha yoki Yo'q — tez!"]
  ];
  // mavzu nomiga qarab eng mos o'yinni birinchi qo'yish
  function tartib(nom) {
    var t = String(nom || "").toLowerCase(), first = "pufak";
    if (/belgi|element|lug.at|poytaxt|davlat|alloma|asar|adib|atama|tarjima|so.z(lar)?\b|kasb|sport turlari|word|слов|vocab|ramz/.test(t)) first = "juft";
    else if (/sana|davr|asr|xronolog|konstitutsiya|qonun|tarix|dinlar|imperiya|xonlik|davlati/.test(t)) first = "minora";
    else if (/hisob|masala|molyar|birlik|sanoq|foiz|tezlik|kuch|formula|energiya|tok|bosim|massa|zichlik|kredit|byudjet/.test(t)) first = "poyga";
    else if (/qoida|imlo|odob|xavfsiz|gigiyena|yordam|to.g.ri/.test(t)) first = "blits";
    var ids = MEX.map(function (m) { return m[0]; });
    return [first].concat(ids.filter(function (x) { return x !== first; }));
  }
  function oyinNomi(fan, o) { var s = BY[fan], i = MEX.map(function (m) { return m[0]; }).indexOf(o); return s && i > -1 ? s.o[i] : o; }
  window.KA_FANLAR = { L: L, BY: BY, MEX: MEX, tartib: tartib, oyinNomi: oyinNomi };
})();
