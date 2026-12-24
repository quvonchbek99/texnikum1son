#!/usr/bin/env python3
"""texnikum1son.uz — statik sayt generatori (2-versiya: faqat fanlar katalogi; 1-versiya /eski/ papkada, _manba/eski/build_v1.py).
Ishlatish: python3 build.py <malumot.json> <rtr_json_dir_or_none> <chiqish_papkasi>
Ma'lumot: kasb-emis.edu.uz (05.11.2026) asosidagi texnikum1-malumot.json."""
import json, os, re, shutil, sys, html as H
from urllib.parse import quote

SRC = os.path.dirname(os.path.abspath(__file__))
MAL = json.load(open(sys.argv[1], encoding="utf-8"))
OUT = sys.argv[3]
DOMEN = "https://texnikum1son.uz"
NOM = "Toshkent tuman 1-son texnikumi"
MANZIL = "111106, Toshkent viloyati, Toshkent tumani, Ko‘ksaroy shaharchasi, Shifobaxsh suvlar ko‘chasi, 169"
MANZIL_Q = "Toshkent viloyati, Toshkent tumani, Ko'ksaroy, Shifobaxsh suvlar ko'chasi 169"
e = lambda s: H.escape(str(s if s is not None else ""), quote=True)

# ---------- Ma'lumotni tayyorlash ----------
Y = MAL["yonalishlar"]
for y in Y:
    y["qisqa"] = re.sub(r"\s*\(o'quv reja \d+\)", "", y["mutaxassislik"])
YID = {y["id"]: y for y in Y}
G = MAL["guruhlar"]
GOF = {}
for g in G:
    GOF.setdefault(g["yonalish_id"], []).append(g)

SOHA = [
    ("it", "Axborot texnologiyalari va dizayn", ["kompyuter-grafikasi-dizayn-operatori", "grafik-dizayn-texnologiyasi", "kompyuter-tarmoqlari-it-servis"]),
    ("avto", "Avtomobil, elektr va metall", ["avto-tamirlash-or0006", "avto-tamirlash-or0005", "avtomobillar-servisi", "elektromontyor", "metallga-qayta-ishlov"]),
    ("moda", "Yengil sanoat, zargarlik va go‘zallik", ["tikuvchilik-mahsulotlari-dizayneri", "moda-tikuv-texnologiyasi", "zargarlik", "sartarosh-modeler"]),
    ("xizmat", "Xizmat ko‘rsatish va xavfsizlik", ["oshpaz", "ot-ochiruvchi"]),
]
ICO = {
    "it": '<path d="M3 5h18v11H3z"/><path d="M8 20h8M12 16v4"/><path d="M7 9l2 2-2 2M12 13h4"/>',
    "avto": '<path d="M5 16l1.5-5A2 2 0 0 1 8.4 9.6h7.2a2 2 0 0 1 1.9 1.4L19 16"/><path d="M3 16h18v3H3z"/><circle cx="7.5" cy="19" r="1.5"/><circle cx="16.5" cy="19" r="1.5"/>',
    "moda": '<path d="M9 3l3 2 3-2 4 3-2 4-2-1v12H9V9L7 10 5 6z"/>',
    "xizmat": '<path d="M4 18h16"/><path d="M6 18a6 6 0 0 1 12 0"/><path d="M12 9V7M10 7h4"/>',
    "kitob": '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>',
    "joy": '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    "odam": '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 4a3 3 0 0 1 0 6M21 20a6 6 0 0 0-4-5.6"/>',
    "fayl": '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    "ai": '<path d="M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    "soat": '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
}
def ico(k, cls="ico"):
    return f'<span class="{cls}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICO[k]}</svg></span>'

LOGO = ('<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="var(--a)"/>'
        '<g fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"><circle cx="24" cy="24" r="15.5" stroke-dasharray="3.2 2.6" opacity=".55"/></g>'
        '<path d="M14.5 33.5c3-1.6 6.2-1.6 9.5 0 3.3-1.6 6.5-1.6 9.5 0v2c-3-1.4-6.2-1.4-9.5 0-3.3-1.4-6.5-1.4-9.5 0z" fill="#fff" opacity=".9"/>'
        '<path d="M25.6 12.5h3.1v18.3h-4.2V17.6l-3.6 2.2-1.6-3.1z" fill="#fff"/></svg>')
HILLS = ('<svg class="hills" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" '
         'd="M0 72c120-28 240-44 360-34s200 40 330 40 230-50 370-52 230 28 380 18v76H0z" opacity=".35"/><path fill="currentColor" '
         'd="M0 96c160-30 300-34 450-18s250 34 400 26 270-46 400-44 140 14 190 20v40H0z"/></svg>')
STAT_SOURCE = "kasb-emis.edu.uz, 05.11.2026"

# ---------- edu.profedu.uz (Kasbiy ta’limni rivojlantirish instituti) — tasdiqlangan namunalar va me’yoriy hujjatlar ----------
# Manba: _manba/profedu.json (21.12.2026 da edu.profedu.uz ochiq API'sidan olingan). Fayllar saytga KO‘CHIRILMAYDI —
# mualliflik huquqi Institutda qoladi, faqat asl manbaga havola, muallif, guvohnoma raqami va tasdiqlangan sana ko‘rsatiladi.
_pf = os.path.join(SRC, "profedu.json")
PF = json.load(open(_pf, encoding="utf-8")) if os.path.exists(_pf) else {"fan": {}, "yonalish": {}, "fan_dastur": {}, "manba": {}}
def sana_uz(d):
    try: y, m, dd = str(d).split("-"); return f"{dd}.{m}.{y}"
    except Exception: return str(d or "")
def pf_holat(k):
    L = PF["fan"].get(k) or []
    if any(x.get("guv") and not x.get("yaqin") for x in L): return "tasdiq"
    if any(not x.get("yaqin") for x in L): return "namuna"
    if L or PF.get("fan_dastur", {}).get(k): return "yaqin" if L else "dastur"
    return ""
PF_TAG = {"tasdiq": "namuna · tasdiqlangan", "namuna": "namuna bor", "yaqin": "yaqin fan namunasi", "dastur": "fan dasturi bor"}
def pf_huquq():
    m = PF.get("manba", {})
    return (f'<p class="small muted pf-h">© <a href="{e(m.get("url", "https://edu.profedu.uz/"))}" target="_blank" rel="noopener">{e(m.get("nom", "Kasbiy ta’limni rivojlantirish instituti"))}</a>. '
            f'{e(m.get("huquq", ""))} Bu sahifada fayllar ko‘chirilmagan — faqat asl manbaga havola berilgan. Ro‘yxat {sana_uz(m.get("olingan", ""))} holatida.</p>')
def pf_yon_blok(yid, ochiq=False, huquq=True):
    Yd = PF["yonalish"].get(yid)
    if not Yd or not Yd["hujjatlar"]: return ""
    rows = ""
    for h in Yd["hujjatlar"]:
        fl = "".join(f'<li><a href="{e(f["url"])}" target="_blank" rel="noopener">{e(f["tur"])}</a> <span class="muted">· tasdiqlangan/joylangan: {sana_uz(f["sana"])}</span></li>' for f in h["fayllar"]) or '<li class="muted">Bu nashr uchun fayl hali joylanmagan.</li>'
        rows += f'<div class="pf-h2"><b>{e(h["nom"])}</b> <span class="muted small">· platformada {sana_uz(h["sana"])}</span><ul>{fl}</ul></div>'
    return (f'<details class="mv pf"{" open" if ochiq else ""}><summary>📑 Me’yoriy hujjatlar — yo‘nalish kodi {e(Yd["kod"])} <span class="muted small">(malaka talabi, o‘quv reja, o‘quv dastur, dual/xalqaro dasturlar)</span></summary>'
            f'<div class="ic">{rows}{pf_huquq() if huquq else ""}</div></details>')
def pf_fan_blok(k, yid=None):
    L = PF["fan"].get(k) or []; D = PF.get("fan_dastur", {}).get(k) or []
    if not L and not D and not (yid and PF["yonalish"].get(yid)): return ""
    out = ""
    if L:
        li = ""
        for x in L:
            g = (f'<span class="tag ok">tasdiqlangan</span> Guvohnoma № {e(x["guv"])} · {sana_uz(x["guv_sana"])}' if x.get("guv") else f'<span class="muted">platformaga joylangan: {sana_uz(x["sana"])}</span>')
            ya = ' <span class="tag a">yaqin fan</span>' if x.get("yaqin") else ""
            mu = f'<br><span class="small">Muallif(lar): {e(x["muallif"])}</span>' if x.get("muallif") else ""
            li += (f'<li><a href="{e(x["url"])}" target="_blank" rel="noopener"><b>{e(x["nom"])}</b></a>{ya}<br>'
                   f'<span class="small muted">{e(x["tur"])}</span> · <span class="small">{g}</span>{mu}</li>')
        izoh = ("Ushbu fan nomi bilan aynan mos namuna topilmadi — mazmuni yaqin fan namunalari berildi." if all(x.get("yaqin") for x in L)
                else "Kasbiy ta’limni rivojlantirish instituti tomonidan tasdiqlangan (guvohnoma berilgan) o‘qitish materiallari va o‘quv adabiyotlar — namuna sifatida.")
        out += f'<details class="mv pf" open><summary>⭐ Namuna materiallar — edu.profedu.uz <span class="muted small">({len(L)} ta)</span></summary><div class="ic"><p class="small muted">{izoh}</p><ul class="pf-l">{li}</ul></div></details>'
    if D:
        li = "".join(f'<li><a href="{e(x["url"])}" target="_blank" rel="noopener"><b>{e(x["nom"])}</b></a>' + (f' <span class="muted small">({e(x["kod"])})</span>' if x.get("kod") else "") + f'<br><span class="small muted">{e(x["tur"])} · tasdiqlangan/joylangan: {sana_uz(x["sana"])}</span></li>' for x in D)
        out += f'<details class="mv pf"><summary>📘 Umumta’lim fan dasturlari — edu.profedu.uz <span class="muted small">({len(D)} ta)</span></summary><div class="ic"><ul class="pf-l">{li}</ul></div></details>'
    if yid: out += pf_yon_blok(yid, huquq=False)
    out += pf_huquq()
    return f'<div class="pf-w" style="margin-bottom:22px">{out}</div>'

TOIFA = {"kasbiy": ("Kasbiy (spes) fanlar", "k"), "amaliyot": ("Amaliyot", "a"), "umumtalim": ("Umumta’lim fanlari", "u")}

