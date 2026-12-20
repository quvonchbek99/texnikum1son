/*!
 * Kuvonch Academy — Bilim daraxti va Bilimcoin ₿
 * Har bir sahifada daraxt belgisi. Har kuni saytga kirilganda daraxtga suv quyiladi va 1 ₿ beriladi.
 * Suv faqat bugun kamida 1 ta o'quv faolligidan keyin quyiladi (test javobi yoki o'yin natijasi — akkount.js «ka-faol»).
 * ₿ bulutdagi akkauntda saqlanadi (Firebase qoidalari kuniga faqat 1 ta qo'shishga ruxsat beradi)
 * va Bilimcoin do'konida sarflanadi: ❄️ seriya muzlatgichi va daraxt bezaklari (2026-12-20: O'quvchi Pro hammaga bepul).
 * Bilimcoin — saytning o'z tangasi, haqiqiy pul yoki kriptovalyuta emas.
 * akkount.js o'zi ulaydi; alohida qo'shish shart emas.
 */
(function () {
  "use strict";
  if (window.kaDaraxt) return;
  var LS = "ka.daraxt.v1";
  // Bilimcoin do'koni (4 ta AI tahlili asosida — ₿ endi o'rganish odatining mukofoti)
  var DOKON = [
    { id: "frz", n: "❄️ Seriya muzlatgichi", c: 10, t: "1–2 kun kira olmasangiz seriya uzilmaydi (3 tagacha saqlanadi)" },
    { id: "oy", n: "🌙 Oy va yulduzlar", c: 8, t: "Osmonda yorqin oy chiqadi" },
    { id: "chiroq", n: "✨ Chiroqlar", c: 10, t: "Shoxlarda yaltiroq chiroqlar" },
    { id: "qush", n: "🐦 Qush uyasi", c: 12, t: "Daraxtda qushcha yashaydi" },
    { id: "kapalak", n: "🦋 Kapalaklar", c: 15, t: "Daraxt atrofida kapalaklar uchadi" },
    { id: "sakura", n: "🌸 Sakura daraxti", c: 20, t: "Barglar pushti rangga kiradi", tur: 1 },
    { id: "kuz", n: "🍁 Kuz daraxti", c: 20, t: "Oltin-qizil kuz barglari", tur: 1 },
    { id: "qish", n: "❄️ Qishki daraxt", c: 25, t: "Qor bilan qoplangan barglar", tur: 1 }
  ];
  var LS_TUR = "ka.daraxt.tur", LS_OFF = "ka.daraxt.off";
  function tugalBugun() { try { return +localStorage.getItem("ka.faolt." + today()) || 0; } catch (e) { return 0; } }
  var BON = [3, 5]; // kunlik topshiriq: 3 va 5 ta yakunlangan mashq — har biriga +1 ₿
  function bonOlingan() { try { var b = JSON.parse(localStorage.getItem("ka.daraxt.bon") || "{}"); return b.d === today() ? b.n | 0 : 0; } catch (e) { return 0; } }
  function bonYoz(n) { try { localStorage.setItem("ka.daraxt.bon", JSON.stringify({ d: today(), n: n })); } catch (e) {} }
  var bonBusy = false;
  function bonusTekshir() {
    if (bonBusy || st.mode !== "cloud" || st.last !== today()) return;
    var kerak = BON.filter(function (k) { return tugalBugun() >= k; }).length, bor0 = bonOlingan();
    if (kerak <= bor0) return;
    bonBusy = true;
    cloud().then(function (K) { return K.bilimBonus(); }).then(function (r) {
      bonYoz(r.bon); st.bc = r.bc; if (st.uid && S.u[st.uid]) { S.u[st.uid].bc = r.bc; lsSet(S); } renderPill();
      if (!r.already) { flyCoin(); toast("📋 Kunlik topshiriq bajarildi! <b>+1 ₿</b> · balans: <b>" + r.bc + " ₿</b>" + (r.bon < 2 ? "<br><small>Yana " + (BON[r.bon] - tugalBugun()) + " ta mashq — yana +1 ₿</small>" : "<br><small>Bugungi barcha ₿ olindi — barakalla!</small>"), 6000); }
      if (panelOpen) renderPanel();
    }, function () {}).then(function () { bonBusy = false; if (bonOlingan() < BON.filter(function (k) { return tugalBugun() >= k; }).length) setTimeout(bonusTekshir, 3000); });
  }
  function faolBugun() { try { return +localStorage.getItem("ka.faol." + today()) || 0; } catch (e) { return 0; } }
  var RM = false; try { RM = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  function tday(ms) { return Math.floor((ms + 5 * 3600000) / 86400000); }
  function today() { return tday(Date.now()); }
  function lsGet() { try { var d = JSON.parse(localStorage.getItem(LS) || "{}"); return d && typeof d === "object" ? d : {}; } catch (e) { return {}; } }
  function lsSet(d) { try { localStorage.setItem(LS, JSON.stringify(d)); } catch (e) {} }
  function el(t, a, h) { var e = document.createElement(t); if (a) for (var k in a) { if (k === "class") e.className = a[k]; else e.setAttribute(k, a[k]); } if (h != null) e.innerHTML = h; return e; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function acc() { return window.kaAccount && window.kaAccount.me ? window.kaAccount.me() : null; }
  function cloud() { return window.kaAccount && window.kaAccount.cloud ? window.kaAccount.cloud() : Promise.resolve(window.kaCloud || null); }

  // ---------- holat ----------
  // S.guest: { suv, streak, last } — mehmon (kirmagan) daraxti; S.u[uid]: bulutdan olingan oxirgi qiymatlar
  var S = lsGet(); S.guest = S.guest || { suv: 0, streak: 0, last: 0 }; S.u = S.u || {};
  var st = { mode: "guest", uid: null, suv: 0, streak: 0, bc: 0, last: 0, inv: "", frz: 0, busy: false, err: "" };
  function fromGuest() { st.mode = "guest"; st.uid = null; st.suv = S.guest.suv | 0; st.streak = S.guest.streak | 0; st.last = S.guest.last | 0; st.bc = 0; }
  function fromCloud(uid, r) { st.mode = "cloud"; st.uid = uid; st.suv = r.suv | 0; st.streak = r.streak | 0; st.bc = r.bc | 0; st.last = r.dailyAt ? tday(r.dailyAt) : (r.last | 0); st.inv = String(r.inv || ""); st.frz = r.frz | 0; S.u[uid] = { suv: st.suv, streak: st.streak, bc: st.bc, last: st.last, inv: st.inv, frz: st.frz }; lsSet(S); }
  fromGuest();

  // ---------- CSS ----------
  var css = `
  .kd-pill{view-transition-name:ka-daraxt;position:fixed;right:10px;top:8px;z-index:960;display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 12px 0 6px;border-radius:999px;border:1px solid #2b5a3c;background:rgba(10,24,18,.86);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#eafff1;font:800 13px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35);transition:transform .2s,border-color .2s,padding .25s,opacity .25s}
  .kd-pill:hover{border-color:#5ee6a0;transform:translateY(-1px)}
  .kd-pill .kd-ic{width:26px;height:26px;display:block}
  .kd-pill .kd-bc{color:#ffd479;font-variant-numeric:tabular-nums;white-space:nowrap}
  .kd-pill.mini{padding:0 5px}.kd-pill.mini .kd-bc{display:none}
  .kd-pill.new::after{content:"";position:absolute;right:4px;top:4px;width:9px;height:9px;border-radius:50%;background:#5ee6a0;box-shadow:0 0 0 0 rgba(94,230,160,.7);animation:kdp 1.6s infinite}
  @keyframes kdp{70%{box-shadow:0 0 0 9px rgba(94,230,160,0)}100%{box-shadow:0 0 0 0 rgba(94,230,160,0)}}
  .kd-toast{position:fixed;right:12px;top:52px;z-index:3500;max-width:min(330px,calc(100vw - 24px));background:linear-gradient(135deg,#0f2a1d,#123524);border:1px solid #2f7a50;color:#eafff1;border-radius:14px;padding:10px 12px;font:600 13.5px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;box-shadow:0 14px 34px rgba(0,0,0,.45);transform:translateY(-12px);opacity:0;transition:all .3s;pointer-events:none}
  .kd-toast.on{transform:none;opacity:1;pointer-events:auto}
  @media (max-width:640px){.kd-toast{left:auto;right:8px;top:50px;max-width:min(270px,calc(100vw - 16px));padding:7px 10px;font-size:12px;border-radius:12px}}
  .kd-toast b{color:#ffd479}
  .kd-coin{position:fixed;z-index:3600;font:900 22px/1 sans-serif;color:#ffd479;text-shadow:0 2px 8px rgba(0,0,0,.6);pointer-events:none;transition:transform .9s cubic-bezier(.3,.7,.3,1),opacity .9s}
  .kd-bg{position:fixed;top:0;right:0;bottom:0;left:0;z-index:3000;background:rgba(3,10,7,.78);display:none;align-items:flex-start;justify-content:center;overflow-y:auto;padding:24px 12px}
  .kd-bg.on{display:flex}
  .kd-card{width:min(560px,100%);margin:auto 0;background:#0f1d18;color:#eafff1;border:1px solid #24493a;border-radius:22px;overflow:hidden;font:14px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;box-shadow:0 30px 80px rgba(0,0,0,.6)}
  .kd-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px 0}
  .kd-head h3{margin:0;font-size:20px}
  .kd-head small{display:block;color:#8fc9a8;font-size:12.5px;font-weight:600}
  .kd-x{background:rgba(255,255,255,.08);border:0;color:#fff;font-size:18px;border-radius:50%;width:38px;height:38px;cursor:pointer;flex:0 0 auto}
  .kd-cv{display:block;width:100%;height:260px}
  .kd-body{padding:4px 16px 18px;display:flex;flex-direction:column;gap:12px}
  .kd-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
  .kd-stat{background:#0b1612;border:1px solid #24493a;border-radius:14px;padding:9px 6px;text-align:center}
  .kd-stat b{display:block;font:800 22px/1.1 ui-monospace,monospace;font-variant-numeric:tabular-nums}
  .kd-stat span{font-size:11px;color:#8fc9a8;text-transform:uppercase;letter-spacing:.05em}
  .kd-stat.bc b{color:#ffd479}
  .kd-week{display:flex;gap:6px;justify-content:center}
  .kd-week i{width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:13px;background:#0b1612;border:1px solid #24493a;color:#5c8a72}
  .kd-week i.on{background:#1f6b43;border-color:#5ee6a0;color:#eafff1}
  .kd-msg{background:#132a20;border:1px solid #2f7a50;border-radius:12px;padding:10px 12px;font-size:13.5px}
  .kd-msg.warn{background:#2a2412;border-color:#7a6a2f;color:#ffe9a6}
  .kd-shop{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .kd-item{background:linear-gradient(160deg,#16261f,#0e1915);border:1px solid #2b5a3c;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:6px}
  .kd-item h4{margin:0;font-size:16px}
  .kd-item .p{font:800 20px/1 ui-monospace,monospace;color:#ffd479}
  .kd-btn{min-height:44px;border-radius:12px;border:1px solid #2b5a3c;background:#16261f;color:#eafff1;font:700 14px/1 inherit;cursor:pointer;padding:10px 12px}
  .kd-btn.pri{background:linear-gradient(135deg,#2fbf71,#5ee6a0);color:#05140c;border-color:transparent}
  .kd-btn:disabled{opacity:.45;cursor:not-allowed}
  .kd-note{font-size:12px;color:#8fc9a8}
  .kd-vzs{display:flex;flex-direction:column;gap:5px;background:#0b1612;border:1px solid #24493a;border-radius:14px;padding:10px 12px}
  .kd-vz{display:flex;justify-content:space-between;gap:8px;font-size:13px;color:#b9d8c6}.kd-vz.ok{color:#eafff1}.kd-vz b{color:#ffd479;white-space:nowrap}
  .kd-bog{background:#0b1612;border:1px solid #24493a;border-radius:14px;padding:10px 12px}
  .kd-bar{height:8px;border-radius:6px;background:#16261f;margin:6px 0 8px;overflow:hidden}.kd-bar i{display:block;height:100%;background:linear-gradient(90deg,#2fbf71,#ffd479)}
  .kd-trees{display:flex;flex-wrap:wrap;gap:2px 4px;max-height:170px;overflow:auto}.kd-trees div{display:flex;flex-direction:column;align-items:center;width:52px;font-size:10px;color:#8fc9a8}.kd-trees div.me span{color:#ffd479;font-weight:800}
  .kd-trees span{max-width:52px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  @media (max-width:420px){.kd-shop{grid-template-columns:1fr}.kd-cv{height:220px}}
  @media (prefers-reduced-motion:reduce){.kd-pill,.kd-toast,.kd-coin{transition:none}.kd-pill.new::after{animation:none}}
  `;
  document.head.appendChild(el("style", null, css));

  // ---------- belgicha (har bir sahifada) ----------
  var ICON = '<svg class="kd-ic" viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="29" rx="10" ry="2.2" fill="#0a3d22"/><path d="M15 29V19h2v10z" fill="#8a5a2b"/><circle cx="16" cy="13" r="9" fill="#2fbf71"/><circle cx="11" cy="15" r="5.5" fill="#25a55f"/><circle cx="21" cy="15" r="5.5" fill="#3fd486"/><circle cx="16" cy="9" r="5" fill="#5ee6a0"/><circle cx="19.5" cy="10" r="1.4" fill="#ffd479"/><circle cx="12" cy="13" r="1.2" fill="#ffd479"/></svg>';
  var pill = el("button", { class: "kd-pill", type: "button", title: "Bilim daraxti — har kuni 1 ta mashq qiling, daraxtga suv quyiladi va ₿ beriladi", "aria-label": "Bilim daraxti va Bilimcoin" });
  function renderPill() {
    pill.innerHTML = ICON + '<span class="kd-bc">' + (st.mode === "cloud" ? "₿ " + st.bc : "💧 " + st.suv) + "</span>";
    pill.classList.toggle("new", st.last !== today());
  }
  pill.onclick = function () { openPanel(); };
  function mount() { if (!document.body.contains(pill)) document.body.appendChild(pill); renderPill(); }
  var lastY = 0;
  window.addEventListener("scroll", function () { var y = window.scrollY || 0; pill.classList.toggle("mini", y > 240 && y > lastY); lastY = y; }, { passive: true });

  var toastEl = el("div", { class: "kd-toast", role: "status" }), toastT = 0;
  function toast(h, ms) { if (!document.body.contains(toastEl)) document.body.appendChild(toastEl); toastEl.innerHTML = h; toastEl.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("on"); }, ms || (innerWidth <= 640 ? 2600 : 4200)); }
  function flyCoin(from) {
    if (RM) return;
    var r = (from || pill).getBoundingClientRect(), p = pill.getBoundingClientRect(), c = el("div", { class: "kd-coin" }, "₿");
    c.style.left = (r.left + r.width / 2 - 8) + "px"; c.style.top = (r.top + r.height / 2 - 10) + "px"; document.body.appendChild(c);
    requestAnimationFrame(function () { c.style.transform = "translate(" + (p.left + 20 - r.left - r.width / 2) + "px," + (p.top + 6 - r.top - r.height / 2) + "px) scale(.6)"; c.style.opacity = "0.2"; });
    setTimeout(function () { c.remove(); }, 1000);
  }

  // ---------- kunlik suv quyish ----------
  function guestWater() {
    var g = S.guest, t = today();
    if (g.last === t) return false;
    g.streak = g.last === t - 1 ? (g.streak | 0) + 1 : 1; g.suv = (g.suv | 0) + 1; g.last = t; lsSet(S); fromGuest(); return true;
  }
  function sync(auto) {
    if (st.busy) return Promise.resolve();
    var u = acc();
    if (!u || !u.cloud) {
      fromGuest();
      if (auto && faolBugun() > 0 && guestWater()) {
        renderPill();
        toast("🌳 Daraxtingizga bugun suv quyildi! (" + st.suv + "-marta)<br><small>" + (u ? "₿ olish uchun profilda parol qo'yib bulutga ulang." : "<b>₿ Bilimcoin</b> olish uchun akkountga kiring.") + "</small>");
      }
      renderPill(); if (panelOpen) renderPanel(); return Promise.resolve();
    }
    // keshdan darhol ko'rsatamiz
    var c0 = S.u[u.cloud]; if (c0) { st.mode = "cloud"; st.uid = u.cloud; st.suv = c0.suv | 0; st.streak = c0.streak | 0; st.bc = c0.bc | 0; st.last = c0.last | 0; st.inv = String(c0.inv || ""); st.frz = c0.frz | 0; renderPill(); }
    if (auto && c0 && c0.last === today() && !panelOpen) return Promise.resolve();
    // suv faqat bugungi o'quv faolligidan keyin; faolllik bo'lmasa — holatni faqat o'qiymiz
    var oqi = !faolBugun();
    if (oqi && auto && c0 && !panelOpen) return Promise.resolve();
    st.busy = true; st.err = "";
    return cloud().then(function (K) {
      if (!K || !K.suvQuy) throw { code: "net" };
      return K.session().then(function (uid) {
        if (!uid || uid !== u.cloud) throw { code: "nosession" };
        return K.suvQuy(oqi);
      }).then(function (r) {
        var oldStage = stageOf(st.suv);
        fromCloud(u.cloud, r); renderPill();
        if (!r.already) {
          flyCoin();
          toast("🌳 Bugungi mashqing uchun daraxtga suv quyildi! <b>+1 ₿</b> · balans: <b>" + r.bc + " ₿</b>" + (r.streak > 1 ? "<br><small>🔥 " + r.streak + " kun ketma-ket!</small>" : "") + (r.used ? "<br><small>❄️ Muzlatgich seriyangizni saqlab qoldi (" + r.used + " ta ishlatildi)</small>" : "") + (stageOf(r.suv) !== oldStage ? "<br>🎉 Yangi bosqich: <b>" + stageOf(r.suv) + "</b>!" : ""), 6000);
        }
      });
    }).catch(function (e) {
      var c = e && e.code;
      st.err = c === "nosession" ? "Bulut sessiyasi tugagan — ₿ olish uchun akkountga qayta kiring." : c === "permission-denied" ? "Server hali yangi tangalarni qabul qilmayapti. Birozdan keyin urinib ko'ring." : c === "net" || c === "unavailable" ? "Internet bilan aloqa yo'q." : "Suv quyib bo'lmadi. Keyinroq urinib ko'ring.";
      if (!c0) fromGuest();
    }).then(function () { st.busy = false; renderPill(); if (panelOpen) renderPanel(); bonusTekshir(); });
  }

  // ---------- daraxt chizish (fraktal, urug'dan oltin daraxtgacha) ----------
  // bosqichlar tez-tez (AI tahlili: «100 kun juda uzoq, oraliq mukofotlar kam»)
  var STAGES = [[0, "Urug'"], [1, "Nihol"], [3, "Ko'chat"], [5, "Yosh daraxt"], [10, "Daraxt"], [15, "Shoxdor daraxt"], [21, "Katta daraxt"], [30, "Mevali daraxt"], [45, "Ulkan daraxt"], [60, "Bog' faxri"], [80, "Afsonaviy daraxt"], [100, "Oltin daraxt"]];
  function bor(id) { return st.mode === "cloud" && ("," + st.inv + ",").indexOf("," + id + ",") >= 0; }
  function yoqiq(id) { if (!bor(id)) return false; try { return (JSON.parse(localStorage.getItem(LS_OFF) || "[]") || []).indexOf(id) < 0; } catch (e) { return true; } }
  function turi() { try { var t = localStorage.getItem(LS_TUR) || ""; return t && bor(t) ? t : ""; } catch (e) { return ""; } }
  // tanaffus (kun): 0–1 oddiy, 2–3 gullar yopiladi, 4–7 barglar sarg'ayadi, 7+ uyqu (bosqich hech qachon yo'qolmaydi)
  function tanaffus() { return st.last ? Math.max(0, today() - st.last) : 0; }
  function stageOf(n) { var s = STAGES[0], i; for (i = 0; i < STAGES.length; i++) if (n >= STAGES[i][0]) s = STAGES[i]; return s[1]; }
  function nextStage(n) { for (var i = 0; i < STAGES.length; i++) if (STAGES[i][0] > n) return STAGES[i]; return null; }
  function rng(seed) { var x = seed >>> 0 || 1; return function () { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 10000) / 10000; }; }
  function drawTree(cv, t, waterK) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth || 500, H = cv.clientHeight || 260;
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    var x = cv.getContext("2d"); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    var n = st.suv, g = Math.min(1, Math.log(1 + n) / Math.log(101)), tf = tanaffus(), wilt = tf >= 4, uyqu = tf > 7, tur = turi();
    var sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#0d2a3a"); sky.addColorStop(1, "#173b2b"); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    if (yoqiq("oy")) { x.fillStyle = "#fff6c8"; x.shadowColor = "#fff3a0"; x.shadowBlur = 24; x.beginPath(); x.arc(W - 54, 40, 18, 0, 7); x.fill(); x.shadowBlur = 0; x.fillStyle = "rgba(13,42,58,.9)"; x.beginPath(); x.arc(W - 46, 35, 15, 0, 7); x.fill(); }
    for (var i = 0; i < (yoqiq("oy") ? 46 : 26); i++) { var sx = (i * 97 % 100) / 100 * W, sy = (i * 53 % 100) / 100 * H * .45; x.fillStyle = "rgba(255,255,255," + (.15 + .25 * Math.abs(Math.sin(t / 900 + i))) + ")"; x.fillRect(sx, sy, 1.5, 1.5); }
    var gy = H - 34;
    x.fillStyle = "#14402a"; x.beginPath(); x.ellipse(W / 2, gy + 40, W * .7, 52, 0, Math.PI, 0); x.fill();
    x.fillStyle = "#1d5a38"; x.beginPath(); x.ellipse(W / 2, gy + 30, W * .45, 30, 0, Math.PI, 0); x.fill();
    x.fillStyle = "#5a3a1c"; x.beginPath(); x.ellipse(W / 2, gy + 4, 34, 7, 0, 0, 7); x.fill();
    var R = rng((st.uid || "mehmon").split("").reduce(function (a, c) { return a * 31 + c.charCodeAt(0) | 0; }, 7));
    var sway = RM ? 0 : Math.sin(t / 1300) * .035, leaves = [], depth = n <= 0 ? 0 : Math.min(9, 2 + Math.round(g * 7)), len = 20 + g * (H * .3);
    if (n <= 0) { // urug'
      x.fillStyle = "#c79a5a"; x.beginPath(); x.ellipse(W / 2, gy - 2, 7, 5, .3, 0, 7); x.fill();
      x.fillStyle = "#8fc9a8"; x.font = "600 12px sans-serif"; x.textAlign = "center"; x.fillText("Birinchi mashqni bajaring…", W / 2, gy - 22);
    } else {
      (function br(px, py, ang, l, w, d) {
        var ex = px + Math.cos(ang) * l, ey = py + Math.sin(ang) * l, bend = (R() - .5) * l * .16;
        x.strokeStyle = d > depth - 2 ? "#7a4f26" : "#6a4320"; x.lineWidth = Math.max(1, w); x.lineCap = "round";
        x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo((px + ex) / 2 + bend, (py + ey) / 2, ex, ey); x.stroke();
        if (d >= depth) { leaves.push([ex, ey, d]); return; }
        var sw = sway * (d + 1), a1 = .3 + R() * .28, a2 = .3 + R() * .28, k = .7 + R() * .1;
        br(ex, ey, ang - a1 + sw, l * k, w * .7, d + 1);
        br(ex, ey, ang + a2 + sw, l * (1.5 - k), w * .7, d + 1);
        if (d >= 2 && R() < .3) br(ex, ey, ang + (R() - .5) * .2 + sw, l * .62, w * .55, d + 1);
        if (d > 1) leaves.push([ex, ey, d]);
      })(W / 2, gy, -Math.PI / 2, len * .62, 3 + g * 10, 1);
      leaves.forEach(function (p, i) {
        var r = (3 + g * 7) * (p[2] >= depth ? 1 : .6), hue = uyqu ? 40 : wilt ? 62 : tur === "sakura" ? 325 + (i * 7 % 20) : tur === "kuz" ? 12 + (i * 11 % 34) : 120 + (i * 17 % 40);
        var sat = uyqu ? 25 : wilt ? 45 : tur === "qish" ? 18 : 60, li = tur === "qish" && !wilt ? 70 + (i * 7 % 18) : 34 + (i * 13 % 22) + (tur === "sakura" ? 22 : 0);
        x.fillStyle = "hsla(" + hue + "," + sat + "%," + li + "%,.9)"; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill();
        if (tur === "qish" && i % 3 === 0) { x.fillStyle = "rgba(255,255,255,.85)"; x.beginPath(); x.arc(p[0] - r * .3, p[1] - r * .5, r * .45, 0, 7); x.fill(); }
      });
      var tips = leaves.filter(function (p) { return p[2] >= depth; }), maxF = Math.min(14, Math.floor(n / 5)), maxB = Math.min(18, st.streak * 2);
      function spread(cnt, off, fn) { if (!tips.length) return; for (var k = 0; k < cnt; k++) { var p = tips[Math.floor(((k + off) / cnt) * tips.length) % tips.length]; fn(p); } }
      if (st.streak >= 7 && tf < 2) spread(maxB, .3, function (p) { x.fillStyle = "#ffb3d1"; x.beginPath(); x.arc(p[0] + 3, p[1] - 2, 2.6, 0, 7); x.fill(); });
      if (n >= 30) spread(maxF, .7, function (p) { x.fillStyle = n >= 100 ? "#ffe066" : "#ffb347"; x.beginPath(); x.arc(p[0], p[1] + 4, 4.2, 0, 7); x.fill(); x.fillStyle = "#7a5200"; x.font = "800 6px sans-serif"; x.textAlign = "center"; x.fillText("₿", p[0], p[1] + 6); });
      if (yoqiq("chiroq")) spread(Math.min(22, tips.length), .15, function (p) { var tw = .45 + .55 * Math.abs(Math.sin(t / 380 + p[0])); x.fillStyle = "rgba(255,230,120," + tw + ")"; x.shadowColor = "#ffe066"; x.shadowBlur = 8; x.beginPath(); x.arc(p[0] - 2, p[1] + 3, 2.2, 0, 7); x.fill(); x.shadowBlur = 0; });
      if (yoqiq("qush") && leaves.length > 6) { var qp = leaves[Math.floor(leaves.length * .35)]; x.fillStyle = "#6b4423"; x.beginPath(); x.ellipse(qp[0], qp[1] + 4, 10, 5, 0, 0, Math.PI); x.fill(); x.fillStyle = "#5ab4f0"; x.beginPath(); x.arc(qp[0] + 1, qp[1] - 2, 5, 0, 7); x.fill(); x.fillStyle = "#ffb020"; x.beginPath(); x.moveTo(qp[0] + 6, qp[1] - 2); x.lineTo(qp[0] + 10, qp[1] - 1); x.lineTo(qp[0] + 6, qp[1]); x.fill(); x.fillStyle = "#111"; x.beginPath(); x.arc(qp[0] + 3, qp[1] - 3.5, 1, 0, 7); x.fill(); }
      if (yoqiq("kapalak") && !uyqu) for (var bf = 0; bf < 3; bf++) { var ba = t / (1500 + bf * 300) + bf * 2.1, bx = W / 2 + Math.cos(ba) * (60 + bf * 22), by = gy - len * .8 + Math.sin(ba * 1.7) * 40, fl = Math.abs(Math.sin(t / 90 + bf)) * 5 + 2; x.fillStyle = ["#ff9de2", "#ffd166", "#8ecbff"][bf]; x.beginPath(); x.ellipse(bx - fl / 2, by, fl, 4, -.4, 0, 7); x.ellipse(bx + fl / 2, by, fl, 4, .4, 0, 7); x.fill(); }
      if (uyqu) { x.fillStyle = "#cfe8ff"; x.font = "700 14px sans-serif"; x.textAlign = "center"; x.fillText("💤", W / 2 + 24, gy - len * .9); }
      if (n >= 100 && !RM) { x.fillStyle = "rgba(255,224,102,.12)"; x.beginPath(); x.arc(W / 2, gy - len * .9, len * 1.1, 0, 7); x.fill(); }
    }
    if (waterK > 0) { // suv quyish animatsiyasi
      var cx = W / 2 + 70, cy = gy - 80 + Math.sin(waterK * 3) * 3;
      x.save(); x.translate(cx, cy); x.rotate(-.5); x.fillStyle = "#3b7bd8"; x.fillRect(-18, -12, 34, 24); x.fillRect(-36, -4, 22, 5); x.restore();
      for (var q = 0; q < 14; q++) { var tt = (waterK * 2 + q / 14) % 1; x.fillStyle = "rgba(120,190,255," + (1 - tt) + ")"; x.beginPath(); x.arc(cx - 34 - tt * 18 + (q % 3) * 3, cy + 6 + tt * 70, 2.2, 0, 7); x.fill(); }
    }
  }

  // ---------- panel ----------
  var bg = el("div", { class: "kd-bg", role: "dialog", "aria-label": "Bilim daraxti" }), card = el("div", { class: "kd-card" }), panelOpen = false, raf = 0, waterT = 0, proInfo = null;
  bg.appendChild(card);
  bg.addEventListener("click", function (e) { if (e.target === bg) closePanel(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panelOpen) closePanel(); });
  function closePanel() { panelOpen = false; bg.classList.remove("on"); cancelAnimationFrame(raf); }
  function openPanel() {
    if (!document.body.contains(bg)) document.body.appendChild(bg);
    panelOpen = true; bg.classList.add("on"); toastEl.classList.remove("on"); renderPanel(); sync(false);
  }
  function weekHTML() {
    var t = today(), h = "", days = ["Du", "Se", "Ch", "Pa", "Ju", "Sh", "Ya"];
    for (var i = 6; i >= 0; i--) {
      var d = t - i, on = st.last && d <= st.last && d > st.last - st.streak, wd = new Date(d * 86400000 - 5 * 3600000 + 12 * 3600000).getUTCDay();
      h += '<i class="' + (on ? "on" : "") + '" title="' + (on ? "suv quyilgan" : "") + '">' + (on ? "💧" : days[(wd + 6) % 7]) + "</i>";
    }
    return '<div class="kd-week" aria-label="Oxirgi 7 kun">' + h + "</div>";
  }
  function vazifaHTML(cl) {
    var fb = faolBugun(), tb = tugalBugun(), done = st.last === today(), bo = bonOlingan();
    var row = function (ok, t, r) { return '<div class="kd-vz' + (ok ? " ok" : "") + '"><span>' + (ok ? "✅" : "⬜") + " " + t + "</span><b>" + r + "</b></div>"; };
    return '<div class="kd-vzs"><b>📋 Bugungi topshiriqlar</b>' +
      row(done || fb > 0, "1 ta mashq — daraxtga suv", cl ? "+1 ₿" : "💧") +
      row(cl ? bo >= 1 : tb >= 3, "3 ta test yoki o'yinni yakunlash (" + Math.min(tb, 3) + "/3)", cl ? "+1 ₿" : "⭐") +
      row(cl ? bo >= 2 : tb >= 5, "5 ta test yoki o'yinni yakunlash (" + Math.min(tb, 5) + "/5)", cl ? "+1 ₿" : "⭐") + "</div>";
  }
  // 🏫 Guruh «Bilim bog'i»: guruhdoshlar daraxtlari va umumiy maqsad
  var BOG = null, bogG = "", BOG_M = [[50, "🌱 Ko'chatzor"], [150, "🌳 Yashil bog'"], [300, "⛲ Favvorali bog'"], [600, "🌈 Kamalak bog'"], [1000, "🏆 Oltin bog'"]];
  function bogYukla() {
    var u = acc(), g = u && u.group; if (!g || st.mode !== "cloud") return;
    if (BOG && bogG === g && Date.now() - BOG.t < 120000) return;
    bogG = g; BOG = { t: Date.now(), list: null };
    cloud().then(function (K) { return K.guruhBog(g); }).then(function (l) { BOG.list = l; if (panelOpen) renderPanel(); }, function () { BOG.list = []; if (panelOpen) renderPanel(); });
  }
  function miniTree(x) {
    var faol = x.last && tday(x.last) >= today() - 1, h = 18 + Math.min(1, Math.log(1 + x.suv) / Math.log(101)) * 34, c = !x.suv ? "#5c8a72" : faol ? "#2fbf71" : "#9aa55a";
    return '<svg width="44" height="62" viewBox="0 0 44 62" aria-hidden="true"><rect x="20" y="' + (60 - h * .55) + '" width="4" height="' + (h * .55) + '" fill="#7a4f26"/><circle cx="22" cy="' + (60 - h * .55) + '" r="' + (6 + h * .28) + '" fill="' + c + '"/>' + (x.streak >= 7 && faol ? '<circle cx="15" cy="' + (56 - h * .6) + '" r="2.5" fill="#ffb3d1"/><circle cx="29" cy="' + (58 - h * .5) + '" r="2.5" fill="#ffb3d1"/>' : "") + "</svg>";
  }
  function bogHTML(cl) {
    var u = acc(); if (!cl || !u || !u.group) return "";
    bogYukla();
    if (!BOG || !BOG.list) return '<div class="kd-msg">🏫 «' + esc(u.group) + '» guruhi bog\'i yuklanmoqda…</div>';
    var L = BOG.list.slice().sort(function (a, b) { return b.suv - a.suv; }), jami = L.reduce(function (a, x) { return a + x.suv; }, 0), faol = L.filter(function (x) { return x.last && tday(x.last) === today(); }).length;
    var cur = null, nxt = null; BOG_M.forEach(function (m) { if (jami >= m[0]) cur = m; else if (!nxt) nxt = m; });
    var p = nxt ? Math.round((jami - (cur ? cur[0] : 0)) / (nxt[0] - (cur ? cur[0] : 0)) * 100) : 100;
    return '<div class="kd-bog"><b>🏫 «' + esc(u.group) + '» guruhining Bilim bog\'i</b> <span class="kd-note">· ' + L.length + " ta daraxt · bugun " + faol + " kishi suv quydi</span>" +
      '<div class="kd-note" style="margin-top:4px">Guruh jami <b>' + jami + "</b> mashq kuni" + (cur ? " — " + cur[1] : "") + (nxt ? " · keyingi maqsad: " + nxt[1] + " (" + nxt[0] + ")" : " — eng yuqori bosqich!") + '</div><div class="kd-bar"><i style="width:' + p + '%"></i></div>' +
      '<div class="kd-trees">' + L.slice(0, 40).map(function (x) { return '<div title="' + esc(x.name) + " · 💧" + x.suv + " · 🔥" + x.streak + '"' + (x.uid === st.uid ? ' class="me"' : "") + ">" + miniTree(x) + "<span>" + esc(String(x.name || "").split(" ")[0]) + "</span></div>"; }).join("") + "</div></div>";
  }
  function renderPanel() {
    var u = acc(), nx = nextStage(st.suv), done = st.last === today(), cl = st.mode === "cloud", fb = faolBugun(), tf = tanaffus();
    var holat = st.busy ? '<div class="kd-msg">Yuklanmoqda…</div>' : st.err ? '<div class="kd-msg warn">' + esc(st.err) + "</div>" :
      done ? '<div class="kd-msg">✅ Bugun daraxtga suv quyildi' + (cl ? " va <b>+1 ₿</b> berildi" : "") + ". Ertaga yana 1 ta mashq qiling!</div>" :
      fb ? '<div class="kd-msg">💧 Bugun ' + fb + " ta mashq bajardingiz — suv quyishingiz mumkin. <button class=\"kd-btn pri\" type=\"button\" data-a=\"water\" style=\"margin-left:6px\">Suv quyish</button></div>" :
      '<div class="kd-msg">📚 Daraxtga suv quyish uchun bugun <b>kamida 1 ta</b> test yoki o\'yin yeching — keyin suv o\'zi quyiladi' + (cl ? " va <b>+1 ₿</b> beriladi" : "") + '.<br><a class="kd-btn pri" href="mashqlar.html" style="display:inline-block;margin-top:8px;text-decoration:none">📘 Mashq qilish</a> <a class="kd-btn" href="virtual.html" style="display:inline-block;margin-top:8px;text-decoration:none">🖐 Virtual o\'yin</a></div>';
    var tfMsg = tf >= 2 && !done ? '<div class="kd-note">' + (tf > 7 ? "😴 Daraxtingiz uxlab qoldi — bitta mashq qiling, u uyg'onadi. Bosqichlaringiz saqlanib turibdi." : tf >= 4 ? "🍂 Barglar sarg'aya boshladi — daraxt sizni sog'indi." : "🌸 Gullar yopildi — bugun mashq qilsangiz qayta ochiladi.") + "</div>" : "";
    var dokon = "";
    if (cl) {
      var turBtn = function (it) { return it.tur && bor(it.id) ? '<button class="kd-btn' + (turi() === it.id ? " pri" : "") + '" type="button" data-tur="' + it.id + '">' + (turi() === it.id ? "✓ Tanlangan" : "Tanlash") + "</button>" : ""; };
      var bezBtn = function (it) { return bor(it.id) && !it.tur && it.id !== "frz" ? '<button class="kd-btn' + (yoqiq(it.id) ? " pri" : "") + '" type="button" data-tog="' + it.id + '">' + (yoqiq(it.id) ? "✓ Yoqilgan" : "O'chirilgan") + "</button>" : ""; };
      dokon = '<div><b>🛒 Bilimcoin do\'koni</b> <span class="kd-note">· ₿ — o\'rganish odatingiz mukofoti</span></div><div class="kd-shop">' +
        DOKON.map(function (it) {
          var have = it.id === "frz" ? st.frz >= 3 : bor(it.id), ok = st.bc >= it.c && !have;
          return '<div class="kd-item"><h4>' + it.n + (it.id === "frz" && st.frz ? " · sizda " + st.frz : "") + '</h4><div class="kd-note">' + esc(it.t) + '</div><div class="p">' + it.c + " ₿</div>" +
            (have && it.id !== "frz" ? (turBtn(it) || bezBtn(it)) : '<button class="kd-btn' + (ok ? " pri" : "") + '" type="button" data-buy="' + it.id + '"' + (ok ? "" : " disabled") + ">" + (have ? "3 ta — eng ko'pi" : ok ? "Olish" : "Yana " + (it.c - st.bc) + " ₿ kerak") + "</button>") + "</div>";
        }).join("") + (turi() ? '<div class="kd-item"><h4>🌳 Oddiy daraxt</h4><div class="kd-note">Yashil barglarga qaytish</div><button class="kd-btn" type="button" data-tur="">Tanlash</button></div>' : "") +
        '</div><div class="kd-msg buy-msg" hidden></div>';
    } else dokon = '<div class="kd-msg warn">₿ Bilimcoin akkauntga kirganlarga beriladi (har kuni mashq qilsangiz +1 ₿) va do\'konda ❄️ seriya muzlatgichi, 🌸 sakura, ✨ chiroqlar, 🦋 kapalaklar kabi bezaklarga almashtiriladi.<br><button class="kd-btn pri" type="button" data-a="login" style="margin-top:8px">' + (u ? "☁️ Bulutga ulash" : "👤 Akkountga kirish") + "</button></div>";
    card.innerHTML = '<div class="kd-head"><div><h3>🌳 Bilim daraxtingiz</h3><small>' + stageOf(st.suv) + (nx ? " · keyingi bosqich «" + nx[1] + "»gacha " + (nx[0] - st.suv) + " ta mashq kuni" : " · eng yuqori bosqich!") + '</small></div><button class="kd-x" type="button" aria-label="Yopish">✕</button></div>' +
      '<canvas class="kd-cv" aria-label="Daraxt rasmi"></canvas>' +
      '<div class="kd-body"><div class="kd-stats"><div class="kd-stat"><b>' + st.suv + '</b><span>💧 Mashq kunlari</span></div><div class="kd-stat"><b>' + st.streak + (st.frz ? ' <small style="font-size:13px">❄️' + st.frz + "</small>" : "") + '</b><span>🔥 Ketma-ket</span></div><div class="kd-stat bc"><b>' + (cl ? st.bc : "—") + '</b><span>₿ Bilimcoin</span></div></div>' +
      weekHTML() + holat + tfMsg + vazifaHTML(cl) + bogHTML(cl) + dokon +
      '<div class="kd-note"><b>Qanday ishlaydi:</b> har kuni kamida 1 ta test yoki o\'yin yeching — daraxtga suv quyiladi va <b>+1 ₿</b> beriladi; 3 va 5 ta yakunlangan mashq uchun yana <b>+1 ₿</b> dan (kuniga 3 ₿ gacha). 7 kun ketma-ket — gullaydi, 30 kun — meva beradi, 100 kun — oltin daraxt. 1 kun qolib ketsangiz seriya uziladi — ❄️ muzlatgich saqlab qoladi.<br>🪙 <b>Coin</b> — bilim va reyting uchun (har to\'g\'ri javob), ₿ <b>Bilimcoin</b> — muntazamlik uchun (kuniga 1 ta), do\'konda sarflanadi. Ikkalasi ham haqiqiy pul emas.</div></div>';
    card.querySelector(".kd-x").onclick = closePanel;
    var w = card.querySelector('[data-a="water"]'); if (w) w.onclick = function () { waterT = performance.now(); sync(true).then(function () { startAnim(); }); startAnim(); };
    var lg = card.querySelector('[data-a="login"]'); if (lg) lg.onclick = function () { closePanel(); if (window.kaAccount) window.kaAccount.open(); };
    Array.prototype.forEach.call(card.querySelectorAll("[data-tur]"), function (b) { b.onclick = function () { try { localStorage.setItem(LS_TUR, b.getAttribute("data-tur")); } catch (e) {} renderPanel(); }; });
    Array.prototype.forEach.call(card.querySelectorAll("[data-tog]"), function (b) { b.onclick = function () { var id = b.getAttribute("data-tog"); try { var off = JSON.parse(localStorage.getItem(LS_OFF) || "[]") || []; var i = off.indexOf(id); if (i >= 0) off.splice(i, 1); else off.push(id); localStorage.setItem(LS_OFF, JSON.stringify(off)); } catch (e) {} renderPanel(); }; });
    Array.prototype.forEach.call(card.querySelectorAll("[data-buy]"), function (b) {
      b.onclick = function () {
        var id = b.getAttribute("data-buy"), it = DOKON.filter(function (p) { return p.id === id; })[0];
        if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Tasdiqlang: " + it.c + " ₿"; return; }
        b.disabled = true; b.textContent = "Bajarilmoqda…";
        cloud().then(function (K) { return K.bilimDokon(it.c, id); }).then(function (r) {
          st.bc = r.bc; st.inv = r.inv; st.frz = r.frz; if (st.uid) { S.u[st.uid] = Object.assign(S.u[st.uid] || {}, { bc: r.bc, inv: r.inv, frz: r.frz }); lsSet(S); }
          if (it.tur) try { localStorage.setItem(LS_TUR, id); } catch (e) {}
          renderPill(); renderPanel();
          var mm = card.querySelector(".buy-msg"); mm.hidden = false; mm.innerHTML = "🎉 <b>" + it.n + "</b> sizniki! " + (id === "frz" ? "Kira olmagan kuningizda seriyangizni saqlaydi." : "Daraxtingizga qarang!");
        }).catch(function (e) {
          renderPanel(); var mm = card.querySelector(".buy-msg"); mm.hidden = false; mm.className = "kd-msg warn buy-msg";
          mm.textContent = window.kaCloud && window.kaCloud.uzError ? window.kaCloud.uzError(e) : "Bajarib bo'lmadi.";
        });
      };
    });
    startAnim();
  }
  function startAnim() {
    cancelAnimationFrame(raf);
    var cv = card.querySelector(".kd-cv"); if (!cv) return;
    var t0 = performance.now();
    (function loop(t) {
      if (!panelOpen || document.hidden) return;
      var wk = waterT && t - waterT < 2600 ? (t - waterT) / 1000 : 0;
      drawTree(cv, t, wk);
      if (!RM && (t - t0 < (yoqiq("kapalak") || yoqiq("chiroq") ? 60000 : 6000) || wk)) raf = requestAnimationFrame(loop);
    })(t0);
  }

  // ---------- ishga tushirish ----------
  window.addEventListener("ka-acc", function () { sync(true); });
  // birinchi o'quv faolligidan keyin suv avtomatik quyiladi
  window.addEventListener("ka-faol", function () { if (st.last !== today() && !st.busy) sync(true); else bonusTekshir(); });
  function boot() { mount(); var go = function () { sync(true); }; if ("requestIdleCallback" in window) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 1200); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.kaDaraxt = { open: openPanel, sync: sync, state: function () { return st; }, hide: function (h) { pill.style.display = h ? "none" : ""; } };
})();
