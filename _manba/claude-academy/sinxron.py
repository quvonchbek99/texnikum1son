#!/usr/bin/env python3
"""kuvonch.uz/claude-academy.html ni texnikum1son.uz/claude-academy/ ga ko'chiradi (avtomatik sinxron).
Ishlatish: python3 _manba/claude-academy/sinxron.py <claude-academy.html> claude-academy"""
import os, sys
s = open(sys.argv[1], encoding="utf-8").read()
for a, b in [
    ("https://kuvonch.uz/claude-academy.html", "https://texnikum1son.uz/claude-academy/"),
    ("| Kuvonch Academy</title>", "· Toshkent tuman 1-son texnikumi</title>"),
    ('href="icon-192.png"', 'href="../assets/logo-48.png"'),
    ('<a class="uy" href="./">← kuvonch.uz bosh sahifasi</a>', '<a class="uy" href="../">← texnikum1son.uz bosh sahifasi</a>'),
]:
    if a not in s:
        sys.exit("claude-academy.html tuzilishi o'zgargan: " + a)
    s = s.replace(a, b)
os.makedirs(sys.argv[2], exist_ok=True)
open(os.path.join(sys.argv[2], "index.html"), "w", encoding="utf-8").write(s)
