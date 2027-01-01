# texnikum1son.uz

Toshkent tuman 1-son texnikumining elektron bazasi: fanlar, kabinet, laboratoriyalar, viktorina, avtotest.
Statik sayt (GitHub Pages) + Firebase + Google Drive + Gemini. Manzil: https://texnikum1son.uz
Batafsil: `README.md`. Mazmun va hujjat shakllari: `_manba/AGENT-buyruq.md`.

## Asosiy joylar
- `_manba/build.py` — sayt sahifalarini yasovchi generator; `_manba/assets/` — asl JS/CSS
- `data/rtr/` — tayyor fan materiallari; `_manba/rtr/` — modulli fanlar manbasi
- `_manba/savollar/banklar/` — savollar; `_manba/lab/` — laboratoriyalar
- `viktorina/`, `avtotest/`, `yhq/` — alohida ilovalar, generator ularga tegmaydi

## Qayta yig'ish
```
python3 _manba/build.py _manba/texnikum1-malumot.json data/rtr .
```
Keyin `git status` bilan nima o'zgarganini ko'r. Paydo bo'lgan `__pycache__` papkalarini commit qilma.

## Qo'lda tahrirlama
| Joy | Qayerda o'zgartiriladi |
|---|---|
| `index.html`, `yonalish/`, `guruhlar/`, `haqida/`, `joylashuv/`, `qidiruv/`, `lab/`, `data/test/` | `_manba/` da, keyin qayta yig'iladi |
| `assets/` | `_manba/assets/` da, yig'ishda ko'chiriladi |
| `oyin/`, `claude-academy/` | kuvonch.uz reposida (quvnoqdombogchalar) |
| `yoshlar/` | yoshlar-lenta reposida |
| `eski/` | muzlatilgan eski versiya, tegilmaydi |

`agent/` va `fayl/` ni «Kuvi agent» workflow'i yozadi. Qo'lda majmua qo'shish tartibi README'da.

## Aynan bir xil turishi shart
- `_manba/assets/t1-kuvi.js` = `assets/t1-kuvi.js`
- `avtotest/data/data.js` = `yhq/data/data.js`

Tekshirish: `cmp <1-fayl> <2-fayl>` (hech narsa chiqmasa, bir xil).

## Muhim qoidalar
- Repo avtomatik ishlar tufayli tez-tez o'zgaradi: ish oldidan `git pull` qil.
- Hujjatlarda doim «Toshkent tuman 1-son texnikumi» deb yoz.
- Chop etiladigan narsa oq-qora bo'lsin: qora matn va chiziq, rangli fonsiz.
- Fakt, soat, standart raqamini o'ylab topma. Ishonch bo'lmasa «tekshirilsin» deb belgila.
- kasb-emis.edu.uz da hech narsani o'zgartirma, faqat o'qi.
- `avtotest/maxfiylik/` ni o'chirma (Microsoft Store uchun kerak).
- `AGENT-buyruq.md` dagi `scripts/` va `progress.json` bu repoda yo'q; generator — `_manba/build.py`.

## Hech qachon
- Parol, API kalit, token yoki o'quvchilarning shaxsiy ma'lumotini faylga yozma: repo ochiq.
- Egasi aniq «ha» demaguncha push, deploy yoki nashr qilma. Avval nima o'zgarganini sodda tilda ayt.
- Mualliflarning telefoni, emaili va suratini ochiq saytga qo'yma.

## Muloqot
Egasi dasturchi emas, o'qituvchi. O'zbek tilida (lotin), sodda va qisqa yoz.