# Tayyor materiallar (RTR paketlari)
STATIK = {}
if sys.argv[2] != "none":
    STATIK[("moda-tikuv-texnologiyasi", "zamonaviy-tikuv-jihozlari", "1")] = {
        "json": "data/rtr/zamonaviy-tikuv-jihozlari.json", "base": "materiallar/zamonaviy-tikuv-jihozlari/",
        "paket": "materiallar/zamonaviy-tikuv-jihozlari/index.html",
        "manba": "«Zamonaviy tikuv jihozlari» (UKM.4) raqamli ta’lim resursi",
    }
    # Modulli umumta'lim fanlari: manba — _manba/rtr/<fan>/ (ixcham matn), rtr_yig.py uni RTR JSON'ga aylantiradi (data/rtr/<fan>-<N>sem.json)
    sys.path.insert(0, os.path.join(SRC, "rtr"))
    import rtr_yig as _rtr_yig  # noqa: E402
    for _pk in _rtr_yig.yig(os.path.join(SRC, "rtr"), sys.argv[2], log=print):
        STATIK[(_pk["yonalish"], _pk["fan"], _pk["sem"])] = {"json": "data/rtr/" + _pk["fayl"], "base": "", "paket": "", "manba": _pk["manba"]}
RTR_TIKUV = json.load(open(os.path.join(sys.argv[2], "zamonaviy-tikuv-jihozlari.json"), encoding="utf-8")) if sys.argv[2] != "none" else None
# Barcha tayyor RTR paketlari (qidiruv va data/rtr nusxasi uchun): fayl nomi -> (STATIK kaliti, JSON)
RTR_ALL = {}
for _k, _v in STATIK.items():
    _fn = os.path.basename(_v["json"])
    RTR_ALL[_fn] = (_k, json.load(open(os.path.join(sys.argv[2], _fn), encoding="utf-8")))

# ---------- Sahifa qolipi ----------
NAV = [("", "Fanlar"), ("lab/", "Virtual laboratoriya"), ("kasblar/", "Kasblar xaritasi"), ("oyinlar/", "Sinf o‘yinlari"), ("yongin/", "Yong‘in xavfsizligi"), ("avtotest/", "Yo‘l harakati va Avtotest"), ("avtotestonline/", "Avtotest online"), ("onlinekurs/", "Onlayn kurs"), ("oquvchi/", "O‘quvchilar"), ("yoshlar/", "Yoshlar ittifoqi"), ("eski/", "Eski versiya")]

def page(path, title, desc, body, active=None, scripts=(), noindex=False, abs_root=False, body_cls=""):
    depth = path.count("/")
    R = "/" if abs_root else "../" * depth
    nav = "".join(f'<a href="{R}{u}"{" aria-current=page" if active == u else ""}>{t}</a>' for u, t in NAV)
    full_title = f"{title} · {NOM} e-bazasi" if title != NOM else f"Fanlar — {NOM} e-bazasi"
    canon = DOMEN + "/" + re.sub(r"index\.html$", "", path)
    def _v(s):  # lab-3d.js tez-tez yangilanadi: versiya fayl mazmunidan olinadi (brauzer keshi eskirib qolmasin)
        if s not in ("lab-3d.js", "kasb-xarita.js", "lab.js", "rtr.js", "yongin.js", "yongin-rasm.js", "kabinet.js", "admin.js", "oquvchi.js", "sayt.css", "tatil.js", "fanlar.js"): return "3"
        import hashlib; return hashlib.md5(open(os.path.join(SRC, "assets", s), "rb").read()).hexdigest()[:8]
    sc = "".join(f'<script src="{R}assets/{s}?v={_v(s)}" defer></script>' for s in ("sayt.js",) + tuple(scripts))
    html = f"""<!doctype html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(full_title)}</title>
<meta name="description" content="{e(desc)}">
{'<meta name="robots" content="noindex">' if noindex else f'<link rel="canonical" href="{e(canon)}">'}
<meta property="og:title" content="{e(full_title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="uz_UZ">
<meta name="theme-color" content="#142450">
<link rel="icon" href="{R}assets/logo-48.png" type="image/png" sizes="48x48">
<link rel="icon" href="{R}assets/logo-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="{R}assets/apple-touch-icon.png">
<meta property="og:image" content="{DOMEN}/assets/og.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&family=Unbounded:wght@500;600;700&display=swap">
<link rel="stylesheet" href="{R}assets/sayt.css?v={_v('sayt.css')}">
<script>(function(){{var m=new Date(Date.now()+(new Date().getTimezoneOffset()+300)*6e4).getMonth(),q=new URLSearchParams(location.search).get('fasl');document.documentElement.setAttribute('data-fasl',/^(kuz|qish|bahor|yoz)$/.test(q||'')?q:(m==11||m<2?'qish':m<5?'bahor':m<8?'yoz':'kuz'));}})();</script>
</head>
<body data-root="{R}"{f' class="{body_cls}"' if body_cls else ""}>
<a class="sr" href="#asosiy">Asosiy qismga o‘tish</a>
<header class="top"><div class="wrap">
<a class="brand" href="{R}" aria-label="Fanlar — bosh sahifa"><picture><source srcset="{R}assets/logo-96.webp" type="image/webp"><img src="{R}assets/logo-96.png" width="44" height="44" alt=""></picture><span><b>{NOM}</b><span>Fanlar e-bazasi</span></span></a>
<button class="burger" aria-label="Menyu" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
<nav class="nav" aria-label="Asosiy menyu">{nav}<a class="btn sm" href="{R}kabinet/">O‘qituvchi kabineti</a></nav>
</div></header>
<main id="asosiy">
{body}
</main>
<footer class="foot ixcham"><div class="wrap"><div class="copy">
<span>© 2026 {NOM} e-bazasi</span>
<span>Fan va soatlar: kasb-emis.edu.uz o‘quv rejalari (05.11.2026)</span>
<span><a href="{R}eski/">Eski versiya</a> · <a href="{R}kabinet/">O‘qituvchi kabineti</a> · <a href="https://kuvonch.uz" rel="noopener">kuvonch.uz</a></span>
</div></div></footer>
{sc}
</body>
</html>"""
    fp = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(fp), exist_ok=True)
    open(fp, "w", encoding="utf-8").write(html)
    return R

def hero(kicker, h1, lead, crumbs=None, extra="", small=True, fasl=False):
    cr = ""
    if crumbs:
        cr = '<nav class="crumbs" aria-label="Yo‘l">' + ' <span aria-hidden="true">/</span> '.join(f'<a href="{u}">{e(t)}</a>' if u else f"<span>{e(t)}</span>" for t, u in crumbs) + "</nav>"
    return (f'<section class="hero{" kichik" if small else ""}"{" data-fasl-hero" if fasl else ""}><canvas aria-hidden="true"></canvas><div class="wrap">{cr}'
            + (f'<span class="kicker" data-fasl-kicker>{kicker}</span>' if kicker else "")
            + f"<h1>{h1}</h1>" + (f'<p class="lead">{lead}</p>' if lead else "") + extra + f"</div>{HILLS}</section>")

def plan_of(f):
    return {s: {"jami": f["jami_soat"][s], "auditoriya": f["auditoriya_soat_taxminiy"].get(s)} for s in f["jami_soat"]}

def norm(s):
    return re.sub(r"\s+", " ", re.sub(r"[ʻʼ‘’`´'\"«»“”]", "", str(s).lower())).strip()

def sem_txt(ss):
    ss = sorted({int(s) for s in ss})
    return (f"{ss[0]}–{ss[-1]}" if len(ss) > 1 and ss[-1] - ss[0] == len(ss) - 1 else ", ".join(map(str, ss))) + "-semestr"

def ynom(y):
    # Guruh raqamlarisiz nom; bir mutaxassislikda 2 ta o'quv reja bo'lsa — reja raqami qoladi
    return y["mutaxassislik"].replace("(o'quv reja ", "(o‘quv reja ") if sum(1 for x in Y if x["qisqa"] == y["qisqa"]) > 1 else y["qisqa"]

# Umumta'lim fanlari — barcha mutaxassisliklar uchun bitta umumiy sahifa (Firestore'da yonalish = "umumtalim")
UM = {}
for y in Y:
    for f in y["fanlar"]:
        if f["toifa"] == "umumtalim":
            UM.setdefault(f["id"], {"f": f, "L": []})["L"].append((y, f))
from collections import Counter
def um_fan(fid):
    L = UM[fid]["L"]; f0 = UM[fid]["f"]
    sems = sorted({s for _, f in L for s in f["jami_soat"]}, key=int)
    js, au = {}, {}
    for s in sems:
        c = Counter((f["jami_soat"][s], f["auditoriya_soat_taxminiy"].get(s)) for _, f in L if s in f["jami_soat"])
        (j, a), _n = c.most_common(1)[0]; js[s] = j; au[s] = a
    return {"id": fid, "nomi": f0["nomi"], "toifa": "umumtalim", "jami_soat": js, "auditoriya_soat_taxminiy": au}
UMF = sorted((um_fan(k) for k in UM), key=lambda f: norm(f["nomi"]))
UMY = {"id": "umumtalim", "qisqa": "Umumta’lim fanlari", "mutaxassislik": "Umumta’lim fanlari (barcha mutaxassisliklar)", "kod": "", "hozirgi_kurs": 0, "talim_shakli": "", "guruhlar": []}
YS = sorted(Y, key=lambda y: norm(ynom(y)))

def fan_url(yid, fid, R):
    return f"{R}yonalish/{yid}/fan/{fid}/"

def fk_card(yid, f, R, meta):
    ok = any(yi == yid and fi == f["id"] for (yi, fi, s) in STATIK)
    t = f["toifa"]; nom, c = TOIFA[t]
    nm = norm(f["nomi"] + " " + (f.get("nomi_kasb_emis") or "") + " " + ("" if yid == "umumtalim" else ynom(YID[yid])))
    return (f'<a class="card fk" href="{fan_url(yid, f["id"], R)}" data-t="{"umumtalim" if t == "umumtalim" else "kasbiy"}" data-k="{yid}|{f["id"]}" data-n="{e(nm)}">'
            f'<span class="fk-t"><span class="tag {c}">{nom.replace(" fanlari", "").replace(" fanlar", "").replace(" (spes)", "")}</span><span class="tag ok" data-mat{"" if ok else " hidden"}>material bor</span>{(f'<span class="tag nm" title="edu.profedu.uz namunasi">{PF_TAG[_h]}</span>') if (_h := pf_holat(yid + "|" + f["id"])) else ""}</span>'
            f'<h3>{e(f["nomi"])}</h3><span class="meta">{meta}</span></a>')

# ---------- Virtual laboratoriyalar (_manba/lab/*.json) ----------
LAB_DIR = os.path.join(SRC, "lab")
LABS = {}
if os.path.isdir(LAB_DIR):
    for _fn in sorted(os.listdir(LAB_DIR)):
        if _fn.endswith(".json"):
            _d = json.load(open(os.path.join(LAB_DIR, _fn), encoding="utf-8"))
            LABS[_d["id"]] = _d
# Jihoz pasportidagi haqiqiy 3D modellar (Sketchfab): _manba/lab-3d-modellar.json — {jihoz nomi: [uid, model nomi, muallif]}
_mf = os.path.join(SRC, "lab-3d-modellar.json")
if os.path.isfile(_mf):
    _M3 = json.load(open(_mf, encoding="utf-8"))
    for _d in LABS.values():
        for _j in _d.get("jihozlar", []):
            if _j["nomi"] in _M3:
                _j["sf"] = _M3[_j["nomi"]]
