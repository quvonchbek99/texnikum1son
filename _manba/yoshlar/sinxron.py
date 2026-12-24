#!/usr/bin/env python3
"""«Texnikum yoshlar lentasi»ni texnikum1son.uz/yoshlar/ ga ko'chiradi (avtomatik sinxron).
Manba: github.com/quvonchbek99/yoshlar-lenta — index.html, data.json, images/. yoshlar/ ni qo'lda tahrirlamang.
Ishlatish: python3 _manba/yoshlar/sinxron.py <lenta_papkasi> yoshlar"""
import json, os, shutil, sys

manba, chiqish = sys.argv[1], sys.argv[2]
html = open(os.path.join(manba, "index.html"), encoding="utf-8").read()
data = json.load(open(os.path.join(manba, "data.json"), encoding="utf-8"))  # buzuq JSON saytga o'tmasin
if not data.get("reels"):
    sys.exit("data.json da lavhalar yo'q — sinxron to'xtatildi")

BOSH = """<link rel="canonical" href="https://texnikum1son.uz/yoshlar/">
<link rel="icon" href="../assets/logo-48.png" type="image/png" sizes="48x48">
<meta property="og:title" content="Yoshlar ittifoqi lentasi · Toshkent tuman 1-son texnikumi">
<meta property="og:url" content="https://texnikum1son.uz/yoshlar/">
<meta property="og:image" content="https://texnikum1son.uz/assets/og.jpg">
</head>"""
QAYT = '<a href="../" style="flex:0 0 auto;display:block;padding:8px 16px;background:#142450;color:#fff;text-decoration:none;font-size:13px;font-weight:600">← texnikum1son.uz bosh sahifasi</a>'
APP = '<div class="app">'
if html.count("</head>") != 1 or html.count(APP) != 1:
    sys.exit("index.html tuzilishi o'zgargan — sinxron.py ni moslang")
html = html.replace("</head>", BOSH).replace(APP, APP + "\n" + QAYT)

shutil.rmtree(chiqish, ignore_errors=True)
os.makedirs(chiqish)
open(os.path.join(chiqish, "index.html"), "w", encoding="utf-8").write(html)
shutil.copy(os.path.join(manba, "data.json"), chiqish)
shutil.copytree(os.path.join(manba, "images"), os.path.join(chiqish, "images"))
print("Lavhalar:", len(data["reels"]))
