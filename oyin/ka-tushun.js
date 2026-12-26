/*! Kuvonch Academy — «Tushunmadim?» yordamchisi (ka-tushun.js). statistika.js orqali butun saytda yuklanadi.
 *  Nima qiladi:
 *   1) Matnli (dars) sahifalarda o'ng chetda 💡 tugma. Bosilsa — Kuvi aynan EKRANDA TURGAN mavzuni (sahifa matni asosida) tushuntiradi:
 *      sodda til, qadam-baqadam, hayotiy misol, eslab qolish usuli, konspekt, mini-test. O'qituvchi rejimi: dars rejasi, test, usul, tipik xato, uy vazifasi, o'yin.
 *   2) Matn belgilansa — yonida «💡 Tushuntir» chiqadi (faqat belgilangan joy tushuntiriladi).
 *   3) Xotira: qaysi mavzu so'ralgani va mini-test natijasi shu brauzerda saqlanadi (ka.tushun) — Kuvi keyingi safar shuni hisobga oladi,
 *      past natijali mavzularni «🔁 Takrorlash» qilib eslatadi.
 *  Miya: kuvi-ai/kuvi-ai.js (window.KuviAI) — «tushun» agenti + «pedagog» skilli (kuvi-ai/agentlar.js).
 *  Boshqa sahifadan: kaTushun.och({savol:"…"}) yoki kaTushun.och({amal:"sodda"}).  O'chirish: <html data-tushun-off>.
 *  Kod ES5 uslubida. */