# «Zamonaviy texnika · 3D»: _manba/lab-zamonaviy.json dagi har bir model o'zining `labs` ro'yxatidagi laboratoriyalarga biriktiriladi
_zf = os.path.join(SRC, "lab-zamonaviy.json")
if os.path.isfile(_zf):
    for _z in json.load(open(_zf, encoding="utf-8")):
        for _l in _z.get("labs", []):
            if _l in LABS:
                LABS[_l].setdefault("zamonaviy", []).append({k: v for k, v in _z.items() if k != "labs"})
    for _d in LABS.values():
        for _a in (_d.get("meros") or []):
            if not _d.get("zamonaviy") and LABS.get(_a, {}).get("zamonaviy"):
                _d["zamonaviy"] = LABS[_a]["zamonaviy"]
def lab_tayyor(L):
    """«meros» — boshqa laboratoriyadan jihoz, mashq va qoidalarni olish (masalan, Fizika va astronomiya ← Fizika)."""
    if L.get("_ok"):
        return L
    L["_ok"] = 1
    J, Sm, X, T = [], [], [], []
    for a in L.get("meros", []):
        A = lab_tayyor(LABS[a]); J += A["jihozlar"]; Sm += A["sim"]; X += A.get("xavfsizlik", []); T += A.get("test", [])
    own = {j["id"] for j in L.get("jihozlar", [])}; owns = {x["id"] for x in L.get("sim", [])}
    L["jihozlar"] = [j for j in J if j["id"] not in own] + L.get("jihozlar", [])
    L["sim"] = [x for x in Sm if x["id"] not in owns] + L.get("sim", [])
    L["xavfsizlik"] = list(dict.fromkeys(L.get("xavfsizlik", []) + X))[:12]
    L["test"] = L.get("test", []) + T
    return L
for _L in list(LABS.values()):
    lab_tayyor(_L)
    _ji = {j["id"] for j in _L["jihozlar"]}; _si = {x["id"] for x in _L["sim"]}
    for _j in _L["jihozlar"]:
        assert not _j.get("sim") or _j["sim"] in _si, f'{_L["id"]}: {_j["id"]} -> {_j.get("sim")} topilmadi'
def lab_aniq(yid, f):
    for L in LABS.values():
        if f["id"] in L.get("fanlar", []) and (not L.get("yonalishlar") or yid in L["yonalishlar"]):
            return L["id"]
    return None
def lab_of(yid, f):
    l = lab_aniq(yid, f)
    if l:
        return l
    if f["toifa"] == "amaliyot":
        return "ustaxona-" + yid if ("ustaxona-" + yid) in LABS else None
    return None
def ustaxonalar():
    """Amaliyot fanlari uchun: yo'nalishning barcha kasbiy laboratoriyalari bitta ustaxonada."""
    for y in Y:
        if not any(f["toifa"] == "amaliyot" and not lab_aniq(y["id"], f) for f in y["fanlar"]):
            continue
        lids = []
        for f in y["fanlar"]:
            if f["toifa"] == "kasbiy":
                l = lab_of(y["id"], f)
                if l and l not in lids and LABS[l].get("amaliyotga", True):
                    lids.append(l)
        if not lids:
            continue
        J, Sm, X, T = [], [], [], []
        for l in lids:
            L = LABS[l]
            for j in L["jihozlar"]:
                j2 = dict(j, id=l + "--" + j["id"], zona=L.get("qisqa") or L["nomi"])
                if j.get("sim"):
                    j2["sim"] = l + "--" + j["sim"]
                J.append(j2)
            Sm += [dict(x, id=l + "--" + x["id"]) for x in L["sim"]]
            X += L.get("xavfsizlik", [])[:3]; T += L.get("test", [])
        hid = "ustaxona-" + y["id"]
        LABS[hid] = {"id": hid, "_ok": 1, "_hub": [l for l in lids], "e": "🏭", "xona": LABS[lids[0]].get("xona", "ustaxona"),
                     "nomi": f"{ynom(y)}: amaliyot ustaxonasi", "qisqa": "Amaliyot ustaxonasi",
                     "tavsif": f"O‘quv va ishlab chiqarish amaliyoti uchun «{ynom(y)}» mutaxassisligining barcha virtual laboratoriyalari bitta ustaxonada: {len(J)} ta jihoz va {len(Sm)} ta virtual mashq.",
                     "fanlar": [], "jihozlar": J, "sim": Sm, "xavfsizlik": list(dict.fromkeys(X))[:12], "test": T}
def lab_fanlari(lid):
    """Laboratoriyadan foydalanadigan fanlar: [(nomi, url, yonalish nomi)]"""
    L, R = [], []
    for f in UMF:
        if lab_of("umumtalim", f) == lid:
            R.append((f["nomi"], f'yonalish/umumtalim/fan/{f["id"]}/', "Umumta’lim"))
    for y in YS:
        for f in y["fanlar"]:
            if f["toifa"] != "umumtalim" and lab_of(y["id"], f) == lid:
                R.append((f["nomi"], f'yonalish/{y["id"]}/fan/{f["id"]}/', ynom(y)))
    return R
def lab_qator(R, yid, f):
    lid = lab_of(yid, f)
    if not lid:
        return ""
    L = LABS[lid]
    return (f'<div class="lab-q"><span class="lab-q-t">{L.get("e", "🔬")} Virtual laboratoriya · <b>{e(L["nomi"])}</b>'
            f'<small>{len(L["jihozlar"])} ta jihoz · {len(L["sim"])} ta virtual mashq · slaydlar · sinov</small></span>'
            f'<a class="btn sm" href="{R}lab/{lid}/">Laboratoriyaga kirish</a></div>')
LTABS = [("xona", "Xona va jihozlar"), ("slayd", "Slaydlar"), ("ishlat", "Virtual ishlatish"), ("sinov", "Sinov"), ("xavf", "Xavfsizlik")]
def lab_page(lid):
    L = LABS[lid]; R = "../../"
    if L.get("_hub") and not L.get("zamonaviy"):
        zz = {z["id"]: z for l in L["_hub"] for z in LABS[l].get("zamonaviy", [])}
        if zz: L["zamonaviy"] = list(zz.values())
    fl = lab_fanlari(lid)
    chips = "".join(f'<a class="chip" href="{R}{u}">{e(n)}<span style="opacity:.7;font-weight:500">· {e(yn)}</span></a>' for n, u, yn in fl[:10])
    extra = f'<div class="chips" style="margin-top:14px">{chips}</div>' if chips else ""
    b = hero("", f'{L.get("e", "🔬")} {e(L["nomi"])}', e(L.get("tavsif", "")), crumbs=[("Fanlar", R), ("Virtual laboratoriyalar", R + "lab/"), (L.get("qisqa") or L["nomi"], None)], extra=extra)
    tb = "".join(f'<button data-t="{k}">{t}' + (f'<span class="cnt">{len(L["sim"])}</span>' if k == "ishlat" and L["sim"] else '<span class="cnt"></span>') + "</button>" for k, t in LTABS + ([("zamon", "Zamonaviy texnika · 3D")] if L.get("zamonaviy") else []))
    def li(xs): return "".join(f"<li>{e(x)}</li>" for x in xs)
    roy = ""
    for i, j in enumerate(L["jihozlar"]):
        roy += (f'<details class="mv" id="j-{e(j["id"])}"><summary><span class="no">{i + 1:02d}</span>{e(j.get("e", ""))} {e(j["nomi"])}</summary><div class="ic doc">'
                + (f'<p>{e(j["vazifa"])}</p>' if j.get("vazifa") else "")
                + (f'<h4>Tuzilishi</h4><ol>{li(j["tuzilish"])}</ol>' if j.get("tuzilish") else "")
                + (f'<h4>Ishlatish tartibi</h4><ol>{li(j["ishlatish"])}</ol>' if j.get("ishlatish") else "")
                + (f'<h4>Xavfsizlik</h4><ul>{li(j["xavfsizlik"])}</ul>' if j.get("xavfsizlik") else "") + "</div></details>")
    nomlar = ", ".join(j["nomi"] for j in L["jihozlar"])[:600]
    fan0 = fl[0][0] if fl else L["nomi"]
    data = {k: v for k, v in L.items() if not k.startswith("_")}
    data["fanlar_nomi"] = list(dict.fromkeys(n for n, _, _ in fl))[:6]
    data["texnikum"] = NOM
    js = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    b += f"""<section class="blk"><div class="wrap">
<div id="fan" hidden data-fan="{e(fan0)}" data-yn="{e('Virtual laboratoriya «' + L['nomi'] + '», jihozlar: ' + nomlar)}" data-toifa="{'umumtalim' if any(yn == 'Umumta’lim' for _, _, yn in fl) else 'kasbiy'}" data-plan="{{}}"></div>
<div id="lab" data-id="{e(lid)}">
<div class="lab-top"><div class="lab-hol"></div></div>
<div data-tabs data-hash><div class="tabs" role="tablist">{tb}</div>
<div data-p="xona"><div class="lab-royxat"><div class="toolbar" style="margin-top:22px"><h3 style="margin:0">Jihozlar pasporti</h3><span class="sp"></span><button type="button" class="btn ghost sm" data-pasport-chop>🖨 Chop etish</button></div>{roy}</div></div>
<div data-p="slayd"><noscript><p class="note">Slaydlarni ko‘rish uchun brauzerda JavaScript yoqilgan bo‘lishi kerak.</p></noscript></div>
<div data-p="ishlat"></div><div data-p="sinov"></div><div data-p="xavf"></div>{'<div data-p="zamon"></div>' if L.get("zamonaviy") else ""}
</div></div>
<script type="application/json" id="lab-json">{js}</script>
</div></section>"""
    page(f"lab/{lid}/index.html", f'{L["nomi"]} — virtual laboratoriya',
         f'«{L["nomi"]}» virtual laboratoriyasi: {len(L["jihozlar"])} ta jihoz bilan tanishish, slaydlar, ekranda virtual ishlatish va sinov. {NOM}.',
         b, active="lab/", scripts=("lab-sim.js", "lab-sim-texnik.js", "lab-sim-it.js", "lab-sim-xizmat.js", "lab.js") + (("lab-3d.js",) if L.get("zamonaviy") else ()) + ("t1-kuvi.js",))
def lab_card(lid, R, izoh=""):
    L = LABS[lid]
    em = " ".join(j.get("e", "") for j in L["jihozlar"][:7])
    return (f'<a class="card lab-k" href="{R}lab/{lid}/" data-n="{e(norm(L["nomi"] + " " + izoh + " " + " ".join(j["nomi"] for j in L["jihozlar"])))}"><span class="lab-ke">{L.get("e", "🔬")}</span><span><h3>{e(L["nomi"])}</h3>'
            f'<span class="meta">{len(L["jihozlar"])} ta jihoz · {len(L["sim"])} ta virtual mashq{(" · " + e(izoh)) if izoh else ""}</span><span class="lab-kj" aria-hidden="true">{em}</span></span></a>')
