/**
 * texnikum1son.uz — o'qituvchilar fayllarini Google Drive'ga saqlash xizmati (Google Apps Script)
 *
 * O'RNATISH (bir marta, Drive egasi akkauntidan):
 *  1. https://script.google.com → «Yangi loyiha» (New project). Nomi: texnikum1son-drive
 *  2. Code.gs ichidagi hamma narsani o'chirib, shu faylni to'liq joylang va saqlang (Ctrl+S).
 *  3. «Deploy» → «New deployment» → turi: «Web app».
 *       Execute as: Me (o'zingiz)      Who has access: Anyone (Har kim)
 *  4. «Deploy» → Google ruxsat so'raydi (Drive va tashqi so'rovlar) → ruxsat bering.
 *  5. Chiqqan «Web app URL» (…/exec) ni nusxalang va saytdagi Admin panel → «Fayllar ombori» ga qo'ying.
 *
 * O'quvchilar sahifasi (oquvchi/) mustaqil ishlarni kirishsiz «mustaqil» amali bilan yuboradi;
 * ularning ro'yxati va baholash faqat o'qituvchi/admin tokeni bilan.
 *
 * Xavfsizlik: har bir yuklash o'qituvchining Firebase kirish tokeni bilan tekshiriladi —
 * faqat admin tasdiqlagan o'qituvchilar (t1_oqituvchilar/{uid}.holat == "tasdiqlangan") yoki adminlar fayl yuklay oladi.
 * Fayllar «havolasi borlar ko'ra oladi» rejimida saqlanadi (saytda ko'rsatish uchun).
 *
 * Katta fayllar (800 betlik majmualar, 400 MB gacha): «boshla» → Drive'da davom ettiriladigan (resumable) yuklash
 * sessiyasi ochiladi; «bolak» → fayl 8 MB lik bo'laklarda yuboriladi. Sessiya manzili faqat shu skriptda saqlanadi.
 */
var API_KEY = 'AIzaSyAw1lBVzTYqbMfkXeWv5fzKX-ORgsGCXtc';   // Firebase veb kaliti (ochiq kalit)
var LOYIHA = 'kuvonch-academy';                            // Firebase loyiha ID
var ILDIZ_NOMI = 'texnikum1son — e-baza fayllari';         // Drive'dagi asosiy papka
var MAX_BAYT = 26 * 1024 * 1024;
var MAX_KATTA = 400 * 1024 * 1024;   // bo'laklab yuklanadigan eng katta fayl

function doGet() {
  return javob({ ok: true, xizmat: 'texnikum1son drive', papka: ildiz().getName(), vaqt: new Date().toISOString() });
}

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.amal === 'mustaqil') return javob(mustaqil(d));          // o'quvchi: kirishsiz topshiradi
    var u = tekshir(d.token);
    if (d.amal === 'mustaqil_royxat') return javob(mustaqilRoyxat(d, u));
    if (d.amal === 'mustaqil_baho') return javob(mustaqilBaho(d, u));
    if (d.amal === 'yukla') return javob(yukla(d, u));
    if (d.amal === 'ochir') return javob(ochir(d, u));
    if (d.amal === 'boshla') return javob(boshla(d, u));
    if (d.amal === 'bolak') return javob(bolak(d, u));
    if (d.amal === 'agent') return javob(agentIshga(d, u));
    return javob({ ok: false, xato: "Noma'lum amal" });
  } catch (err) {
    return javob({ ok: false, xato: String((err && err.message) || err) });
  }
}

