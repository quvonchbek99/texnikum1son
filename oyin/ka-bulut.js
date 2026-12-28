/*!
 * Kuvonch Academy — bulut moduli (Firebase Auth + Firestore)
 * Akkaunt, tanga va reytingni serverda saqlaydi: boshqa qurilmadan kirish mumkin.
 * Himoya Firestore qoidalarida (firestore.rules). Bu yerdagi kalitlar ochiq bo'lishi mo'ljallangan.
 * Sayt bu modulsiz ham ishlaydi (akkaunt faqat shu qurilmada saqlanadi).
 */
(function () {
  "use strict";
  if (window.kaCloud) return;

  var CFG = {
    apiKey: "AIzaSyAw1lBVzTYqbMfkXeWv5fzKX-ORgsGCXtc",
    authDomain: "kuvonch-academy.firebaseapp.com",
    projectId: "kuvonch-academy",
    storageBucket: "kuvonch-academy.firebasestorage.app",
    messagingSenderId: "135195218981",
    appId: "1:135195218981:web:661a5a028614a9eded5bcc"
  };
  var BASE = "https://www.gstatic.com/firebasejs/13.0.0/";
  var P = null;

  function load() {
    if (!P) {
      P = Promise.all([import(BASE + "firebase-app.js"), import(BASE + "firebase-auth.js"), import(BASE + "firebase-firestore.js")])
        .then(function (m) {
          var app = m[0].initializeApp(CFG);
          return { A: m[1], F: m[2], auth: m[1].getAuth(app), db: m[2].getFirestore(app) };
        });
      P.catch(function () { P = null; });
    }
    return P;
  }

  // 🏫 xona hujjati ↔ oddiy obyekt
  function xonaOf(s) {
    var x = s.data(), u = x.until && x.until.toDate ? x.until.toDate() : null;
    return { id: s.id, tur: x.tur, nom: x.nom || "", tashkilot: x.tashkilot || "", ustoz: x.ustoz || "", maktab: x.maktab || "", fanlar: x.fanlar || [], bolimlar: x.bolimlar || [], ustozlar: x.ustozlar || [], until: u, faol: !!x.faol, ochiq: !!x.faol && !!u && u > new Date() };
  }
  function xonaDoc(c, x) {
    return { tur: x.tur === "maktab" ? "maktab" : "ustoz", nom: String(x.nom).slice(0, 80), tashkilot: String(x.tashkilot || "").slice(0, 120), ustoz: String(x.ustoz || "").slice(0, 60), maktab: x.maktab || "",
      fanlar: x.fanlar || [], bolimlar: x.bolimlar || [], ustozlar: x.ustozlar || [], faol: !!x.faol, until: c.F.Timestamp.fromMillis(+x.until), at: c.F.serverTimestamp() };
  }
  function ustozlarOf(list, m) { return list.filter(function (y) { return y.tur === "ustoz" && y.maktab === m; }).slice(0, 100).map(function (y) { return { id: y.id, nom: y.nom, fanlar: y.fanlar }; }); }

  function tday(ms) { return Math.floor((ms + 5 * 3600000) / 86400000); } // Toshkent kuni (UTC+5)
  function norm(s) { return String(s || "").replace(/[ʻʼ‘’`]/g, "'").replace(/[−–—]/g, "-").replace(/\s+/g, " ").trim().toLowerCase(); }

  // Ism+guruhdan maxfiy bo'lmagan "email" (ismni serverga email sifatida yozmaymiz)
  async function emailFor(name, group) {
    var buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("ka|" + norm(name) + "|" + norm(group)));
    var h = Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("").slice(0, 28);
    return "u" + h + "@kuvonch.academy";
  }

  function uzError(e) {
    var c = (e && e.code) || "";
    if (c === "auth/email-already-in-use") return "Bu ism va guruh bilan akkount allaqachon bor. «Boshqa qurilmadan kirish» orqali parol bilan kiring.";
    if (c === "auth/invalid-credential" || c === "auth/wrong-password" || c === "auth/user-not-found" || c === "auth/invalid-login-credentials") return "Ism, guruh yoki parol noto'g'ri.";
    if (c === "auth/weak-password") return "Parol kamida 6 ta belgidan iborat bo'lsin.";
    if (c === "auth/too-many-requests") return "Juda ko'p urinish. Bir ozdan keyin qayta urinib ko'ring.";
    if (c === "auth/network-request-failed" || c === "unavailable") return "Internet bilan aloqa yo'q. Keyinroq urinib ko'ring.";
    if (c === "auth/operation-not-allowed") return "Bu kirish usuli hali yoqilmagan (o'qituvchi Firebase'da yoqishi kerak).";
    if (c === "auth/unauthorized-domain") return "Gmail bilan kirish «" + location.hostname + "» manzilida hali yoqilmagan (Firebase → Authentication → Settings → Authorized domains ga qo'shish kerak). Hozircha ism, guruh va parol bilan kiring.";
    if (c === "auth/requires-recent-login") return "Xavfsizlik uchun hozirgi parolni kiriting (yoki chiqib, qayta kiring).";
    if (c === "auth/missing-password") return "Parolni kiriting.";
    if (c === "auth/user-mismatch") return "Bu parol boshqa akkountniki.";
    if (c === "auth/user-token-expired" || c === "auth/user-disabled") return "Kirish muddati tugagan — qayta kiring.";
    if (c === "auth/no-such-provider") return "Bu akkountga Gmail ulanmagan.";
    if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return "Google oynasi yopildi.";
    if (c === "auth/popup-blocked") return "Brauzer Google oynasini blokladi. Popup'ga ruxsat bering.";
    if (c === "auth/credential-already-in-use" || c === "auth/email-already-in-use-google") return "Bu Gmail boshqa akkountga allaqachon ulangan.";
    if (c === "auth/provider-already-linked") return "Gmail allaqachon ulangan.";
    if (c === "no-profile") return "Bu Gmail hali hech bir akkountga ulanmagan. Avval parol bilan kiring va profilda «Gmail ulash» ni bosing.";
    if (c === "email-band") return "Bu email bilan akkount allaqachon bor. «Kirish»ni tanlang yoki «Parolni unutdim» bosing.";
    if (c === "email-xato") return "Email yoki parol noto'g'ri.";
    if (c === "auth/invalid-email") return "Email manzili noto'g'ri yozilgan.";
    if (c === "auth/invalid-phone-number" || c === "auth/missing-phone-number") return "Telefon raqami noto'g'ri. Masalan: +998 90 123 45 67.";
    if (c === "auth/invalid-verification-code" || c === "auth/missing-verification-code") return "SMS kod noto'g'ri. Qayta tekshirib yozing.";
    if (c === "auth/code-expired") return "SMS kod eskirgan — kodni qayta so'rang.";
    if (c === "auth/quota-exceeded" || c === "auth/billing-not-enabled") return "SMS yuborish hozircha ishlamayapti (Firebase'da SMS limiti yoki to'lov tarifi yoqilmagan). Boshqa usul bilan kiring.";
    if (c === "auth/captcha-check-failed") return "Robot tekshiruvidan o'tmadi. Sahifani yangilab, qayta urinib ko'ring.";
    if (c === "auth/account-exists-with-different-credential") return "Bu Facebook'dagi email bilan boshqa usulda (masalan Gmail) akkount ochilgan. O'sha usul bilan kiring.";
    if (c === "tg-off") return "Telegram orqali kirish tez orada ishga tushadi. Hozircha boshqa usulni tanlang.";
    if (c === "tg-eski") return "Kod muddati tugadi (10 daqiqa) — qaytadan boshlang.";
    if (c === "tg-fail") return "Telegram orqali kirib bo'lmadi. Qayta urinib ko'ring.";
    if (c === "tg-kodyoq") return "Avval Telegram'da botni oching va «Start» bosing — kod o'sha yerga keladi.";
    if (c === "tg-kodxato") return "Kod noto'g'ri." + (e && e.qoldi != null ? " Yana " + e.qoldi + " marta urinish mumkin." : "");
    if (c === "tg-kop") return "Juda ko'p noto'g'ri urinish. Qaytadan boshlang.";
    if (c === "permission-denied") return "Ruxsat yo'q.";
    if (c === "oqituvchi-pro") return "Sizda 🎓 O'qituvchi Pro faol — Bilimcoin bilan O'quvchi Pro olish shart emas.";
    if (c === "kam-tanga") return "Bilimcoin yetmaydi" + (e.need ? " — yana " + e.need + " ₿ kerak." : ".");
    if (c === "frz-max") return "Muzlatgich ko'pi bilan 3 ta saqlanadi.";
    if (c === "bor") return "Bu bezak sizda allaqachon bor.";
    if (c === "urinish-tugadi") return "Bugungi 3 ta urinish tugadi — ertaga yangi chempionat!";
    if (c === "suv-yoq") return "Avval bugun daraxtga suv quyilsin (1 ta mashq).";
    return "Xatolik yuz berdi. Qayta urinib ko'ring.";
  }

  function clean(p, F) {
    return {
      name: String(p.name || "").slice(0, 40),
      group: String(p.group || "").slice(0, 20),
      av: Math.max(0, Math.min(11, p.av | 0)),
      coins: Math.max(0, p.coins | 0),
      correct: Math.max(0, p.correct | 0),
      answered: Math.max(0, p.answered | 0),
      tests: Math.max(0, p.tests | 0),
      updated: F.serverTimestamp()
    };
  }

  // Reyting uchun ochiq nusxa: reyting/{uid} = { name, group, av, coins } (users/{uid} endi faqat egasi, admin va o'qituvchiga ochiq).
  // Qiymatlar users hujjatining o'zidan olinadi — qoidalar ikkalasi teng ekanini tekshiradi.
  var mirrored = {};
  async function mirror(c, uid, force) {
    try {
      var s = await c.F.getDoc(c.F.doc(c.db, "users", uid)); if (!s.exists()) return false;
      var d = s.data(), r = { name: String(d.name || ""), group: String(d.group || ""), av: d.av | 0, coins: d.coins | 0 };
      // Bilim bog'i uchun: daraxt (mashq kunlari, seriya, oxirgi suv) ham ochiq nusxada
      var r2 = Object.assign({ suv: d.suv | 0, streak: d.streak | 0 }, r); if (d.dailyAt) r2.dailyAt = d.dailyAt;
      var key = JSON.stringify(r2); if (!force && mirrored[uid] === key) return true;
      try { await c.F.setDoc(c.F.doc(c.db, "reyting", uid), r2); }
      catch (e2) { if (!denied(e2)) throw e2; await c.F.setDoc(c.F.doc(c.db, "reyting", uid), r); }
      mirrored[uid] = key; return true;
    } catch (e) { return false; }
  }

  // Rol: o'quvchi yoki o'qituvchi (o'qituvchilikni admin tasdiqlaydi — teachers/{uid})
  function rolOf(r) { return r === "oqituvchi" ? "oqituvchi" : "oquvchi"; }
  function planOf(p) { return p === "oqituvchi" ? "oqituvchi" : "oquvchi"; }
  // Yangi maydonlar (rol, plan) eski Firestore qoidalarida rad etilsa — o'sha maydonsiz qayta yozamiz (qoidalar yangilanguncha sayt buzilmasin)
  function denied(e) { return !!e && (e.code === "permission-denied" || /permission/i.test(String(e.message || ""))); }
  async function setCompat(F, ref, data, keys) {
    try { return await F.setDoc(ref, data); }
    catch (e) { if (!denied(e)) throw e; var d = Object.assign({}, data); keys.forEach(function (k) { delete d[k]; }); return await F.setDoc(ref, d); }
  }

  // Profilni serverga yozish. Qoida: tanga bir yozuvda ko'pi bilan +200 va yozuvlar orasida 2 soniya,
  // shuning uchun katta o'sish bo'laklarga bo'linadi.
  var cloudState = null;   // serverda hozir turgan qiymatlar
  var phV = null, phC = null; // telefon: reCAPTCHA va SMS tasdig'i
  var pendingG = null;     // profili yo'q Gmail kirishi: { cred, uid } — mavjud akkountga ulash uchun
  function pwEmail(u) { var p = ((u && u.providerData) || []).filter(function (x) { return x.providerId === "password"; })[0]; return p ? p.email : null; }
  function gInfo(u) { var g = ((u && u.providerData) || []).filter(function (x) { return x.providerId === "google.com"; })[0]; return g || null; }
  var pushing = false;
  async function push(p) {
    var c = await load(), u = c.auth.currentUser;
    if (!u) return false;
    if (pushing) return false;
    pushing = true;
    try {
      var ref = c.F.doc(c.db, "users", u.uid);
      var target = clean(p, c.F);
      if (!cloudState) {
        var snap = await c.F.getDoc(ref);
        if (snap.exists()) { var d = snap.data(); cloudState = { coins: d.coins | 0, correct: d.correct | 0, answered: d.answered | 0, tests: d.tests | 0 }; }
      }
      if (!cloudState) {
        var first = clean(p, c.F); first.coins = Math.min(first.coins, 5000);
        await c.F.setDoc(ref, first, { merge: true });
        cloudState = { coins: first.coins, correct: first.correct, answered: first.answered, tests: first.tests };
      }
      for (var guard = 0; guard < 60; guard++) {
        var next = clean(p, c.F);
        next.coins = Math.min(target.coins, cloudState.coins + 200);
        next.correct = Math.max(next.correct, cloudState.correct);
        next.answered = Math.max(next.answered, cloudState.answered);
        next.tests = Math.max(next.tests, cloudState.tests);
        next.coins = Math.max(next.coins, cloudState.coins);
        await c.F.setDoc(ref, next, { merge: true });
        var gain = next.coins !== cloudState.coins;
        cloudState = { coins: next.coins, correct: next.correct, answered: next.answered, tests: next.tests };
        if (next.coins >= target.coins) break;
        if (gain) await new Promise(function (r) { setTimeout(r, 2200); });
      }
      await mirror(c, u.uid);
      return true;
    } catch (e) {
      cloudState = null;
      return false;
    } finally { pushing = false; }
  }

  // ---- Parol o'zgarsa ham asl (eski) parol bilan kirish ----
  // kalit/{id}: cn — yangi parol asl parol bilan shifrlangan, cb — asl parol yangi parol bilan shifrlangan.
  // Asl parolni bilgan kishi yangisini ochib, o'sha bilan kiradi (Firebase'da parol bitta bo'lgani uchun).
  function kidOf(email) { return String(email).split("@")[0]; }
  function b64e(u) { var t = ""; for (var i = 0; i < u.length; i++) t += String.fromCharCode(u[i]); return btoa(t); }
  function b64d(t) { var b = atob(t), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  async function kdf(pw, salt) {
    var raw = await crypto.subtle.importKey("raw", new TextEncoder().encode(String(pw)), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt: new TextEncoder().encode("ka-kalit|" + salt), iterations: 120000, hash: "SHA-256" }, raw, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function sealT(pw, salt, text) {
    var k = await kdf(pw, salt), iv = crypto.getRandomValues(new Uint8Array(12));
    var ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, k, new TextEncoder().encode(String(text))));
    var u = new Uint8Array(12 + ct.length); u.set(iv, 0); u.set(ct, 12); return b64e(u);
  }
  async function unsealT(pw, salt, t) {
    try { var u = b64d(t), k = await kdf(pw, salt); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.subarray(0, 12) }, k, u.subarray(12))); }
    catch (e) { return null; }
  }
  function badPw(e) { var k = e && e.code; return k === "auth/invalid-credential" || k === "auth/wrong-password" || k === "auth/invalid-login-credentials"; }
  // Kiritilgan parol hozirgi bo'lmasa — asl parol deb, kalit orqali hozirgisini topamiz
  async function realPw(c, email, pw) {
    var s = await c.F.getDoc(c.F.doc(c.db, "kalit", kidOf(email)));
    if (!s.exists() || !s.data().cn) return null;
    return unsealT(pw, kidOf(email), s.data().cn);
  }
  async function signInAny(c, email, pw) {
    try { return { cred: await c.A.signInWithEmailAndPassword(c.auth, email, pw), pw: pw }; }
    catch (e) {
      if (!badPw(e)) throw e;
      var np = null; try { np = await realPw(c, email, pw); } catch (e2) {}
      if (!np || np === pw) throw e;
      return { cred: await c.A.signInWithEmailAndPassword(c.auth, email, np), pw: np, eski: true };
    }
  }
  // Parol o'zgarganda: asl parol (birinchi o'zgarishdan oldingisi) bilan kirish ishlashda davom etsin
  async function saveKalit(c, email, curPw, newPw) {
    if (!curPw || !newPw) return;
    try {
      var id = kidOf(email), ref = c.F.doc(c.db, "kalit", id), base = curPw, s = await c.F.getDoc(ref);
      if (s.exists() && s.data().cb) { var b = await unsealT(curPw, id, s.data().cb); if (b != null) base = b; }
      if (base === newPw) { await c.F.deleteDoc(ref); return; } // asl parolga qaytdi
      await c.F.setDoc(ref, { cn: await sealT(base, id, newPw), cb: await sealT(newPw, id, base), at: c.F.serverTimestamp() });
    } catch (e) {} // Firestore qoidalari hali yangilanmagan bo'lsa — jim o'tamiz
  }

  // ---- Kuvonch kartalar: o'qituvchi o'quvchilar akkountini ochadi va ballini yozadi ----
  // Alohida Firebase ilovasi (xotirada) — o'qituvchining o'z kirishi o'zgarmaydi.
  var P2 = null;
  function load2() {
    if (!P2) {
      P2 = load().then(function (c) {
        return import(BASE + "firebase-app.js").then(function (A) {
          var app2; try { app2 = A.getApp("ka-oquvchi"); } catch (e) { app2 = A.initializeApp(CFG, "ka-oquvchi"); }
          var auth2; try { auth2 = c.A.initializeAuth(app2, { persistence: c.A.inMemoryPersistence }); } catch (e) { auth2 = c.A.getAuth(app2); }
          return { A: c.A, F: c.F, auth: auth2, db: c.F.getFirestore(app2) };
        });
      });
      P2.catch(function () { P2 = null; });
    }
    return P2;
  }
  // jins: "o" — o'g'il, "q" — qiz (qoidalar yangilanmagan bo'lsa — maydonsiz yoziladi)
  async function ochOquvchi(s) {
    var c = await load2(), email = await emailFor(s.name, s.group), cr = null, holat = "yangi";
    try { cr = await c.A.createUserWithEmailAndPassword(c.auth, email, s.pw); }
    catch (e) {
      if (!e || e.code !== "auth/email-already-in-use") throw e;
      try { var si = await signInAny(c, email, s.pw); cr = si.cred; holat = "bor"; if (si.eski) s = Object.assign({}, s, { yangi: si.pw }); }
      catch (e2) { var x = new Error("parol"); x.code = "boshqa-parol"; throw x; }
    }
    try {
      var ref = c.F.doc(c.db, "users", cr.user.uid), snap = await c.F.getDoc(ref);
      if (!snap.exists()) {
        var d = clean({ name: s.name, group: s.group, av: s.av | 0 }, c.F); d.rol = "oquvchi";
        if (s.jins === "o" || s.jins === "q") d.jins = s.jins;
        await setCompat(c.F, ref, d, ["jins"]);
      }
      return { uid: cr.user.uid, holat: holat, yangiParol: s.yangi || "" };
    } finally { try { await c.A.signOut(c.auth); } catch (e) {} }
  }
  async function ballOquvchi(s, r) {
    var c = await load2(), email = await emailFor(s.name, s.group), cr, used = s.pw;
    try { var si = await signInAny(c, email, s.pw); cr = si.cred; used = si.pw; }
    catch (e) { var x = new Error("parol"); x.code = (e && e.code) === "auth/too-many-requests" ? e.code : "boshqa-parol"; throw x; }
    try {
      var uid = cr.user.uid, ref = c.F.doc(c.db, "users", uid), snap = await c.F.getDoc(ref);
      if (!snap.exists()) { var y = new Error("profil"); y.code = "profil-yoq"; throw y; }
      var d = snap.data(), add = Math.max(0, Math.min(200, r.coins | 0));
      var upd = { coins: Math.min(100000, (d.coins | 0) + add), correct: (d.correct | 0) + (r.correct | 0), answered: (d.answered | 0) + (r.answered | 0), tests: (d.tests | 0) + 1, updated: c.F.serverTimestamp() };
      try { await c.F.updateDoc(ref, upd); }
      catch (e) { if (!denied(e)) throw e; await new Promise(function (ok) { setTimeout(ok, 2600); }); await c.F.updateDoc(ref, upd); } // 2 soniyalik cheklov
      if (r.total) {
        try {
          await c.F.addDoc(c.F.collection(c.db, "results"), { uid: uid, name: String(d.name || s.name).slice(0, 40), group: String(d.group || s.group).slice(0, 20),
            topic: String(r.topic || "Kuvonch kartalar").slice(0, 120), correct: Math.min(r.correct | 0, Math.min(200, r.total | 0)), total: Math.min(200, r.total | 0), at: c.F.serverTimestamp() });
        } catch (e) {}
      }
      await mirror(c, uid);
      return { coins: upd.coins, yangiParol: used !== s.pw ? used : "" };
    } finally { try { await c.A.signOut(c.auth); } catch (e) {} }
  }

  window.kaCloud = {
    ready: function () { return load().then(function () { return true; }, function () { return false; }); },
    // Onlayn kurs: o'qituvchi darsga kirgan o'quvchining profilini tekshiradi (qoidalar faqat o'qituvchi va adminga ruxsat beradi)
    profil: async function (uid) {
      var c = await load(); await c.auth.authStateReady();
      if (!/^[A-Za-z0-9]{1,128}$/.test(String(uid))) return null;
      var s = await c.F.getDoc(c.F.doc(c.db, "users", String(uid)));
      return s.exists() ? { name: s.data().name || "", group: s.data().group || "" } : null;
    },
    // Ko'rinish sozlamasi (rang mavzusi va fasl bezagi): sozlama/{uid} — faqat egasi o'qiydi/yozadi.
    // Firestore qoidasi hali qo'yilmagan bo'lsa — null qaytaradi, sayt shu qurilmadagi saqlash bilan ishlayveradi.
    sozlamaOl: async function () {
      try { var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser; if (!u) return null;
        var s = await c.F.getDoc(c.F.doc(c.db, "sozlama", u.uid)); return s.exists() ? s.data() : null; } catch (e) { return null; }
    },
    sozlamaYoz: async function (o) {
      try { var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser; if (!u) return false;
        await c.F.setDoc(c.F.doc(c.db, "sozlama", u.uid), { mavzu: String(o.mavzu || "q").slice(0, 8), bezak: String(o.bezak || "oy").slice(0, 8), at: c.F.serverTimestamp() });
        return true; } catch (e) { return false; }
    },
    // Kun masalasi tangasi: kunmasala/{uid} — Toshkent kuniga bir marta. "ok" — olindi, "bor" — bugun olingan,
    // "yoq" — qoida hali qo'yilmagan yoki bulutga kirilmagan (sayt qurilmadagi belgi bilan ishlaydi), "xato" — internet yo'q.
    kunMasala: async function () {
      try { var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser; if (!u) return "yoq";
        var ref = c.F.doc(c.db, "kunmasala", u.uid);
        try { await c.F.getDoc(ref); } catch (e) { return denied(e) ? "yoq" : "xato"; }
        try { await c.F.setDoc(ref, { at: c.F.serverTimestamp() }); return "ok"; } catch (e) { return denied(e) ? "bor" : "xato"; }
      } catch (e) { return "xato"; }
    },
    // Daraja daraxti natijalari: daraja/{uid} — faqat egasi. qosh(eskiMatn) birlashtirilgan matnni qaytaradi; bitta tranzaksiyada,
    // shuning uchun ikki qurilma bir vaqtda yozsa ham natija yo'qolmaydi. Internet bo'lmasa yoki yozilmasa — null.
    darajaSinx: async function (qosh) {
      try { var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser; if (!u) return null;
        var ref = c.F.doc(c.db, "daraja", u.uid);
        return await c.F.runTransaction(c.db, async function (tx) {
          var s = await tx.get(ref), eski = s.exists() ? String(s.data().j || "") : "", yangi = qosh(eski);
          if (!yangi || yangi.length > 400000) return null;
          if (yangi !== eski) tx.set(ref, { j: yangi, at: c.F.serverTimestamp() });
          return yangi;
        }); } catch (e) { return null; }
    },
    ochOquvchi: ochOquvchi,   // {name, group, pw, av, jins} -> {uid, holat: "yangi"|"bor"}
    ballOquvchi: ballOquvchi, // ({name, group, pw}, {coins, correct, answered, total, topic})
    uzError: uzError,
    uid: function () { return P && window.__kaCloudAuth && window.__kaCloudAuth.currentUser ? window.__kaCloudAuth.currentUser.uid : null; },
    // Sahifa ochilganda oldingi sessiya tiklanishini kutish; kirgan bo'lsa uid qaytaradi
    session: function () {
      return load().then(function (c) {
        window.__kaCloudAuth = c.auth;
        return c.auth.authStateReady().then(function () { return c.auth.currentUser ? c.auth.currentUser.uid : null; });
      }, function () { return null; });
    },
    // Yangi akkount: Firebase foydalanuvchisi + profil hujjati
    register: async function (p, password) {
      var c = await load();
      var email = await emailFor(p.name, p.group);
      var cred = await c.A.createUserWithEmailAndPassword(c.auth, email, password);
      window.__kaCloudAuth = c.auth; cloudState = null;
      var first = clean(p, c.F); first.coins = Math.min(first.coins, 5000); first.rol = rolOf(p.rol);
      await setCompat(c.F, c.F.doc(c.db, "users", cred.user.uid), first, ["rol"]);
      cloudState = { coins: first.coins, correct: first.correct, answered: first.answered, tests: first.tests };
      await mirror(c, cred.user.uid);
      return cred.user.uid;
    },
    // Kirish (boshqa qurilmadan ham): profilni serverdan oladi
    login: async function (name, group, password) {
      var c = await load();
      var email = await emailFor(name, group);
      var cred = (await signInAny(c, email, password)).cred;
      window.__kaCloudAuth = c.auth; cloudState = null;
      var snap = await c.F.getDoc(c.F.doc(c.db, "users", cred.user.uid));
      if (snap.exists()) mirror(c, cred.user.uid);
      return { uid: cred.user.uid, data: snap.exists() ? snap.data() : null };
    },
    // ---- Gmail (Google) ulash ----
    googleEmail: async function () {
      try { var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser; if (!u) return null;
        var g = (u.providerData || []).filter(function (x) { return x.providerId === "google.com"; })[0]; return g ? (g.email || "ulangan") : null; } catch (e) { return null; }
    },
    linkGoogle: async function () {
      var c = await load(); await c.auth.authStateReady(); if (!c.auth.currentUser) throw { code: "auth/requires-recent-login" };
      var r = await c.A.linkWithPopup(c.auth.currentUser, new c.A.GoogleAuthProvider());
      var g = (r.user.providerData || []).filter(function (x) { return x.providerId === "google.com"; })[0]; return g ? g.email : "ulangan";
    },
    unlinkGoogle: async function () { var c = await load(); await c.A.unlink(c.auth.currentUser, "google.com"); },
    loginGoogle: async function () {
      var c = await load();
      var r = await c.A.signInWithPopup(c.auth, new c.A.GoogleAuthProvider());
      var snap = await c.F.getDoc(c.F.doc(c.db, "users", r.user.uid));
      if (!snap.exists()) { try { await r.user.delete(); } catch (e) { try { await c.A.signOut(c.auth); } catch (e2) {} } throw { code: "no-profile" }; }
      window.__kaCloudAuth = c.auth; cloudState = null;
      return { uid: r.user.uid, data: snap.data() };
    },
    // ---- Gmail: kirish / yangi akkount / mavjud akkountga ulash (profil topilmasa o'chirmaydi) ----
    googleStart: async function () {
      var c = await load();
      var r = await c.A.signInWithPopup(c.auth, new c.A.GoogleAuthProvider());
      window.__kaCloudAuth = c.auth; cloudState = null;
      var snap = await c.F.getDoc(c.F.doc(c.db, "users", r.user.uid)), g = gInfo(r.user) || {};
      var info = { uid: r.user.uid, data: snap.exists() ? snap.data() : null, email: g.email || r.user.email || "", gname: g.displayName || r.user.displayName || "", hasPw: !!pwEmail(r.user) };
      pendingG = info.data ? null : { cred: c.A.GoogleAuthProvider.credentialFromResult(r), uid: r.user.uid };
      info.prov = "google";
      return info;
    },
    // ---- Facebook orqali kirish (ism Facebook profilidan olinadi) ----
    facebookStart: async function () {
      var c = await load(), pr = new c.A.FacebookAuthProvider();
      var r = await c.A.signInWithPopup(c.auth, pr);
      window.__kaCloudAuth = c.auth; cloudState = null; pendingG = null;
      var snap = await c.F.getDoc(c.F.doc(c.db, "users", r.user.uid)), nm = r.user.displayName || "";
      return { uid: r.user.uid, data: snap.exists() ? snap.data() : null, email: r.user.email || nm || "Facebook", gname: nm, hasPw: !!pwEmail(r.user), prov: "facebook" };
    },
    // ---- Telefon raqami + SMS kod ----
    phoneSend: async function (phone, el) {
      var c = await load();
      if (phV) { try { phV.clear(); } catch (e) {} phV = null; }
      try { c.A.useDeviceLanguage(c.auth); } catch (e0) {}
      phV = new c.A.RecaptchaVerifier(c.auth, el, { size: "invisible" });
      phC = await c.A.signInWithPhoneNumber(c.auth, phone, phV);
    },
    phoneConfirm: async function (code) {
      if (!phC) throw { code: "auth/code-expired" };
      var c = await load(), r = await phC.confirm(String(code || "").trim());
      phC = null; window.__kaCloudAuth = c.auth; cloudState = null; pendingG = null;
      var snap = await c.F.getDoc(c.F.doc(c.db, "users", r.user.uid));
      return { uid: r.user.uid, data: snap.exists() ? snap.data() : null, email: r.user.phoneNumber || "", gname: r.user.displayName || "", hasPw: !!pwEmail(r.user), prov: "phone" };
    },
    // ---- Haqiqiy email + parol (Gmail bo'lishi shart emas) ----
    emailStart: async function (email, pw, create) {
      var c = await load(); email = String(email || "").trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || /@kuvonch\.academy$/.test(email)) throw { code: "auth/invalid-email" };
      var r;
      try {
        if (create) {
          r = await c.A.createUserWithEmailAndPassword(c.auth, email, pw);
          try { c.A.useDeviceLanguage(c.auth); await c.A.sendEmailVerification(r.user); } catch (e0) {}
        } else r = await c.A.signInWithEmailAndPassword(c.auth, email, pw);
      } catch (e) {
        var k = e && e.code;
        if (k === "auth/email-already-in-use") throw { code: "email-band" };
        if (k === "auth/invalid-credential" || k === "auth/wrong-password" || k === "auth/user-not-found" || k === "auth/invalid-login-credentials") throw { code: "email-xato" };
        throw e;
      }
      window.__kaCloudAuth = c.auth; cloudState = null; pendingG = null;
      var snap = await c.F.getDoc(c.F.doc(c.db, "users", r.user.uid));
      return { uid: r.user.uid, data: snap.exists() ? snap.data() : null, email: email, gname: "", hasPw: true, prov: "email" };
    },
    emailReset: async function (email) {
      var c = await load(); try { c.A.useDeviceLanguage(c.auth); } catch (e) {}
      email = String(email || "").trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw { code: "auth/invalid-email" };
      await c.A.sendPasswordResetEmail(c.auth, email);
    },
    // ---- Telegram orqali KOD bilan kirish (bot 6 xonali kod yuboradi → telegram-kirish.gs tekshiradi → Firebase custom token) ----
    // bot: @BotFather'dagi bot username (@siz), api: telegram-kirish.gs veb-ilova manzili. Ikkalasi bo'sh bo'lsa — tugma «tez orada».
    TG: { bot: "", api: "" },
    tgApi: async function (o) {
      var T = window.kaCloud.TG; if (!T.bot || !T.api) throw { code: "tg-off" };
      var j;
      try { var res = await fetch(T.api, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(o) }); j = await res.json(); }
      catch (e) { throw { code: "auth/network-request-failed" }; }
      if (!j || j.code) throw { code: (j && j.code) || "tg-fail", qoldi: j && j.qoldi };
      return j;
    },
    tgBoshla: async function () { var j = await window.kaCloud.tgApi({ amal: "boshla" }); return { s: j.s, link: "https://t.me/" + window.kaCloud.TG.bot.replace(/^@/, "") + "?start=" + j.s }; },
    tgYangila: async function (s) { return (await window.kaCloud.tgApi({ amal: "yangila", s: s })).yuborildi; },
    telegramKod: async function (s, kod) {
      var j = await window.kaCloud.tgApi({ amal: "kod", s: s, kod: kod });
      var c = await load();
      var r = await c.A.signInWithCustomToken(c.auth, j.token);
      window.__kaCloudAuth = c.auth; cloudState = null; pendingG = null;
      var snap = await c.F.getDoc(c.F.doc(c.db, "users", r.user.uid));
      return { uid: r.user.uid, data: snap.exists() ? snap.data() : null, email: j.user ? "@" + j.user : j.ism || "Telegram", gname: j.ism || "", hasPw: !!pwEmail(r.user), prov: "telegram" };
    },
    // Gmail bilan kirgan, profili yo'q foydalanuvchi uchun yangi akkount (+ ixtiyoriy parol: ism+guruh bilan ham kirish)
    googleCreate: async function (p, password) {
      var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser;
      if (!u) throw { code: "auth/requires-recent-login" };
      if (password && !pwEmail(u)) {
        try { await c.A.linkWithCredential(u, c.A.EmailAuthProvider.credential(await emailFor(p.name, p.group), password)); }
        catch (e) { var k = e && e.code; if (k === "auth/email-already-in-use" || k === "auth/credential-already-in-use") throw { code: "auth/email-already-in-use" }; if (k !== "auth/provider-already-linked") throw e; }
      }
      var first = clean(p, c.F); first.coins = Math.min(first.coins, 5000); first.rol = rolOf(p.rol);
      await setCompat(c.F, c.F.doc(c.db, "users", u.uid), first, ["rol"]);
      cloudState = { coins: first.coins, correct: first.correct, answered: first.answered, tests: first.tests }; pendingG = null;
      await mirror(c, u.uid);
      return u.uid;
    },
    // Gmail'ni ism+guruh+parol bilan ochilgan mavjud akkountga ulash
    googleAttach: async function (name, group, password) {
      var c = await load(); await c.auth.authStateReady();
      var pg = pendingG, u = c.auth.currentUser;
      if (u && pg && u.uid === pg.uid) {
        var s0 = await c.F.getDoc(c.F.doc(c.db, "users", u.uid));
        if (!s0.exists()) { try { await u.delete(); } catch (e) { try { await c.A.signOut(c.auth); } catch (e2) {} } }
      }
      var cr = (await signInAny(c, await emailFor(name, group), password)).cred;
      window.__kaCloudAuth = c.auth; cloudState = null;
      var email = null, linkErr = null, g0 = gInfo(cr.user);
      if (g0) email = g0.email || "ulangan";
      else if (pg && pg.cred) {
        try { var lr = await c.A.linkWithCredential(cr.user, pg.cred), g = gInfo(lr.user); email = g ? (g.email || "ulangan") : "ulangan"; }
        catch (e) { if (e && e.code === "auth/provider-already-linked") email = "ulangan"; else linkErr = e; }
      } else linkErr = { code: "auth/requires-recent-login" };
      pendingG = null;
      var snap = await c.F.getDoc(c.F.doc(c.db, "users", cr.user.uid));
      return { uid: cr.user.uid, data: snap.exists() ? snap.data() : null, email: email, linkErr: linkErr };
    },
    hasPassword: async function () { try { var c = await load(); await c.auth.authStateReady(); return !!pwEmail(c.auth.currentUser); } catch (e) { return false; } },
    // Parolni tekshirish (kirish orqali) — uid qaytaradi
    verifyPassword: async function (name, group, password) {
      var c = await load();
      var r = (await signInAny(c, await emailFor(name, group), password)).cred;
      window.__kaCloudAuth = c.auth; cloudState = null; return r.user.uid;
    },
    // Parolni o'zgartirish yoki (Gmail orqali kirgandan keyin) yangi parol qo'yish
    changePassword: async function (name, group, oldPw, newPw) {
      var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser, email = await emailFor(name, group), cur = oldPw || null;
      if (!u) {
        if (!oldPw) throw { code: "auth/requires-recent-login" };
        var si = await signInAny(c, email, oldPw); u = si.cred.user; cur = si.pw; window.__kaCloudAuth = c.auth; cloudState = null; oldPw = null;
      }
      var pe = pwEmail(u);
      if (pe) {
        if (oldPw) {
          try { await c.A.reauthenticateWithCredential(u, c.A.EmailAuthProvider.credential(pe, oldPw)); }
          catch (e) { if (!badPw(e)) throw e; var np = null; try { np = await realPw(c, pe, oldPw); } catch (e3) {} if (!np) throw e; await c.A.reauthenticateWithCredential(u, c.A.EmailAuthProvider.credential(pe, np)); cur = np; }
        }
        await c.A.updatePassword(u, newPw);
        await saveKalit(c, pe, cur, newPw);
      } else {
        try { await c.A.linkWithCredential(u, c.A.EmailAuthProvider.credential(email, newPw)); }
        catch (e) { var k = e && e.code; if (k === "auth/email-already-in-use" || k === "auth/credential-already-in-use") throw { code: "auth/email-already-in-use" }; throw e; }
      }
      return u.uid;
    },
    // ---- Bilim daraxti va Bilimcoin ₿ (kuniga 1 ta; qoidalar firestore.rules'da) ----
    tday: tday,
    daraxt: async function () {
      var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser; if (!u) return null;
      var s = await c.F.getDoc(c.F.doc(c.db, "users", u.uid)); if (!s.exists()) return null;
      var d = s.data();
      return { uid: u.uid, bc: d.bc | 0, suv: d.suv | 0, streak: d.streak | 0, dailyAt: d.dailyAt && d.dailyAt.toMillis ? d.dailyAt.toMillis() : 0 };
    },
    suvQuy: async function (faqatOqi) {
      var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser;
      if (!u) throw { code: "auth/requires-recent-login" };
      var ref = c.F.doc(c.db, "users", u.uid), s = await c.F.getDoc(ref);
      if (!s.exists()) throw { code: "no-profile" };
      var d = s.data(), last = d.dailyAt && d.dailyAt.toMillis ? d.dailyAt.toMillis() : 0, now = Date.now();
      var r = { uid: u.uid, bc: d.bc | 0, suv: d.suv | 0, streak: d.streak | 0, dailyAt: last, inv: String(d.inv || ""), frz: d.frz | 0, already: true };
      if (faqatOqi || (last && tday(last) >= tday(now))) return r;
      // seriya: kecha suv quyilgan bo'lsa +1; 1–2 kun qolib ketgan bo'lsa va ❄️ muzlatgich bo'lsa — seriya saqlanadi
      var gap = last ? tday(now) - tday(last) - 1 : -1, frz = r.frz, used = 0, streak;
      if (last && gap === 0) streak = r.streak + 1;
      else if (last && gap >= 1 && gap <= 2 && frz >= gap) { used = gap; frz -= gap; streak = r.streak + 1; }
      else streak = 1;
      var upd = { bc: r.bc + 1, suv: r.suv + 1, streak: streak, dailyAt: c.F.serverTimestamp(), updated: c.F.serverTimestamp() };
      if (used) upd.frz = frz;
      await c.F.updateDoc(ref, upd);
      try { mirrored[u.uid] = ""; mirror(c, u.uid); } catch (e) {}
      return { uid: u.uid, bc: r.bc + 1, suv: r.suv + 1, streak: streak, dailyAt: now, inv: r.inv, frz: frz, used: used, already: false };
    },
    // Bilimcoin do'koni: ₿ yechiladi, bezak (inv) yoki ❄️ muzlatgich (frz) qo'shiladi
    bilimDokon: async function (cost, item) {
      var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser;
      if (!u) throw { code: "auth/requires-recent-login" };
      var ref = c.F.doc(c.db, "users", u.uid), s = await c.F.getDoc(ref);
      if (!s.exists()) throw { code: "no-profile" };
      var d = s.data(), bc = d.bc | 0, inv = String(d.inv || ""), frz = d.frz | 0;
      if (bc < cost) throw { code: "kam-tanga", need: cost - bc };
      var upd = { bc: bc - cost, updated: c.F.serverTimestamp() };
      if (item === "frz") { if (frz >= 3) throw { code: "frz-max" }; upd.frz = frz + 1; }
      else { var a = inv ? inv.split(",") : []; if (a.indexOf(item) >= 0) throw { code: "bor" }; a.push(item); upd.inv = a.join(",").slice(0, 300); }
      await c.F.updateDoc(ref, upd);
      return { bc: upd.bc, inv: upd.inv != null ? upd.inv : inv, frz: upd.frz != null ? upd.frz : frz };
    },
    // Kunlik topshiriq bonusi: suv quyilgan kuni 3 va 5 ta yakunlangan mashq uchun yana +1 ₿ (kuniga jami 3 ₿ gacha)
    bilimBonus: async function () {
      var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser;
      if (!u) throw { code: "auth/requires-recent-login" };
      var ref = c.F.doc(c.db, "users", u.uid), s = await c.F.getDoc(ref);
      if (!s.exists()) throw { code: "no-profile" };
      var d = s.data(), now = Date.now(), da = d.dailyAt && d.dailyAt.toMillis ? d.dailyAt.toMillis() : 0, ba = d.bonAt && d.bonAt.toMillis ? d.bonAt.toMillis() : 0;
      if (!da || tday(da) !== tday(now)) throw { code: "suv-yoq" };
      var bon = ba && tday(ba) === tday(now) ? (d.bon | 0) : 0;
      if (bon >= 2) return { bc: d.bc | 0, bon: bon, already: true };
      await c.F.updateDoc(ref, { bc: (d.bc | 0) + 1, bon: bon + 1, bonAt: c.F.serverTimestamp(), updated: c.F.serverTimestamp() });
      return { bc: (d.bc | 0) + 1, bon: bon + 1, already: false };
    },
    // Guruh «Bilim bog'i»: guruhdoshlarning ochiq daraxt ma'lumotlari (reyting nusxasidan)
    guruhBog: async function (group) {
      var c = await load(), out = [];
      var sn = await c.F.getDocs(c.F.query(c.F.collection(c.db, "reyting"), c.F.where("group", "==", String(group || "")), c.F.limit(80)));
      sn.forEach(function (d) { var x = d.data(); out.push({ uid: d.id, name: x.name, av: x.av | 0, coins: x.coins | 0, suv: x.suv | 0, streak: x.streak | 0, last: x.dailyAt && x.dailyAt.toMillis ? x.dailyAt.toMillis() : 0 }); });
      return out;
    },
    // 🏆 Kunlik chempionat: chempionat/{kun}_{uid} — eng yaxshi natija, kuniga 3 urinish
    chempionatYoz: async function (o) {
      var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser;
      if (!u) throw { code: "auth/requires-recent-login" };
      var ps = await c.F.getDoc(c.F.doc(c.db, "users", u.uid)); if (!ps.exists()) throw { code: "no-profile" };
      var pd = ps.data(), id = o.day + "_" + u.uid, ref = c.F.doc(c.db, "chempionat", id), s0 = await c.F.getDoc(ref);
      var pts = Math.max(0, Math.min(2000, o.pts | 0)), ok = Math.max(0, o.ok | 0), n = Math.max(1, Math.min(20, o.n | 0));
      if (!s0.exists()) {
        await c.F.setDoc(ref, { uid: u.uid, name: String(pd.name || ""), group: String(pd.group || ""), game: String(o.game).slice(0, 20), day: o.day, pts: pts, ok: Math.min(ok, n), n: n, tries: 1, at: c.F.serverTimestamp() });
        return { tries: 1, best: pts, yangi: true };
      }
      var d = s0.data(); if ((d.tries | 0) >= 3) throw { code: "urinish-tugadi" };
      var better = pts > (d.pts | 0);
      await c.F.updateDoc(ref, { pts: better ? pts : d.pts | 0, ok: better ? Math.min(ok, n) : d.ok | 0, n: better ? n : d.n | 0, tries: (d.tries | 0) + 1, at: c.F.serverTimestamp() });
      return { tries: (d.tries | 0) + 1, best: Math.max(pts, d.pts | 0), yangi: better };
    },
    chempionatList: async function (days) {
      var c = await load(), out = [], ds = (days || []).slice(0, 10);
      var sn = await c.F.getDocs(c.F.query(c.F.collection(c.db, "chempionat"), c.F.where("day", "in", ds), c.F.limit(1000)));
      sn.forEach(function (d) { var x = d.data(); out.push({ uid: x.uid, name: x.name, group: x.group, game: x.game, day: x.day, pts: x.pts | 0, ok: x.ok | 0, n: x.n | 0, tries: x.tries | 0 }); });
      return out;
    },
    // O'qituvchi uchun: guruh(lar) o'quvchilarining daraxt/seriya holati
    listDaraxt: async function (groups) {
      var c = await load(), out = [], snaps;
      var map = function (d) { var x = d.data(); return { uid: d.id, name: x.name, group: x.group, rol: rolOf(x.rol), suv: x.suv | 0, streak: x.streak | 0, bc: x.bc | 0, coins: x.coins | 0, last: x.dailyAt && x.dailyAt.toDate ? x.dailyAt.toDate() : null }; };
      if (groups && groups.length) snaps = await Promise.all(groups.slice(0, 30).map(function (g) { return c.F.getDocs(c.F.query(c.F.collection(c.db, "users"), c.F.where("group", "==", g), c.F.limit(300))); }));
      else snaps = [await c.F.getDocs(c.F.query(c.F.collection(c.db, "users"), c.F.limit(1000)))];
      snaps.forEach(function (sn) { sn.forEach(function (d) { out.push(map(d)); }); });
      return out;
    },
    // Pro sotib olish: 7 kun = 15 ₿, 30 kun = 50 ₿ (ikkala yozuv bitta paketda — qoidalar tekshiradi)
    PRO_NARX: { 7: 15, 30: 50 },
    buyPro: async function (days) {
      var cost = { 7: 15, 30: 50 }[days]; if (!cost) throw { code: "bad-days" };
      var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser;
      if (!u) throw { code: "auth/requires-recent-login" };
      var uref = c.F.doc(c.db, "users", u.uid), pref = c.F.doc(c.db, "premium", u.uid);
      var us = await c.F.getDoc(uref); if (!us.exists()) throw { code: "no-profile" };
      var bc = us.data().bc | 0; if (bc < cost) throw { code: "kam-tanga", need: cost - bc };
      var old = 0; try { var ps = await c.F.getDoc(pref); if (ps.exists() && ps.data().until && ps.data().until.toMillis) old = ps.data().until.toMillis(); if (old > Date.now() && planOf(ps.data().plan) === "oqituvchi") throw { code: "oqituvchi-pro" }; } catch (e) { if (e && e.code === "oqituvchi-pro") throw e; }
      var base = old > Date.now() ? old : Date.now() - 600000; // soat farqi uchun 10 daqiqa zaxira
      var until = c.F.Timestamp.fromMillis(base + days * 86400000);
      var pro = { until: until, by: u.uid, at: c.F.serverTimestamp(), days: days, plan: "oquvchi" };
      for (var k = 0; k < 2; k++) {
        try {
          var b = c.F.writeBatch(c.db);
          b.update(uref, { bc: bc - cost, updated: c.F.serverTimestamp() });
          b.set(pref, pro);
          await b.commit(); break;
        } catch (e) { if (k || !denied(e)) throw e; pro = { until: until, by: u.uid, at: c.F.serverTimestamp(), days: days }; }
      }
      return { bc: bc - cost, until: until.toDate() };
    },
    // Profil turi: "oquvchi" | "oqituvchi" (o'qituvchi bo'lsa — admin tasdig'ini kutadi)
    setRol: async function (rol) {
      var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser;
      if (!u) throw { code: "auth/requires-recent-login" };
      await c.F.updateDoc(c.F.doc(c.db, "users", u.uid), { rol: rolOf(rol), updated: c.F.serverTimestamp() });
      return rolOf(rol);
    },
    signOut: async function () { try { var c = await load(); cloudState = null; await c.A.signOut(c.auth); } catch (e) {} },
    push: push,
    // Reyting: eng ko'p tanga to'plaganlar (guruh bo'yicha mijoz tomonda saralanadi)
    top: async function top(n) {
      var c = await load(); await c.auth.authStateReady();
      var me = c.auth.currentUser;
      if (me) {
        await mirror(c, me.uid);
        // Admin kirganda: eski profillarni reyting nusxasiga bir marta ko'chirish (users endi hammaga ochiq emas)
        if (!top.done) {
          top.done = true;
          try {
            if ((await c.F.getDoc(c.F.doc(c.db, "admins", me.uid))).exists()) {
              var have = {}; (await c.F.getDocs(c.F.query(c.F.collection(c.db, "reyting"), c.F.limit(2000)))).forEach(function (d) { have[d.id] = d.data().coins | 0; });
              var all = await c.F.getDocs(c.F.query(c.F.collection(c.db, "users"), c.F.orderBy("coins", "desc"), c.F.limit(1000)));
              // Har biri alohida yoziladi: qoidalar bitta paketda ko'p hujjatni tekshira olmaydi (suv/seriya ham users bilan teng bo'lishi shart)
              var yoq = []; all.forEach(function (d) { if (have[d.id] !== (d.data().coins | 0)) yoq.push(d.id); });
              for (var k = 0; k < yoq.length; k += 10) await Promise.all(yoq.slice(k, k + 10).map(function (id) { return mirror(c, id, true); }));
            }
          } catch (e) {}
        }
      }
      var s = null, out = [];
      try { s = await c.F.getDocs(c.F.query(c.F.collection(c.db, "reyting"), c.F.orderBy("coins", "desc"), c.F.limit(n || 50))); } catch (e) { s = null; }
      // Yangi qoidalar hali joylanmagan bo'lsa (yoki nusxa bo'sh) — eski usul
      if (!s || s.empty) { try { s = await c.F.getDocs(c.F.query(c.F.collection(c.db, "users"), c.F.orderBy("coins", "desc"), c.F.limit(n || 50))); } catch (e) { if (!s) throw e; } }
      var tch = {}; try { (await c.F.getDocs(c.F.query(c.F.collection(c.db, "teachers"), c.F.limit(300)))).forEach(function (d) { tch[d.id] = 1; }); } catch (e) {}
      s.forEach(function (d) { var x = d.data(); out.push({ id: d.id, name: x.name, group: x.group, av: x.av, coins: x.coins | 0, t: !!tch[d.id] }); });
      return out;
    },
    // O'qituvchi jadvali uchun: natijani serverga yozish
    sendResult: async function (topic, correct, total, profile, extra) {
      try {
        var c = await load(), u = c.auth.currentUser; if (!u || !total) return false;
        var ps = await c.F.getDoc(c.F.doc(c.db, "users", u.uid)); if (!ps.exists()) return false;
        var pd = ps.data();
        var doc = {
          uid: u.uid, name: String(pd.name || ""), group: String(pd.group || ""),
          topic: String(topic || "").slice(0, 120), correct: correct | 0, total: Math.min(200, total | 0), at: c.F.serverTimestamp()
        };
        // qo'shimcha: qobiliyat XP va xatolar (yangi qoidalar joylanmagan bo'lsa — ularsiz qayta yoziladi)
        var sk = extra && extra.sk ? String(extra.sk).slice(0, 200) : "", mis = extra && extra.mis ? String(extra.mis).slice(0, 400) : "";
        if (sk || mis) {
          var d2 = Object.assign({}, doc); if (sk) d2.sk = sk; if (mis) d2.mis = mis;
          try { await c.F.addDoc(c.F.collection(c.db, "results"), d2); return true; } catch (e) { if (!e || e.code !== "permission-denied") throw e; }
        }
        await c.F.addDoc(c.F.collection(c.db, "results"), doc);
        return true;
      } catch (e) { return false; }
    },
    // Apps Script o'qituvchini tekshirishi uchun qisqa muddatli kirish tokeni
    idToken: async function () {
      try { var c = await load(); await c.auth.authStateReady(); return c.auth.currentUser ? await c.auth.currentUser.getIdToken() : null; } catch (e) { return null; }
    },
    // ---- Premium ----
    // Pro holati. Admin (admins/{uid}) — hamma imkoniyat ochiq. Kirish holati yuklanishini kutamiz (aks holda sahifa ochilganda «kirmagan» chiqib qoladi).
    premiumStatus: async function () {
      try {
        var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser;
        if (!u) return { signed: false, active: false };
        var no = function () { return null; };
        var r = await Promise.all([
          c.F.getDoc(c.F.doc(c.db, "premium", u.uid)),
          c.F.getDoc(c.F.doc(c.db, "admins", u.uid)).then(function (a) { return a.exists(); }, function () { return false; }),
          c.F.getDoc(c.F.doc(c.db, "teachers", u.uid)).then(function (a) { return a.exists() ? a.data() : null; }, no),
          c.F.getDoc(c.F.doc(c.db, "users", u.uid)).then(function (a) { return a.exists() ? a.data() : null; }, no)
        ]);
        var s = r[0], admin = !!r[1], tch = r[2], prof = r[3] || {};
        var until = s.exists() && s.data().until && s.data().until.toDate ? s.data().until.toDate() : null;
        var paid = !!until && until > new Date();
        // 🎒 O'quvchi Pro — hozir hammaga BEPUL: akkauntga kirgan har bir foydalanuvchi uchun faol (2026-12-20).
        // Pulli qilish kerak bo'lsa: window.KA_OQUVCHI_PRO_BEPUL = false (yoki pastdagi qatorni o'chiring).
        if (!admin && !paid && window.KA_OQUVCHI_PRO_BEPUL !== false) {
          return { signed: true, uid: u.uid, admin: false, active: true, free: true, until: null, plan: "oquvchi", legacy: false,
            rol: tch ? "oqituvchi" : rolOf(prof.rol), teacher: !!tch, groups: tch && tch.groups ? tch.groups : [] };
        }
        var grantAt = paid && s.data().at && s.data().at.toDate ? +s.data().at.toDate() : 0, grantDays = paid ? (s.data().days | 0) : 0;
        return { signed: true, uid: u.uid, admin: admin, active: admin || paid, until: until, grantAt: grantAt, grantDays: grantDays,
          plan: admin ? "oqituvchi" : paid ? planOf(s.data().plan) : "", legacy: paid && !s.data().plan, // eski (tarifsiz) Pro — avvalgi imkoniyatlar saqlanadi
          rol: admin || tch ? "oqituvchi" : rolOf(prof.rol), teacher: admin || !!tch, groups: tch && tch.groups ? tch.groups : [] };
      } catch (e) { return { signed: true, active: false, error: e && e.code }; }
    },
    premiumCatalog: async function () {
      var c = await load(), out = [];
      var s = await c.F.getDocs(c.F.query(c.F.collection(c.db, "premiumCatalog"), c.F.limit(100)));
      s.forEach(function (d) { var x = d.data(); out.push({ id: d.id, title: x.title, n: x.n | 0, free: !!x.free, price: x.price || "" }); });
      return out;
    },
    // freeOnly=true: faqat bepul namunalar (obunasizlar uchun), aks holda obunachiga hammasi
    premiumTests: async function (freeOnly) {
      var c = await load(), out = [];
      var cons = [c.F.where("published", "==", true)];
      if (freeOnly) cons.push(c.F.where("free", "==", true));
      cons.push(c.F.limit(60));
      var s = await c.F.getDocs(c.F.query.apply(null, [c.F.collection(c.db, "premiumTests")].concat(cons)));
      s.forEach(function (d) { var x = d.data(); out.push({ id: d.id, title: x.title, free: !!x.free, questions: x.questions || [] }); });
      return out;
    },
    // ---- Homiylar reytingi (ochiq o'qiladi) ----
    homiylar: async function () {
      var c = await load(), out = [];
      var s = await c.F.getDocs(c.F.query(c.F.collection(c.db, "homiylar"), c.F.orderBy("summa", "desc"), c.F.limit(200)));
      s.forEach(function (d) { var x = d.data(); out.push({ id: d.id, ism: x.ism, summa: x.summa | 0, havola: x.havola || "", xabar: x.xabar || "", sana: x.sana || "" }); });
      return out;
    },
    addHomiy: async function (h) {
      var c = await load(), id = "h" + Date.now().toString(36);
      await c.F.setDoc(c.F.doc(c.db, "homiylar", id), { ism: String(h.ism).slice(0, 60), summa: Math.max(0, h.summa | 0), havola: String(h.havola || "").slice(0, 200), xabar: String(h.xabar || "").slice(0, 160), sana: String(h.sana || "").slice(0, 10), at: c.F.serverTimestamp() });
      return id;
    },
    removeHomiy: async function (id) { var c = await load(); await c.F.deleteDoc(c.F.doc(c.db, "homiylar", id)); },
    // ---- Premium: faqat o'qituvchi (qoidalar tekshiradi) ----
    addPremiumTest: async function (t) {
      var c = await load(), id = "t" + Date.now().toString(36);
      var qs = (t.questions || []).slice(0, 300).map(function (q) {
        return { q: String(q.q).slice(0, 400), o: q.o.map(function (x) { return String(x).slice(0, 160); }), c: q.c | 0 };
      });
      var b = c.F.writeBatch(c.db);
      b.set(c.F.doc(c.db, "premiumTests", id), { title: String(t.title).slice(0, 120), free: !!t.free, published: true, questions: qs, n: qs.length, at: c.F.serverTimestamp() });
      b.set(c.F.doc(c.db, "premiumCatalog", id), { title: String(t.title).slice(0, 120), free: !!t.free, n: qs.length, price: String(t.price || "").slice(0, 40), at: c.F.serverTimestamp() });
      await b.commit();
      return id;
    },
    removePremiumTest: async function (id) {
      var c = await load(), b = c.F.writeBatch(c.db);
      b.delete(c.F.doc(c.db, "premiumTests", id)); b.delete(c.F.doc(c.db, "premiumCatalog", id));
      await b.commit();
    },
    grantPremium: async function (uid, days, plan) {
      var c = await load(), ref = c.F.doc(c.db, "premium", uid), base = Date.now();
      var s = await c.F.getDoc(ref);
      if (s.exists() && s.data().until && s.data().until.toMillis() > base) base = s.data().until.toMillis();
      if (!plan) plan = s.exists() ? planOf(s.data().plan) : "oquvchi";
      await c.F.setDoc(ref, { until: c.F.Timestamp.fromMillis(base + days * 86400000), by: c.auth.currentUser.uid, at: c.F.serverTimestamp(), plan: planOf(plan) });
    },
    // ---- To'lov cheklari (sayt ichida tasdiqlash) ----
    submitPayment: async function (img, note, plan) {
      var c = await load(), u = c.auth.currentUser; if (!u) throw { code: "auth/requires-recent-login" };
      var ps = await c.F.getDoc(c.F.doc(c.db, "users", u.uid)); var pr = ps.exists() ? ps.data() : {};
      var id = u.uid + "_" + Date.now().toString(36);
      var pl = planOf(plan), nt = String(note || "").slice(0, 200);
      var doc = { uid: u.uid, name: String(pr.name || "").slice(0, 40), group: String(pr.group || "").slice(0, 20), note: nt, img: String(img), status: "pending", plan: pl, at: c.F.serverTimestamp() };
      try { await c.F.setDoc(c.F.doc(c.db, "payments", id), doc); }
      catch (e) { if (!denied(e)) throw e; delete doc.plan; if (pl === "oqituvchi") doc.note = ("[O'qituvchi Pro] " + nt).slice(0, 200); await c.F.setDoc(c.F.doc(c.db, "payments", id), doc); }
      return id;
    },
    myPayment: async function () {
      try {
        var c = await load(), u = c.auth.currentUser; if (!u) return null;
        var s = await c.F.getDocs(c.F.query(c.F.collection(c.db, "payments"), c.F.where("uid", "==", u.uid), c.F.limit(20)));
        var best = null;
        s.forEach(function (d) { var x = d.data(), t = x.at && x.at.toMillis ? x.at.toMillis() : 0; if (!best || t > best.t) best = { id: d.id, status: x.status, reason: x.reason || "", t: t }; });
        return best;
      } catch (e) { return null; }
    },
    // Shu vaqtda (grantAt) tasdiqlangan pulli O'qituvchi Pro cheki bormi. Sovg'a ([SOVGA:…]) sanalmaydi. Topilsa — chek kodi, yo'q bo'lsa "", xatoda null
    paidGrant: async function (grantAt) {
      try {
        var c = await load(), u = c.auth.currentUser; if (!u) return null;
        var s = await c.F.getDocs(c.F.query(c.F.collection(c.db, "payments"), c.F.where("uid", "==", u.uid), c.F.limit(20))), kod = "";
        s.forEach(function (d) {
          var x = d.data(), r = x.reviewed && x.reviewed.toMillis ? x.reviewed.toMillis() : 0;
          if (x.status === "approved" && planOf(x.plan) === "oqituvchi" && Math.abs(r - grantAt) < 5000 && !/\[SOVGA:/.test(x.note || "")) kod = d.id.split("_").pop();
        });
        return kod;
      } catch (e) { return null; }
    },
    listPayments: async function () {
      var c = await load(), out = [];
      var s = await c.F.getDocs(c.F.query(c.F.collection(c.db, "payments"), c.F.orderBy("at", "desc"), c.F.limit(60)));
      s.forEach(function (d) { var x = d.data(); out.push({ id: d.id, uid: x.uid, name: x.name, group: x.group, note: x.note || "", img: x.img, status: x.status, plan: planOf(x.plan), reason: x.reason || "", at: x.at && x.at.toDate ? x.at.toDate() : null }); });
      return out;
    },
    approvePayment: async function (id, uid, days, plan) {
      // chek faqat BIR marta tasdiqlanadi: muddat va holat bitta batch'da yoziladi (takror bosilsa muddat qo'shilib ketmasin)
      var c = await load(), pay = c.F.doc(c.db, "payments", id), ref = c.F.doc(c.db, "premium", uid);
      var ps = await c.F.getDoc(pay);
      if (!ps.exists() || ps.data().status !== "pending") throw { code: "bu chek allaqachon ko'rib chiqilgan" };
      var s = await c.F.getDoc(ref), base = Date.now();
      if (s.exists() && s.data().until && s.data().until.toMillis() > base) base = s.data().until.toMillis();
      var b = c.F.writeBatch(c.db);
      b.set(ref, { until: c.F.Timestamp.fromMillis(base + (days || 365) * 86400000), by: c.auth.currentUser.uid, at: c.F.serverTimestamp(), plan: planOf(plan) });
      b.update(pay, { status: "approved", reviewed: c.F.serverTimestamp() });
      await b.commit();
    },
    rejectPayment: async function (id, reason) {
      var c = await load(); await c.F.updateDoc(c.F.doc(c.db, "payments", id), { status: "rejected", reason: String(reason || "").slice(0, 120), reviewed: c.F.serverTimestamp() });
    },
    deletePaymentImage: async function (id) { var c = await load(); await c.F.deleteDoc(c.F.doc(c.db, "payments", id)); },
    // Muddatni aniq sanaga qo'yish (qo'shmaydi, almashtiradi)
    setPremiumUntil: async function (uid, ms, plan) {
      var c = await load();
      await c.F.setDoc(c.F.doc(c.db, "premium", uid), { until: c.F.Timestamp.fromMillis(ms), by: c.auth.currentUser.uid, at: c.F.serverTimestamp(), plan: planOf(plan) });
    },
    revokePremium: async function (uid) { var c = await load(); await c.F.deleteDoc(c.F.doc(c.db, "premium", uid)); },
    listPremium: async function () {
      var c = await load(), out = [];
      var s = await c.F.getDocs(c.F.query(c.F.collection(c.db, "premium"), c.F.limit(500)));
      s.forEach(function (d) { var x = d.data(); out.push({ uid: d.id, plan: planOf(x.plan), until: x.until && x.until.toDate ? x.until.toDate() : null }); });
      return out;
    },
    listUsers: async function (n) {
      var c = await load(), out = [];
      var s = await c.F.getDocs(c.F.query(c.F.collection(c.db, "users"), c.F.limit(n || 500)));
      s.forEach(function (d) { var x = d.data(); out.push({ uid: d.id, name: x.name, group: x.group, rol: rolOf(x.rol) }); });
      return out;
    },
    deleteProfile: async function () {
      try { var c = await load(), u = c.auth.currentUser; if (u) { try { await c.F.deleteDoc(c.F.doc(c.db, "reyting", u.uid)); } catch (e2) {} try { await c.F.deleteDoc(c.F.doc(c.db, "daraja", u.uid)); } catch (e3) {} await c.F.deleteDoc(c.F.doc(c.db, "users", u.uid)); } } catch (e) {}
    },
    // O'qituvchi: admins/{uid} hujjati bormi
    isAdmin: async function () {
      try { var c = await load(), u = c.auth.currentUser; if (!u) return false; var s = await c.F.getDoc(c.F.doc(c.db, "admins", u.uid)); return s.exists(); } catch (e) { return false; }
    },
    // ---- O'qituvchilar (tasdiqlash — faqat admin) ----
    teacherRequests: async function () {
      var c = await load(), out = [];
      var s = await c.F.getDocs(c.F.query(c.F.collection(c.db, "users"), c.F.where("rol", "==", "oqituvchi"), c.F.limit(300)));
      s.forEach(function (d) { var x = d.data(); out.push({ uid: d.id, name: x.name, group: x.group }); });
      return out;
    },
    listTeachers: async function () {
      var c = await load(), out = [];
      var s = await c.F.getDocs(c.F.query(c.F.collection(c.db, "teachers"), c.F.limit(300)));
      s.forEach(function (d) { var x = d.data(); out.push({ uid: d.id, name: x.name || "", group: x.group || "", groups: x.groups || [], at: x.at && x.at.toDate ? x.at.toDate() : null }); });
      return out;
    },
    approveTeacher: async function (uid, name, group, groups) {
      var c = await load(), gs = (groups || []).map(function (g) { return String(g).trim().slice(0, 20); }).filter(Boolean).slice(0, 30);
      await c.F.setDoc(c.F.doc(c.db, "teachers", uid), { name: String(name || "").slice(0, 40), group: String(group || "").slice(0, 20), groups: gs, by: c.auth.currentUser.uid, at: c.F.serverTimestamp() });
    },
    // O'qituvchilik so'rovi uchun aloqa ma'lumotlari: ustozAloqa/{uid} — egasi yozadi, admin o'qiydi (telefon qilib tasdiqlash uchun)
    teacherContact: async function (d) {
      var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser; if (!u) throw { code: "auth/requires-recent-login" };
      var x = { name: String(d.name || "").slice(0, 40), group: String(d.group || "").slice(0, 20), tash: String(d.tash || "").slice(0, 120),
        tel: String(d.tel || "").slice(0, 20), tg: String(d.tg || "").slice(0, 40), ish: String(d.ish || "").slice(0, 120), at: c.F.serverTimestamp() }, ref = c.F.doc(c.db, "ustozAloqa", u.uid);
      try { await c.F.setDoc(ref, x); }
      catch (e) { // eski qoidalar «tash» maydonini bilmaydi — tashkilotni «ish» ichiga qo'shib yozamiz
        if (!denied(e)) throw e; x.ish = [x.tash, x.ish].filter(Boolean).join(", ").slice(0, 120); delete x.tash; await c.F.setDoc(ref, x); }
    },
    myTeacherContact: async function () {
      try { var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser; if (!u) return null;
        var s = await c.F.getDoc(c.F.doc(c.db, "ustozAloqa", u.uid)); return s.exists() ? s.data() : null; } catch (e) { return null; }
    },
    teacherContacts: async function () {
      var c = await load(), out = {};
      try { var s = await c.F.getDocs(c.F.query(c.F.collection(c.db, "ustozAloqa"), c.F.limit(300)));
        s.forEach(function (d) { var x = d.data(); out[d.id] = { name: x.name || "", group: x.group || "", tel: x.tel || "", tg: x.tg || "", ish: x.ish || "", tash: x.tash || "", at: x.at && x.at.toDate ? x.at.toDate() : null }; }); } catch (e) {}
      return out;
    },
    // ---- 🏫 Ustoz va maktab sahifalari: xona/{id} muqova, xonaKalit/{id} kod+egasi, ichki/asosiy — yopiq qism ----
    xona: async function (id) {
      var c = await load(); await c.auth.authStateReady();
      var s = await c.F.getDoc(c.F.doc(c.db, "xona", id)); return s.exists() ? xonaOf(s) : null;
    },
    // Joriy foydalanuvchining shu sahifadagi o'rni: {signed, admin, ega, azo, kod}
    xonaHolat: async function (id) {
      var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser; if (!u) return { signed: false };
      var g = function (p) { return c.F.getDoc(c.F.doc.apply(null, [c.db].concat(p))).then(function (s) { return s.exists() ? s.data() : null; }, function (e) { if (denied(e)) return null; throw e; }); };
      var r = await Promise.all([g(["admins", u.uid]), g(["xonaKalit", id]), g(["xona", id, "azolar", u.uid])]);
      return { signed: true, uid: u.uid, admin: !!r[0], ega: !!r[1] && r[1].egasi === u.uid, azo: !!r[2], kod: r[1] ? r[1].kod : "" };
    },
    xonaQoshil: async function (id, kod) {
      var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser; if (!u) throw { code: "auth/requires-recent-login" };
      var p = await c.F.getDoc(c.F.doc(c.db, "users", u.uid)); if (!p.exists()) throw { code: "profil-yoq" };
      await c.F.setDoc(c.F.doc(c.db, "xona", id, "azolar", u.uid), { kod: String(kod || "").trim().toUpperCase(), name: p.data().name, group: p.data().group, at: c.F.serverTimestamp() });
    },
    xonaIchki: async function (id) {
      var c = await load(), s = await c.F.getDoc(c.F.doc(c.db, "xona", id, "ichki", "asosiy")), x = s.exists() ? s.data() : {};
      return { elon: x.elon || "", havolalar: x.havolalar || [] };
    },
    xonaIchkiSaqla: async function (id, d) {
      var c = await load(); await c.F.setDoc(c.F.doc(c.db, "xona", id, "ichki", "asosiy"), { elon: String(d.elon || "").slice(0, 2000),
        havolalar: (d.havolalar || []).slice(0, 60).map(function (h) { return { t: String(h.t).slice(0, 100), u: String(h.u).slice(0, 500) }; }), at: c.F.serverTimestamp() });
    },
    xonaAzolar: async function (id) {
      var c = await load(), out = [], s = await c.F.getDocs(c.F.query(c.F.collection(c.db, "xona", id, "azolar"), c.F.limit(1000)));
      s.forEach(function (d) { var x = d.data(); out.push({ uid: d.id, name: x.name || "", group: x.group || "", at: x.at && x.at.toDate ? x.at.toDate() : null }); }); return out;
    },
    xonaAzoOchir: async function (id, uid) { var c = await load(); await c.F.deleteDoc(c.F.doc(c.db, "xona", id, "azolar", uid)); },
    // O'qituvchining o'z sahifalari (egasi)
    mengaXonalar: async function () {
      try { var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser; if (!u) return [];
        var out = [], s = await c.F.getDocs(c.F.query(c.F.collection(c.db, "xonaKalit"), c.F.where("egasi", "==", u.uid), c.F.limit(20)));
        s.forEach(function (d) { out.push({ id: d.id, nom: d.data().nom || d.id, kod: d.data().kod }); }); return out; } catch (e) { return []; }
    },
    // faqat admin
    xonalar: async function () {
      var c = await load(), out = [], K = {}, r = await Promise.all([c.F.getDocs(c.F.query(c.F.collection(c.db, "xona"), c.F.limit(500))), c.F.getDocs(c.F.query(c.F.collection(c.db, "xonaKalit"), c.F.limit(500)))]);
      r[1].forEach(function (d) { K[d.id] = d.data(); });
      r[0].forEach(function (d) { var x = xonaOf(d), k = K[d.id] || {}; x.kod = k.kod || ""; x.egasi = k.egasi || ""; out.push(x); }); return out;
    },
    xonaSaqla: async function (x, hammasi) {
      var c = await load(), b = c.F.writeBatch(c.db), old = null, rest = [];
      (hammasi || []).forEach(function (y) { if (y.id === x.id) old = y; else rest.push(y); });
      b.set(c.F.doc(c.db, "xona", x.id), xonaDoc(c, x));
      b.set(c.F.doc(c.db, "xonaKalit", x.id), { kod: x.kod, egasi: x.egasi || "", nom: String(x.nom).slice(0, 80) });
      // maktab sahifasidagi ustozlar ro'yxatini yangilash (eski va yangi maktab)
      [old && old.maktab, x.maktab].filter(function (m, i, a) { return m && a.indexOf(m) === i; }).forEach(function (m) {
        if (rest.some(function (y) { return y.id === m; })) b.update(c.F.doc(c.db, "xona", m), { ustozlar: ustozlarOf(rest.concat([x]), m) }); });
      await b.commit();
    },
    xonaOchir: async function (x, hammasi) {
      var c = await load(), rest = (hammasi || []).filter(function (y) { return y.id !== x.id; });
      var az = await c.F.getDocs(c.F.collection(c.db, "xona", x.id, "azolar")), refs = [];
      az.forEach(function (d) { refs.push(d.ref); });
      for (var i = 0; i < refs.length; i += 400) { var p = c.F.writeBatch(c.db); refs.slice(i, i + 400).forEach(function (r) { p.delete(r); }); await p.commit(); }
      var b = c.F.writeBatch(c.db);
      b.delete(c.F.doc(c.db, "xona", x.id, "ichki", "asosiy")); b.delete(c.F.doc(c.db, "xonaKalit", x.id)); b.delete(c.F.doc(c.db, "xona", x.id));
      if (x.maktab && rest.some(function (y) { return y.id === x.maktab; })) b.update(c.F.doc(c.db, "xona", x.maktab), { ustozlar: ustozlarOf(rest, x.maktab) });
      rest.forEach(function (y) { if (y.maktab === x.id) b.update(c.F.doc(c.db, "xona", y.id), { maktab: "" }); });
      await b.commit();
    },
    // ---- 🎁 Sovg'a: o'qituvchi/admin o'quvchiga tanga yuboradi (sovgalar/{id}); o'quvchi kirganda oladi ----
    sendGift: async function (to, toName, coins, izoh) {
      var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser; if (!u) throw { code: "auth/requires-recent-login" };
      var me = await c.F.getDoc(c.F.doc(c.db, "users", u.uid)), fromName = me.exists() ? String(me.data().name || "") : "";
      await c.F.addDoc(c.F.collection(c.db, "sovgalar"), { to: String(to), toName: String(toName || "").slice(0, 40), coins: Math.max(1, Math.min(200, coins | 0)),
        izoh: String(izoh || "").slice(0, 120), from: u.uid, fromName: fromName.slice(0, 40), olindi: false, at: c.F.serverTimestamp() });
    },
    myGifts: async function () {
      try { var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser; if (!u) return [];
        var s = await c.F.getDocs(c.F.query(c.F.collection(c.db, "sovgalar"), c.F.where("to", "==", u.uid), c.F.where("olindi", "==", false), c.F.limit(20))), out = [];
        s.forEach(function (d) { var x = d.data(); out.push({ id: d.id, coins: x.coins | 0, fromName: x.fromName || "", izoh: x.izoh || "" }); }); return out; } catch (e) { return []; }
    },
    claimGift: async function (id) { var c = await load(); await c.F.updateDoc(c.F.doc(c.db, "sovgalar", id), { olindi: true, olAt: c.F.serverTimestamp() }); },
    // ---- 📈 Sayt statistikasi (faqat admin): akkauntlar, rollar, faollik ----
    siteStats: async function () {
      var c = await load(), now = Date.now(), D = 86400000;
      var r = await Promise.all([
        c.F.getDocs(c.F.query(c.F.collection(c.db, "users"), c.F.limit(5000))),
        c.F.getDocs(c.F.query(c.F.collection(c.db, "teachers"), c.F.limit(500))),
        c.F.getDocs(c.F.query(c.F.collection(c.db, "results"), c.F.where("at", ">=", new Date(now - 30 * D)), c.F.limit(5000))).catch(function () { return null; })
      ]);
      var tch = {}; r[1].forEach(function (d) { tch[d.id] = 1; });
      var o = { jami: 0, oquvchi: 0, oqituvchi: tch ? Object.keys(tch).length : 0, kutmoqda: 0, bugun: 0, hafta: 0, oy: 0, yangi7: 0, guruhlar: {}, test30: 0, testUid: {}, testBugun: 0 };
      var t0 = new Date(); t0.setHours(0, 0, 0, 0); t0 = +t0;
      r[0].forEach(function (d) {
        var x = d.data(), last = 0;
        [x.updated, x.dailyAt].forEach(function (v) { var ms = v && v.toMillis ? v.toMillis() : 0; if (ms > last) last = ms; });
        o.jami++;
        if (tch[d.id]) {} else if (x.rol === "oqituvchi") o.kutmoqda++; else o.oquvchi++;
        if (last >= t0) o.bugun++; if (last >= now - 7 * D) o.hafta++; if (last >= now - 30 * D) o.oy++;
        var g = String(x.group || "—").trim() || "—"; o.guruhlar[g] = (o.guruhlar[g] || 0) + 1;
      });
      if (r[2]) r[2].forEach(function (d) { var x = d.data(), ms = x.at && x.at.toMillis ? x.at.toMillis() : 0; o.test30++; o.testUid[x.uid] = 1; if (ms >= t0) o.testBugun++; });
      o.testchi = Object.keys(o.testUid).length; delete o.testUid;
      return o;
    },
    revokeTeacher: async function (uid) { var c = await load(); await c.F.deleteDoc(c.F.doc(c.db, "teachers", uid)); },
    myTeacher: async function () {
      try { var c = await load(); await c.auth.authStateReady(); var u = c.auth.currentUser; if (!u) return null;
        var s = await c.F.getDoc(c.F.doc(c.db, "teachers", u.uid)); return s.exists() ? Object.assign({ uid: u.uid }, s.data()) : null; } catch (e) { return null; }
    },
    // O'qituvchi Pro: faqat o'z guruhlari natijalari (qoidalar ham shuni talab qiladi)
    listResultsFor: async function (groups) {
      var c = await load(), gs = (groups || []).slice(0, 30), out = [];
      if (!gs.length) return out;
      // har bir guruh alohida so'rov: qoidalar «group == …» ni aniq tekshira oladi
      var snaps = await Promise.all(gs.map(function (g) { return c.F.getDocs(c.F.query(c.F.collection(c.db, "results"), c.F.where("group", "==", g), c.F.limit(500))); }));
      snaps.forEach(function (s) { s.forEach(function (d) { var x = d.data(); out.push({ id: d.id, name: x.name, group: x.group, topic: x.topic, correct: x.correct | 0, total: x.total | 0, sk: x.sk || "", mis: x.mis || "", at: x.at && x.at.toDate ? x.at.toDate() : null }); }); });
      out.sort(function (a, b) { return (b.at ? b.at.getTime() : 0) - (a.at ? a.at.getTime() : 0); });
      return out;
    },
    // Bitta kurs natijalari (mavzu nomi shu so'z bilan boshlanadiganlar) — o'qituvchi va admin uchun
    listResultsPrefix: async function (prefix, n) {
      var c = await load(), p = String(prefix || "");
      var q = c.F.query(c.F.collection(c.db, "results"), c.F.where("topic", ">=", p), c.F.where("topic", "<", p + "\uf8ff"), c.F.limit(n || 2000));
      var s = await c.F.getDocs(q), out = [];
      s.forEach(function (d) { var x = d.data(); out.push({ id: d.id, name: x.name, group: x.group, topic: x.topic, correct: x.correct | 0, total: x.total | 0, sk: x.sk || "", mis: x.mis || "", at: x.at && x.at.toDate ? x.at.toDate() : null }); });
      return out;
    },
    listResults: async function (n) {
      var c = await load();
      var q = c.F.query(c.F.collection(c.db, "results"), c.F.orderBy("at", "desc"), c.F.limit(n || 500));
      var s = await c.F.getDocs(q), out = [];
      s.forEach(function (d) { var x = d.data(); out.push({ id: d.id, name: x.name, group: x.group, topic: x.topic, correct: x.correct | 0, total: x.total | 0, sk: x.sk || "", mis: x.mis || "", at: x.at && x.at.toDate ? x.at.toDate() : null }); });
      return out;
    }
  };
})();