def kasb_xarita():
    """Kasblar xaritasi: dunyo (ILOSTAT) va O'zbekiston (Milliy statistika qo'mitasi) — assets/kasb-xarita.js + kasb-xarita.json."""
    R = "../"
    b = hero("", "Kasblar xaritasi", "Dunyoning qaysi davlatida qaysi kasb egalari ko‘p va qayerda maosh yuqori — rasmiy statistika asosida. Xaritani O‘zbekistonga yaqinlashtirsangiz, viloyatlar bo‘yicha o‘rtacha ish haqi ko‘rinadi.",
             crumbs=[("Fanlar", R), ("Kasblar xaritasi", None)])
    b += """<section class="blk"><div class="wrap"><div id="kx"><noscript><p class="note">Xaritani ko‘rish uchun brauzerda JavaScript yoqilgan bo‘lishi kerak.</p></noscript></div>
<div class="note" style="margin-top:16px"><b>Qanday o‘qiladi?</b> «Maosh» rejimida kasb guruhini tanlang — to‘q rangli davlatlarda shu guruh ko‘proq maosh oladi. «Kasb ulushi» rejimida kasbni tanlang — to‘q rangli davlatlarda band aholining kattaroq qismi shu kasbda ishlaydi. Davlatni bosing — o‘ng tomonda batafsil ma’lumot chiqadi. Maosh dollarda berilgan, lekin narxlar har davlatda har xil: yuqori maosh har doim ham yuqori turmush darajasini bildirmaydi.</div></div></section>"""
    page("kasblar/index.html", "Kasblar xaritasi", "Dunyo va O‘zbekiston bo‘yicha kasblar xaritasi: qaysi davlatda qaysi kasb ko‘p, qayerda maosh yuqori — rasmiy statistika asosida. " + NOM + ".", b, active="kasblar/", scripts=("kasb-xarita.js", "t1-kuvi.js"))
YX_CSS = """<style>
.yx-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 18px;position:sticky;top:64px;z-index:5;background:var(--bg);padding:8px 0}
.yx-tabs button{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:8px 14px;font:600 14.5px var(--body);cursor:pointer;color:var(--ink)}
.yx-tabs button[aria-selected=true]{background:#c0392b;border-color:#c0392b;color:#fff}
.yx-h{font-family:var(--head);font-size:22px;margin:30px 0 12px}
.yx-alarm{background:#fdecea;border:2px solid #c0392b;border-radius:var(--r);padding:14px 18px;font-size:16px}
.yx-alarm a{color:#c0392b;font-weight:800;font-size:20px}
.yx-steps{list-style:none;counter-reset:s;padding:0;margin:0;display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}
.yx-steps li{counter-increment:s;background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:16px;position:relative}
.yx-steps li:before{content:counter(s);position:absolute;top:-10px;left:14px;background:#c0392b;color:#fff;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:700}
.yx-steps b{display:block;margin:6px 0 4px}.yx-steps span{font-size:14.5px;color:var(--muted)}
.yx-g2{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));margin-top:16px}
.yx-g4{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}.yx-g4 p{margin:4px 0 0;font-size:14.5px;color:var(--muted)}
.yx-g5{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(170px,1fr))}
.yx-k{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:14px}.yx-k i{font-style:normal;background:var(--tint);color:var(--a);font-weight:700;border-radius:8px;padding:2px 9px;margin-right:6px}.yx-k span{display:block;font-size:14px;color:var(--muted);margin-top:6px}
.yx-idea{font-weight:600;margin:14px 0 0;color:#c0392b}
.yx-ol{margin:6px 0 0;padding-left:20px}.yx-ol li{margin:4px 0}
.yx-warn{color:#c0392b;font-weight:600}
.yx-t{width:100%;border-collapse:collapse;font-size:14.5px}.yx-t th,.yx-t td{border-bottom:1px solid var(--line);padding:9px 10px;text-align:left;vertical-align:top}.yx-t th{background:var(--tint);font-size:13.5px}
.yx-chk td:nth-child(3),.yx-chk td:nth-child(4){text-align:center}.yx-chk input[type=radio]{width:20px;height:20px;accent-color:var(--a)}
.yx-chk td input:not([type]){width:100%;min-width:140px;border:1px solid var(--line);border-radius:7px;padding:6px 8px;font:inherit}
.yx-form{display:grid;gap:14px;margin-top:14px}.yx-row{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.yx-row label{display:grid;gap:4px;font-size:14px;font-weight:600}.yx-row input{border:1px solid var(--line);border-radius:9px;padding:9px 11px;font:15px var(--body);background:var(--card)}
.yx-btns{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
.yx-stat{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))}.yx-stat div{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:14px}.yx-stat b{font-size:28px;display:block;font-family:var(--head)}.yx-stat span{font-size:13.5px;color:var(--muted)}
.yx-red,.yx-red b{color:#c0392b!important}.yx-okt{color:#1e8449;font-weight:600}
.yx-kam{display:block;font-size:13.5px;margin:3px 0;color:#c0392b}.yx-kam.ok{color:#1e8449;text-decoration:line-through}.yx-kam small{text-decoration:none}
.yx-del{border:0;background:none;color:var(--muted);cursor:pointer;font-size:16px}
.yx-tst{max-width:720px}.yx-tst label{display:grid;gap:4px;font-weight:600;font-size:14px}.yx-tst input{border:1px solid var(--line);border-radius:9px;padding:9px 11px;font:15px var(--body)}
.yx-var{display:grid;gap:8px}.yx-var button{text-align:left;border:1px solid var(--line);background:var(--card);border-radius:10px;padding:12px 14px;font:15px var(--body);cursor:pointer;color:var(--ink)}
.yx-var button:hover:not(:disabled){border-color:var(--a)}.yx-var button.ok{background:#e8f6ee;border-color:#1e8449}.yx-var button.no{background:#fdecea;border-color:#c0392b}
.yx-big{font-size:34px;font-weight:700;font-family:var(--head);margin:6px 0}
.yx-ai{max-width:860px}.yx-aih{display:flex;gap:12px;align-items:center;margin-bottom:12px}.yx-gem{font-size:26px;width:46px;height:46px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(135deg,#4285f4,#9b72cb,#d96570);color:#fff}
.yx-log{max-height:460px;overflow:auto;display:grid;gap:10px;margin-bottom:10px}
.yx-m{padding:10px 14px;border-radius:12px;font-size:15px;max-width:92%}.yx-m p{margin:4px 0}.yx-m ul{margin:4px 0;padding-left:20px}
.yx-m.u{background:var(--tint);justify-self:end;white-space:pre-wrap}.yx-m.a{background:var(--card);border:1px solid var(--line)}
.yx-tez{margin:6px 0 10px}.yx-tez .chip{cursor:pointer;border:1px solid var(--line);font:13.5px var(--body)}
.yx-af{display:flex;gap:8px;align-items:flex-end}.yx-af textarea{flex:1;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font:15px var(--body);resize:vertical}
.yx-mdl{font-size:12px;color:var(--muted);margin-top:6px;text-align:right}
.yx-gout{margin-top:10px;background:var(--card);border:1px solid var(--line);border-left:4px solid #9b72cb;border-radius:var(--r-s);padding:10px 16px}.yx-wait{color:var(--muted)}
.yx-lead{font-size:16px;color:var(--muted);margin:0 0 14px}
.yx-im svg{display:block;width:100%;height:auto;border-radius:12px}
.yx-steps li .yx-im{margin:6px 0 8px}
.yx-vz{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}
.yx-vc{display:flex;flex-direction:column;gap:8px;padding:14px}.yx-vc h3{margin:4px 0 0;font-size:18px}
.yx-nima{margin:0;color:var(--muted);font-size:14.5px}
.yx-ql b{display:block;font-size:14px;margin:8px 0 2px}.yx-ok{color:#1e8449}.yx-no{color:#c0392b}
.yx-ha,.yx-yoq{margin:2px 0;padding-left:0;list-style:none;font-size:14.5px}
.yx-ha li,.yx-yoq li{position:relative;padding:3px 0 3px 24px}
ul.yx-ha li:before{content:"✓";position:absolute;left:4px;color:#1e8449;font-weight:800}
.yx-yoq li:before{content:"✕";position:absolute;left:5px;color:#c0392b;font-weight:800}
ol.yx-ha{counter-reset:n}ol.yx-ha li{counter-increment:n}ol.yx-ha li:before{content:counter(n);position:absolute;left:0;top:4px;width:18px;height:18px;border-radius:50%;background:#1e8449;color:#fff;font-size:11.5px;font-weight:700;display:grid;place-items:center}
.yx-yoq{background:#fdf0ee;border-radius:8px;padding:4px 8px}
.yx-tk{margin:8px 0 0;font-size:14px;background:var(--tint);border-radius:8px;padding:8px 10px}
.yx-pass{margin-bottom:16px}.yx-p4{display:grid;gap:10px;grid-template-columns:repeat(4,1fr)}.yx-p4 figure{margin:0;text-align:center}.yx-p4 svg{width:100%;height:auto;display:block}
.yx-p4 figcaption{font-size:13.5px;font-weight:600;margin-top:4px}.yx-p4.sm{gap:6px}.yx-p4.sm figcaption{font-size:12px}
@media (max-width:640px){.yx-p4{grid-template-columns:repeat(2,1fr)}.yx-tabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-left:-16px;margin-right:-16px;padding:8px 16px}.yx-tabs button{flex:none}}
.yx-fil{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 14px}.yx-fil button[data-f]{border:1px solid var(--line);background:var(--card);border-radius:99px;padding:6px 12px;font:600 13.5px var(--body);cursor:pointer;color:var(--ink)}
.yx-fil button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}.yx-sp{flex:1}
.yx-5d{display:grid;gap:16px;grid-template-columns:minmax(220px,340px) 1fr;align-items:start;margin-bottom:16px;border:2px solid #c0392b}.yx-5d h3{margin:4px 0 10px;font-size:21px}
@media (max-width:640px){.yx-5d{grid-template-columns:1fr}}
.yx-sinf td:nth-child(n+2):nth-child(-n+5),.yx-sinf th:nth-child(n+2):nth-child(-n+5){text-align:center;font-size:17px;font-weight:800}.yx-sinf th small{font-weight:500;font-size:11.5px}
.yx-uyt{display:grid;gap:6px;margin:6px 0 10px}.yx-uyt label{display:flex;gap:8px;align-items:center;font-size:14.5px;cursor:pointer}.yx-uyt input{width:19px;height:19px;accent-color:#1e8449}
.yx-dlg{display:grid;gap:6px;max-width:760px}.yx-dlg p{margin:0;padding:8px 12px;border-radius:10px;font-size:15px;max-width:88%}.yx-dlg .d{background:var(--tint)}.yx-dlg .s{background:#fdecea;justify-self:end}
.yx-myr{display:grid;gap:8px;margin-top:8px}.yx-myr label{display:grid;gap:3px;font-size:13.5px;font-weight:600}.yx-myr input{border:1px solid var(--line);border-radius:9px;padding:8px 10px;font:15px var(--body);background:var(--card)}
@media print{.yx-fil,[data-pr],#yx-uyr,#yx-myk{display:none!important}}
.yx-ic{display:inline-block;vertical-align:-5px;margin-right:6px}
.yx-tels{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));margin-bottom:16px}
a.card.yx-tel{display:flex;gap:12px;align-items:center;text-decoration:none;color:var(--ink);padding:12px}.yx-tel b{display:block}.yx-tel span{font-size:13.5px;color:var(--muted)}.yx-tel:hover{border-color:#c0392b}
@media print{.yx-vc{break-inside:avoid}}
@media print{.top,.foot,.hero,.yx-tabs,.yx-btns,.yx-del,.yx-ai,.kv-fab{display:none!important}.yx-t{font-size:12px}}
</style>"""