/** Firebase ID tokenini tekshiradi va foydalanuvchi o'qituvchi/admin ekanini aniqlaydi */
function tekshir(token) {
  if (!token) throw new Error('Kirish talab qilinadi');
  var kesh = CacheService.getScriptCache();
  var kalit = 't_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token)).slice(0, 40);
  var bor = kesh.get(kalit);
  if (bor) return JSON.parse(bor);
  var r = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + API_KEY, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify({ idToken: token }), muteHttpExceptions: true
  });
  var j = JSON.parse(r.getContentText());
  if (!j.users || !j.users[0]) throw new Error('Kirish muddati tugagan — saytdan chiqib, qayta kiring');
  var uid = j.users[0].localId, tasdiqEmail = j.users[0].emailVerified === true;
  var H = { headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true };
  var baza = 'https://firestore.googleapis.com/v1/projects/' + LOYIHA + '/databases/(default)/documents/';
  var natija;
  if (UrlFetchApp.fetch(baza + 'admins/' + uid, H).getResponseCode() === 200) {
    // Adminlar faqat Firebase konsolidan qo'lda qo'shiladi; ba'zilari @kuvonch.academy (pochtasiz) akkaunt — email tasdig'i talab qilinmaydi
    natija = { uid: uid, admin: true };
  } else {
    var t = UrlFetchApp.fetch(baza + 't1_oqituvchilar/' + uid, H);
    if (t.getResponseCode() !== 200) throw new Error("O'qituvchi profili topilmadi");
    var f = JSON.parse(t.getContentText()).fields || {};
    if (!f.holat || f.holat.stringValue !== 'tasdiqlangan') throw new Error('Akkaunt hali tasdiqlanmagan');
    if (!tasdiqEmail) throw new Error('Email tasdiqlanmagan — pochtangizdagi tasdiqlash havolasini bosing');
    natija = { uid: uid, admin: false };
  }
  kesh.put(kalit, JSON.stringify(natija), 300);   // bloklangan o'qituvchi 5 daqiqada to'xtaydi
  return natija;
}

/* ===== Limitlar: o'qituvchi uchun soatiga 30 ta yuklash, kuniga 2 GB; hammasi bo'lib kuniga 6 GB ===== */
var SOAT_LIMIT = 30, KUN_UID_BAYT = 2 * 1024 * 1024 * 1024, KUN_JAMI_BAYT = 6 * 1024 * 1024 * 1024;
function limit(u, bayt) {
  if (u.admin) return;
  var kesh = CacheService.getScriptCache(), k = 'up_' + u.uid + '_' + Math.floor(Date.now() / 3600000);
  var n = Number(kesh.get(k) || 0);
  if (n >= SOAT_LIMIT) throw new Error('Soatlik yuklash limiti tugadi — bir soatdan keyin davom eting');
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var p = PropertiesService.getScriptProperties(), kun = Utilities.formatDate(new Date(), 'Asia/Tashkent', 'yyyyMMdd');
    var J = JSON.parse(p.getProperty('kun_hajm') || '{}');
    if (J.kun !== kun) J = { kun: kun, jami: 0, u: {} };
    var mening = (J.u[u.uid] || 0) + bayt, jami = J.jami + bayt;
    if (mening > KUN_UID_BAYT) throw new Error('Kunlik yuklash hajmi (2 GB) tugadi — ertaga davom eting');
    if (jami > KUN_JAMI_BAYT) throw new Error('Saytning kunlik yuklash hajmi tugadi — ertaga davom eting');
    J.u[u.uid] = mening; J.jami = jami;
    p.setProperty('kun_hajm', JSON.stringify(J));
  } finally { lock.releaseLock(); }
  kesh.put(k, String(n + 1), 3600);
}

function yukla(d, u) {
  if (!d.b64) throw new Error("Fayl bo'sh");
  var bayt = Utilities.base64Decode(d.b64);
  if (bayt.length > MAX_BAYT) throw new Error('Fayl 25 MB dan katta');
  limit(u, bayt.length);
  var papka = ichkari(ichkari(ichkari(ildiz(), toza(d.yonalish || 'Yonalish')), toza(d.fan || 'Fan')), (d.sem || '1') + '-semestr');
  var blob = Utilities.newBlob(bayt, d.mime || 'application/octet-stream', toza(d.nom || 'fayl'));
  var fayl = papka.createFile(blob);
  fayl.setDescription('uid:' + u.uid + ' | ' + (d.oqituvchi || '') + ' | ' + (d.yol || d.nom || ''));
  fayl.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { ok: true, id: fayl.getId(), url: fayl.getUrl(), nom: fayl.getName(), hajm: bayt.length };
}

