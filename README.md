# Toshkent tuman 1-son texnikumi e-bazasi — texnikum1son.uz

Statik sayt (GitHub Pages) + Firebase (login, Firestore) + Google Drive (asl fayllar) + Gemini (AI tahlil).


## Versiyalar (13.11.2026)

- **2-versiya (hozirgi, ildizda):** faqat fanlar. Kasbiy fanlar — har mutaxassislik bo‘yicha alohida; umumta’lim fanlari — hammasi uchun bitta sahifa (`yonalish/umumtalim/fan/<fan>/`, Firestore'da `yonalish = "umumtalim"`). Guruh raqamlari ko‘rsatilmaydi.
  Kuvi AI (`assets/t1-kuvi.js`): «Maslahatchi», «Javob beruvchi» va «Ilmiy» rejimlari — kuvonch.uz bilan umumiy miya (pastdagi bo'lim), zaxira — Gemini.
  O‘UM yig‘uvchi (`assets/rtr.js`, `assets/fan.js`): bo‘limlar va modul/mavzular tanlanadi → bitta Word hujjat, chop etish/PDF yoki ZIP (bo‘limlar yoki mavzular bo‘yicha alohida fayllar).
  Kabinet: avtomatik ro‘yxat (holat darhol «tasdiqlangan», admin bloklashi mumkin), Google bilan kirish, parolni emailga tiklash.
- **1-versiya (eski):** `/eski/` papkasida muzlatilgan nusxa (noindex); manbasi `_manba/eski/build_v1.py`, git tegi `v1-eski`, `eski-versiya` tarmog‘i.
  Eski manzillar (`/yonalish/<id>/`, `/guruh/<g>/`, `/haqida/`, `/joylashuv/`…) yangi katalogga yoki `/eski/` ga yo‘naltiriladi.


## Kuvi AI — kuvonch.uz bilan umumiy miya va «Fikrlash» (21.11.2026)

- `assets/t1-kuvi.js` (manbasi `_manba/assets/t1-kuvi.js`, ikkalasi bir xil): uch rejim — «Maslahatchi», «Javob beruvchi», «Ilmiy»
  (maqola, dissertatsiya). Javoblar kuvonch.uz bilan umumiy **Kuvi serveri**dan oqim bo'lib keladi
  (`https://kuvonch.uz/kuvi-ai/kuvi-ai.js` → `https://kuvi-ovoz.quvonchmash12.workers.dev/chat`).
- «⚡ Tez / 🧠 Fikrlash / 🧠🧠 Chuqur» tugmasi: fikrlash yoqilsa Kuvi qanday o'ylagani «Kuvi qanday fikrladi» bo'limida ko'rinadi.
- To'liq matematik format: formulalar KaTeX bilan; har javob ostida Nusxa · Word · .tex · Overleaf.
- Agentlar va «To'liq matematik format» skill bitta joyda: kuvonch.uz repo'sidagi `kuvi-ai/agentlar.js` (o'zgartirilsa ikkala saytda yangilanadi).
- Server javob bermasa (masalan, Worker hali yangilanmagan) — avvalgidek Gemini (Firebase AI Logic, `t1Bulut.ai`) zaxira ishlaydi.
- Batafsil (server, API kalitlari): quvonchbek99/quvnoqdombogchalar → `kuvi-ai/README.md`.


## Kuvi agent — katta majmualarni avtomatik bo'laklash (13.11.2026)

1. O'qituvchi kabinetda **«Katta majmua — Kuvi AI agent»** bo'limiga fayl tashlaydi (Word, PDF, PowerPoint, ZIP; 400 MB gacha).
   Fayl 8 MB lik bo'laklarda Apps Script orqali Google Drive'ga yuklanadi (`boshla` / `bolak`), so'ng Firestore `t1_navbat` ga yoziladi.
2. GitHub Actions (`.github/workflows/kuvi-agent.yml`, har 10 daqiqada) `_manba/agent/ishla.py` ni ishga tushiradi:
   Drive'dan yuklab oladi → LibreOffice bilan PDF → `qpdf --linearize` → mundarija va bet sarlavhalari bo'yicha qismlar
   (Gemini — `GEMINI_API_KEY` Secrets'da bo'lsa; bo'lmasa GitHub Models; bo'lmasa qoidalar) → natijani commit qiladi:
   `fayl/<id>.pdf`, `agent/m/<id>.json` (qismlar), `agent/k/<id>.json` (Kuvi uchun matn), `agent/index.json`, `agent/holat.json`.
3. Fan sahifasi (`assets/fan.js` + `assets/korinish.js`): qismlar o'z bo'limlarida; PDF.js betlarni faqat kerak bo'lganda (HTTP Range) yuklaydi.
   O'UM bo'limida to'liq majmua va qismlardan bitta PDF yoki ZIP (pdf-lib). Kuvi AI (`assets/t1-kuvi.js`) majmua matnidan
   mos parchalarni topib javob beradi, «N-bet» havolasi ko'ruvchida o'sha betni ochadi.
4. Navbatdan o'chirilgan majmuani agent fayl/ va agent/ dan ham o'chiradi. `fayl/` umumiy chegarasi ~850 MB (GitHub Pages 1 GB).
5. Qo'lda joylangan majmualar (navbatsiz): xuddi shu formatda `fayl/`, `agent/m/`, `agent/k/` ga yoziladi, lekin `agent/holat.json` ga
   yozilmaydi — agent faqat `holat.json` dagilarni tozalaydi, shuning uchun bularga tegmaydi. O'chirish: uchala faylni olib tashlab,
   `agent/index.json` dan yozuvini o'chirish. Namuna: `multimedia-animatsiya-2026` (Grafik va dizayn texnologiyasi → Multimedia va
   animatsiya texnologiyalari, Mahmudova Sh.R., 192 bet, 83 qism; 19.11.2026).
   Bir PDF bir necha semestrga bo'linishi mumkin: `ingliz-tili-1kurs-1sem` (1–90-darslar) va `ingliz-tili-1kurs-2sem` (91–150-darslar)
   ikkalasi `fayl/ingliz-tili-1kurs.pdf` ga ishora qiladi (Chet tili, umumta'lim; muqova — Toshkent tuman 1-son texnikumi, 5 bet;
   asl bet raqamlari +5 ga almashtirilgan; o'qituvchi nomi ataylab bo'sh — sahifada o'qituvchi qismi chiqmaydi).
   Bir necha Word fayldan yig'ilgan majmua: `milliy-sharq-shirinliklari-2026` (Oshpaz → Milliy va sharq shirinliklari qandolatchiligi,
   3-semestr, Ibragimova S.T., 193 bet, 48 qism; 20.11.2026) — titul, namunaviy va ishchi dastur, TMR, 20 mavzuning texnologik xaritasi
   va mavzu bayoni, test, adabiyotlar, baholash mezonlari. Har mavzu va har mavzu bayoni yangi betdan boshlangan, bo'sh betlar tashlangan;
   har bet faqat o'z rasmlariga ishora qiladi (`qpdf --empty --pages a.pdf -- --remove-unreferenced-resources=yes …`), shuning uchun
   qismlarni alohida PDF qilib olish yengil. Muallifning telefoni, emaili va surati ochiq saytga qo'yilmagan.
   Bir fanga bir nechta majmua — alohida variantlar: `elektrotexnika-maruza-2026` (1-variant: 20 mavzulik ma’ruza matni + 58 soatlik
   mavzular rejasi, 89 bet) va `elektrotexnika-yakkabog-2021` (2-variant: Yakkabog‘ 3-son KHM majmuasi, Jo‘raeva M.G., 234 bet; muallifning
   tug‘ilgan sanasi, telefoni va surati olib tashlangan, bo‘sh betlar tashlangan, har mavzu va har texnologik xarita yangi betdan). Har biri fan
   sahifasida o‘z nomi bilan alohida blok bo‘lib chiqadi (22.11.2026). Meta'dagi `yonalishlar` ro‘yxati bitta majmuani shu fan bor boshqa
   mutaxassisliklar sahifasiga ham ulaydi (`indeks_yangila` har biri uchun `agent/index.json` ga kalit yozadi; PDF, `agent/k`, `agent/t` —
   bitta nusxa; viktorina va savollar soni majmuani bir marta sanaydi). Elektrotexnika va elektronika asoslari: Elektromontyor (asosiy),
   Kompyuter tarmoqlari va IT-servis, Grafik va dizayn texnologiyasi, Kompyuter grafikasi va dizayn operatori.
   Gemini chizmalari bilan majmua: `avtomobil-tuzilishi-2026` (Avtomobillar servisi, Avtomobil ta’mirlash OR0005/OR0006 → Avtomobil
   tuzilishi, 1-semestr, Abdullayeva Sh., 170 bet, 59 qism; 27.11.2026) — Paxtaobod 1-son KHM o‘quv amaliyoti materiallari asosida:
   yangi titul va TMR, muallif sahifasi olib tashlangan, internetdan olingan rasm galereyalari o‘rniga har mavzuga Gemini’da chizilgan
   oq-qora texnik chizma (raqamli izohlari bilan) mavzu bayonidan keyin qo‘yilgan; 60 ta test savoli `agent/t/` da.
   Tarix 2-kurs: `tarix-2kurs-sultonova-2026` (umumta'lim → Tarix, 3-semestr, Sultonova Roza Jumabekovna; 23 texnologik xarita,
   23 ma'ruza, TMR 30 mavzu/60 soat; 22.12.2026). Yakuniy nazorat variantlari ataylab saytga qo'yilmagan.
   Tarix 1-kurs: `tarix-1kurs-sultonova-2026` (1-semestr, 270 bet, 29 mavzu, 15-mavzu asl faylda yo'q; asos material — Tuhtaboyeva Feruza,
   Izboskan tumani 2-son texnikumi, 2-betda ko'rsatilgan).
   Diqqat: Cloudflare Pages 25 MB dan katta faylni qabul qilmaydi (butun deploy to'xtaydi) — `fayl/` ga 24 MB gacha PDF qo'ying.
6. Bosh sahifa `agent/index.json` dagi fanlarni ham «material bor» deb belgilaydi (`fanlar.js`); `build.py` qayta yig'ishda agent
   majmualarining ma'ruza/amaliy mavzularini qidiruvga (`data/qidiruv.json`, havola `?sem=` bilan) qo'shadi.

Muhim: saytni qayta yig'ishda (`build.py`) `agent/`, `fayl/`, `eski/`, `materiallar/`, `oyin/` papkalariga tegilmaydi; push qilishdan oldin
`git pull --rebase` (agent ham commit qiladi). Qo'lda sinov: Actions → «Kuvi agent» → Run workflow → `sinov_url`.

## Fan viktorinasi — har bir fan faqat o‘z savollari bilan (20.11.2026)

`viktorina/` — jonli viktorina (o‘quvchilar telefondan, xona kodi + QR; `viktorina/js/net/ka-tarmoq.js` — MQTT reley), arqon tortish
(2 jamoa bitta ekranda; klaviatura: chap 1–4, o‘ng 7–0), jamoaviy (2–4 jamoa), yakka o‘yin va chop etiladigan test varaqasi
(1–4 variant + javoblar kaliti, oq-qora). Manzil: `viktorina/?fan=<kalit>&y=<yonalish>[&rej=host|arqon|team|solo|test]`;
`?fan` bo‘lmasa — fan tanlash ro‘yxati, `?kod=ABCDE` — o‘quvchi qo‘shilishi. Fan sahifalaridagi «Fan viktorinasi» qatori va
«Sinf o‘yinlari» sahifasi shu yerga olib boradi (kuvonch.uz umumiy o‘yinlari «Sinf o‘yinlari»da faqat qo‘shimcha sifatida qoldi).

Savollar banki: `_manba/savollar/yig.py` (build.py chaqiradi) → `data/test/<kalit>.json` + `data/test/index.json`. Manbalar:
1. `_manba/savollar/banklar/<fan-id>.txt` — qo‘lda yozilgan savollar, mavzular bo‘yicha. Format:
   `@ Mavzu nomi`, keyin har qatorda `Savol? | To‘g‘ri javob | Xato | Xato | Xato ## izoh`. `+fan: boshqa-fan` — boshqa fan savollarini
   qo‘shish, `+yhq` — yhq/ ilovasidagi qoidalar, belgilar (rasm bilan) va chiziqlar, `%en` — inglizcha bank. Oddiy apostrof (o' g')
   avtomatik o‘ g‘ ga almashadi.
2. Fanning virtual laboratoriyasi (`_manba/lab/*.json`): jihozlar, atamalar (moslash), vaziyatlar (tanlash), ish tartibi.
3. Tayyor RTR paketi testlari (`data/rtr/<fan>.json` va `<fan>-<N>sem.json`: mavzu testlari; mavzu testlaridan yig‘ilgan yakuniy test qayta qo‘shilmaydi).
4. Kuvi agent testlari — `agent/t/<majmua>.json` (sahifa ochilganda qo‘shiladi): majmuadagi testlar qoidalar bilan ajratib olinadi
   («A) … D)» + «To‘g‘ri javoblar kaliti» yoki «*» belgisi), AI bo‘lsa (GEMINI_API_KEY yoki GitHub Models) ma’ruza va amaliy darslar
   matnidan qo‘shimcha savollar tuziladi (bir marta; xato bo‘lsa kuniga bir urinish). `_manba/agent/testlar.py`,
   `python3 _manba/agent/ishla.py --testlar [--qayta]`; workflow «Kuvi agent» har ishga tushganda tekshiradi.
Kalit: kasbiy va umumta’lim fanlari — fan id (barcha mutaxassisliklarga umumiy); amaliyot — `<yonalish>--<fan>`
(o‘z savollari + mutaxassislik kasbiy fanlaridan «meros», har biri alohida mavzu).

## Sinf o'yinlari — kuvonch.uz bilan avtomatik sinxron (14.11.2026)

Jonli viktorina, arqon tortish, jamoaviy o'yin va «Sinf o'yinlari» markazi `oyin/` papkasida — shu saytning o'zida, e-baza sarlavhasi
va texnikum logotipi bilan ochiladi. Manba: `quvonchbek99/quvnoqdombogchalar` (kuvonch.uz). `_manba/kuvonch/sinxron.py` kirish
sahifalaridan boshlab kerakli JS/CSS/rasm/ovoz fayllarini o'zi topib ko'chiradi; ko'chirilmagan sahifalarga havolalar kuvonch.uz ga boradi.
`.github/workflows/kuvonch-oyinlar.yml` har ~3 soatda (va qo'lda «Run workflow») ishga tushadi va faqat o'zgarish bo'lsa commit qiladi.
`oyin/` ni qo'lda tahrirlamang — keyingi sinxronda qayta yoziladi; o'zgartirishni kuvonch.uz'da qiling.

## Claude Academy konspekti (24.12.2026)

`claude-academy/` — kuvonch.uz/claude-academy.html nusxasi (`_manba/claude-academy/sinxron.py`, `kuvonch-oyinlar.yml` ichida, har ~3 soatda).
Qo'lda tahrirlamang — o'zgartirishni kuvonch.uz repo'sida qiling. Norasmiy ekani haqidagi yozuv saqlansin.

## Yoshlar ittifoqi lentasi (24.12.2026)

`yoshlar/` — quvonchbek99/yoshlar-lenta repo'sining nusxasi (`_manba/yoshlar/sinxron.py`, `.github/workflows/yoshlar-lenta.yml`, har soatda).
Qo'lda tahrirlamang — lavhalar yoshlar-lenta repo'sidagi `data.json` da o'zgartiriladi. `build.py` bu papkaga tegmaydi.

## Yo‘l harakati qoidalari 2026 va viktorina (19.11.2026)

`yhq/` — «Yo‘l harakati qoidalari 2026» veb-ilovasi: o‘zbekcha (lotin/kirill), qoidalar, yo‘l belgilari va chiziqlar (vektor rasmlar),
jarimalar (MJtK, BHM), test. Manba: lex.uz — VM 172-son qarori (30.10.2026 tahriri) va MJtK. `yhq/viktorina.html` — Kahoot uslubidagi
viktorina: jonli (xona kodi + QR, o‘quvchilar telefondan; `yhq/js/net/ka-tarmoq.js` — MQTT reley), jamoaviy (bitta ekranda 2–4 jamoa)
va yakka o‘yin; savollar `yhq/js/vq-bank.js` da har safar yangidan tuziladi. `yhq/yuklab/YHQ-2026.apk` — internetsiz Android ilova.
`build.py` bu papkaga tegmaydi (faqat menyu, bosh sahifa, «Sinf o‘yinlari», qidiruv va sitemap’da havolalar bor). Yangilash: ilova
manbasidagi `www/` ni `yhq/` ga ko‘chirish; `index.html` va `viktorina.html` dagi `window.YHQ_WEB=1` va SEO teglari saqlansin.

## Avtotest — YHQ Test 2026 (20.11.2026)

`avtotest/` — haydovchilik guvohnomasi nazariy imtihoniga tayyorgarlik ilovasi: 40 ta bilet × 20 savol (jami 1272 savol, 31 mavzu),
imtihon rejimi (20 savol, 25 daqiqa, ko‘pi bilan 2 xato), mavzular, marafon, xatolar ustida ishlash, statistika, lotin/kirill, tungi rejim,
avtodrom simulyatori (VM 272-son nizomi jarima ballari). Savollar lex.uz manbalari (VM 172-son, MJtK, VM 272-son) asosida mustaqil tuzilgan.
`avtotest/yuklab/YHQ-2026-2.0.0.apk` — saytda havola qilingan internetsiz Android ilova (paket `uz.yhq.app`, 01.01.2027). Eski `YHQ-Test-2026.apk` fayli turibdi, lekin unga havola yoʻq.
**AI xulosa** (`avtotest/js/ai.js`): natija sahifasida — shu test xatolari bo‘yicha, «Statistika»da — umumiy tayyorgarlik va 7 kunlik reja.
Miya — `assets/bulut.js` (`t1Bulut.ai`, Kuvi AI bilan bir xil Firebase AI Logic + App Check); modul faqat tugma bosilganda yuklanadi,
bir qurilmadan kuniga 30 ta so‘rov, AI’ga faqat savollar, tanlangan javoblar va natija raqamlari yuboriladi. AI ishlamasa — sababi va
qurilmaning o‘zida tuzilgan qisqa xulosa chiqadi. **PDF faylga saqlash** (21.11.2026): natija, AI xulosa (yoki qisqa xulosa) va
xatolar tahlili A4 PDF faylga — `avtotest/js/pdf.js` + `js/vendor/jspdf.umd.min.js` (jsPDF 4.2.1, MIT) + `fonts/DejaVuSans-*-yhq.ttf`
(DejaVu Sans, lotin/kirill/ʻ ʼ uchun kichraytirilgan nusxa); faqat tugma bosilganda yuklanadi, faqat qora matn va chiziqlar (oq-qora printerga mos).
`build.py` bu papkaga tegmaydi (faqat menyu, bosh sahifa, «Sinf o‘yinlari», qidiruv
va sitemap’da havolalar bor). Yangilash: ilova manbasida `python3 scripts/sayt.py` → `sayt/avtotest/` ni shu yerga ko‘chirish.
Menyu 8 bandga yetgani uchun `sayt.css` da «burger» menyu chegarasi 960px → 1180px qilindi.
**1.0.1 (22.11.2026):** imtihon rejimida ham javob darhol rangli (xato — qizil, to‘g‘ri — yashil), sarlavhada «Xato: N»; `yuklab/` dagi APK — 1.0.1 (versionCode 2).

## Virtual laboratoriyalar (15.11.2026)

Har bir fan uchun virtual xona: `/lab/<id>/`, katalog — `/lab/`. Fan sahifasida «Virtual laboratoriya» tugmasi chiqadi.
- **Xona va jihozlar** — stollardagi jihozni bosish → pasport (vazifasi, tuzilishi, ishlatish tartibi, xavfsizlik, haqiqiy rasmlarga havola). Pastda chop etiladigan «Jihozlar pasporti».
- **Slaydlar** — jihozlar pasportidan avtomatik tuziladi; proyektor/to‘liq ekran, ← → tugmalari, oq-qora chop etish.
- **Virtual ishlatish** — simulyatorlar (`assets/lab-sim*.js`): umumiy turlar — `tartib`, `moslash`, `tanlash`, `qurilma` (qurilmani tugmalar bilan ishlatish), `kalkulyator`, `sxema`;
  maxsus — `zanjir`, `multimetr`, `osiloskop`, `transformator`, `dvigatel`, `payvand`, `chozish`, `mayatnik`, `ph`, `grafik`, `mantiq`, `tarmoq`, `kod`, `parol`, `piksel`,
  `animatsiya`, `proyeksiya`, `rang`, `yurak`, `svetofor`, `til`, `kompas`, `chok`, `retsept`, `qolip`, `mato`, `taymer`.
- **Sinov** — jihozlar pasportidan avtomatik savollar + lab JSON’dagi `test`. **Xavfsizlik** — umumiy va jihozlar bo‘yicha qoidalar (chop etiladi).
- Natijalar (tanishildi / bajarildi / sinov %) foydalanuvchi brauzerida (`localStorage`) saqlanadi.

Manba: `_manba/lab/<id>.json` (bitta fayl — bitta laboratoriya). Asosiy maydonlar: `id`, `nomi`, `e` (emoji), `xona` (fon: sinf, elektr, avto, ustaxona, oshxona, tikuv, salon, it, tibbiy, yongin, kimyo, fizika),
`fanlar` (fan id lari — bir lab bir nechta fanga xizmat qilishi mumkin), `meros` (boshqa labdan jihoz va mashqlarni olish), `jihozlar[]`, `sim[]`, `xavfsizlik[]`, `test[]`.
Amaliyot fanlari uchun alohida lab bo‘lmasa, generator yo‘nalishning barcha kasbiy laboratoriyalaridan «amaliyot ustaxonasi» (`/lab/ustaxona-<yonalish>/`) yasaydi.
Yangi lab qo‘shish: JSON faylni `_manba/lab/` ga qo‘ying va saytni qayta yig‘ing (generator jihoz → mashq havolalarini tekshiradi).

## Tuzilma
| Joy | Nima |
| --- | --- |
| `index.html`, `yonalish/…`, `guruhlar/`, `haqida/`, `joylashuv/`, `qidiruv/` | Generator yasagan sahifalar (qo‘lda tahrirlamang) |
| `kabinet/` | O‘qituvchi kabineti: login/parol, ZIP/Word/PDF/PPTX/XLSX/RTR yuklash, AI tahlil, joylash |
| `admin/` | Admin: o‘qituvchilarni tasdiqlash, Drive manzili, materiallarni yashirish/o‘chirish |
| `materiallar/zamonaviy-tikuv-jihozlari/` | «Zamonaviy tikuv jihozlari» (UKM.4) interaktiv RTR paketi |
| `data/` | `malumot.json` (yo‘nalish/fan/soat), `qidiruv.json`, `rtr/*.json` (tayyor fan materiallari) |
| `lab/` | Virtual laboratoriyalar (generator yasaydi; manba — `_manba/lab/*.json`) |
| `viktorina/` | Fan viktorinasi (qo‘lda yozilgan ilova); savollar — `data/test/` (generator), `agent/t/` (Kuvi agent) |
| `_manba/` | Generator (`build.py`), asl JS/CSS, kasb-emis ma’lumoti, laboratoriyalar (`lab/`), sozlash fayllari, agent uchun buyruq |

## Qayta yig‘ish
```
python3 _manba/build.py _manba/texnikum1-malumot.json data/rtr .
```
Yangi tayyor fan materiali (RTR JSON) qo‘shish: faylni `data/rtr/<fan-id>.json` ga qo‘ying va `_manba/build.py` dagi `STATIK` ro‘yxatiga yozing.

### Modulli fanlar — RTR paketlari manbadan yig‘iladi (22.11.2026)
`_manba/rtr/<fan-id>/` papkasidagi ixcham matnli manba `_manba/rtr/rtr_yig.py` orqali (build.py o‘zi chaqiradi) semestr paketlariga
aylanadi: `data/rtr/<fan-id>-<N>sem.json` va fan sahifasidagi semestr tugmalari. Papka tarkibi:
`meta.json` (modullar, paketlar: semestr → kurs, darslar, auditoriya soati, nazorat), `tmr-<kurs>kurs.tsv` (o‘qituvchi TMR’i: №, mavzu,
tur N/A/NA, mustaqil ish, baholash), `<kurs>-<NN>.txt` (har bir dars — kalitlar konvertor docstring’ida), `mustaqil.txt`, `biletlar.txt`.
Konvertor soatlarni rejaga solishtiradi, NA (nazariy-amaliy) darslarni ma’ruza va amaliy bo‘limlarida ko‘rsatadi, yakuniy/oraliq
nazorat testini mavzu testlaridan yig‘adi; paket darslari to‘liq yozilmaguncha u chiqarilmaydi. Birinchi fan: «Informatika va axborot
texnologiyalari» (umumta’lim, 1–6-modullar, 120 soat).

## Bir martalik sozlash
1. **Domen DNS** (texnikum1son.uz): `@` uchun A yozuvlar — 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153; `www` uchun CNAME — `quvonchbek99.github.io`.
2. **Firestore qoidalari**: `_manba/sozlash/firestore-qoidalar-qoshimcha.rules` blokini Firebase konsoli → Firestore → Rules ga qo‘shing va «Publish».
3. **Google Drive**: `_manba/sozlash/drive-yuklash.gs` ni Apps Script’da veb-ilova qilib joylang, URL’ni Admin panel → «Fayllar ombori» ga kiriting.
4. **Firebase**: Authentication → Settings → Authorized domains ga `texnikum1son.uz`; AI uchun reCAPTCHA kalitining domenlariga `texnikum1son.uz` qo‘shing.

## Kasblar xaritasi (17.11.2026)

`/kasblar/` — dunyo va O‘zbekiston bo‘yicha interaktiv xarita (`assets/kasb-xarita.js`, ma’lumot `assets/kasb-xarita.json`, d3 + topojson sayt ichida).
- Dunyo: ILOSTAT SDMX — `DF_EAR_EMTA_SEX_OCU_CUR_NB` (kasb guruhlari bo‘yicha o‘rtacha oylik maosh, USD) va `DF_EMP_TEMP_SEX_OC2_NB` (ISCO-08 2-daraja bo‘yicha bandlik);
  manzil: `https://sdmx.ilo.org/rest/data/ILO,DF_<id>,1.0/all?startPeriod=2018` (CSV). Har davlat uchun eng so‘nggi yil olinadi.
- O‘zbekiston: Milliy statistika qo‘mitasining 2026-yil yanvar–sentabr press-relizi (hududlar va sohalar bo‘yicha o‘rtacha ish haqi); chegaralar — geoBoundaries UZB ADM1.
- Yangilash: ikkala CSV ni qayta yuklab, `kasb-xarita.json` ni qayta yig‘ish; hududlar raqamlari faylning `uz` qismida qo‘lda yangilanadi.

## YHQ 2026 + Avtotest — bitta umumiy ilova (19.12.2026)

Avvalgi ikki ilova (`yhq/` — qoidalar, belgilar, jarimalar; `avtotest/` — biletlar, imtihon, avtodrom, AI) **bitta ilovaga birlashtirildi: `avtotest/`**.
`yhq/index.html` endi `avtotest/` ga yoʻnaltiradi (`yhq/viktorina.html` — sinf viktorinasi — joyida qoldi). Sayt menyusida bitta band: «Yoʻl harakati va Avtotest».
Maʼlumot: `avtotest/data/bank.js` (1272 savol), `avtotest/data/data.js` (qoidalar, belgilar, chiziqlar, jarimalar — `yhq/data/data.js` bilan bir xil; yangilansa ikkalasiga koʻchiring).
- **Kurs** (`#/kurs`): 31 mavzu ketma-ket — avval qoida matni (asosiy soʻzlar ajratilgan: raqam/masofa, taqiq, majburiyat, ruxsat, «atama»; belgi raqami yonida belgi rasmi), «Esda tuting» (eng koʻp soʻraladigan bandlar, ovozli tinglash), keyin 10 savollik test; 80% dan oʻtsa keyingi mavzu ochiladi. «Erkin rejim» — hammasi ochiq.
- **Toʻliq** (`#/toliq`): mavzular + barcha savollari, 40 bilet, imtihon (20 savol, 25 daqiqa, 3-xatoda tugaydi), marafon, xatolar, saqlanganlar, kunlik mashq, avtodrom simulyatori (`js/sim.js`), qidiruv, sinf viktorinasi, AvtoTest24 (LAN).
- **Kunlik mashq**: 15 savol — koʻp xato qilinganlar, eng kuchsiz mavzular va hali koʻrilmaganlar.
- **Tahlil**: natijalar qurilmada saqlanadi (Android ilovada — telefon xotirasida, `AT24Native`); qurilmaning oʻzida xulosa + «AI bilan chuqur tahlil» (`../assets/bulut.js` → t1Bulut.ai), har AI tahlil saqlanadi; natija/tahlilni PDF (`js/pdf.js`, oq-qora) ga saqlash.
- Eski avtotest natijalari (localStorage `yhqt1`) birinchi ochilishda avtomatik koʻchiriladi.
- **Android**: `avtotest/yuklab/YHQ-Test-2026.apk` va `yhq/yuklab/YHQ-2026.apk` — ikkalasi endi bitta ilova (paket `uz.texnikum1son.yhq`, «YHQ + Avtotest»). Internet boʻlsa saytdagi `avtotest/` ochiladi (doim eng yangi, AI ishlaydi), boʻlmasa ilova ichidagi nusxa; ovozli oʻqish (TextToSpeech) va PDF «Yuklab olinganlar» ga saqlanadi. Imzo kaliti repoda yoʻq — egasida.

- **23.12.2026 (baza 1.1.0):** MJtK 125-modda yangi tahriri (OʻRQ-1171, 11.12.2026 dan) kiritildi; marafon natijasi, 3-xatodagi hisob, kirillcha qidiruv, ovozli oʻqish va fayldan tiklash tuzatildi; imtihondan chiqishda soʻraladi. `avtotest/maxfiylik/` — maxfiylik siyosati (Microsoft Store uchun kerak, oʻchirmang). `window.YHQ_STORE=1` — Microsoft Store (Windows, toʻliq oflayn) versiyasi: AI va jonli viktorina yashirin.

## edu.profedu.uz namunalari (21.12.2026)
`_manba/profedu.json` — Kasbiy ta’limni rivojlantirish institutining edu.profedu.uz platformasidan (ochiq API) olingan ro‘yxat:
yo‘nalish kodlari bo‘yicha me’yoriy hujjatlar (malaka talabi, o‘quv reja, o‘quv dastur, dual/xalqaro), fanlar bo‘yicha tasdiqlangan
o‘qitish materiallari (guvohnoma №, tasdiqlangan sana, muallif) va umumta’lim fan dasturlari. Fayllar saytga ko‘chirilmaydi —
faqat asl manbaga havola va mualliflik ma’lumoti beriladi. `build.py` ularni fan kartalari («namuna · tasdiqlangan» belgisi),
bosh sahifadagi yo‘nalish bloklari va fan sahifalariga chiqaradi.