def yongin():
    """Yong'in xavfsizligi: qoidalar, oylik ichki tekshiruv (nazorat varaqasi + elektron jurnal), test, Gemini yordamchi — assets/yongin.js."""
    R = "../"
    b = hero("", "Yong‘in xavfsizligi", "Yong‘in xavfsizligi talablariga rioya etilishini ichki tekshirish tizimi: qoidalar, oylik nazorat varaqasi, elektron jurnal, xodim va o‘quvchilar uchun test hamda Gemini yordamchi.",
             crumbs=[("Fanlar", R), ("Yong‘in xavfsizligi", None)])
    b += YX_CSS + '<section class="blk"><div class="wrap"><div id="yx"><noscript><p class="note">Bo‘limdan foydalanish uchun brauzerda JavaScript yoqilgan bo‘lishi kerak.</p></noscript></div></div></section>'
    page("yongin/index.html", "Yong‘in xavfsizligi", "Yong‘in xavfsizligi talablariga rioya etilishini ichki tekshirish: qoidalar, oylik nazorat varaqasi, elektron jurnal, test va Gemini yordamchi. " + NOM + ".", b, active="yongin/", scripts=("bulut.js", "yongin-rasm.js", "yongin.js"))

def lab_katalog():
    R = "../"
    nj = sum(len(L["jihozlar"]) for k, L in LABS.items() if not L.get("_hub")); ns = sum(len(L["sim"]) for k, L in LABS.items() if not L.get("_hub"))
    b = hero("", "Virtual laboratoriyalar", f"Har bir fan uchun virtual xona: jihozlar bilan tanishish (vazifasi, tuzilishi, ishlatish tartibi, xavfsizlik), darsda ko‘rsatish uchun slaydlar, jihozlarni ekranda virtual ishlatish va sinov. Jami {len([1 for L in LABS.values() if not L.get('_hub')])} ta fan laboratoriyasi va {len([1 for L in LABS.values() if L.get('_hub')])} ta amaliyot ustaxonasi: {nj} ta jihoz, {ns} ta virtual mashq.",
             crumbs=[("Fanlar", R), ("Virtual laboratoriyalar", None)],
             extra='<div class="fq"><label for="lq" class="sr">Laboratoriya yoki jihoz qidirish</label><input type="search" id="lq" class="q-big" placeholder="Jihoz yoki fan: multimetr, tikuv mashinasi, kompas…" autocomplete="off"></div>')
    um = ""; seen = set()
    for f in UMF:
        l = lab_of("umumtalim", f)
        if l and l not in seen:
            seen.add(l); um += lab_card(l, R, f["nomi"] if f["nomi"] != LABS[l]["nomi"] else "")
    ks = ""
    for sid, snom, yids in SOHA:
        h = ""
        for yid in yids:
            y = YID.get(yid)
            if not y:
                continue
            cs, sn = "", set()
            L2 = sorted([f for f in y["fanlar"] if f["toifa"] != "umumtalim"], key=lambda f: (f["toifa"] != "kasbiy", norm(f["nomi"])))
            for f in L2:
                l = lab_of(yid, f)
                if l and l not in sn:
                    sn.add(l); cs += lab_card(l, R)
            if cs:
                h += f'<div class="ys"><div class="ys-h"><h3>{e(ynom(y))}</h3><span class="meta">{len(sn)} ta laboratoriya</span></div><div class="grid g3">{cs}</div></div>'
        if h:
            ks += f'<section class="fsek" data-lsek><h2>{e(snom)}</h2>{h}</section>'
    b += f"""<section class="blk katalog"><div class="wrap">
<div class="note" style="margin-bottom:8px"><b>Qanday foydalaniladi?</b> Laboratoriyaga kiring → stollardagi jihozni bosib pasportini o‘qing → «Slaydlar» bo‘limini proyektorda ko‘rsating → «Virtual ishlatish»da jihozni ekranda ishlatib ko‘ring → «Sinov» bilan bilimni tekshiring. Natijalar shu qurilmada saqlanadi.</div>
<p class="muted small" id="lsoni" aria-live="polite"></p>
<section class="fsek" data-lsek><h2>Umumta’lim fanlari <span class="muted">barcha mutaxassisliklar uchun</span></h2><div class="grid g3">{um}</div></section>
{ks}
<div class="empty" id="lbosh" hidden><p><b>Hech narsa topilmadi.</b></p><p class="muted small">Boshqa so‘z bilan qidiring.</p></div>
</div></section>
<script>(function(){{var q=document.getElementById('lq'),c=[].slice.call(document.querySelectorAll('.lab-k')),n=document.getElementById('lsoni');
function nm(s){{return s.toLowerCase().replace(/[ʻʼ‘’`´'"«»“”]/g,'').replace(/\\s+/g,' ').trim();}}
function go(){{var w=nm(q.value).split(' ').filter(Boolean),k=0,seen={{}};c.forEach(function(a){{var ok=w.every(function(x){{return a.getAttribute('data-n').indexOf(x)>=0;}});a.hidden=!ok;if(ok&&!seen[a.getAttribute('href')]){{seen[a.getAttribute('href')]=1;k++;}}}});
[].forEach.call(document.querySelectorAll('.ys'),function(y){{y.hidden=!y.querySelector('.lab-k:not([hidden])');}});[].forEach.call(document.querySelectorAll('[data-lsek]'),function(s){{s.hidden=!s.querySelector('.lab-k:not([hidden])');}});
n.textContent=k+' ta laboratoriya';document.getElementById('lbosh').hidden=k>0;}}
q.addEventListener('input',go);go();}})();</script>"""
    page("lab/index.html", "Virtual laboratoriyalar", "Har bir fan uchun virtual laboratoriya: jihozlar bilan tanishish, slaydlar, virtual ishlatish va sinov — Toshkent tuman 1-son texnikumi.", b, active="lab/", scripts=("t1-kuvi.js",))

# ---------- Fan viktorinasi (viktorina/) — har bir fan FAQAT o'z savollari bilan ----------
# Savollar banki: _manba/savollar/yig.py → data/test/<kalit>.json (+ Kuvi agent testlari agent/t/, sahifada qo'shiladi).
# Kalit: kasbiy va umumta'lim fanlari — fan id; amaliyot — <yonalish>--<fan> (mutaxassislik kasbiy fanlaridan meros).
sys.path.insert(0, os.path.join(SRC, "savollar"))
import yig as _yig  # noqa: E402
TEST_SONI = _yig.yig(MAL, OUT, ynom=lambda y: ynom(y), log=print)
def test_kalit(yid, f):
    return f"{yid}--{f['id']}" if f["toifa"] == "amaliyot" else f["id"]
def vik_url(R, yid, f, rej=""):
    return f'{R}viktorina/?fan={test_kalit(yid, f)}&amp;y={yid}' + (f"&amp;rej={rej}" if rej else "")
def oyin_qator(R, yid, f):
    n = TEST_SONI.get(test_kalit(yid, f), 0)
    if not n:
        return ""
    return (f'<div class="oyin-q"><span class="oyin-q-t">🎯 Fan viktorinasi · <b>{n} ta savol</b><small style="display:block;color:var(--muted);font-size:13px">Faqat shu fanning savollari: jonli viktorina, arqon tortish, yakka test va chop etiladigan test varaqasi</small></span>'
            f'<a class="btn sm" href="{vik_url(R, yid, f, "host")}">Jonli viktorina</a>'
            f'<a class="btn ghost sm" href="{vik_url(R, yid, f, "arqon")}">Arqon tortish</a>'
            f'<a class="btn ghost sm" href="{vik_url(R, yid, f, "solo")}">Yakka test</a>'
            f'<a class="kv-l" href="{vik_url(R, yid, f, "test")}">Test varaqasi</a>'
            f'<a class="kv-l" href="{vik_url(R, yid, f)}">Barcha o‘yinlar</a></div>')

# kuvonch.uz umumiy o'yinlari (oyin/ — avtomatik sinxron): fanlarga bog'lanmagan, «Sinf o'yinlari» sahifasida qo'shimcha sifatida
KUV = "https://kuvonch.uz/"
OYIN_DIR = "oyin/"
KUV_OYIN = [("viktorina.html", "Umumiy jonli viktorina", "Kuvonch Academy savollari (matematika, mantiq, zakovat va boshq.)."),
            ("arqon.html", "Umumiy arqon tortish", "1–10 jamoa, Kuvonch Academy mavzulari bo‘yicha."),
            ("jamoa.html", "Jamoaviy o‘yin (xona kodi)", "2–4 jamoa o‘quvchilar telefonidan."),
            ("sinf-oyinlari.html", "Sinf o‘yinlari markazi", "Qo‘llanma va sozlamalar.")]
VIK_REJ = [("host", "📺", "Jonli viktorina", "Savollar doskada, o‘quvchilar telefondan kod yoki QR bilan qo‘shiladi. Shohsupa, reyting va natijalarni yuklab olish."),
           ("arqon", "🪢", "Arqon tortish", "Ikki jamoa bitta ekranda (aqlli doska, proyektor): birinchi to‘g‘ri javob arqonni o‘z tomoniga tortadi."),
           ("team", "👥", "Jamoaviy o‘yin", "Bitta ekranda 2–4 jamoa bellashadi. Telefon va internet shart emas."),
           ("solo", "🎯", "Yakka o‘yin", "O‘quvchi o‘zini sinaydi: vaqt, bonuslar va xatolar tahlili."),
           ("test", "🖨️", "Test varaqasi", "1–4 variantli test va javoblar kaliti — oq-qora printerga mos.")]