/** Katta fayl: Drive API resumable yuklash sessiyasini ochadi */
function boshla(d, u) {
  var hajm = Number(d.hajm) || 0;
  if (hajm <= 0 || hajm > MAX_KATTA) throw new Error('Fayl hajmi 400 MB gacha bo‘lishi kerak');
  limit(u, hajm);
  var papka = ichkari(ichkari(ichkari(ildiz(), toza(d.yonalish || 'Yonalish')), toza(d.fan || 'Fan')), (d.sem || '1') + '-semestr');
  var meta = { name: toza(d.nom || 'fayl'), parents: [papka.getId()], description: 'uid:' + u.uid + ' | ' + (d.oqituvchi || '') + ' | ' + (d.nom || '') };
  var r = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id', {
    method: 'post', contentType: 'application/json; charset=UTF-8', payload: JSON.stringify(meta), muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'X-Upload-Content-Type': d.mime || 'application/octet-stream', 'X-Upload-Content-Length': String(hajm) }
  });
  if (r.getResponseCode() !== 200) throw new Error('Drive sessiyasi ochilmadi (' + r.getResponseCode() + ')');
  var h = r.getAllHeaders(), loc = h.Location || h.location;
  if (!loc) throw new Error('Drive sessiya manzilini bermadi');
  var kalit = Utilities.getUuid();
  CacheService.getScriptCache().put('s_' + kalit, JSON.stringify({ loc: loc, uid: u.uid, hajm: hajm }), 21600);
  return { ok: true, sessiya: kalit, bolak: 8 * 1024 * 1024 };
}

/** Katta fayl: navbatdagi bo'lak (base64). Oxirgi bo'lakdan keyin fayl ID qaytadi */
function bolak(d, u) {
  var s = JSON.parse(CacheService.getScriptCache().get('s_' + d.sessiya) || 'null');
  if (!s || s.uid !== u.uid) throw new Error('Yuklash sessiyasi topilmadi yoki muddati tugagan — qaytadan boshlang');
  var bayt = Utilities.base64Decode(d.b64 || ''), bosh = Number(d.bosh) || 0;
  if (!bayt.length) throw new Error("Bo'lak bo'sh");
  if (bayt.length > 9 * 1024 * 1024 || bosh + bayt.length > s.hajm) throw new Error("Bo'lak hajmi noto'g'ri");
  var oxir = bosh + bayt.length - 1;
  var r = UrlFetchApp.fetch(s.loc, {
    method: 'put', payload: bayt, contentType: 'application/octet-stream', muteHttpExceptions: true, followRedirects: false,
    headers: { 'Content-Range': 'bytes ' + bosh + '-' + oxir + '/' + s.hajm }
  });
  var c = r.getResponseCode();
  if (c === 308) return { ok: true, tugadi: false, keyingi: oxir + 1 };
  if (c === 200 || c === 201) {
    var id = JSON.parse(r.getContentText()).id, fayl = DriveApp.getFileById(id);
    fayl.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    CacheService.getScriptCache().remove('s_' + d.sessiya);
    return { ok: true, tugadi: true, id: id, url: fayl.getUrl(), nom: fayl.getName(), hajm: s.hajm };
  }
  throw new Error("Bo'lak yuklanmadi (" + c + '): ' + r.getContentText().slice(0, 200));
}

/**
 * Kuvi agentni darhol ishga tushirish (GitHub Actions workflow_dispatch) — majmua navbatga qo'yilgach kabinet chaqiradi.
 * Sozlash: Loyiha sozlamalari (Project Settings) → Script Properties → GITHUB_TOKEN = fine-grained token
 * (faqat quvonchbek99/texnikum1son repozitoriysi, ruxsat: Actions — Read and write). Token faqat shu skriptda turadi.
 * Token bo'lmasa — hech narsa buzilmaydi, agent GitHub jadvali bo'yicha ishga tushadi.
 */
