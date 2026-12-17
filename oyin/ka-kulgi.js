/* 😂 Kulgi — Kuvi'ning hazillari va zal kulgisi (askiya ruhida, hammasini o'zimiz yozganmiz; hech kimga taqlid emas, laqab va haqorat yo'q).
 * window.kaKulgi: hazil() — navbatdagi hazil + zal kulgisi; zal() — faqat kulgi (g'alabada); toxta(); tugma(btn) — tugmani ulaydi.
 * Zal kulgisi haqiqiy: ovoz/kulgi/z1–z7.mp3 — «Sitcom Laughter 9x, Small Audience», Kinoton, freesound.org/s/383207, litsenziya CC0.
 * Yangi hazil: tools/ovoz-kutubxona/kulgi.json ga yozing, gen-kulgi.py ni ishga tushiring va H ro'yxatini yangilang (tartibi bir xil bo'lsin). */
(function () {
  "use strict";
  if (window.kaKulgi) return;
  var W = window, D = document, ME = (D.currentScript && D.currentScript.src) || "", BASE = ME.replace(/[?#].*$/, "").replace(/[^\/]*$/, "");
  var H = [
    "Surat maxrajga dedi: men doim tepadaman! Maxraj dedi: tepada o'tirganing mening yelkamda-da, og'ayni!",
    "Iksdan so'rashibdi: nega hamma seni qidiradi? U debdi: bilmadim, har darsda topishadi, ertasiga yana yo'qotib qo'yishadi!",
    "Uchburchak aylanaga dedi: sen bilan gaplashib bo'lmaydi, gaping aylanib kelaveradi! Aylana dedi: seniki ham oson emas, har gapingda uchta burchak!",
    "Parallel chiziqlarning taqdiri g'alati: umr bo'yi yonma-yon yuradi, lekin biror marta ham birga choyga o'tirishmagan!",
    "Pi soniga: gapingni qisqa qil, deyishibdi. U debdi: uch butun yuzdan o'n to'rt. Davomi ham bor, ertagacha vaqtingiz bormi?",
    "Dadam so'radilar: baholaring qalay? Men dedim: dada, xuddi qishki ob-havodek. Hozir past, lekin isishi kutilyapti!",
    "Bobom menga dedilar: bolam, internetni yopib qo'y, uyga shamol kiryapti!",
    "Mushugim kompyuter oldiga o'tirib oldi. Nima qilyapsan, desam: sichqonchani kutyapman, deydi!",
    "Robot do'ppi kiyibdi. Nega, desam: boshim qizib ketmasin, ichida protsessor bor, deydi!",
    "Telefonim dedi: quvvatim bir foiz qoldi. Men dedim: chida, og'ayni, dars tugashiga ham bir daqiqa qoldi!",
    "Choynak piyolaga dedi: men bo'lmasam, sen quruqsan! Piyola dedi: men bo'lmasam, sen kimga egilarding?",
    "Qo'ng'iroq chalinsa, sinf yorug'lik tezligida chiqib ketadi. Ustoz hayron: shu tezlik doskaga chiqishda qayoqqa yo'qoladi?",
    "Nonvoydan so'rashibdi: non nega dumaloq? U debdi: burchagi bo'lsa, hamma burchagini talashadi-da!",
    "Choyxonada biri dedi: men oshdagi guruchni sanayman. Sherigi dedi: sanayver, sanayver, men ayirib turaman!",
    "Amakim tarvuzni chertib ko'rdilar. Tarvuz jim. Amakim dedilar: buni olmaymiz, go'shakni ko'tarmayapti!",
    "Soat o'quvchiga dedi: men hech qachon kech qolmayman. O'quvchi dedi: senga oson, sen sinfda yashaysan!",
    "Do'stim parhez boshladi: kuniga faqat bitta somsa yeydi. Lekin somsasi tandirga sig'mayapti!",
    "Yetti karra sakkiz qayoqqa ketdi? Ustoz so'ragan zahoti hammamizning xotiramizdan ta'tilga chiqdi!",
    "Minus minusga duch kelib qoldi. Ikkalasi qo'l berib ko'rishgan edi, plyus bo'lib ketishdi!",
    "Kuvi sportga yozildi. Birinchi mashqi: qirq marta zaryadlanish!",
    "Ustoz so'radi: uyga vazifa qani? O'quvchi dedi: uyda qoldi, ustoz. Nomi ham uyga vazifa-ku!",
    "Ota o'g'liga dedi: men sening yoshingda faqat besh olganman! Bobo yonidan dedi: shunaqami? Nega bo'lmasa kundaligingni mendan yashirarding?",
    "Ustoz dedi: kim bilmasa, qo'l ko'tarsin! Hech kim ko'tarmadi. Kim bilsa, ko'tarsin! Yana jimlik. Ustoz dedi: demak, hammangiz hali o'ylab turibsiz!",
    "Onasi so'radi: majlisda ustozing nima dedi? O'g'li dedi: sizni sog'inibdilar, ertaga yana kelsinlar, dedilar!",
    "O'quvchi dedi: ustoz, bu misolni uch marta tekshirdim! Ustoz dedi: barakalla! O'quvchi dedi: mana, uch xil javob chiqdi!",
    "Ustoz dedi: Nyutonning boshiga olma tushib, qonun ochdi. O'quvchi dedi: menga tarvuz tushsa, butun fizikani yozib tashlayman!",
    "Ona tili darsida ustoz dedi: otga misol ayt! O'quvchi dedi: bobomning to'rig'i! Ustoz dedi: otni topding, endi egasini top!",
    "Ustoz dedi: kelasi zamonga gap tuz! O'quvchi dedi: ertadan boshlab har kuni dars qilaman! Ustoz dedi: bu kelasi zamon emas, bu ertak!",
    "O'quvchi dedi: bobomga tarixdan oson bo'lgan ekan. Nega? Chunki u paytda tarix hali qisqaroq bo'lgan-da!",
    "Ustoz so'radi: Oy yaqinmi yoki Samarqand? O'quvchi dedi: Oy! Uni derazadan ko'ryapman, Samarqand esa ko'rinmayapti!",
    "Kimyo ustozi so'radi: suv nimadan iborat? O'quvchi dedi: vodorod bilan kisloroddan. Bizning uyda esa choy bilan qanddan!",
    "Informatika darsida bola eng qiyin parolni o'ylab topdi: yetti karra sakkizning javobi. Endi o'zi ham kira olmayapti!",
    "O'quvchi darsga kechikib keldi. Ustoz dedi: dars allaqachon boshlangan! O'quvchi dedi: xafa emasman, ustoz, davom etavering!",
    "Buvim so'radilar: bolam, bugun nimani o'tdingiz? Integralni, buvi. Buvim dedilar: mayli, bolam, issiq choy ich, o'tib ketadi!",
    "Diktant paytida o'quvchi dedi: ustoz, sekinroq ayting! Ulgurmayapsanmi? Men ulguryapman, qo'shnim ulgurmayapti, men undan qarab yozyapman!",
    "Imtihonda ustoz so'radi: savol qiyinmi? O'quvchi dedi: yo'q, ustoz, savol juda tushunarli. Javobi qiyin!",
    "Ustaxonada usta so'radi: motor nega qizib ketdi? Shogird dedi: bugun imtihon-ku, usta, u ham hayajonlanyapti!",
    "Ingliz tili darsida ustoz dedi: o'zingni inglizcha tanishtir! O'quvchi dedi: ustoz, biz tanishmiz-ku, nega o'zbekcha gaplashaqolmaymiz?",
    "O'quvchi so'radi: ustoz, qilmagan ishim uchun jazo berasizmi? Yo'q, albatta! Rahmat, ustoz, men uyga vazifani qilmaganman!",
    "Eng yaxshi ustoz kim? Kuldirib turib o'qitgani! Kulib oldingizmi? Endi daftarlarni ochamiz!"
  ];
  var buf = {}, xalta = [], seq = 0, cur = null, off = null, el = null, tm = 0;
  function ctx() { return W.kaAI && kaAI.actx ? kaAI.actx() : null; }
  function ol(nom) {
    if (buf[nom]) return buf[nom];
    buf[nom] = fetch(BASE + "ovoz/kulgi/" + nom + ".mp3?v=1").then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(function (a) { return new Promise(function (ok, no) { var c = ctx(); if (!c) { no(new Error("ovoz yo'q")); return; } c.decodeAudioData(a, ok, no); }); });
    buf[nom]["catch"](function () { delete buf[nom]; });
    return buf[nom];
  }
  function chal(nom, my, vol) {
    return ol(nom).then(function (b) {
      return new Promise(function (ok) {
        if (my !== seq) { ok(); return; }
        var c = ctx(), s = c.createBufferSource(), g = c.createGain(), t = 0; g.gain.value = vol || 1; s.buffer = b; s.connect(g); g.connect(kaAI.chiqish ? kaAI.chiqish(c) : c.destination);
        function end() { clearTimeout(t); if (cur === s) cur = null; ok(); }
        cur = s; s.onended = end; t = setTimeout(end, b.duration * 1000 + 1500); s.start();
      });
    });
  }
  function yoz(t) {
    if (!el) { el = D.createElement("div"); el.setAttribute("role", "status"); el.style.cssText = "position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:9600;pointer-events:none;box-sizing:border-box;width:max-content;max-width:min(760px,92vw);background:#fff;color:#1d2230;font:800 clamp(17px,2.3vw,30px)/1.35 system-ui,sans-serif;padding:14px 20px;border-radius:20px;box-shadow:0 12px 40px rgba(0,0,0,.45);text-align:center"; }
    if (t) { el.textContent = "😂 " + t; (D.fullscreenElement && D.fullscreenElement !== D.documentElement ? D.fullscreenElement : D.body).appendChild(el); } else if (el.parentNode) el.parentNode.removeChild(el);
  }
  function bosh() { if (off) { off(); off = null; } }
  function toxta() { seq++; clearTimeout(tm); if (cur) { try { cur.stop(); } catch (e) {} cur = null; } yoz(""); bosh(); }
  function hazil() {
    var band = !!(el && el.parentNode); toxta(); if (band) return; // ikkinchi bosish — to'xtatadi
    if (!xalta.length) { for (var i = 0; i < H.length; i++) xalta.push(i); xalta.sort(function () { return Math.random() - .5; }); }
    var n = xalta.pop(), my = seq; yoz(H[n]);
    try { if (W.kaOyin && kaOyin.jim) kaOyin.jim(); if (W.kaYuz && kaYuz.stop) kaYuz.stop(); } catch (e) {}
    if (W.kaOyin && kaOyin.duck) off = kaOyin.duck();
    function tugat(ms) { if (my === seq) tm = setTimeout(function () { if (my === seq) toxta(); }, ms); }
    if (W.kaOyin && kaOyin.muted && kaOyin.muted()) { tugat(7000); return; }
    chal("h" + (n < 9 ? "0" : "") + (n + 1), my).then(function () { return my === seq ? chal(zalNom(), my, .9).then(function () { tugat(700); }) : 0; })["catch"](function () { tugat(7000); });
  }
  var oz = 0;
  function zalNom() { var n; do { n = 1 + Math.floor(Math.random() * 7); } while (n === oz); oz = n; return "z" + n; }
  function zal() { if (cur || (W.kaOyin && kaOyin.muted && kaOyin.muted())) return; chal(zalNom(), seq, .35)["catch"](function () {}); }
  function tugma(b) { if (!b || b.kaKulgi) return b; b.kaKulgi = 1; b.title = "Hazil ayt"; b.setAttribute("aria-label", "Kuvi hazil aytsin"); b.addEventListener("click", function (e) { e.stopPropagation(); ctx(); hazil(); try { b.blur(); } catch (x) {} }); return b; }
  W.kaKulgi = { hazil: hazil, zal: zal, toxta: toxta, tugma: tugma, H: H };
})();