def oyinlar():
    R = "../"
    og = f'<optgroup label="Umumta’lim fanlari">' + "".join(f'<option value="{test_kalit("umumtalim", f)}" data-y="umumtalim">{e(f["nomi"])} ({TEST_SONI.get(test_kalit("umumtalim", f), 0)})</option>' for f in UMF if TEST_SONI.get(test_kalit("umumtalim", f))) + "</optgroup>"
    for y in YS:
        fs = [f for f in y["fanlar"] if f["toifa"] != "umumtalim" and TEST_SONI.get(test_kalit(y["id"], f))]
        if fs:
            og += f'<optgroup label="{e(ynom(y))}">' + "".join(f'<option value="{test_kalit(y["id"], f)}" data-y="{y["id"]}">{e(f["nomi"])} ({TEST_SONI.get(test_kalit(y["id"], f), 0)})</option>' for f in fs) + "</optgroup>"
    cards = "".join(f'<div class="card oyin-k"><span class="oyin-i">{i + 1:02d}</span><h3>{ic} {t}</h3><p class="muted small">{d}</p><a class="btn sm" data-rej="{k}" href="{R}viktorina/">Boshlash</a></div>' for i, (k, ic, t, d) in enumerate(VIK_REJ))
    jami = sum(v for k, v in TEST_SONI.items() if "--" not in k)
    ext = (f'<div class="card oyin-k"><span class="oyin-i">YHQ</span><h3>🚦 Yo‘l harakati viktorinasi</h3><p class="muted small">Yo‘l belgilari, chiziqlar, qoidalar va jarimalar bo‘yicha: jonli (o‘quvchilar telefondan), jamoaviy va yakka o‘yin.</p>'
           f'<a class="btn sm" href="{R}yhq/viktorina.html">Boshlash</a> <a class="btn ghost sm" href="{R}yhq/">Qoidalar va belgilar</a></div>'
           f'<div class="card oyin-k"><span class="oyin-i">AVTO</span><h3>🚗 Avtotest — imtihon biletlari</h3><p class="muted small">40 ta bilet, 1272 ta savol, imtihon rejimi (20 savol, 25 daqiqa), avtodrom simulyatori va AI xulosa.</p>'
           f'<a class="btn sm" href="{R}avtotest/">Boshlash</a> <a class="btn ghost sm" href="{R}avtotest/#/imtihon">Imtihon rejimi</a></div>')
    kuv = "".join(f'<a class="chip" href="{R}{OYIN_DIR}{fn}" title="{e(d)}">{t}</a>' for fn, t, d in KUV_OYIN) + f'<a class="chip" href="{KUV}oyinlar.html" target="_blank" rel="noopener">Barcha o‘yinlar — kuvonch.uz ↗</a>'
    b = hero("", "Sinf o‘yinlari", "Fan viktorinasi, arqon tortish va jamoaviy o‘yinlar — har bir fan faqat o‘z savollari bilan. Proyektor, aqlli doska va o‘quvchilar telefonlarida.", crumbs=[("Fanlar", R), ("Sinf o‘yinlari", None)])
    b += f"""<section class="blk"><div class="wrap">
<h2 style="margin:0 0 6px">Fan viktorinasi</h2>
<p class="muted small" style="margin:0 0 12px">{len([k for k in TEST_SONI if "--" not in k])} ta fan, {jami} ta savol. Fanni tanlang — o‘yinlar faqat shu fanning savollari bilan ochiladi (savollar banki, fanning virtual laboratoriyasi va o‘qituvchi majmuasidagi testlar).</p>
<div class="fbar"><label class="fsel"><span class="sr">Fan</span><select id="vik-fan"><option value="">— Fanni tanlang —</option>{og}</select></label><a class="kv-l" id="vik-all" href="{R}viktorina/">Barcha fanlar ro‘yxati</a></div>
<div class="grid g3" style="margin-top:14px">{cards}</div>
<h2 style="margin:28px 0 10px">Boshqa viktorinalar</h2>
<div class="grid g3">{ext}</div>
<details class="mv" style="margin-top:24px"><summary>Qo‘shimcha: Kuvonch Academy umumiy o‘yinlari (fanlarga bog‘lanmagan)</summary><div class="ic"><p class="small muted">Bu o‘yinlarda texnikum fanlariga emas, Kuvonch Academy (kuvonch.uz) ning umumiy savollari ishlatiladi.</p><div class="chips">{kuv}</div></div></details>
</div></section>
<script>(function(){{var s=document.getElementById('vik-fan'),a=[].slice.call(document.querySelectorAll('[data-rej]'));
function go(){{var o=s.options[s.selectedIndex],k=s.value,y=o&&o.getAttribute('data-y');a.forEach(function(x){{x.href='{R}viktorina/'+(k?'?fan='+encodeURIComponent(k)+'&y='+encodeURIComponent(y||'')+'&rej='+x.getAttribute('data-rej'):'');}});try{{localStorage.setItem('t1_vik_fan',k);}}catch(e){{}}}}
try{{var v=localStorage.getItem('t1_vik_fan');if(v&&s.querySelector('option[value="'+v+'"]'))s.value=v;}}catch(e){{}}
s.addEventListener('change',go);go();}})();</script>"""
    page("oyinlar/index.html", "Sinf o‘yinlari", "Fan viktorinasi, arqon tortish, jamoaviy va yakka o‘yin hamda test varaqasi — har bir fan faqat o‘z savollari bilan.", b, active="oyinlar/")

# ---------- Bosh sahifa: fanlar katalogi ----------
def bosh():
    R = ""
    nk = sum(1 for y in Y for f in y["fanlar"] if f["toifa"] != "umumtalim")
    opts = "".join(f'<option value="{y["id"]}">{e(ynom(y))}</option>' for y in YS)
    extra = (f'<p class="lead">Kasbiy fanlar har bir mutaxassislik bo‘yicha alohida, umumta’lim fanlari esa hammasi uchun bitta. Har bir fan: TMR, texnologik xaritalar, ma’ruzalar va o‘quv-uslubiy majmua.</p>'
             f'<div class="fq"><label for="fq" class="sr">Fanni qidirish</label>'
             f'<input type="search" id="fq" class="q-big" placeholder="Fan, mavzu yoki mutaxassislik nomi…" autocomplete="off"></div>'
             + (f'<div class="chips" style="margin-top:14px"><a class="chip" href="lab/">🔬 Virtual laboratoriyalar — {len([1 for L in LABS.values() if not L.get("_hub")])} ta</a><a class="chip" href="kasblar/">🌍 Kasblar xaritasi</a><a class="chip" href="viktorina/">🎯 Fan viktorinasi</a><a class="chip" href="oyinlar/">🎮 Sinf o‘yinlari</a><a class="chip" href="yhq/">🚦 Yo‘l harakati qoidalari 2026</a><a class="chip" href="yongin/">🔥 Yong‘in xavfsizligi</a><a class="chip" href="avtotest/">🚗 Avtotest — imtihon biletlari</a><a class="chip" href="yoshlar/">🇺🇿 Yoshlar ittifoqi lentasi</a><a class="chip" href="claude-academy/">🎖 Claude Academy o‘zbekcha</a></div>' if LABS else ""))
    b = hero("", "Fanlar", "", extra=extra, small=False, fasl=True)
    seg = (f'<button type="button" data-tf="" aria-pressed="true">Hammasi</button>'
           f'<button type="button" data-tf="kasbiy" aria-pressed="false">Kasbiy fanlar <span>{nk}</span></button>'
           f'<button type="button" data-tf="umumtalim" aria-pressed="false">Umumta’lim fanlari <span>{len(UMF)}</span></button>')
    ks = ""
    for y in YS:
        L = [f for f in y["fanlar"] if f["toifa"] != "umumtalim"]
        L.sort(key=lambda f: (f["toifa"] != "kasbiy", norm(f["nomi"])))
        cards = "".join(fk_card(y["id"], f, R, f'{sem_txt(f["jami_soat"])} · {sum(f["jami_soat"].values())} soat') for f in L)
        ks += (f'<div class="ys" data-y="{y["id"]}"><div class="ys-h"><h3>{e(ynom(y))}</h3><span class="meta">{e(y["kod"])} · {e(y["talim_shakli"].lower())} ta’lim · {y["hozirgi_kurs"]}-kurs · {len(L)} ta fan</span></div>'
               f'<div class="grid g3">{cards}</div>{pf_yon_blok(y["id"])}</div>')
    us = "".join(fk_card("umumtalim", f, R, f'{sem_txt(f["jami_soat"])} · barcha mutaxassisliklar') for f in UMF)
    b += f"""<section class="blk katalog"><div class="wrap">
<div class="fbar">
<div class="seg" role="group" aria-label="Fan turi">{seg}</div>
<label class="fsel"><span class="sr">Mutaxassislik</span><select id="fy"><option value="">Barcha mutaxassisliklar</option>{opts}</select></label>
<label class="chk"><input type="checkbox" id="fm"> Faqat materiali borlar</label>
</div>
<p class="muted small" id="fsoni" aria-live="polite"></p>
<div id="fmav" hidden><h2>Mavzular</h2><div class="q-res"></div></div>
<section class="fsek" data-sec="kasbiy"><h2>Kasbiy fanlar <span class="muted">mutaxassisliklar bo‘yicha</span></h2>{ks}</section>
<section class="fsek" data-sec="umumtalim"><h2>Umumta’lim fanlari <span class="muted">barcha mutaxassisliklar uchun bitta</span></h2><div class="grid g3">{us}</div></section>
<div class="empty" id="fbosh" hidden><p><b>Hech narsa topilmadi.</b></p><p class="muted small">Qidiruv so‘zini qisqartiring yoki filtrni olib tashlang.</p><button type="button" class="btn sm" id="ftoz">Filtrlarni tozalash</button></div>
<p class="small muted" style="margin-top:22px">«namuna · tasdiqlangan» belgisi — Kasbiy ta’limni rivojlantirish institutining <a href="https://edu.profedu.uz/" target="_blank" rel="noopener">edu.profedu.uz</a> platformasida guvohnoma bilan tasdiqlangan namuna material borligini bildiradi (mualliflik huquqi Institutda; fayllar asl manbadan ochiladi).</p>
<p class="small muted">Fan va soatlar: kasb-emis.edu.uz o‘quv rejalari, 05.11.2026. Savollar bo‘lsa — pastdagi Kuvi AI’ga yozing.</p>
</div></section>"""
    page("index.html", NOM, f"{NOM} fanlar e-bazasi: kasbiy fanlar va umumta’lim fanlari bo‘yicha TMR, texnologik xaritalar, ma’ruzalar va o‘quv-uslubiy majmualar.",
         b, active="", scripts=("bulut.js", "fanlar.js", "t1-kuvi.js"))

EMPTY = {
    "tmr": "Taqvim-mavzu reja hali joylanmagan.", "xarita": "Texnologik xaritalar hali joylanmagan.", "maruza": "Ma’ruza matnlari hali joylanmagan.",
    "amaliy": "Amaliy mashg‘ulot ishlanmalari hali joylanmagan.", "mustaqil": "Mustaqil ta’lim topshiriqlari hali joylanmagan.", "nazorat": "Nazorat materiallari (test, bilet) hali joylanmagan.",
    "glossariy": "Glossariy hali joylanmagan.", "oum": "O‘quv-uslubiy majmua hali joylanmagan.", "fayllar": "Qo‘shimcha fayllar (taqdimot, video, rasm) hali joylanmagan.",
}
TABS = [("tmr", "TMR"), ("xarita", "Texnologik xaritalar"), ("maruza", "Ma’ruzalar"), ("amaliy", "Amaliy"), ("mustaqil", "Mustaqil ish"), ("nazorat", "Nazorat"), ("glossariy", "Glossariy"), ("oum", "O‘UM"), ("fayllar", "Fayllar")]