var GH_REPO = 'quvonchbek99/texnikum1son', GH_WF = 'kuvi-agent.yml';
function agentIshga(d, u) {
  var tok = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  if (!tok) return { ok: true, ishga: false, sabab: 'GITHUB_TOKEN sozlanmagan' };
  var kesh = CacheService.getScriptCache();
  if (kesh.get('ag_dispatch')) return { ok: true, ishga: false, sabab: 'yaqinda ishga tushirilgan' };
  var r = UrlFetchApp.fetch('https://api.github.com/repos/' + GH_REPO + '/actions/workflows/' + GH_WF + '/dispatches', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true, payload: JSON.stringify({ ref: 'main' }),
    headers: { Authorization: 'Bearer ' + tok, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }
  });
  var c = r.getResponseCode();
  if (c !== 204) return { ok: false, xato: 'GitHub agentni ishga tushirmadi (' + c + ')' };
  kesh.put('ag_dispatch', '1', 60);
  return { ok: true, ishga: true };
}

/* ================= O'quvchilar: mustaqil ishlar =================
 * Saytdagi «O‘quvchilar» sahifasi (oquvchi/) kirishsiz yuboradi. Fayl Drive'da:
 *   «texnikum1son — e-baza fayllari / Mustaqil ishlar / <guruh> / <fan> / <o'quvchi> — <mavzu>.<ext>»
 * Fayl havolasi faqat kabinetga kirgan o'qituvchilarga ko'rsatiladi (o'quvchi sahifasida havola chiqmaydi).
 */
