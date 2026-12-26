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
    { k: "fizika", nom: "Fizika", i: "⚛️", c: "bl", fans: ["fizika"], bolim: /^fizika/, extra: [["daraja-daraxti.html?fan=fizika", "🌳 Daraja daraxti (1–11-sinf)"], ["fizika.html", "🧪 Fizika laboratoriyasi"], ["tarozi.html", "⚖️ Tarozi lab"], ["futbol.html", "⚽ Futbol fizikasi"]],
      o: ["⚛️ Atom pufaklari", "🚀 Raketa poygasi", "🔌 Zanjir juftliklari", "🗼 Energiya minorasi", "⚡ Chaqmoq blits"], v: ["🚀", "🛸"] },
    { k: "kimyo", nom: "Kimyo", i: "🧪", c: "rs", fans: ["kimyo"], bolim: /^kimyo/, extra: [["daraja-daraxti.html?fan=kimyo", "🌳 Daraja daraxti (1–11-sinf)"]],
      o: ["🫧 Kolba pufaklari", "🔥 Reaksiya poygasi", "⚗️ Element juftliklari", "🧪 Laboratoriya minorasi", "💥 Portlash blits"], v: ["🔥", "💨"] },
    { k: "biologiya", nom: "Biologiya", i: "🧬", c: "rs", fans: ["biologiya", "ekologiya"], bolim: /^biologiya/, extra: [["daraja-daraxti.html?fan=biologiya", "🌳 Daraja daraxti (1–11-sinf)"]],
      o: ["🦠 Hujayra pufaklari", "🐆 Gepard poygasi", "🌿 Tabiat juftliklari", "🌳 Hayot daraxti", "🐝 Ari blits"], v: ["🐆", "🐢"] },
    { k: "geografiya", nom: "Geografiya", i: "🌍", c: "bl", fans: ["geografiya"], bolim: /^geografiya/, extra: [["daraja-daraxti.html?fan=geografiya", "🌳 Daraja daraxti (1–11-sinf)"], ["umumiy-bilim.html?k=davlat", "🏳️ Davlatlar: bayroq, poytaxt, pul birligi"]],
      o: ["🎈 Havo sharlari", "🧭 Sayohat poygasi", "🗺️ Xarita juftliklari", "🏔️ Cho'qqiga chiqish", "🌋 Vulqon blits"], v: ["🚙", "🐫"] },
    { k: "tarix", nom: "Tarix", i: "📜", c: "gd", fans: ["tarix"], bolim: /^(tarix[a-z]$|jahon|uztarix|dinlar|ibrohim)/, extra: [["daraja-daraxti.html?fan=tarix", "🌳 Daraja daraxti (1–11-sinf)"], ["ibrohim-tarix.html", "🏛️ Ibrohim tarix"], ["gipertarix.html", "🔥 Gipertarix"], ["ibrohim.html", "📚 Tarix va Tarbiya"]],
      o: ["🏺 Xazina pufaklari", "🐎 Chopqir poygasi", "📜 Davr juftliklari", "🏰 Qal'a minorasi", "⏳ Vaqt mashinasi blits"], v: ["🐎", "🐪"] },
    { k: "ona", nom: "Ona tili", i: "📝", c: "pr", fans: ["ona"], bolim: /^(onatili|ozbek|alifbe)/, extra: [["daraja-daraxti.html?fan=ona-tili", "🌳 Daraja daraxti (1–11-sinf)"]],
      o: ["🔤 Harf pufaklari", "✍️ Qalam poygasi", "🧩 So'z juftliklari", "📚 Kitob minorasi", "💬 So'z blits"], v: ["✏️", "🖍️"] },
    { k: "adabiyot", nom: "Adabiyot", i: "📖", c: "pr", fans: ["adabiyot"], bolim: /^(adabiyot|oqish)/, extra: [["daraja-daraxti.html?fan=adabiyot", "🌳 Daraja daraxti (1–11-sinf)"], ["ezop-oyin.html", "🦊 Ezop masallari"]],
      o: ["🪶 Pero pufaklari", "🐎 Doston poygasi", "📖 Asar juftliklari", "🏛️ Adiblar minorasi", "✨ Misra blits"], v: ["🐎", "🦄"] },
    { k: "informatika", nom: "Informatika", i: "💻", c: "bl", fans: ["informatika"], bolim: /^informatika/, extra: [["daraja-daraxti.html?fan=informatika", "🌳 Daraja daraxti (1–11-sinf)"], ["robototexnika.html", "🤖 Robototexnika"], ["dron.html", "🚁 Dronlar"]],
      o: ["💾 Bayt pufaklari", "🤖 Robot poygasi", "🔗 Kod juftliklari", "🖥️ Server minorasi", "⚡ Prosessor blits"], v: ["🤖", "🐌"] },
    { k: "huquq", nom: "Huquq", i: "⚖️", c: "gd", fans: ["huquq"], bolim: /^(huquq|umidahuquq)/, extra: [["daraja-daraxti.html?fan=huquq", "🌳 Daraja daraxti (1–11-sinf)"], ["umida-huquq.html", "⚖️ Umida huquq"]],
      o: ["🎈 Huquq pufaklari", "🏃 Adolat poygasi", "📑 Modda juftliklari", "🏛️ Sud minorasi", "⚖️ Tarozi blits"], v: ["🏃", "🚶"] },
    { k: "iqtisod", nom: "Iqtisodiyot", i: "💰", c: "gd", fans: ["iqtisod"], bolim: /^(iqtisod|tadbirkorlik)/, extra: [["daraja-daraxti.html?fan=iqtisod", "🌳 Daraja daraxti (1–11-sinf)"], ["dokon.html", "🛒 Do'kon"], ["bozor-oyin.html", "🧺 Bozor o'yini"], ["kommunal.html", "💡 Kommunal hisob"]],
      o: ["🪙 Tanga pufaklari", "📈 Birja poygasi", "💳 Bozor juftliklari", "🏦 Bank minorasi", "💰 Savdo blits"], v: ["🚚", "🛺"] },
    { k: "astronomiya", nom: "Astronomiya", i: "🔭", c: "pr", fans: ["astronomiya"], bolim: /^astronomiya/, extra: [["daraja-daraxti.html?fan=astronomiya", "🌳 Daraja daraxti (1–11-sinf)"], ["raketa.html", "🚀 Raketa"]],
      o: ["🪐 Sayyora pufaklari", "🚀 Kosmik poyga", "🌌 Yulduz juftliklari", "🛰️ Orbita minorasi", "☄️ Kometa blits"], v: ["🚀", "☄️"] },
    { k: "tarbiya", nom: "Tarbiya", i: "🤝", c: "rs", fans: ["tarbiya"], bolim: /^(tarbiya|sinftarbiya|odob|vatan)/, extra: [["daraja-daraxti.html?fan=tarbiya", "🌳 Daraja daraxti (1–11-sinf)"], ["ibrohim.html", "📚 Tarix va Tarbiya"]],
      o: ["🎈 Odob pufaklari", "🏃 Ezgulik poygasi", "🤝 Do'stlik juftliklari", "🌟 Fazilat minorasi", "💡 Hikmat blits"], v: ["🏃", "🚶"] },
    { k: "chqbt", nom: "ChQBT", i: "🎖️", c: "rd", fans: ["chqbt"], bolim: /^chaqiruv/, extra: [["daraja-daraxti.html?fan=chqbt", "🌳 Daraja daraxti (1–11-sinf)"], ["chqbt-avtomat.html", "🎖️ Avtomat qismlari"]],
      o: ["🎯 Nishon pufaklari", "🪖 Marsh poygasi", "🧰 Yordam juftliklari", "🏅 Unvon minorasi", "🚨 Signal blits"], v: ["🪖", "🚶"] },
    { k: "chizma", nom: "Chizmachilik", i: "✏️", c: "bl", fans: ["chizma"], bolim: /^chizma/, extra: [["daraja-daraxti.html?fan=chizmachilik", "🌳 Daraja daraxti (1–11-sinf)"], ["masshtab.html", "📏 Masshtab"], ["kamera-olchov.html", "📏 Kamera bilan o'lchash"]],
      o: ["📐 Chizma pufaklari", "📏 Chizg'ich poygasi", "🧊 Proyeksiya juftliklari", "🏗️ Loyiha minorasi", "✏️ Qalam blits"], v: ["✏️", "📏"] },
    { k: "texnologiya", nom: "Texnologiya", i: "🛠️", c: "gd", fans: [], bolim: /^texno/, extra: [["daraja-daraxti.html?fan=texnologiya", "🌳 Daraja daraxti (1–11-sinf)"], ["tamir.html", "🔧 Ta'mir"]],
      o: ["🔩 Vint pufaklari", "🚜 Traktor poygasi", "🧰 Asbob juftliklari", "🏗️ Ustaxona minorasi", "🛠️ Usta blits"], v: ["🚜", "🛵"] },
    { k: "sanat", nom: "Tasviriy san'at", i: "🎨", c: "pr", fans: [], bolim: /^tasviriy/, extra: [["daraja-daraxti.html?fan=tasviriy", "🌳 Daraja daraxti (1–11-sinf)"], ["rang-soz.html", "🎨 Rang soz"]],
      o: ["🎨 Bo'yoq pufaklari", "🎻 Ohang poygasi", "🖼️ Rasm juftliklari", "🎼 Nota minorasi", "🥁 Ritm blits"], v: ["🎻", "🥁"] },
    { k: "musiqa", vik: "musiqafan", nom: "Musiqa", i: "🎵", c: "rd", fans: [], bolim: /^musiqa/, extra: [],
      o: ["🎵 Nota pufaklari", "🎻 Ohang poygasi", "🎶 Kuy juftliklari", "🎼 Nota minorasi", "🥁 Ritm blits"], v: ["🎻", "🥁"] },
    { k: "tabiiy", vik: "tabiiyfan", nom: "Tabiiy fanlar", i: "🌿", c: "rs", fans: [], bolim: /^tabiiy/, extra: [],
      o: ["🌱 Nihol pufaklari", "🐆 Gepard poygasi", "🌿 Tabiat juftliklari", "🌳 Daraxt minorasi", "🐝 Ari blits"], v: ["🐆", "🐢"] },
    { k: "sport", nom: "Jismoniy tarbiya", i: "🏃", c: "rs", fans: ["sport"], bolim: /^jismoniy/, extra: [["daraja-daraxti.html?fan=jismoniy-tarbiya", "🌳 Daraja daraxti (1–11-sinf)"]],
      o: ["⚽ To'p pufaklari", "🏃 Marafon poygasi", "🏅 Sport juftliklari", "🏆 Shohsupa minorasi", "⏱️ Sekundomer blits"], v: ["🏃", "🚴"] },
    { k: "nemis", nom: "Nemis tili", i: "🇩🇪", c: "gd", fans: [], bolim: /^nemis/, extra: [["daraja-daraxti.html?fan=nemis-tili", "🌳 Daraja daraxti (1–11-sinf)"]],
      o: ["🥨 Brezel pufaklari", "🚄 Poyezd poygasi", "🔤 Wörter juftliklari", "🏰 Qasr minorasi", "⚡ Blitz!"], v: ["🚄", "🚲"] },
    { k: "fransuz", nom: "Fransuz tili", i: "🇫🇷", c: "bl", fans: [], bolim: /^fransuz/, extra: [["daraja-daraxti.html?fan=fransuz-tili", "🌳 Daraja daraxti (1–11-sinf)"]],
      o: ["🥐 Kruassan pufaklari", "🚴 Tur de Frans poygasi", "🔤 Mots juftliklari", "🗼 Eyfel minorasi", "⚡ Vite blits"], v: ["🚴", "🛴"] },
    { k: "mantiq", nom: "Mantiq", i: "🧠", c: "pr", fans: ["mantiq", "zakovat"], bolim: /^iq$/, extra: [["iq.html", "💡 IQ markazi"], ["sherlock.html", "🔍 Sherlok ishlari"], ["eynshteyn.html", "🦓 Eynshteyn jumbog'i"], ["sudoku.html", "🔢 Sudoku"], ["shulte.html", "👀 Shulte jadvali"]],
      o: ["🫧 Fikr pufaklari", "🧠 Aql poygasi", "🧩 Jumboq juftliklari", "🗼 Zakovat minorasi", "⚡ Tezkor fikr blits"], v: ["🧠", "🐢"] }
  ];
  // Alohida katta bo'limi bor tillar: menyudagi fanlar ro'yxatida (L) chiqmaydi, fan.html?f=ingliz / f=rus orqali ochiladi
  var T = [
    { k: "ingliz", nom: "Ingliz tili", i: "🇬🇧", c: "bl", fans: ["ingliz", "grammatika"], bolim: /^ingliz[a-z]$/, extra: [["english/", "🇬🇧 Ingliz tili bo'limi"]],
      o: ["🎈 Word pufaklari", "🚌 Avtobus poygasi", "🔤 Words juftliklari", "🕰️ Big Ben minorasi", "⚡ Quick blits"], v: ["🚌", "🚲"] },
    { k: "rus", nom: "Rus tili", i: "🇷🇺", c: "rd", fans: ["rus", "rusdars"], bolim: /^rustili[a-z]$/, extra: [["rus-tili/", "🇷🇺 Rus tili bo'limi"]],
      o: ["🎈 So'z pufaklari", "🚂 Poyezd poygasi", "🔤 Слова juftliklari", "🏰 Minora", "⚡ Tezkor blits"], v: ["🚂", "🛷"] }
  ];
  var BY = {}; L.concat(T).forEach(function (s) { BY[s.k] = s; });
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
  window.KA_FANLAR = { L: L, T: T, BY: BY, MEX: MEX, tartib: tartib, oyinNomi: oyinNomi };
})();