def fan_page(y, f, cur=None, um=None):
    R = "../../../../"
    sems = sorted(f["jami_soat"].keys(), key=int)
    if cur is None:
        cur = "3" if (y["hozirgi_kurs"] == 2 and "3" in sems) else sems[-1] if y["hozirgi_kurs"] == 2 else sems[0]
    nom, c = TOIFA[f["toifa"]]
    rtr = {s: {"json": R + v["json"], "base": R + v["base"], "paket": (R + v["paket"]) if v.get("paket") else "", "manba": v["manba"]} for (yi, fi, s), v in STATIK.items() if yi == y["id"] and fi == f["id"]}
    kab = f'{R}kabinet/?y={y["id"]}&amp;f={f["id"]}'
    if um:
        extra = f'<p class="lead"><span class="tag {c}" style="background:#fff">{nom}</span> &nbsp;Barcha mutaxassisliklar uchun umumiy fan</p>'
        crumbs = [("Fanlar", R), ("Umumta’lim fanlari", R + "?t=umumtalim"), (f["nomi"], None)]
    else:
        extra = (f'<p class="lead"><span class="tag {c}" style="background:#fff">{nom}</span> &nbsp;{e(ynom(y))} · {y["hozirgi_kurs"]}-kurs</p>'
                 + (f'<p class="small" style="opacity:.8">kasb-emis’dagi nomi: {e(f["nomi_kasb_emis"])}</p>' if f.get("nomi_kasb_emis") else ""))
        crumbs = [("Fanlar", R), (ynom(y), R + "?y=" + y["id"]), (f["nomi"], None)]
    b = hero("", e(f["nomi"]), "", crumbs=crumbs, extra=extra)
    semtabs = ""
    if len(sems) > 1:
        semtabs = '<div data-sems data-def="' + cur + '"><div class="sem-tabs" role="tablist">' + "".join(f'<button data-sem="{s}">{s}-semestr · {f["jami_soat"][s]} soat</button>' for s in sems) + "</div></div>"
    tb = "".join(f'<button data-t="{k}">{t}<span class="cnt"></span></button>' for k, t in TABS)
    pn = "".join(f'<div data-p="{k}"><div class="empty">{ico("fayl", "x")}<p><b>{EMPTY[k]}</b></p><p class="muted small">Bu fandan dars beradigan o‘qituvchi materiallarni kabinet orqali yuklashi mumkin — AI ularni avtomatik tayyorlaydi.</p><a class="btn sm" href="{kab}">Material joylash</a></div></div>' for k, _ in TABS)
    soat_jad = ""
    if um:
        rows = "".join(f'<tr><td>{e(ynom(yy))}</td>' + "".join(f'<td class=n>{ff["jami_soat"].get(s, "—")}</td>' for s in sems) + "</tr>" for yy, ff in sorted(um, key=lambda t: norm(ynom(t[0]))))
        soat_jad = (f'<details class="mv" style="margin-top:22px"><summary>Soatlar mutaxassisliklar bo‘yicha</summary><div class="ic"><p class="small muted">Yuqoridagi soatlar — ko‘pchilik mutaxassisliklardagi qiymat. Ayrim o‘quv rejalarda farq qiladi:</p>'
                    f'<div class="tbl-w"><table><thead><tr><th>Mutaxassislik</th>' + "".join(f"<th class=n>{s}-sem</th>" for s in sems) + f"</tr></thead><tbody>{rows}</tbody></table></div></div></details>")
    b += f"""<section class="blk"><div class="wrap">
{lab_qator(R, y["id"], f)}{oyin_qator(R, y["id"], f)}{pf_fan_blok(("umumtalim" if um else y["id"]) + "|" + f["id"], None if um else y["id"])}
<div id="fan" data-y="{y['id']}" data-f="{f['id']}" data-fan="{e(f['nomi'])}" data-yn="{e(ynom(y) if not um else 'Umumta’lim (barcha mutaxassisliklar)')}" data-toifa="{f['toifa']}" data-def="{cur}" data-plan='{e(json.dumps(plan_of(f)))}' data-rtr='{e(json.dumps(rtr, ensure_ascii=False))}'>
{semtabs}
<p class="note" data-soat style="margin-bottom:18px"></p>
<div data-tabs data-hash><div class="tabs" role="tablist">{tb}</div>{pn}</div>
{soat_jad}
</div></div></section>"""
    page(f"yonalish/{y['id']}/fan/{f['id']}/index.html", f"{f['nomi']}" + ("" if um else f" — {ynom(y)}"),
         f"«{f['nomi']}» fani" + (" (umumta’lim, barcha mutaxassisliklar)" if um else f" ({ynom(y)})") + ": TMR, texnologik xaritalar, ma’ruzalar, amaliy ishlar, nazorat va O‘UM.",
         b, active="", scripts=("rtr.js", "bulut.js", "korinish.js", "fan.js", "t1-kuvi.js"))

# ---------- Eski manzillar: yangi katalogga yoki /eski/ ga yo'naltirish ----------
def redir(path, target, title):
    fp = os.path.join(OUT, path); os.makedirs(os.path.dirname(fp), exist_ok=True)
    js = json.dumps(target)
    open(fp, "w", encoding="utf-8").write(
        f'<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>{e(title)}</title>'
        f'<script>var t={js};location.replace(t+(t.indexOf("?")<0?location.search:"")+location.hash);</script>'
        f'<meta http-equiv="refresh" content="0; url={e(target)}"></head><body><p><a href="{e(target)}">{e(title)}</a></p></body></html>')

def yonaltirish():
    for y in Y:
        redir(f"yonalish/{y['id']}/index.html", f"../../?y={y['id']}", f"{y['qisqa']} — fanlar")
    for g in G:
        redir(f"guruh/{g['guruh']}/index.html", f"../../?y={g['yonalish_id']}", f"{g['guruh']} — fanlar")
    for y in Y:
        for f in y["fanlar"]:
            if f["toifa"] == "umumtalim":
                redir(f"yonalish/{y['id']}/fan/{f['id']}/index.html", f"../../../umumtalim/fan/{f['id']}/", f["nomi"])
    redir("yonalish/umumtalim/index.html", "../../?t=umumtalim", "Umumta’lim fanlari")
    redir("yonalishlar/index.html", "../", "Fanlar")
    redir("guruhlar/index.html", "../", "Fanlar")
    redir("qidiruv/index.html", "../", "Fanlar")
    redir("haqida/index.html", "../eski/haqida/", "Texnikum haqida (eski versiya)")
    redir("joylashuv/index.html", "../eski/joylashuv/", "Joylashuv (eski versiya)")

def kabinet():
    R = "../"
    b = hero("", "O‘qituvchi kabineti", "Email yoki Google akkaunt bilan kiring — akkaunt darhol faollashadi. Fan hujjatlarini yuklang: AI ularni tasniflaydi, TMR tuzadi va e-bazaga tayyorlaydi.", crumbs=[("Fanlar", R), ("O‘qituvchi kabineti", None)])
    b += '<section class="blk"><div class="wrap"><div id="kabinet"></div></div></section>'
    page("kabinet/index.html", "O‘qituvchi kabineti", "O‘qituvchilar uchun kirish va materiallarni joylash.", b, scripts=("bulut.js", "kabinet.js", "t1-kuvi.js"), noindex=True)

# ---------- O'quvchilar: ta'til bo'limi (_manba/tatil.json) ----------
_tf = os.path.join(SRC, "tatil.json")
TATIL = json.load(open(_tf, encoding="utf-8"))["tatillar"] if os.path.exists(_tf) else []
OYLAR = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"]
def sana_soz(d):
    y, m, dd = d.split("-"); return f"{int(dd)}-{OYLAR[int(m) - 1]} {y}-yil"
def tatil_blok(R):
    if not TATIL: return ""
    out = ""
    for t in TATIL:
        from datetime import date
        b0, b1 = date.fromisoformat(t["bosh"]), date.fromisoformat(t["oxir"])
        kun = (b1 - b0).days + 1
        mb = "".join(f'<li><a href="{e(u)}" target="_blank" rel="noopener">{e(n)}</a></li>' for n, u in t.get("manbalar", []))
        tav = (f'<a class="chip" href="{R}viktorina/">🎯 Fan viktorinasi</a><a class="chip" href="{R}oyinlar/">🎮 Sinf o‘yinlari</a>'
               f'<a class="chip" href="{R}lab/">🔬 Virtual laboratoriyalar</a><a class="chip" href="{R}yhq/">🚦 Yo‘l harakati qoidalari</a>'
               f'<a class="chip" href="{R}avtotest/">🚗 Avtotest biletlari</a><a class="chip" href="{R}yongin/">🔥 Yong‘in xavfsizligi</a>')
        out += f"""<section class="card tatil" data-tatil data-bosh="{t['bosh']}" data-oxir="{t['oxir']}" data-darslar="{t['darslar']}" style="margin-bottom:22px">
<div class="tt-h"><span class="tt-i" aria-hidden="true">❄️</span><div><h2 style="margin:0">{e(t['nom'])}</h2>
<p class="tt-s" style="margin:4px 0 0"><b>{sana_soz(t['bosh'])} — {sana_soz(t['oxir'])}</b> (shu kun ham) · jami {kun} kun</p></div>
<div class="tt-c" data-holat><b data-kun>—</b><span data-mat>kun</span></div></div>
<p class="note ok" style="margin:14px 0 10px">📚 Darslar <b>{sana_soz(t['darslar'])}</b> dan boshlanadi.</p>
<p class="small" style="margin:0 0 8px"><b>Asos:</b> {e(t['asos'])}. {e(t.get('izoh', ''))}</p>
{f'<p class="small" style="margin:0 0 8px"><b>Yo‘l chiptalari:</b> {e(t["imtiyoz"])}</p>' if t.get('imtiyoz') else ''}
<details class="mv" style="margin-top:12px"><summary>Ta’tilni foydali o‘tkazish uchun</summary><div class="ic">
<ul class="small" style="margin:0 0 10px;padding-left:18px"><li>Mustaqil ishlaringizni tugatib, pastdagi shakl orqali o‘qituvchingizga yuboring — topshirish ta’tilda ham ishlaydi.</li>
<li>Har kuni 20–30 daqiqa o‘z kasbingiz fanidan mavzu takrorlang va viktorinada o‘zingizni sinang.</li>
<li>Qishki yo‘l va issitish asboblari bilan ehtiyot bo‘ling: yong‘in xavfsizligi qoidalarini oila bilan birga ko‘rib chiqing.</li>
<li>Favqulodda holatda: <b>101</b> — yong‘in, <b>103</b> — tez yordam, <b>112</b> — yagona xizmat.</li></ul>
<div class="chips">{tav}</div></div></details>
<details class="mv"><summary>Manbalar</summary><div class="ic"><ul class="small" style="margin:0;padding-left:18px">{mb}</ul></div></details>
</section>"""
    return out