var MI_MAX = 20 * 1024 * 1024;
var MI_TUR = /\.(docx?|pdf|pptx?|xlsx?|odt|odp|ods|rtf|txt|jpe?g|png|webp|heic|zip|rar|7z|mp4|mp3)$/i;
function miPapka() { return ichkari(ildiz(), 'Mustaqil ishlar'); }
function mustaqil(d) {
  var guruh = toza(d.guruh || ''), fan = toza(d.fan_nomi || d.fan || ''), ism = toza(d.oquvchi || ''), mv = toza(d.mavzu || '');
  if (!/^\d{2}-\d{2}$/.test(guruh) || miGuruhlar().indexOf(guruh) < 0) throw new Error('Guruh noto‘g‘ri');
  if (fan.length < 2 || ism.length < 5 || mv.length < 2) throw new Error('Fan, ism-familiya va mavzuni to‘ldiring');
  if (!d.b64) throw new Error('Fayl bo‘sh');
  var nom = String(d.nom || 'fayl');
  if (!MI_TUR.test(nom)) throw new Error('Bu turdagi faylni yuklab bo‘lmaydi');
  var kesh = CacheService.getScriptCache(), k = 'mi_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, guruh + '|' + ism.toLowerCase()));
  var n = Number(kesh.get(k) || 0); if (n >= 10) throw new Error('Juda ko‘p yuborildi — 10 daqiqadan keyin urinib ko‘ring');
  // Ism almashtirib cheksiz yuborishga qarshi: guruh+fan bo'yicha soatiga 60 ta, butun sayt bo'yicha soatiga 300 ta
  var soat = Math.floor(Date.now() / 3600000);
  var kGF = 'mig_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, guruh + '|' + fan.toLowerCase())) + '_' + soat, kJ = 'mij_' + soat;
  var nGF = Number(kesh.get(kGF) || 0), nJ = Number(kesh.get(kJ) || 0);
  if (nGF >= 60 || nJ >= 300) throw new Error('Hozir juda ko‘p ish yuborilmoqda — birozdan keyin urinib ko‘ring');
  var bayt = Utilities.base64Decode(d.b64);
  if (bayt.length > MI_MAX) throw new Error('Fayl 20 MB dan katta');
  if (!miTurTekshir(nom, bayt)) throw new Error('Fayl mazmuni kengaytmaga mos emas');
  miLimit(bayt.length, guruh, fan);
  var ext = (nom.match(/\.[a-z0-9]+$/i) || [''])[0].toLowerCase();
  var papka = ichkari(ichkari(miPapka(), guruh), fan);
  var raqam = 'MI-' + Utilities.formatDate(new Date(), 'Asia/Tashkent', 'yyMMdd') + '-' + Math.floor(1000 + Math.random() * 9000);
  var fayl = papka.createFile(Utilities.newBlob(bayt, d.mime || 'application/octet-stream', toza(ism + ' — ' + mv).slice(0, 110) + ext));
  fayl.setDescription(JSON.stringify({ t: 'mustaqil', raqam: raqam, guruh: guruh, fan: fan, fan_id: String(d.fan || ''), oquvchi: ism, mavzu: mv, izoh: toza(d.izoh || ''), asl: nom, vaqt: new Date().toISOString() }));
  fayl.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); // havola faqat kabinetdagi o'qituvchilarga ko'rsatiladi
  kesh.put(k, String(n + 1), 600); kesh.put(kGF, String(nGF + 1), 3600); kesh.put(kJ, String(nJ + 1), 3600);
  return { ok: true, raqam: raqam };
}
/* ===== Mustaqil ishlar: doimiy kunlik limitlar (ScriptProperties) va fayl turini mazmunidan tekshirish ===== */
var MI_KUN_SONI = 300;                // butun sayt bo'yicha kuniga nechta topshiriq
var MI_GF_KUN = 30;                   // bitta guruh+fan uchun kuniga nechta topshiriq
var MI_KUN_BAYT = 1024 * 1024 * 1024; // butun sayt bo'yicha kuniga 1 GB
function miLimit(bayt, guruh, fan) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var p = PropertiesService.getScriptProperties(), kun = Utilities.formatDate(new Date(), 'Asia/Tashkent', 'yyyyMMdd'), J = {};
    try { J = JSON.parse(p.getProperty('mi_hajm') || '{}'); } catch (e) { J = {}; }
    if (J.kun !== kun) J = { kun: kun, soni: 0, bayt: 0, gf: {} };
    var gf = guruh + '|' + fan.toLowerCase();
    if ((J.gf[gf] || 0) >= MI_GF_KUN) throw new Error('Bu guruh va fan bo‘yicha bugungi topshiriqlar soni tugadi — ertaga urinib ko‘ring');
    if (J.soni >= MI_KUN_SONI) throw new Error('Bugun uchun topshiriq qabul qilish to‘xtadi — ertaga urinib ko‘ring');
    if (J.bayt + bayt > MI_KUN_BAYT) throw new Error('Bugungi topshiriqlar hajmi tugadi — ertaga urinib ko‘ring');
    J.soni++; J.bayt += bayt; J.gf[gf] = (J.gf[gf] || 0) + 1;
    p.setProperty('mi_hajm', JSON.stringify(J));
  } finally { lock.releaseLock(); }
}
/** .pdf deb yuborilgan HTML/EXE kabi fayllarni rad etadi (Apps Script baytlari ishorali: -128..127, shuning uchun & 0xFF) */
function miTurTekshir(nom, bayt) {
  var b = []; for (var i = 0; i < 16 && i < bayt.length; i++) b.push(bayt[i] & 0xFF);
  var ext = ((nom.match(/\.([a-z0-9]+)$/i) || ['', ''])[1] || '').toLowerCase();
  var s = function (a, n) { return String.fromCharCode.apply(null, b.slice(a, a + n)); };
  if (ext === 'pdf') return s(0, 5) === '%PDF-';
  if (/^(zip|docx|pptx|xlsx|odt|odp|ods)$/.test(ext)) return s(0, 2) === 'PK';
  if (ext === 'jpg' || ext === 'jpeg') return b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF;
  if (ext === 'png') return b[0] === 0x89 && s(1, 3) === 'PNG';
  if (ext === 'webp') return s(0, 4) === 'RIFF' && s(8, 4) === 'WEBP';
  if (ext === 'mp4') return s(4, 4) === 'ftyp';
  if (ext === 'mp3') return s(0, 3) === 'ID3' || (b[0] === 0xFF && (b[1] & 0xE0) === 0xE0);
  if (ext === 'rtf') return s(0, 5) === '{\\rtf';
  if (ext === 'rar') return s(0, 4) === 'Rar!';
  if (ext === '7z') return b[0] === 0x37 && b[1] === 0x7A && b[2] === 0xBC && b[3] === 0xAF;
  if (/^(doc|xls|ppt)$/.test(ext)) return b[0] === 0xD0 && b[1] === 0xCF && b[2] === 0x11 && b[3] === 0xE0;
  return true; // txt, heic — tekshirilmaydi
}
/** Saytdagi guruhlar ro'yxati (data/malumot.json), 6 soat keshda */
function miGuruhlar() {
  var kesh = CacheService.getScriptCache(), b = kesh.get('mi_guruhlar');
  if (b) return JSON.parse(b);
  var L = [];
  try {
    var r = UrlFetchApp.fetch('https://texnikum1son.uz/data/malumot.json', { muteHttpExceptions: true });
    if (r.getResponseCode() === 200) L = (JSON.parse(r.getContentText()).guruhlar || []).map(function (g) { return String(g.g); });
  } catch (e) { }
  if (!L.length) throw new Error('Guruhlar ro‘yxatini olib bo‘lmadi — birozdan keyin urinib ko‘ring');
  kesh.put('mi_guruhlar', JSON.stringify(L), 21600);
  return L;
}
function miMeta(f) { try { var m = JSON.parse(f.getDescription() || '{}'); return m.t === 'mustaqil' ? m : null; } catch (e) { return null; } }
/** O'qituvchi/admin: topshirilgan ishlar ro'yxati (guruh va fan bo'yicha filtr) */
function mustaqilRoyxat(d, u) {
  var out = [], gF = d.guruh ? toza(d.guruh) : '', fF = d.fan_nomi ? toza(d.fan_nomi) : '';
  var gi = miPapka().getFolders();
  while (gi.hasNext()) {
    var gp = gi.next(); if (gF && gp.getName() !== gF) continue;
    var fi = gp.getFolders();
    while (fi.hasNext()) {
      var fp = fi.next(); if (fF && fp.getName() !== fF) continue;
      var it = fp.getFiles();
      while (it.hasNext()) {
        var f = it.next(), m = miMeta(f); if (!m) continue;
        out.push({ id: f.getId(), url: f.getUrl(), hajm: f.getSize(), raqam: m.raqam, guruh: m.guruh, fan: m.fan, oquvchi: m.oquvchi, mavzu: m.mavzu, izoh: m.izoh, asl: m.asl, vaqt: m.vaqt, baho: m.baho || '', baho_izoh: m.baho_izoh || '' });
      }
    }
  }
  out.sort(function (a, b) { return a.vaqt < b.vaqt ? 1 : -1; });
  return { ok: true, ishlar: out.slice(0, 500) };
}
/** O'qituvchi baho va izoh qo'yadi (fayl tavsifida saqlanadi) */
function mustaqilBaho(d, u) {
  var f = DriveApp.getFileById(d.id), m = miMeta(f); if (!m) throw new Error('Bu mustaqil ish emas');
  m.baho = String(d.baho || '').slice(0, 3); m.baho_izoh = toza(d.baho_izoh || ''); m.baholagan = u.uid;
  f.setDescription(JSON.stringify(m));
  return { ok: true };
}

function ochir(d, u) {
  var fayl = DriveApp.getFileById(d.id);
  if (!u.admin && fayl.getDescription().indexOf('uid:' + u.uid + ' ') !== 0) throw new Error("Bu fayl sizniki emas");
  fayl.setTrashed(true);
  return { ok: true };
}

function ildiz() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty('ILDIZ_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { } }
  var it = DriveApp.getFoldersByName(ILDIZ_NOMI), f = it.hasNext() ? it.next() : DriveApp.createFolder(ILDIZ_NOMI);
  p.setProperty('ILDIZ_ID', f.getId());
  return f;
}
function ichkari(ota, nom) { var it = ota.getFoldersByName(nom); return it.hasNext() ? it.next() : ota.createFolder(nom); }
function toza(s) { return String(s).replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) || 'nomsiz'; }
function javob(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