(function () {
  "use strict";
  if (window.kaTushun) return;
  var D = document, H = D.documentElement, W = window;
  try { if (W.top !== W.self) return; } catch (e) { return; }
  var path = location.pathname.replace(/\/([\w-]+)$/, "/$1.html");
  if (H.hasAttribute("data-tushun-off")) return;
  if (/kuvi-ai\.html|ai-ustoz\.html|viktorina\.html|jamoa\.html|chempionat\.html|kartalar|\/live\/|\/playables\/|ezop-reels|kirish-ekrani|google[0-9a-f]+\.html|maxfiylik|shartlar/.test(path)) return;
  // test, imtihon va o'yin sahifalarida yordamchi chiqmaydi (javobni aytib qo'ymasin, o'yinga xalaqit bermasin)
  if (/daraja-test|avtotest|imtihon|sertifikat|real-test|milliy|sudoku|shaxmat|stroop|diqqat|oyin|virtual|poyga|arqon|iqtidor|yurak|kataklar|shoh-savol|oltin-sandiq|mol-ur|moslashtir|omad-gildiragi|uyga-vazifa|ustoz\.html|donat|akkount|premium/.test(path)) return;
  var me = (D.currentScript && D.currentScript.src) || "", BASE = me ? me.replace(/[^\/]*(\?.*)?$/, "") : "/";
  var VER = "20261221a";
  var KEY = "ka.tushun";

  /* ---------- xotira ---------- */
  function xo() {
    var m = null; try { m = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!m || typeof m !== "object") m = {};
    if (!m.mv || !m.mv.length) m.mv = [];
    // Rol: foydalanuvchi o'zi tanlamagan bo'lsa — akkauntdagi tasdiqlangan o'qituvchi/admin avtomatik «O'qituvchi» (ustoz rejimi)
    if (!m.rolQol) { var T = false; try { T = !!(window.kaAccount && kaAccount.isTeacher && kaAccount.isTeacher()); } catch (e) {} m.rol = T ? "us" : "oq"; }
    if (m.rol !== "us") m.rol = "oq";
    if (!m.sinf) { try { m.sinf = localStorage.getItem("ka.sinf") || ""; } catch (e) {} }
    return m;
  }
  function xoSaqla(m) { try { m.mv = m.mv.slice(0, 40); localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} }
  function xoMavzu(t, natija) {
    if (!t) return;
    var m = xo(), u = location.pathname + location.search + location.hash, x = null, i;
    for (i = 0; i < m.mv.length; i++) if (m.mv[i].t === t) { x = m.mv.splice(i, 1)[0]; break; }
    if (!x) x = { t: t, n: 0 };
    x.u = u; x.ts = Date.now(); x.n = (x.n || 0) + (natija == null ? 1 : 0);
    if (natija != null) { x.l = natija; x.b = Math.max(x.b || 0, natija); x.q = (x.q || 0) + 1; }
    m.mv.unshift(x); xoSaqla(m);
  }
  // sahifa manzilida sinf bo'lsa (kitob.html?sinf=7) — shu sahifada o'sha sinf darajasida tushuntiriladi; saqlangan tanlov o'zgarmaydi
  var URL_SINF = (function () { var u = /[?&]sinf=(\d{1,2})\b/.exec(location.search); return u && +u[1] >= 1 && +u[1] <= 11 ? String(+u[1]) : ""; })();
  var sinfQol = false; // shu sahifada sinf qo'lda tanlandi
  function sinfJ(m) { return (!sinfQol && URL_SINF) || (m || xo()).sinf || ""; }
  var SINFLAR = ["", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "T", "A"];
  function sinfNom(s) { return s === "T" ? "texnikum talabasi" : s === "A" ? "abituriyent" : s ? s + "-sinf o'quvchisi" : "o'quvchi"; }
  function sinfYozuv(s) { return s === "T" ? "Texnikum" : s === "A" ? "Abituriyent" : s ? s + "-sinf" : "Sinf"; }

  /* ---------- sahifa konteksti ---------- */
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function toza(t) { return String(t || "").replace(/[ \t ]+/g, " ").replace(/\s*\n\s*/g, "\n").trim(); }
  function ichki(el) { return !!(el && el.closest && el.closest(".kt-p,.kt-tab,.kt-chip,nav,header,footer,.knav,.kvfab,.ka-mvm,script,style,[hidden],[aria-hidden=true]")); }
  function sarlavha() {
    var t = String(D.title || "").replace(/\s*[|—–·]\s*Kuvonch Academy.*$/i, "").replace(/\s+/g, " ").trim();
    return t.slice(0, 110);
  }
  function kontekst() {
    var vh = W.innerHeight || 700, out = [], n = 0, bosh = "", i, el, r, t;
    var root = D.body;
    var els = root.querySelectorAll("h1,h2,h3,h4,p,li,td,th,pre,blockquote,dd,dt,figcaption,summary,.formula,.misol,.qoida,.tarif");
    var first = -1, korin = [];
    for (i = 0; i < els.length; i++) {
      el = els[i]; if (ichki(el)) continue;
      r = el.getBoundingClientRect(); if (!r.height || !r.width) continue;
      if (/^H[1-4]$/.test(el.tagName) && r.top < vh * 0.6) { t = toza(el.textContent); if (t.length > 2 && t.length < 140) bosh = t; }
      if (r.bottom > 0 && r.top < vh) { if (first < 0) first = i; korin.push(i); }
    }
    var oxir = korin.length ? korin[korin.length - 1] : -1;
    function qosh(k) {
      var e = els[k]; if (!e || ichki(e)) return;
      var rr = e.getBoundingClientRect(); if (!rr.height) return;
      // ichida boshqa tanlangan element bo'lsa (li ichida p) — takror bo'lmasin
      if (e.querySelector && e.querySelector("p,li,td,pre,blockquote") && !/^(LI|TD|TH)$/.test(e.tagName)) return;
      var x = toza(e.innerText || e.textContent); if (x.length < 2) return;
      if (/^H[1-4]$/.test(e.tagName)) x = "\n# " + x;
      if (out.length && out[out.length - 1] === x) return;
      out.push(x); n += x.length + 1;
    }
    for (i = 0; i < korin.length && n < 2600; i++) qosh(korin[i]);
    // ekranda matn kam bo'lsa — davomidan ham olamiz
    for (i = oxir + 1; oxir >= 0 && i < els.length && n < 1500; i++) qosh(i);
    var matn = out.join("\n");
    if (matn.length < 200) matn = koringanMatn(root, vh) || matn;
    return { mavzu: bosh || sarlavha(), matn: matn.slice(0, 3000) };
  }
  // zaxira yo'l: p/li ishlatmaydigan sahifalar (div, tugma, havola) — ekranda ko'rinib turgan barcha matn tugunlari
  function koringanMatn(root, vh) {
    if (!D.createTreeWalker) return "";
    var tw = D.createTreeWalker(root, 4, null, false), nd, out = [], n = 0, oldP = null, k = 0;
    while ((nd = tw.nextNode()) && n < 2600 && k++ < 6000) {
      var t = nd.nodeValue; if (!t || !/\S/.test(t)) continue;
      var e = nd.parentNode; if (!e || e.nodeType !== 1 || /^(SCRIPT|STYLE|NOSCRIPT|OPTION|TEXTAREA)$/.test(e.tagName) || ichki(e)) continue;
      var r = e.getBoundingClientRect(); if (!r.height || !r.width || r.bottom <= 0 || r.top >= vh) continue;
      t = t.replace(/\s+/g, " ").trim(); if (!t) continue;
      out.push((e === oldP ? " " : "\n") + t); n += t.length + 1; oldP = e;
    }
    return toza(out.join(""));
  }
  function matnliSahifa() {
    var root = D.body; if (!root) return false;
    var ps = root.querySelectorAll("p,li,td"), n = 0, i;
    for (i = 0; i < ps.length && n < 700 && i < 400; i++) { if (!ichki(ps[i])) n += (ps[i].textContent || "").length; }
    if (n >= 700) return true;
    var t = ""; try { t = root.innerText || ""; } catch (e) {}
    return t.replace(/\s+/g, " ").length >= 1500 && !D.querySelector("canvas#game,canvas.game,#oyin canvas");
  }

  /* ---------- amallar ---------- */
  var AMAL = {
    oq: [
      ["sodda", "🧒 Sodda tushuntir", "Shu mavzuni eng sodda tilda tushuntir. Bitta asosiy g'oya, bitta o'xshatish, bitta kichik misol; oxirida meni sinash uchun bitta savol ber."],
      ["qadam", "🪜 Qadam-baqadam", "Shu mavzudagi namunaviy misolni qadam-baqadam yech: har qadamda nima qildik va nima uchun. Keyin o'zim ishlashim uchun shunga o'xshash bitta misol ber (javobini yozma)."],
      ["hayot", "🌍 Hayotda qayerda?", "Bu mavzu hayotda va kasbda qayerda kerak bo'ladi? 3 ta hayotiy misol keltir va bittasini sonlar bilan hisoblab ko'rsat."],
      ["esla", "🧠 Eslab qolish", "Shu mavzuni eslab qolishning oson usulini ber: qisqa qoida, o'xshatish yoki rasm-tasavvur. Oxirida 3 qatorli «shpargalka» yoz."],
      ["konspekt", "📝 Konspekt", "Shu mavzu bo'yicha daftarga yoziladigan qisqa konspekt tuz: ta'rif, asosiy qoida va formulalar, 1 ta namunaviy misol, 2 ta tipik xato."],
      ["sina", "❓ Meni sinab ko'r", ""]
    ],
    us: [
      ["reja", "📋 Dars rejasi", "Shu mavzu bo'yicha {DARS} dars rejasi tuz: maqsad, bosqichlar (vaqti bilan), tushuntirish usuli, mashqlar, baholash mezoni, uy vazifasi."],
      ["test", "❓ 10 ta test", "Shu mavzudan 10 ta test (A–D) tuz, osondan qiyinga. Oxirida javoblar kaliti va har biriga bir qatorli yechim."],
      ["usul", "🎯 Tushuntirish usuli", "Shu mavzuni o'quvchilarga tushuntirishning 3 xil usulini ber (ko'rgazmali, hayotiy misol, o'yin orqali) — har birida doskaga nima yozish va qanday savol berishni ko'rsat."],
      ["xato", "⚠️ Tipik xatolar", "Shu mavzuda o'quvchilar eng ko'p qiladigan xatolar: har birining sababi, qanday aniqlash va tuzatish mashqi."],
      ["uy", "🏠 Uy vazifasi", "Shu mavzudan uch darajali uy vazifasi tuz (oson, o'rta, qiyin — har biridan 3 ta), oxirida javoblari."],
      ["oyin", "🎲 O'yin va metod", "Shu mavzuni mustahkamlash uchun 2 ta interfaol o'yin yoki metod: qoidasi, kerakli narsalar, vaqti, baholash."]
    ]
  };
  var DAVOM = {
    oq: [["Hali ham tushunmadim 😕", "Hali ham tushunmadim. Butunlay boshqa yo'l bilan, yanada sodda tushuntir."], ["Yana misol", "Yana bitta misol ko'rsat — bu safar biroz boshqacha."], ["❓ Meni sinab ko'r", "__sina"]],
    us: [["Qisqaroq qil", "Buni qisqaroq va amaliyroq qilib ber."], ["Kuchli guruh uchun", "Buni kuchli (olimpiadachi) o'quvchilar uchun murakkablashtir."], ["Kuchsiz guruh uchun", "Buni qiynalayotgan o'quvchilar uchun soddalashtir."]]
  };

  /* ---------- uslub ---------- */
  var CSS =
    ".kt-tab{position:fixed;right:0;top:46%;z-index:938;width:40px;height:46px;border:0;border-radius:16px 0 0 16px;background:linear-gradient(135deg,#ffcb45,#ff8a3d);color:#2a1200;font-size:21px;line-height:1;cursor:pointer;padding:0 0 0 2px;box-shadow:-6px 8px 22px -8px rgba(255,138,61,.9);transition:width .2s,transform .2s;-webkit-tap-highlight-color:transparent}" +
    ".kt-tab:hover,.kt-tab:focus-visible{width:48px;outline:none}.kt-tab.yangi{animation:ktq 2.2s ease-in-out 3}" +
    "@keyframes ktq{0%,100%{transform:translateX(0)}12%{transform:translateX(-7px) rotate(-8deg)}24%{transform:translateX(0)}36%{transform:translateX(-5px) rotate(6deg)}48%{transform:translateX(0)}}" +
    "@media (prefers-reduced-motion:reduce){.kt-tab.yangi{animation:none}}" +
    ".kt-chip{position:fixed;z-index:961;border:0;border-radius:999px;background:linear-gradient(135deg,#ffcb45,#ff8a3d);color:#2a1200;font:700 14px/1 \"Golos Text\",system-ui,sans-serif;padding:10px 14px;cursor:pointer;box-shadow:0 10px 26px -8px rgba(0,0,0,.6)}" +
    ".kt-ort{position:fixed;inset:0;z-index:959;background:rgba(10,5,40,.5);opacity:0;pointer-events:none;transition:opacity .25s}.kt-ort.on{opacity:1;pointer-events:auto}" +
    ".kt-p{position:fixed;z-index:960;right:0;top:0;bottom:0;width:min(440px,100vw);display:flex;flex-direction:column;background:#1c1158;color:#fdfbff;font:400 15px/1.5 \"Golos Text\",-apple-system,BlinkMacSystemFont,\"Segoe UI\",Roboto,sans-serif;box-shadow:-18px 0 60px rgba(0,0,0,.5);transform:translateX(104%);transition:transform .3s cubic-bezier(.2,.8,.2,1);border-left:1px solid #4a3aa6}" +
    ".kt-p{visibility:hidden}.kt-p.on{transform:none;visibility:visible}.kt-p *{box-sizing:border-box}" +
    "@media (max-width:640px){.kt-p{top:auto;left:0;width:100%;height:86vh;height:86dvh;border-left:0;border-radius:22px 22px 0 0;transform:translateY(104%);box-shadow:0 -18px 60px rgba(0,0,0,.55)}}" +
    "@media (prefers-reduced-motion:reduce){.kt-p,.kt-ort{transition:none}}" +
    ".kt-h{flex:none;display:flex;align-items:center;gap:10px;padding:12px 12px 12px 16px;background:linear-gradient(120deg,#ff8a3d,#ff5fa8 55%,#8f6bff);border-radius:inherit;border-bottom-left-radius:0;border-bottom-right-radius:0;color:#fff}" +
    ".kt-h b{display:block;font:800 16px/1.2 \"Unbounded\",\"Golos Text\",system-ui,sans-serif;letter-spacing:-.01em}.kt-h small{display:block;font-size:12.5px;opacity:.95;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}" +
    ".kt-h .tt{flex:1;min-width:0}.kt-h button{flex:none;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.22);color:#fff;font-size:18px;cursor:pointer}.kt-h button:hover{background:rgba(255,255,255,.36)}" +
    ".kt-s{flex:none;display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid #3a2c8c;background:#231666}" +
    ".kt-rol{display:flex;background:#170d47;border-radius:999px;padding:3px;flex:1;min-width:0}.kt-rol button{flex:1;border:0;background:transparent;color:#c9c3f2;font:600 13.5px/1 inherit;font-family:inherit;padding:9px 6px;border-radius:999px;cursor:pointer;white-space:nowrap}" +
    ".kt-rol button[aria-pressed=true]{background:linear-gradient(135deg,#ffcb45,#ff8a3d);color:#2a1200}" +
    ".kt-s select,.kt-s .xb{flex:none;height:36px;border-radius:999px;border:1px solid #4a3aa6;background:#170d47;color:#fdfbff;font:600 13px/1 inherit;font-family:inherit;padding:0 10px;cursor:pointer}" +
    ".kt-b{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:14px 12px 8px;-webkit-overflow-scrolling:touch}" +
    ".kt-am{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px}.kt-am button{border:1px solid #4a3aa6;background:#281b6b;color:#fdfbff;font:600 14px/1.25 inherit;font-family:inherit;text-align:left;padding:12px 12px;border-radius:14px;cursor:pointer;transition:transform .15s,border-color .15s,background .15s}" +
    ".kt-am button:hover,.kt-am button:focus-visible{border-color:#ffab2e;background:#30217c;transform:translateY(-1px);outline:none}.kt-am button:disabled{opacity:.5;cursor:default;transform:none}" +
    ".kt-ctx{font-size:12.5px;color:#c9c3f2;background:#170d47;border:1px dashed #4a3aa6;border-radius:12px;padding:8px 10px;margin:0 0 12px;max-height:5.2em;overflow:hidden;position:relative}" +
    ".kt-ctx b{color:#ffcb45;font-weight:700}" +
    ".kt-tk{display:block;width:100%;text-align:left;margin:0 0 10px;padding:10px 12px;border-radius:14px;border:1px solid rgba(74,222,128,.5);background:rgba(74,222,128,.12);color:#eafff1;font:600 13.5px/1.3 inherit;font-family:inherit;cursor:pointer;text-decoration:none}" +
    ".kt-m{margin:0 0 10px;display:flex}.kt-m.u{justify-content:flex-end}.kt-m>div{max-width:94%;padding:10px 13px;border-radius:16px;overflow-wrap:anywhere}" +
    ".kt-m.u>div{background:linear-gradient(135deg,#5aa2ff,#8f6bff);color:#fff;border-bottom-right-radius:5px;font-weight:500}" +
    ".kt-m.k>div{background:#281b6b;border:1px solid #3f2f96;border-bottom-left-radius:5px;min-width:60%}" +
    ".kt-m.k .kv-md a{color:#ffcb45}.kt-m.k .katex{color:#fff}" +
    ".kt-yoz{display:inline-flex;gap:5px;padding:4px 0}.kt-yoz i{width:8px;height:8px;border-radius:50%;background:#ffab2e;animation:kty 1s infinite ease-in-out}.kt-yoz i:nth-child(2){animation-delay:.15s}.kt-yoz i:nth-child(3){animation-delay:.3s}" +
    "@keyframes kty{0%,80%,100%{transform:scale(.6);opacity:.5}40%{transform:scale(1);opacity:1}}" +
    ".kt-dv{display:flex;flex-wrap:wrap;gap:6px;margin:-2px 0 12px}.kt-dv button{border:1px solid #4a3aa6;background:transparent;color:#e6e1ff;font:600 13px/1 inherit;font-family:inherit;padding:8px 11px;border-radius:999px;cursor:pointer}.kt-dv button:hover{border-color:#ffab2e;color:#ffcb45}" +
    ".kt-x{color:#ffb3bd;font-size:13.5px}" +
    ".kt-q{background:#281b6b;border:1px solid #3f2f96;border-radius:16px;padding:12px;margin:0 0 12px}.kt-q .qn{font:700 12px/1 inherit;letter-spacing:.06em;text-transform:uppercase;color:#ffcb45;margin:0 0 6px}" +
    ".kt-q .qv{display:grid;gap:7px;margin-top:10px}.kt-q .qv button{display:flex;gap:9px;align-items:flex-start;text-align:left;border:1px solid #4a3aa6;background:#1c1158;color:#fdfbff;font:500 14.5px/1.35 inherit;font-family:inherit;padding:10px 11px;border-radius:12px;cursor:pointer}" +
    ".kt-q .qv button:hover:not(:disabled){border-color:#ffab2e}.kt-q .qv button i{flex:none;font-style:normal;font-weight:800;width:24px;height:24px;border-radius:50%;background:#3f2f96;display:grid;place-items:center;font-size:12.5px}" +
    ".kt-q .qv button.ok{border-color:#4ade80;background:rgba(74,222,128,.16)}.kt-q .qv button.ok i{background:#4ade80;color:#06270f}.kt-q .qv button.no{border-color:#ff6b7d;background:rgba(255,107,125,.14)}.kt-q .qv button.no i{background:#ff6b7d;color:#3a0009}" +
    ".kt-q .qi{margin-top:10px;padding:9px 11px;border-radius:12px;background:#170d47;font-size:14px}.kt-q .qk{margin-top:10px;width:100%;border:0;border-radius:12px;background:linear-gradient(135deg,#ffcb45,#ff8a3d);color:#2a1200;font:800 14.5px/1 inherit;font-family:inherit;padding:12px;cursor:pointer}" +
    ".kt-nat{text-align:center;padding:16px 12px;border-radius:16px;background:linear-gradient(140deg,rgba(255,171,46,.2),rgba(143,107,255,.25));border:1px solid #4a3aa6;margin:0 0 12px}.kt-nat .yz{font-size:34px;letter-spacing:4px}.kt-nat b{display:block;font:800 22px/1.2 \"Unbounded\",\"Golos Text\",sans-serif;margin:6px 0 4px}" +
    ".kt-xl{list-style:none;margin:0;padding:0;display:grid;gap:8px}.kt-xl a{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:14px;background:#281b6b;border:1px solid #3f2f96;color:#fdfbff;text-decoration:none}.kt-xl a:hover{border-color:#ffab2e}" +
    ".kt-xl .nm{flex:1;min-width:0}.kt-xl .nm b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kt-xl .nm small{color:#c9c3f2;font-size:12px}.kt-xl .bl{flex:none;font-weight:800;font-size:13px;padding:5px 9px;border-radius:999px;background:#3f2f96}" +
    ".kt-xl .bl.y{background:rgba(74,222,128,.22);color:#86efac}.kt-xl .bl.o{background:rgba(255,203,69,.2);color:#ffcb45}.kt-xl .bl.p{background:rgba(255,107,125,.2);color:#ffb3bd}" +
    ".kt-f{flex:none;display:flex;gap:8px;align-items:flex-end;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid #3a2c8c;background:#231666}" +
    ".kt-f textarea{flex:1;min-width:0;resize:none;min-height:44px;max-height:120px;border-radius:14px;border:1px solid #4a3aa6;background:#170d47;color:#fdfbff;font:400 16px/1.35 inherit;font-family:inherit;padding:10px 12px;outline:none}.kt-f textarea:focus{border-color:#ffab2e}" +
    ".kt-f textarea::placeholder{color:#9d95d6}.kt-f button{flex:none;width:46px;height:44px;border:0;border-radius:14px;background:linear-gradient(135deg,#ffcb45,#ff8a3d);color:#2a1200;font-size:19px;font-weight:800;cursor:pointer}.kt-f button:disabled{opacity:.5}" +
    ".kt-f button.cam[hidden]{display:none}.kt-f button.cam{background:#170d47;border:1px solid #4a3aa6;color:#fff;font-weight:400}.kt-f button.cam:hover{border-color:#ffab2e}" +
    ".kt-rs{flex:none;display:flex;align-items:center;gap:10px;padding:8px 12px;background:#231666;border-top:1px solid #3a2c8c;font-size:13px;color:#e6e1ff}.kt-rs[hidden]{display:none}.kt-rs img{width:46px;height:46px;object-fit:cover;border-radius:10px;border:1px solid #4a3aa6}.kt-rs span{flex:1}" +
    ".kt-rs button{flex:none;width:32px;height:32px;border-radius:50%;border:0;background:#3f2f96;color:#fff;cursor:pointer}.kt-m.u img{display:block;max-width:180px;max-height:180px;border-radius:10px;margin:0 0 6px}" +
    ".kt-p button:focus-visible,.kt-p select:focus-visible,.kt-p a:focus-visible{outline:3px solid #ffcb45;outline-offset:2px}" +
    "html.ka-yorug .kt-p,html.ka-yorug .kt-tab,html.ka-yorug .kt-chip{filter:invert(1) hue-rotate(180deg)}" +
    "@media print{.kt-tab,.kt-chip,.kt-p,.kt-ort{display:none!important}}";
  function uslub() { if (D.getElementById("ka-tushun-css")) return; var s = D.createElement("style"); s.id = "ka-tushun-css"; s.textContent = CSS; (D.head || H).appendChild(s); }

  /* ---------- Kuvi miyasi ---------- */
  var aiP = null;
  function ai() {
    if (W.KuviAI) return Promise.resolve(W.KuviAI);
    if (!aiP) aiP = new Promise(function (res, rej) {
      var s = D.createElement("script"); s.src = BASE + "kuvi-ai/kuvi-ai.js?v=" + VER; s.async = true;
      s.onload = function () { if (W.KuviAI) res(W.KuviAI); else { aiP = null; rej(new Error("Kuvi yuklanmadi")); } };
      s.onerror = function () { aiP = null; rej(new Error("Kuvi yuklanmadi — internetni tekshiring")); };
      D.head.appendChild(s);
    });
    return aiP;
  }

  /* ---------- panel ---------- */
  var P = null, ORT = null, B = null, TA = null, YB = null, AM = null, CTX = { mavzu: "", matn: "" }, TANLOV = "", HIST = [], band = false, ctrl = null, oldFokus = null, RASM = null;
  function el(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function past() { if (B) B.scrollTop = B.scrollHeight; }
  function qur() {
    if (P) return;
    uslub();
    ORT = el("div", "kt-ort"); ORT.addEventListener("click", yop);
    P = el("div", "kt-p"); P.setAttribute("role", "dialog"); P.setAttribute("aria-modal", "true"); P.setAttribute("aria-label", "Kuvi tushuntiradi");
    P.innerHTML =
      '<div class="kt-h"><span aria-hidden="true" style="font-size:26px">💡</span><div class="tt"><b>Kuvi tushuntiradi</b><small id="ktMavzu"></small></div>' +
      '<button type="button" data-x="xotira" title="Mening xotiram" aria-label="Mening xotiram">🧠</button><button type="button" data-x="yop" title="Yopish" aria-label="Yopish">✕</button></div>' +
      '<div class="kt-s"><div class="kt-rol" role="group" aria-label="Kim uchun"><button type="button" data-r="oq">🎒 O\'quvchi</button><button type="button" data-r="us">🧑‍🏫 O\'qituvchi</button></div>' +
      '<select id="ktSinf" aria-label="Sinf">' + SINFLAR.map(function (s) { return '<option value="' + s + '">' + sinfYozuv(s) + "</option>"; }).join("") + "</select></div>" +
      '<div class="kt-b" id="ktB" aria-live="polite"></div>' +
      '<div class="kt-rs" id="ktRs" hidden><img alt="Tanlangan rasm"><span>📷 Rasm tayyor — savol yozing yoki ➤ ni bosing</span><button type="button" aria-label="Rasmni olib tashlash">✕</button></div>' +
      '<form class="kt-f"><input type="file" id="ktFile" accept="image/*" hidden><button type="button" class="cam" id="ktCam" hidden title="Masalani rasmga oling" aria-label="Masalani rasmga olish yoki rasm tanlash">📷</button><textarea id="ktTa" rows="1" placeholder="Savolingizni yozing…" aria-label="Savolingiz" enterkeyhint="send"></textarea><button type="submit" id="ktYb" aria-label="Yuborish">➤</button></form>';
    D.body.appendChild(ORT); D.body.appendChild(P);
    B = P.querySelector("#ktB"); TA = P.querySelector("#ktTa"); YB = P.querySelector("#ktYb");
    P.querySelector(".kt-h").addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button[data-x]"); if (!b) return;
      if (b.getAttribute("data-x") === "yop") yop(); else xotiraKorsat();
    });
    P.querySelector(".kt-rol").addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button[data-r]"); if (!b || band) return;
      var m = xo(); m.rol = b.getAttribute("data-r"); m.rolQol = true; xoSaqla(m); bosh();
    });
    P.querySelector("#ktSinf").addEventListener("change", function () {
      var m = xo(); m.sinf = this.value; sinfQol = true; xoSaqla(m); try { localStorage.setItem("ka.sinf", this.value); } catch (e) {}
    });
    P.querySelector(".kt-f").addEventListener("submit", function (e) { e.preventDefault(); var t = toza(TA.value); if ((!t && !RASM) || band) return; TA.value = ""; TA.style.height = "";
      if (RASM) sora(t || "Rasmdagi masalani o'qi va qadam-baqadam, sodda tilda yechib ber. Rasmda bir nechta masala bo'lsa — birinchisini yech va qolganlarini sanab o't.", t || "📷 Rasmdagi masalani yech"); else sora(t); });
    var FI = P.querySelector("#ktFile"), RS = P.querySelector("#ktRs");
    P.querySelector("#ktCam").addEventListener("click", function () { if (!band) FI.click(); });
    FI.addEventListener("change", function () {
      var f = FI.files && FI.files[0]; FI.value = ""; if (!f) return;
      ai().then(function (K) { return K.rasmOl(f); }).then(function (r) { RASM = r; RS.querySelector("img").src = r.url; RS.hidden = false; TA.focus(); },
        function (e) { xabar("k", '<span class="kt-x">😕 ' + esc((e && e.message) || "Rasm ochilmadi") + "</span>"); });
    });
    RS.querySelector("button").addEventListener("click", function () { RASM = null; RS.hidden = true; });
    rasmTek();
    TA.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); YB.click(); } });
    TA.addEventListener("input", function () { TA.style.height = "auto"; TA.style.height = Math.min(120, TA.scrollHeight) + "px"; });
    B.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button[data-am],button[data-dv]"); if (!b || band) return;
      if (b.hasAttribute("data-am")) amal(b.getAttribute("data-am"));
      else { var v = b.getAttribute("data-dv"); if (v === "__sina") sina(); else sora(v); }
    });
    D.addEventListener("keydown", function (e) { if (e.key === "Escape" && P.classList.contains("on")) yop(); });
  }
  // 📷 tugma: serverda rasm o'qiy oladigan miya (Gemini va b.) ulangan bo'lsagina ko'rsatiladi — aks holda bosilganda xato chiqardi
  function rasmTek() {
    var cam = P && P.querySelector("#ktCam"); if (!cam) return;
    function qoy(v) { cam.hidden = !v; }
    try { var k = JSON.parse(sessionStorage.getItem("ka.tushun.rasm") || "null"); if (k && Date.now() - k.t < 30 * 60e3) return qoy(!!k.v); } catch (e) {}
    ai().then(function (K) { return K.ping(); }).then(function (j) {
      var b = (j && j.brains) || {}, v = !!(b.gemini || b.openai || b.nvidia || b.orouter);
      try { sessionStorage.setItem("ka.tushun.rasm", JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
      qoy(v);
    })["catch"](function () {});
  }
  function bosh() {
    var m = xo(), rol = m.rol, i;
    Array.prototype.forEach.call(P.querySelectorAll(".kt-rol button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-r") === rol ? "true" : "false"); });
    P.querySelector("#ktSinf").value = sinfJ(m);
    P.querySelector("#ktMavzu").textContent = CTX.mavzu || sarlavha();
    TA.placeholder = rol === "us" ? "Ustoz, nima kerak? Yozing…" : "Savolingizni yozing…";
    B.innerHTML = ""; HIST = [];
    if (rol === "oq") {
      // takrorlash eslatmasi: mini-testda past natija olingan va bir kundan oshgan mavzu
      for (i = 0; i < m.mv.length; i++) {
        var x = m.mv[i];
        if (x.l != null && x.l < 75 && Date.now() - x.ts > 20 * 3600e3 && x.t !== CTX.mavzu) {
          var a = el("a", "kt-tk"); a.href = x.u || "#"; a.textContent = "🔁 Takrorlash vaqti: " + x.t + " (oxirgi natija " + x.l + "%)"; B.appendChild(a); break;
        }
      }
    }
    var c = el("div", "kt-ctx");
    if (!TANLOV && !CTX.matn) c.innerHTML = "<b>Mavzu:</b> " + esc(CTX.mavzu || sarlavha());
    else c.innerHTML = TANLOV ? "<b>Belgilangan joy:</b> " + esc(TANLOV.slice(0, 220)) : "<b>Kuvi shu sahifani o'qidi:</b> " + esc((CTX.mavzu ? CTX.mavzu + " — " : "") + CTX.matn.replace(/\n/g, " ").slice(0, 200));
    B.appendChild(c);
    AM = el("div", "kt-am");
    AM.innerHTML = AMAL[rol].map(function (a) { return '<button type="button" data-am="' + a[0] + '">' + a[1] + "</button>"; }).join("");
    B.appendChild(AM);
  }
  function och(o) {
    o = o || {};
    qur();
    var s = toza(o.tanlov || ""); TANLOV = s.length >= 8 ? s.slice(0, 2500) : "";
    CTX = kontekst();
    if (o.mavzu) { CTX.mavzu = String(o.mavzu).slice(0, 140); if (o.savol || o.matnsiz) CTX.matn = ""; } // erkin savol — sahifa matni aralashmasin
    oldFokus = D.activeElement;
    bosh();
    ORT.classList.add("on"); P.classList.add("on");
    try { H.style.overflow = "hidden"; } catch (e) {}
    var tab = D.querySelector(".kt-tab"); if (tab) tab.classList.remove("yangi");
    try { localStorage.setItem("ka.tushun.kordi", "1"); } catch (e) {}
    if (o.savol) sora(String(o.savol)); else if (o.amal) amal(o.amal); else if (TANLOV) amal("sodda");
    else setTimeout(function () { var b = P.querySelector(".kt-am button"); if (b && !("ontouchstart" in W)) b.focus(); }, 320);
  }
  function yop() {
    if (!P) return;
    if (ctrl) { try { ctrl.abort(); } catch (e) {} ctrl = null; }
    band = false; ORT.classList.remove("on"); P.classList.remove("on");
    try { H.style.overflow = ""; } catch (e) {}
    if (oldFokus && oldFokus.focus) { try { oldFokus.focus(); } catch (e) {} }
  }
  function bandQil(v) {
    band = v; YB.disabled = v;
    Array.prototype.forEach.call(B.querySelectorAll(".kt-am button,.kt-dv button"), function (b) { b.disabled = v; });
  }
  function holat() {
    var m = xo(), q = [];
    q.push("## Holat");
    q.push(m.rol === "us" ? "Suhbatdosh — O'QITUVCHI (ustoz rejimi). O'quvchilari: " + sinfNom(sinfJ(m)) + " darajasida." : "Suhbatdosh — " + sinfNom(sinfJ(m)) + ". Shu darajaga mos til va misollar tanla.");
    q.push("Sahifa: " + sarlavha() + " (" + location.pathname.replace(/^.*\//, "") + ")");
    if (CTX.mavzu) q.push("Ekrandagi mavzu: " + CTX.mavzu);
    if (TANLOV) q.push("## O'quvchi belgilagan joy (aynan shuni tushuntir)\n\"\"\"\n" + TANLOV + "\n\"\"\"");
    if (CTX.matn) q.push("## Sahifa matni (hozir ekranda shu turibdi)\n\"\"\"\n" + CTX.matn + "\n\"\"\"");
    var mv = m.mv.filter(function (x) { return x.t !== CTX.mavzu; }).slice(0, 6);
    if (mv.length && m.rol !== "us") q.push("## Xotira: oldin so'ragan mavzulari\n" + mv.map(function (x) { return "- " + x.t + (x.l != null ? " (mini-test: " + x.l + "%)" : ""); }).join("\n"));
    return q.join("\n");
  }
  function xabar(kim, html) { var m = el("div", "kt-m " + kim), d = el("div"); if (html != null) d.innerHTML = html; m.appendChild(d); B.appendChild(m); past(); return d; }
  function amal(id) {
    var m = xo(), L = AMAL[m.rol], i, a = null;
    for (i = 0; i < L.length; i++) if (L[i][0] === id) a = L[i];
    if (!a) { for (i = 0; i < AMAL.oq.length; i++) if (AMAL.oq[i][0] === id) a = AMAL.oq[i]; }
    if (!a) return;
    if (id === "sina") return sina();
    var t = a[2].replace("{DARS}", sinfJ(m) === "T" ? "80 daqiqalik (1 juftlik)" : "45 daqiqalik");
    sora(t, a[1]);
  }
  function sora(matn, yorliq) {
    if (band) return;
    var rs = RASM, ub = xabar("u"); RASM = null; if (P.querySelector("#ktRs")) P.querySelector("#ktRs").hidden = true;
    if (rs) { var im = D.createElement("img"); im.src = rs.url; im.alt = "Yuborilgan rasm"; ub.appendChild(im); }
    ub.appendChild(D.createTextNode(yorliq || matn));
    var d = xabar("k", '<span class="kt-yoz" aria-label="Kuvi yozmoqda"><i></i><i></i><i></i></span>' + (rs ? ' <span style="opacity:.8">Kuvi rasmni o\'qimoqda…</span>' : ""));
    bandQil(true);
    xoMavzu(CTX.mavzu || sarlavha());
    HIST.push({ role: "user", content: matn });
    var m = xo(), oxirgi = 0, tugadi = false;
    ctrl = W.AbortController ? new AbortController() : null;
    ai().then(function (K) {
      return K.bilim().then(function (Bm) {
        var tz = K.tizim(Bm, { agent: "tushun", qosh: holat() });
        return K.sora({
          tizim: tz, xabarlar: HIST.slice(-8), max: rs ? 2600 : m.rol === "us" ? 2600 : 1500, signal: ctrl ? ctrl.signal : undefined, rasm: rs ? { mime: rs.mime, b64: rs.b64 } : undefined,
          onJavob: function (j) {
            if (tugadi) return; var n = Date.now(); if (n - oxirgi < 120) return; oxirgi = n;
            var yaqin = B.scrollHeight - B.scrollTop - B.clientHeight < 80;
            K.chiz(d, K.teg ? K.teg(j).t : j); if (yaqin) past();
          }
        }).then(function (r) {
          tugadi = true;
          var j = K.teg ? K.teg(r.javob).t : r.javob;
          if (!j) throw new Error("Kuvi javob bermadi — qayta urinib ko'ring");
          K.chiz(d, j); HIST.push({ role: "assistant", content: j });
          var dv = el("div", "kt-dv");
          dv.innerHTML = DAVOM[m.rol].map(function (x) { return '<button type="button" data-dv="' + esc(x[1]) + '">' + esc(x[0]) + "</button>"; }).join("");
          B.appendChild(dv);
        });
      });
    })["catch"](function (e) {
      tugadi = true;
      if (e && e.name === "AbortError") return;
      HIST.pop();
      d.innerHTML = '<span class="kt-x">😕 ' + esc((e && e.message) || "Xato") + "</span>";
    }).then(function () { ctrl = null; bandQil(false); });
  }

  /* ---------- mini-test ---------- */
  function testAjrat(t) {
    var out = [], bl = String(t || "").replace(/\r/g, "").split(/\n\s*-{3,}\s*(?:\n|$)/), i, k;
    for (i = 0; i < bl.length; i++) {
      var q = { s: "", v: [], t: -1, i: "" }, joy = "", ls = bl[i].split("\n");
      for (k = 0; k < ls.length; k++) {
        var l = ls[k].replace(/^\s*(?:[*_#>-]+\s*)*/, "").replace(/\*\*/g, "").trim(), m;
        if (!l) continue;
        if ((m = /^(?:S|Savol)\s*\d*\s*[:.)]\s*(.*)$/i.exec(l))) { q.s = m[1]; joy = "s"; }
        else if ((m = /^([A-D])\s*[).:]\s*(.*)$/.exec(l)) && q.s) { q.v["ABCD".indexOf(m[1])] = m[2]; joy = "v" + "ABCD".indexOf(m[1]); }
        else if ((m = /^(?:T|To'g'ri javob|Javob)\s*[:.)]\s*\(?([A-D])\b/i.exec(l))) { q.t = "ABCD".indexOf(m[1].toUpperCase()); joy = ""; }
        else if ((m = /^(?:I|Izoh)\s*[:.)]\s*(.*)$/i.exec(l))) { q.i = m[1]; joy = "i"; }
        else if (joy === "s") q.s += "\n" + l;
        else if (joy === "i") q.i += " " + l;
        else if (/^v\d$/.test(joy)) q.v[+joy.slice(1)] += " " + l;
      }
      if (q.s && q.v.length === 4 && q.v[0] && q.v[1] && q.v[2] && q.v[3] && q.t >= 0) out.push(q);
    }
    // AI ba'zan bir savolni ikki marta yozadi — takrori olib tashlanadi
    var kor = {};
    out = out.filter(function (x) { var k = x.s.toLowerCase().replace(/\s+/g, " ").trim(); if (kor[k]) return false; kor[k] = 1; return true; });
    return out;
  }
  function sina() {
    if (band) return;
    var m = xo();
    xabar("u").textContent = "❓ Meni sinab ko'r";
    var d = xabar("k", '<span class="kt-yoz"><i></i><i></i><i></i></span> <span style="opacity:.8">Kuvi savollar tuzmoqda…</span>');
    bandQil(true);
    ctrl = W.AbortController ? new AbortController() : null;
    var soro = "Yuqoridagi mavzu va sahifa matni bo'yicha 4 ta test savoli tuz — osondan qiyinga, " + sinfNom(sinfJ(m)) + " darajasida. " +
      "Noto'g'ri variantlar o'quvchilarning tipik xatolaridan olinsin. To'g'ri javob har xil harfda bo'lsin. Formulalar $...$ ichida.\n" +
      "FAQAT quyidagi formatda yoz, boshqa hech narsa qo'shma (kirish so'z ham, yakun ham yo'q):\n" +
      "S: savol matni\nA) variant\nB) variant\nC) variant\nD) variant\nT: to'g'ri variant harfi\nI: nima uchun shu javob to'g'ri — 1-2 jumla\n---";
    ai().then(function (K) {
      return K.bilim().then(function (Bm) {
        var tz = K.tizim(Bm, { asos: "Sen — Kuvi, aniq va xatosiz test tuzuvchi ustozsan. Har savolda faqat bitta to'g'ri javob bo'ladi; javobni o'zing hisoblab tekshir. Savollarni adabiy tilda yoz.", skill: ["formula"], sheva: false, qosh: holat() });
        return K.sora({ sheva: false, tizim: tz, xabarlar: HIST.slice(-4).concat([{ role: "user", content: soro }]), max: 1800, signal: ctrl ? ctrl.signal : undefined })
          .then(function (r) {
            var qs = testAjrat(K.teg ? K.teg(r.javob).t : r.javob);
            if (qs.length < 2) throw new Error("Savollar tuzilmadi — yana bir marta bosing");
            d.parentNode.parentNode.removeChild(d.parentNode);
            testYur(K, qs.slice(0, 4));
          });
      });
    })["catch"](function (e) {
      if (e && e.name === "AbortError") return;
      d.innerHTML = '<span class="kt-x">😕 ' + esc((e && e.message) || "Xato") + "</span>";
      bandQil(false);
    }).then(function () { ctrl = null; });
  }
  function testYur(K, qs) {
    var n = 0, togri = 0, xatolar = [];
    function keyingi() {
      if (n >= qs.length) return yakun();
      var q = qs[n], k = el("div", "kt-q");
      k.innerHTML = '<div class="qn">Savol ' + (n + 1) + " / " + qs.length + '</div><div class="qs"></div><div class="qv"></div>';
      K.chiz(k.querySelector(".qs"), q.s);
      var qv = k.querySelector(".qv");
      q.v.forEach(function (v, i) {
        var b = el("button"); b.type = "button"; b.innerHTML = "<i>" + "ABCD".charAt(i) + "</i><span></span>";
        K.chiz(b.querySelector("span"), v);
        b.addEventListener("click", function () {
          if (k.getAttribute("data-b")) return; k.setAttribute("data-b", "1");
          Array.prototype.forEach.call(qv.children, function (x, j) { x.disabled = true; if (j === q.t) x.classList.add("ok"); });
          var ok = i === q.t; if (ok) togri++; else { b.classList.add("no"); xatolar.push({ q: q, tanladi: i }); }
          var iz = el("div", "qi"); K.chiz(iz, (ok ? "✅ **To'g'ri!** " : "❌ **Noto'g'ri.** To'g'ri javob — **" + "ABCD".charAt(q.t) + "**. ") + (q.i || "")); k.appendChild(iz);
          var kb = el("button", "qk"); kb.type = "button"; kb.textContent = n + 1 < qs.length ? "Keyingi savol →" : "Natijani ko'rish 🏁";
          kb.addEventListener("click", function () { kb.parentNode.removeChild(kb); n++; keyingi(); }); k.appendChild(kb);
          past(); try { kb.focus(); } catch (e) {}
        });
        qv.appendChild(b);
      });
      B.appendChild(k); past();
    }
    function yakun() {
      var f = Math.round(100 * togri / qs.length), yz = f >= 90 ? "⭐⭐⭐" : f >= 60 ? "⭐⭐" : f > 0 ? "⭐" : "💪";
      var gap = f >= 90 ? "Zo'r! Mavzuni o'zlashtiribsiz." : f >= 60 ? "Yaxshi! Ozgina mashq qilsangiz — a'lo bo'ladi." : "Hechqisi yo'q — xatolarni birga ko'rib chiqamiz.";
      xoMavzu(CTX.mavzu || sarlavha(), f);
      var nt = el("div", "kt-nat"); nt.innerHTML = '<div class="yz">' + yz + "</div><b>" + togri + " / " + qs.length + " · " + f + "%</b><span>" + gap + "</span>"; B.appendChild(nt);
      HIST.push({ role: "user", content: "Mini-test ishladim: " + togri + "/" + qs.length + " to'g'ri." });
      HIST.push({ role: "assistant", content: "Natija qabul qilindi." });
      var dv = el("div", "kt-dv"), h = "";
      if (xatolar.length) {
        var xm = "Mini-testda shu savollarda xato qildim. Har birida qayerda adashganimni va to'g'ri yo'lni sodda tushuntir, keyin shunga o'xshash bitta mashq ber:\n" +
          xatolar.map(function (x, i) { return (i + 1) + ") " + x.q.s + " — men «" + x.q.v[x.tanladi] + "» dedim, to'g'risi «" + x.q.v[x.q.t] + "»."; }).join("\n");
        h += '<button type="button" data-dv="' + esc(xm) + '">🔍 Xatolarimni tushuntir</button>';
      }
      h += '<button type="button" data-dv="__sina">🔄 Yana test</button>';
      if (f >= 60) h += '<button type="button" data-dv="Shu mavzudan qiyinroq 2 ta masala ber (javobini yozma) — yechib, javobimni yozaman.">🚀 Qiyinroq masala</button>';
      dv.innerHTML = h; B.appendChild(dv);
      bandQil(false); past();
    }
    keyingi();
  }

  /* ---------- xotira oynasi ---------- */
  function xotiraKorsat() {
    if (band) return;
    var m = xo(); B.innerHTML = "";
    var h = el("div", "kt-ctx"); h.style.maxHeight = "none";
    h.innerHTML = "<b>🧠 Mening xotiram.</b> So'ragan mavzularingiz va mini-test natijalari faqat shu qurilmada saqlanadi. Kuvi ularni eslab, tushuntirishni sizga moslaydi.";
    B.appendChild(h);
    if (!m.mv.length) { B.appendChild(el("p", "", "Hozircha bo'sh. Biror mavzuda 💡 ni bosing — shu yerda paydo bo'ladi.")); }
    else {
      var ul = el("ul", "kt-xl");
      m.mv.forEach(function (x) {
        var li = el("li"), c = x.l == null ? "" : x.l >= 75 ? "y" : x.l >= 50 ? "o" : "p";
        li.innerHTML = '<a href="' + esc(x.u || "#") + '"><span class="nm"><b>' + esc(x.t) + "</b><small>" + new Date(x.ts).toLocaleDateString("uz-UZ") + " · " + (x.n || 1) + " marta so'ralgan" + (x.q ? " · " + x.q + " ta test" : "") +
          '</small></span><span class="bl ' + c + '">' + (x.l == null ? "test yo'q" : x.l + "%") + "</span></a>";
        ul.appendChild(li);
      });
      B.appendChild(ul);
      var dv = el("div", "kt-dv"); dv.style.marginTop = "12px";
      var t = el("button"); t.type = "button"; t.textContent = "🗑 Xotirani tozalash";
      t.addEventListener("click", function (e) { e.stopPropagation(); var mm = xo(); mm.mv = []; xoSaqla(mm); xotiraKorsat(); });
      dv.appendChild(t); B.appendChild(dv);
    }
    var ort = el("div", "kt-dv"); ort.style.marginTop = "12px";
    var b = el("button"); b.type = "button"; b.textContent = "← Mavzuga qaytish"; b.addEventListener("click", function (e) { e.stopPropagation(); bosh(); });
    ort.appendChild(b); B.appendChild(ort);
  }

  /* ---------- 💡 tugma va belgilash ---------- */
  function tugma() {
    if (D.querySelector(".kt-tab") || !D.body) return;
    if (!matnliSahifa()) return;
    uslub();
    var b = el("button", "kt-tab"); b.type = "button"; b.textContent = "💡";
    b.title = "Tushunmadingizmi? Kuvi shu mavzuni tushuntiradi"; b.setAttribute("aria-label", "Tushunmadim — Kuvi shu mavzuni tushuntirsin");
    var kordi = null; try { kordi = localStorage.getItem("ka.tushun.kordi"); } catch (e) {}
    if (!kordi) b.classList.add("yangi");
    b.addEventListener("click", function () { och({}); });
    D.body.appendChild(b);
  }
  var chip = null, chipT = 0;
  function chipYoq() { if (chip && chip.parentNode) chip.parentNode.removeChild(chip); chip = null; }
  function tanlovTekshir() {
    var s = W.getSelection ? W.getSelection() : null, t = s ? toza(String(s)) : "";
    if (!s || s.isCollapsed || t.length < 8 || t.length > 4000 || !s.rangeCount) return chipYoq();
    var n = s.anchorNode, e = n && (n.nodeType === 1 ? n : n.parentNode);
    if (!e || (e.closest && e.closest(".kt-p,input,textarea,[contenteditable],canvas,.kvfab"))) return chipYoq();
    var r = s.getRangeAt(0).getBoundingClientRect(); if (!r.width && !r.height) return chipYoq();
    uslub();
    if (!chip) {
      chip = el("button", "kt-chip"); chip.type = "button"; chip.textContent = "💡 Tushuntir";
      chip.addEventListener("mousedown", function (ev) { ev.preventDefault(); });
      chip.addEventListener("click", function () { var x = toza(String(W.getSelection())); chipYoq(); och({ tanlov: x }); });
      D.body.appendChild(chip);
    }
    var vw = W.innerWidth, vh = W.innerHeight, top = r.bottom + 10; if (top > vh - 54) top = Math.max(8, r.top - 50);
    chip.style.top = Math.round(top) + "px"; chip.style.left = Math.round(Math.max(8, Math.min(vw - 140, r.left + r.width / 2 - 60))) + "px";
  }
  D.addEventListener("selectionchange", function () { clearTimeout(chipT); chipT = setTimeout(tanlovTekshir, 450); });
  W.addEventListener("scroll", function () { if (chip) chipYoq(); }, { passive: true });

  W.kaTushun = { och: och, yop: yop, xotira: xo, kontekst: kontekst, _t: { testAjrat: testAjrat } };
  function go() { setTimeout(tugma, 1200); setTimeout(tugma, 4500); }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", go); else go();
})();