def oquvchi():
    R = "../"
    b = hero("", "O‘quvchilar uchun", "Mustaqil ishingizni shu yerdan topshiring: guruhingiz, fan va ismingizni tanlang, faylni yuklang — u o‘qituvchingizga boradi.", crumbs=[("Fanlar", R), ("O‘quvchilar", None)])
    b += '<section class="blk"><div class="wrap">' + tatil_blok(R) + '<div id="oquvchi"><p class="muted">Yuklanmoqda…</p></div></div></section>'
    page("oquvchi/index.html", "O‘quvchilar — mustaqil ish topshirish", "Toshkent tuman 1-son texnikumi o‘quvchilari uchun: mustaqil ishni fan va guruh bo‘yicha topshirish. " + NOM + ".", b, active="oquvchi/", scripts=("tatil.js", "oquvchi.js", "t1-kuvi.js"))

def admin():
    R = "../"
    b = hero("", "Admin panel", "", crumbs=[("Fanlar", R), ("Admin panel", None)])
    b += '<section class="blk"><div class="wrap"><div id="admin"></div></div></section>'
    page("admin/index.html", "Admin panel", "Boshqaruv.", b, scripts=("bulut.js", "admin.js"), noindex=True)

def xato404():
    b = hero("", "Sahifa topilmadi", "Bunday sahifa yo‘q yoki ko‘chirilgan.", extra='<div class="cta" style="margin-top:20px"><a class="btn light" href="/">Fanlar</a><a class="btn light" href="/eski/">Eski versiya</a></div>')
    page("404.html", "Sahifa topilmadi", "Sahifa topilmadi.", b, noindex=True, abs_root=True)

# ---------- Ma'lumot fayllari ----------
def data_files():
    os.makedirs(os.path.join(OUT, "data"), exist_ok=True)
    FK = ("id", "nomi", "toifa", "jami_soat", "auditoriya_soat_taxminiy")
    site = {"yonalishlar": [dict({k: UMY[k] for k in ("id", "qisqa", "mutaxassislik", "kod", "hozirgi_kurs", "talim_shakli")}, fanlar=[{k: f[k] for k in FK} for f in UMF])]
            + [dict({k: y[k] for k in ("id", "mutaxassislik", "kod", "hozirgi_kurs", "talim_shakli")}, qisqa=ynom(y), fanlar=[{k: f[k] for k in FK} for f in y["fanlar"] if f["toifa"] != "umumtalim"]) for y in YS]}
    site["guruhlar"] = [{"g": g["guruh"], "y": g["yonalish_id"]} for g in sorted(G, key=lambda g: g["guruh"])]
    json.dump(site, open(os.path.join(OUT, "data", "malumot.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    Q = []
    for y in YS:
        for f in y["fanlar"]:
            if f["toifa"] != "umumtalim":
                Q.append({"k": "f", "t": f["nomi"], "s": f'{ynom(y)} · {TOIFA[f["toifa"]][0]}', "u": f'yonalish/{y["id"]}/fan/{f["id"]}/'})
    for f in UMF:
        Q.append({"k": "f", "t": f["nomi"], "s": "Umumta’lim fani · barcha mutaxassisliklar", "u": f'yonalish/umumtalim/fan/{f["id"]}/'})
    if RTR_TIKUV:
        for t in RTR_TIKUV["topics"]:
            Q.append({"k": "m", "t": t["nomi"], "s": f'Zamonaviy tikuv jihozlari · {t["id"]} · {t["turi"]}', "u": "yonalish/moda-tikuv-texnologiyasi/fan/zamonaviy-tikuv-jihozlari/#" + ("amaliy" if t["turi"] == "Amaliy" else "maruza")})
    # Boshqa RTR paketlari (masalan, modulli Informatika): har mavzu qidiruvda, havola semestr bilan
    for _fn, ((_yi, _fi, _s), _D) in sorted(RTR_ALL.items()):
        if _fn == "zamonaviy-tikuv-jihozlari.json":
            continue
        _b = int((_D.get("meta") or {}).get("dars_boshi") or 1)
        _fn_nom = (_D.get("meta") or {}).get("fan") or _fi
        for _i, t in enumerate(_D.get("topics", [])):
            Q.append({"k": "m", "t": t["nomi"], "s": f'{_fn_nom} · {_s}-semestr · {_i + _b}-dars · {t["turi"]}',
                      "u": f"yonalish/{_yi}/fan/{_fi}/?sem={_s}#" + ("amaliy" if re.fullmatch(r"(?i)amaliy|laboratoriya", t["turi"]) else "maruza")})
    # Kuvi agent joylagan majmualar (agent/m/*.json): ma'ruza va amaliy mavzulari ham qidiruvda chiqadi (har mavzudan bittadan)
    _am = os.path.join(os.path.dirname(SRC), "agent", "m")
    for _fn in sorted(os.listdir(_am)) if os.path.isdir(_am) else []:
        try:
            _m = json.load(open(os.path.join(_am, _fn), encoding="utf-8"))
        except Exception:
            continue
        _yid, _fid = _m.get("yonalish"), _m.get("fan")
        if not (_fid in UM if _yid == "umumtalim" else (_yid in YID and any(f["id"] == _fid for f in YID[_yid]["fanlar"]))):
            continue
        _bor = set()
        for _q in _m.get("qismlar", []):
            if _q.get("turi") not in ("maruza", "amaliy") or (_q.get("dars") and _q["dars"] in _bor):
                continue
            if _q.get("dars"):
                _bor.add(_q["dars"])
            Q.append({"k": "m", "t": _q.get("sarlavha") or "", "s": f'{_m.get("fan_nomi") or _fid} · ' + (f'{_q["dars"]}-mavzu · ' if _q.get("dars") else "") + ("Amaliy" if _q["turi"] == "amaliy" else "Ma’ruza"),
                      "u": f'yonalish/{_yid}/fan/{_fid}/' + (f'?sem={_m["sem"]}' if _m.get("sem") else "") + f'#{_q["turi"]}'})
    for lid, L in LABS.items():
        if L.get("_hub"):
            continue
        Q.append({"k": "m", "t": "Virtual laboratoriya: " + L["nomi"], "s": f'{len(L["jihozlar"])} ta jihoz · {len(L["sim"])} ta virtual mashq', "u": f"lab/{lid}/"})
        for j in L["jihozlar"]:
            Q.append({"k": "m", "t": f'{j.get("e", "")} {j["nomi"]}'.strip(), "s": "Virtual laboratoriya · " + L["nomi"], "u": f'lab/{lid}/#j-{j["id"]}'})
    Q.append({"k": "m", "t": "Yo‘l harakati qoidalari 2026", "s": "Qoidalar, yo‘l belgilari, chiziqlar, jarimalar (o‘zbekcha, lotin/kirill)", "u": "yhq/"})
    Q.append({"k": "m", "t": "Yong‘in xavfsizligi — ichki tekshiruv", "s": "Vaziyatlar rasmlari, jihozlardan foydalanish, bola va oila, murojaat raqamlari, nazorat varaqasi, jurnal, test, Gemini", "u": "yongin/"})
    Q.append({"k": "m", "t": "Claude Academy kurslari o‘zbekcha", "s": "Sun’iy intellekt kurslari konspekti: AI Fluency, Claude Code, MCP; nishon (badge) olishga tayyorgarlik", "u": "claude-academy/"})
    Q.append({"k": "m", "t": "Yoshlar ittifoqi — texnikum yoshlar lentasi", "s": "Tadbirlar, musobaqalar, ko‘rik-tanlovlar, nominatsiyalar", "u": "yoshlar/"})
    Q.append({"k": "m", "t": "Fan viktorinasi", "s": "Har bir fan o‘z savollari bilan: jonli viktorina, arqon tortish, yakka test, test varaqasi", "u": "viktorina/"})
    Q.append({"k": "m", "t": "Yo‘l harakati viktorinasi", "s": "Kahoot uslubidagi jonli, jamoaviy va yakka o‘yinlar", "u": "yhq/viktorina.html"})
    Q.append({"k": "m", "t": "Avtotest online — YHQ 2026 kursi", "s": "31 mavzu: dars va test, 40 bilet, yakuniy imtihon; ustoz natijalarni ko‘rib boradi", "u": "avtotestonline/"})
    Q.append({"k": "m", "t": "Avtotest — YHQ Test 2026", "s": "Haydovchilik imtihoni biletlari: 40 bilet, 1272 savol, imtihon rejimi, avtodrom simulyatori, AI xulosa", "u": "avtotest/"})
    json.dump(Q, open(os.path.join(OUT, "data", "qidiruv.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    if RTR_ALL:
        os.makedirs(os.path.join(OUT, "data", "rtr"), exist_ok=True)
        for _fn, (_k, _D) in RTR_ALL.items():
            json.dump(_D, open(os.path.join(OUT, "data", "rtr", _fn), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

def extras():
    urls = ["", "lab/", "kasblar/", "oyinlar/", "viktorina/", "yhq/", "yhq/viktorina.html", "yongin/", "avtotest/", "avtotestonline/", "onlinekurs/", "avtotest20/", "oquvchi/", "yoshlar/", "claude-academy/"] + [f"lab/{k}/" for k in LABS] + [f'yonalish/{y["id"]}/fan/{f["id"]}/' for y in Y for f in y["fanlar"] if f["toifa"] != "umumtalim"] + [f'yonalish/umumtalim/fan/{f["id"]}/' for f in UMF]
    open(os.path.join(OUT, "sitemap.xml"), "w", encoding="utf-8").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{DOMEN}/{u}</loc></url>\n" for u in urls) + "</urlset>\n")
    open(os.path.join(OUT, "robots.txt"), "w").write(f"User-agent: *\nDisallow: /kabinet/\nDisallow: /admin/\nDisallow: /eski/\nDisallow: /oyin/\nSitemap: {DOMEN}/sitemap.xml\n")
    open(os.path.join(OUT, "CNAME"), "w").write("texnikum1son.uz\n")
    open(os.path.join(OUT, ".nojekyll"), "w").write("")
    shutil.copy(os.path.join(SRC, "assets", "favicon.ico"), os.path.join(OUT, "favicon.ico"))
    os.makedirs(os.path.join(OUT, "assets"), exist_ok=True)
    for fn in os.listdir(os.path.join(SRC, "assets")):
        src_ = os.path.join(SRC, "assets", fn)
        if os.path.isdir(src_): shutil.copytree(src_, os.path.join(OUT, "assets", fn), dirs_exist_ok=True)  # assets/3d (GLB modellar)
        else: shutil.copy(src_, os.path.join(OUT, "assets", fn))
    open(os.path.join(OUT, "assets", "logo.svg"), "w", encoding="utf-8").write(LOGO.replace('aria-hidden="true"', 'xmlns="http://www.w3.org/2000/svg"').replace("var(--a)", "#b5541b"))

ustaxonalar()
bosh(); oyinlar(); yongin(); yonaltirish(); kabinet(); oquvchi(); admin(); xato404()
if LABS:
    lab_katalog()
    kasb_xarita()
    for _lid in LABS:
        lab_page(_lid)
for y in Y:
    for f in y["fanlar"]:
        if f["toifa"] != "umumtalim":
            fan_page(y, f)
for f in UMF:
    fan_page(UMY, f, cur="1", um=UM[f["id"]]["L"])
data_files(); extras()
print("Sahifalar:", sum(len(fs) for _, _, fs in os.walk(OUT)))
