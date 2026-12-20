#!/usr/bin/env python3
"""texnikum1son.uz zaxira zip'ini Google Drive'ga yuborish.

Saytning uyga-vazifa Apps Script'idagi bo'laklab (resumable) yuklash orqali ishlaydi:
fayllar Drive'dagi uyga-vazifa ildiz papkasi ichida «texnikum1son.uz zaxira» papkasiga tushadi.
Apps Script bitta fayl uchun 500 MB chegara qo'ygani uchun katta zip 450 MB lik
qismlarga (.part00, .part01 …) bo'linadi. Qayta yig'ish:  cat *.part* > zaxira.zip

Ishlatish:  python3 tools/zaxira-drive.py ZAXIRA.zip
"""
import base64, json, os, sys, time, urllib.request

API = "https://script.google.com/macros/s/AKfycbxOc3jY8XqfQNxLmF5lf5_JYc4UFIcxcsQBU-MKPfkOaPxB6WwDhhti7Vd0OZWhVnq5Sg/exec"
QISM = 450 * 1024 * 1024
GURUH = "texnikum1son.uz zaxira"


def sorov(d, urinish=5):
    for i in range(urinish):
        try:
            req = urllib.request.Request(API, data=json.dumps(d).encode(),
                                         headers={"Content-Type": "text/plain;charset=utf-8"})
            r = json.loads(urllib.request.urlopen(req, timeout=300).read())
            if not r.get("ok"):
                raise RuntimeError(r.get("xato") or r)
            return r
        except Exception as e:  # noqa: BLE001
            if i == urinish - 1:
                raise
            print("  qayta urinish:", e, flush=True)
            time.sleep(5 * (i + 1))


def yubor(nom, f, bosh, hajm, vazifa):
    s = sorov({"amal": "boshla", "tur": "uyga", "guruh": GURUH, "vazifa": vazifa,
               "ism": "Zaxira", "nom": nom, "hajm": hajm, "mime": "application/octet-stream"})
    bolak = int(s.get("bolak") or 8 * 1024 * 1024)
    joy = 0
    while joy < hajm:
        f.seek(bosh + joy)
        b = f.read(min(bolak, hajm - joy))
        r = sorov({"amal": "bolak", "sessiya": s["sessiya"], "bosh": joy,
                   "b64": base64.b64encode(b).decode()})
        joy += len(b)
        print(f"  {nom}: {joy * 100 // hajm}%", flush=True)
        if r.get("tugadi"):
            return r
    raise RuntimeError("Yuklash oxirigacha yetmadi")


def main():
    yol = sys.argv[1]
    asos = os.path.basename(yol)
    vazifa = sys.argv[2] if len(sys.argv) > 2 else asos.rsplit(".", 1)[0]
    jami = os.path.getsize(yol)
    with open(yol, "rb") as f:
        if jami <= QISM:
            r = yubor(asos, f, 0, jami, vazifa)
            print("Drive:", r.get("id"), r.get("nom"))
            return
        n = 0
        for bosh in range(0, jami, QISM):
            r = yubor(f"{asos}.part{n:02d}", f, bosh, min(QISM, jami - bosh), vazifa)
            print("Drive:", r.get("id"), r.get("nom"))
            n += 1


if __name__ == "__main__":
    main()
