/*!
 * Kuvonch Academy — "Jamoaviy o'yin" va "Chempionat" umumiy interfeysi
 * Kerak: ka-tarmoq.js. Ulash: KAMusobaqa.mount(document.getElementById('app'), {mode:'jamoa'|'chempionat'})
 */
(function () {
  "use strict";
  var N = window.KANet, esc = N.esc;
  var TEAMS = [
    { name: "Qizillar", color: "#ff5c7a" }, { name: "Ko'klar", color: "#4c9bff" },
    { name: "Yashillar", color: "#3fbf7f" }, { name: "Sariqlar", color: "#f4c430" }
  ];
  var OPT = [{ c: "#e5484d", s: "▲" }, { c: "#3e7bfa", s: "◆" }, { c: "#d9a400", s: "●" }, { c: "#2f9e5b", s: "■" }];
  var HOF = "ka.chempionlar.v1";

  var css = `
  .km{--bg:#0b1220;--card:#141f38;--soft:#111a2e;--line:#243252;--text:#eef2ff;--dim:#9fb0d0;--acc:#5ee6c7;--acc2:#7c9bff;--bad:#ff8585;--gold:#f4c430}
  .km{color:var(--text);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
  .km *{box-sizing:border-box}
  .km .card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;margin-bottom:14px}
  .km h2{margin:0 0 10px;font-size:20px}.km h3{margin:0 0 8px;font-size:16px}
  .km .dim{color:var(--dim);font-size:14px;line-height:1.45}
  .km label{display:block;font-size:13px;color:var(--dim);margin:10px 0 4px}
  .km input,.km select{width:100%;font:inherit;font-size:16px;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:var(--soft);color:var(--text)}
  .km .row{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .km button{font:inherit;font-weight:700;font-size:15px;border-radius:12px;border:1px solid var(--line);background:var(--soft);color:var(--text);padding:11px 16px;cursor:pointer}
  .km button.main{background:linear-gradient(135deg,var(--acc),var(--acc2));color:#08131f;border:0}
  .km button:disabled{opacity:.5;cursor:default}
  .km .games{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:4px}
  .km .gchip{display:flex;align-items:center;gap:8px;padding:10px;border-radius:12px;border:2px solid var(--line);background:var(--soft);cursor:pointer;font-weight:600;font-size:14px}
  .km .gchip.on{border-color:var(--acc);background:rgba(94,230,199,.08)}
  .km .gchip span{font-size:22px}
  .km .two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  @media (max-width:700px){.km .two{grid-template-columns:1fr}}
  .km .code{font:800 48px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:10px;color:var(--gold);text-align:center;padding:8px 0}
  .km .err{color:var(--bad);font-size:14px;min-height:18px;margin-top:8px}
  .km .teams{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}
  .km .team{border-radius:14px;padding:10px;background:var(--soft);border:2px solid var(--line)}
  .km .team h4{margin:0 0 6px;font-size:15px}
  .km .pl{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,.04);margin:4px 0;font-size:14px}
  .km .pl .x{background:none;border:0;color:var(--dim);padding:2px 6px;font-size:14px}
  .km .pl .mv{background:none;border:1px solid var(--line);padding:2px 8px;font-size:12px;border-radius:8px}
  .km .pl.me{outline:2px solid var(--acc)}
  .km .pl.off{opacity:.45}
  .km .hdr{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:14px;color:var(--dim);margin-bottom:8px}
  .km .tbar{height:8px;border-radius:99px;background:var(--soft);overflow:hidden;margin-bottom:12px}
  .km .tbar i{display:block;height:100%;background:linear-gradient(90deg,var(--acc),var(--gold));width:100%}
  .km .q{font-size:clamp(22px,4.5vw,38px);font-weight:800;text-align:center;padding:18px 10px;line-height:1.25}
  .km .opts{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .km .opt{display:flex;align-items:center;gap:10px;min-height:70px;font-size:clamp(17px,3vw,24px);color:#fff;border:0;border-radius:14px;text-align:left;padding:12px 14px}
  .km .opt b{font-size:20px;opacity:.85}
  .km .opt.dimmed{opacity:.35}.km .opt.right{outline:4px solid #fff;box-shadow:0 0 0 7px #2f9e5b}.km .opt.pick{outline:4px solid #fff}
  .km .big{font-size:22px;font-weight:800;text-align:center;margin:12px 0}
  .km .rope{position:relative;height:46px;border-radius:99px;margin:12px 0 4px;background:linear-gradient(90deg,var(--t0) 0 50%,var(--t1) 50% 100%);opacity:.95}
  .km .rope .line{position:absolute;left:4%;right:4%;top:50%;height:6px;margin-top:-3px;background:repeating-linear-gradient(90deg,#c9a26b 0 10px,#8a6a3e 10px 14px);border-radius:3px}
  .km .rope .knot{position:absolute;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:#fff;color:#111;display:flex;align-items:center;justify-content:center;font-size:18px;transition:left .8s cubic-bezier(.3,1.4,.5,1);box-shadow:0 2px 10px rgba(0,0,0,.4)}
  .km .rope .mid{position:absolute;left:50%;top:-6px;bottom:-6px;width:2px;background:#fff;opacity:.6}
  .km .tscores{display:flex;justify-content:space-between;font-weight:800;font-size:15px}
  .km .bars .b{display:flex;align-items:center;gap:8px;margin:6px 0;font-size:14px}
  .km .bars .b i{display:block;height:16px;border-radius:8px;transition:width .6s}
  .km table{width:100%;border-collapse:collapse;font-size:14px}
  .km .kc{background:linear-gradient(135deg,#2a1d05,#141f38 60%);border:1px solid #6b5313}
  .km .kc .kg{display:flex;align-items:center;gap:12px;margin:8px 0}.km .kc .kg span{font-size:44px}.km .kc .kg b{font-size:22px}
  .km .ann{background:linear-gradient(90deg,rgba(244,196,48,.18),rgba(244,196,48,.04));border:1px solid #6b5313;border-radius:12px;padding:10px 12px;margin:8px 0;font-size:15px}
  .km .tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 6px}.km .tabs button{padding:7px 12px;font-size:13px}.km .tabs button.on{border-color:var(--gold);color:var(--gold)}
  .km tr.me td{background:rgba(94,230,199,.10);font-weight:700}
  .km td,.km th{padding:7px 6px;border-bottom:1px solid var(--line);text-align:left}
  .km th{color:var(--dim);font-weight:600;font-size:12px}
  .km tr.me td{background:rgba(94,230,199,.08)}
  .km tr.out td{opacity:.45}
  .km .podium{display:flex;align-items:flex-end;justify-content:center;gap:10px;margin:16px 0}
  .km .pod{text-align:center;width:31%;max-width:150px}
  .km .pod .blk{border-radius:12px 12px 0 0;display:flex;align-items:flex-start;justify-content:center;padding-top:8px;font-size:28px;font-weight:800;color:#08131f}
  .km .pod .nm{font-weight:700;font-size:14px;margin-bottom:6px;word-break:break-word}
  .km .pts{font-size:26px;font-weight:800;text-align:center}
  .km .pts.good{color:#5ee6a0}.km .pts.no{color:var(--bad)}
  .km .tag{display:inline-block;padding:2px 9px;border-radius:99px;font-size:12px;font-weight:700;background:var(--soft);border:1px solid var(--line)}
  .km .actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
  .km .share{display:flex;gap:8px}.km .share input{font-size:13px}
  `;

  function el(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }
  function teamDot(t) { return t >= 0 && TEAMS[t] ? '<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + TEAMS[t].color + '"></span> ' : ""; }
  function addCoins(right, total, title) {
    try {
      var id = localStorage.getItem("ka.joriy.v1"), db = JSON.parse(localStorage.getItem("ka.akkountlar.v1") || "{}");
      if (!id || !db[id] || !right) return 0; var u = db[id], c = right * 2;
      u.coins = (u.coins || 0) + c; u.correct = (u.correct || 0) + right; u.answered = (u.answered || 0) + total;
      u.history = (u.history || []).concat([{ test: title, at: Date.now(), answered: total, correct: right, coins: c }]).slice(-60);
      localStorage.setItem("ka.akkountlar.v1", JSON.stringify(db)); return c;
    } catch (e) { return 0; }
  }
  /* ===== 🏆 KUNLIK CHEMPIONAT: har kuni avtomatik 1 ta o'yin, hammaga bir xil savollar, umumiy reyting ===== */
  function kunNo(off) { return Math.floor((Date.now() + 5 * 3600000) / 86400000) + (off || 0); }
  function prng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function kunOyin(d) { // har bir davrda (o'yinlar soni kun) barcha o'yinlar bir martadan, aralash tartibda
    var keys = Object.keys(N.GAMES).sort(), L = keys.length, cyc = Math.floor(d / L), r = prng(cyc * 7919 + 13), a = keys.slice();
    for (var i = L - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a[((d % L) + L) % L];
  }
  function kunSavollar(d, g, n) { var orig = Math.random; Math.random = prng(d * 104729 + 7); try { return N.makeQuestions(g, n); } finally { Math.random = orig; } }
  function kunSana(d) { var t = new Date(d * 86400000 + 7 * 3600000); return t.getUTCDate() + "-" + ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"][t.getUTCMonth()]; }
  var KC = { n: 10, dur: 15 };
  function bulut() { return window.kaAccount && window.kaAccount.cloud ? window.kaAccount.cloud() : Promise.resolve(window.kaCloud || null); }
  function hisob() { var u = window.kaAccount && window.kaAccount.me ? window.kaAccount.me() : null; return u && u.cloud ? u : null; }
  function getHof() { try { return JSON.parse(localStorage.getItem(HOF) || "[]"); } catch (e) { return []; } }

  function mount(root, opt) {
    var MODE = opt.mode === "chempionat" ? "chempionat" : "jamoa";
    var CH = MODE === "chempionat";
    if (!document.getElementById("km-css")) { var st = document.createElement("style"); st.id = "km-css"; st.textContent = css; document.head.appendChild(st); }
    root.classList.add("km");
    var qs = new URLSearchParams(location.search);
    var me = N.identity();
    var selGame = N.GAMES[qs.get("oyin")] ? qs.get("oyin") : "tub";

    /* ===================== BOSH EKRAN ===================== */
    function home(errMsg) {
      var gameChips = Object.keys(N.GAMES).map(function (k) { var g = N.GAMES[k]; return '<div class="gchip' + (k === selGame ? " on" : "") + '" data-g="' + k + '"><span>' + g.icon + "</span>" + esc(g.name) + "</div>"; }).join("");
      var hof = CH ? getHof() : [];
      var kd = kunNo(), kg = N.GAMES[kunOyin(kd)] || {}, kgE = N.GAMES[kunOyin(kd + 1)] || {};
      var kunCard = CH ? '<div class="card kc" id="kmKun"><h2>🏆 Kunlik chempionat · ' + kunSana(kd) + '</h2>' +
        '<div id="kmAnn"></div>' +
        '<div class="kg"><span>' + (kg.icon || "🎯") + '</span><div><div class="dim">Bugungi o\'yin (avtomatik tanlandi)</div><b>' + esc(kg.name || "") + '</b></div></div>' +
        '<p class="dim">' + KC.n + " ta savol · har savolga " + KC.dur + " soniya · hammaga <b>bir xil savollar</b> · tez javob — ko'proq ochko · kuniga <b>3 urinish</b>, eng yaxshisi hisoblanadi. Reyting har kuni 00:00 da yangilanadi. Ertaga: " + (kgE.icon || "") + " " + esc(kgE.name || "") + '</p>' +
        '<div class="actions"><button class="main" id="kmKunGo">▶ Chempionatda qatnashish</button><span class="dim" id="kmKunTry"></span></div>' +
        '<div class="tabs" id="kmTabs"><button data-t="bugun" class="on">📅 Bugun</button><button data-t="kecha">🕘 Kecha</button><button data-t="hafta">📆 Hafta</button><button data-t="guruh">👥 Guruhim</button></div>' +
        '<div id="kmTop" class="dim">Reyting yuklanmoqda…</div></div>' : "";
      root.innerHTML = kunCard +
        '<div class="card"><div class="row"><div><label>Ism familiya</label><input id="kmName" maxlength="40" value="' + esc(me.name) + '" placeholder="Masalan: Ali Valiyev"></div>' +
        '<div><label>Guruh</label><input id="kmGroup" maxlength="15" value="' + esc(me.group) + '" placeholder="05-25"></div></div></div>' +
        '<div class="two">' +
        '<div class="card"><h2>' + (CH ? "🏆 Turnir ochish" : "➕ Xona ochish") + '</h2>' +
        '<p class="dim">' + (CH ? "Siz tashkilotchisiz (masalan, o'qituvchi proyektorda). O'yinchilar kod bilan qo'shiladi." : "Kod chiqadi — do'stlaringiz shu kod bilan qo'shiladi va jamoalarga bo'linasiz.") + '</p>' +
        '<label>O\'yin</label><div class="games">' + gameChips + "</div>" +
        '<div class="row"><div><label>O\'yinchilar soni (eng ko\'pi)</label><select id="kmMax">' + [2, 4, 6, 8, 10, 12, 16, 20, 25, 30, 40, 50].map(function (n) { return '<option value="' + n + '"' + (n === (CH ? 16 : 8) ? " selected" : "") + ">" + n + " kishi</option>"; }).join("") + "</select></div>" +
        (CH
          ? '<div><label>Turnir tizimi</label><select id="kmFmt"><option value="olimpiya">Olimpiya — har raundda yarmi chiqadi</option><option value="liga">Liga — ballar jamlanadi</option></select></div>'
          : '<div><label>Jamoalar</label><select id="kmTeams"><option value="2" selected>2 jamoa (arqon tortish)</option><option value="3">3 jamoa</option><option value="4">4 jamoa</option><option value="0">Har kim o\'zi uchun</option></select></div>') +
        "</div>" +
        '<div class="row"><div><label>' + (CH ? "Har raundda savollar" : "Savollar soni") + '</label><select id="kmNq">' + (CH ? [5, 8, 10] : [10, 15, 20]).map(function (n, i) { return '<option value="' + n + '"' + (i === 1 ? " selected" : "") + ">" + n + " ta</option>"; }).join("") + "</select></div>" +
        '<div><label>Har savolga vaqt</label><select id="kmDur"><option value="10">10 soniya</option><option value="15" selected>15 soniya</option><option value="20">20 soniya</option><option value="30">30 soniya</option></select></div></div>' +
        (CH ? '<label>Liga raundlari</label><select id="kmRounds"><option value="3" selected>3 raund</option><option value="5">5 raund</option></select>'
          : '<label style="display:flex;align-items:center;gap:8px;margin-top:12px"><input type="checkbox" id="kmPlay" checked style="width:auto"> Men ham o\'ynayman</label>') +
        '<div class="actions"><button class="main" id="kmCreate">' + (CH ? "🏆 Turnirni ochish" : "➕ Xona ochish") + '</button></div></div>' +
        '<div class="card"><h2>🔑 Kod bilan qo\'shilish</h2><p class="dim">Xona egasi bergan 5 harfli kodni yozing (faqat katta lotin harflari).</p>' +
        '<label>Xona kodi</label><input id="kmCode" maxlength="5" autocomplete="off" style="text-transform:uppercase;letter-spacing:6px;font-size:24px;text-align:center" value="' + esc(N.normCode(qs.get("kod") || "")) + '" placeholder="ABCDE">' +
        '<div class="actions"><button class="main" id="kmJoin">🔑 Qo\'shilish</button></div></div>' +
        "</div>" +
        '<div class="err" id="kmErr">' + esc(errMsg || "") + "</div>" +
        '<div class="card" id="kmSoloCard"><h2>🎮 Yakka o\'ynash</h2><p class="dim">Bir o\'zingiz mashq qiling: yuqorida tanlangan o\'yin savollari, har savolga vaqt, tez javob uchun bonus ochko. Shaxsiy rekord saqlanadi, natija sertifikat bilan o\'qituvchiga boradi.</p>' +
        '<div class="row"><div><label>Savollar soni</label><select id="kmSoloN"><option value="10" selected>10 ta</option><option value="15">15 ta</option><option value="20">20 ta</option><option value="30">30 ta</option></select></div>' +
        '<div><label>Har savolga vaqt</label><select id="kmSoloT"><option value="10">10 soniya</option><option value="15" selected>15 soniya</option><option value="20">20 soniya</option><option value="30">30 soniya</option></select></div></div>' +
        '<div class="dim" id="kmSoloRec" style="margin-top:8px"></div><div class="actions"><button class="main" id="kmSolo">🎮 Yakka boshlash</button></div></div>' +
        (CH ? '<div class="card"><h2>🥇 Chempionlar zali</h2>' + (hof.length ? '<table><thead><tr><th>Sana</th><th>O\'yin</th><th>🥇</th><th>🥈</th><th>🥉</th><th>Ishtirokchi</th></tr></thead><tbody>' +
          hof.slice(0, 30).map(function (h) { var g = N.GAMES[h.game] || {}; return "<tr><td>" + esc(h.date) + "</td><td>" + (g.icon || "") + " " + esc(g.name || h.game) + "</td><td><b>" + esc(h.p[0] || "—") + "</b></td><td>" + esc(h.p[1] || "—") + "</td><td>" + esc(h.p[2] || "—") + "</td><td>" + h.n + "</td></tr>"; }).join("") + "</tbody></table>"
          : '<p class="dim">Bu qurilmada hali turnir o\'tkazilmagan. Turnir tugagach g\'oliblar shu yerda saqlanadi.</p>') + "</div>" : "");
      root.querySelectorAll(".gchip").forEach(function (c) { c.onclick = function () { selGame = c.dataset.g; root.querySelectorAll(".gchip").forEach(function (x) { x.classList.toggle("on", x === c); }); soloRec(); }; });
      root.querySelector("#kmSolo").onclick = soloStart; soloRec();
      if (CH) { root.querySelector("#kmKunGo").onclick = kunStart; root.querySelectorAll("#kmTabs button").forEach(function (b) { b.onclick = function () { root.querySelectorAll("#kmTabs button").forEach(function (x) { x.classList.toggle("on", x === b); }); TOPT = b.dataset.t; topRender(); }; }); topLoad(); }
      if (qs.get("yakka") && !home._sc) { home._sc = 1; setTimeout(function () { var c = root.querySelector("#kmSoloCard"); if (c) { c.scrollIntoView({ behavior: "smooth", block: "center" }); c.style.outline = "3px solid var(--acc)"; } }, 300); }
      root.querySelector("#kmCreate").onclick = createRoom;
      root.querySelector("#kmJoin").onclick = joinRoom;
      root.querySelector("#kmCode").addEventListener("keydown", function (e) { if (e.key === "Enter") joinRoom(); });
    }
    function readMe() {
      var n = root.querySelector("#kmName").value.trim().replace(/\s+/g, " "), g = root.querySelector("#kmGroup").value.trim();
      if (!(function (s) { s = String(s || "").replace(/\s+/g, " ").trim(); if (window.kaOyinSert) return kaOyinSert.valid(s); return s.split(" ").filter(function (w) { return w.length >= 2; }).length >= 2; })(n)) { root.querySelector("#kmErr").textContent = "🎓 Sertifikat uchun ism va familiyangizni to'liq yozing."; root.querySelector("#kmName").focus(); return null; }
      if (window.kaOyinSert) kaOyinSert.setFull(n, g);
      me = { name: n, group: g }; N.saveIdentity(n, g); return me;
    }
    function busy(on, txt) { root.querySelectorAll("button").forEach(function (b) { b.disabled = on; }); if (txt != null) root.querySelector("#kmErr").textContent = txt; }

    /* ===================== KUNLIK CHEMPIONAT ===================== */
    var TOP = null, TOPT = "bugun";
    function kunTryLocal() { try { var o = JSON.parse(localStorage.getItem("km.kun") || "{}"); return o.d === kunNo() ? o.t | 0 : 0; } catch (e) { return 0; } }
    function kunTrySet(t) { try { localStorage.setItem("km.kun", JSON.stringify({ d: kunNo(), t: t })); } catch (e) {} }
    function kunStart() {
      if (root.querySelector("#kmName") && !readMe()) return;
      if (kunTryLocal() >= 3) { var er = root.querySelector("#kmErr") || root.querySelector("#kmKunRes"); if (er) { er.textContent = "Bugungi 3 ta urinish tugadi — ertaga yangi o'yin!"; er.scrollIntoView({ block: "center" }); } return; }
      var d = kunNo(), g = kunOyin(d);
      SO = { g: g, qs: kunSavollar(d, g, KC.n), i: 0, ok: 0, pts: 0, dur: KC.dur, miss: [], t0: 0, tm: null, ans: false, daily: d };
      soloQ();
    }
    function topLoad() {
      var el = root.querySelector("#kmTop"), tr = root.querySelector("#kmKunTry"); if (tr) tr.textContent = kunTryLocal() ? "Urinish: " + kunTryLocal() + "/3" : "";
      if (!hisob()) { if (el) el.innerHTML = '🔒 Reytingni ko\'rish va unga kirish uchun <a href="#" id="kmLog" style="color:var(--acc)">akkauntga kiring</a> (yuqoridagi 👤).'; var lg = root.querySelector("#kmLog"); if (lg) lg.onclick = function (e) { e.preventDefault(); if (window.kaAccount) window.kaAccount.open(); }; return; }
      var d = kunNo(), days = []; for (var i = 0; i < 8; i++) days.push(d - i);
      bulut().then(function (K) { return K && K.chempionatList ? K.chempionatList(days) : []; }).then(function (l) { TOP = l || []; topRender(); annRender(); }, function () { if (el) el.textContent = "Reytingni yuklab bo'lmadi (internet?)."; });
    }
    function medal(i) { return i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : (i + 1) + "."; }
    function annRender() {
      var el = root.querySelector("#kmAnn"); if (!el || !TOP) return;
      var y = TOP.filter(function (x) { return x.day === kunNo(-1); }).sort(function (a, b) { return b.pts - a.pts; });
      if (!y.length) { el.innerHTML = ""; return; }
      var g = N.GAMES[y[0].game] || {};
      el.innerHTML = '<div class="ann">📣 <b>Kechagi chempion:</b> 🥇 <b>' + esc(y[0].name) + "</b>" + (y[0].group ? " (" + esc(y[0].group) + ")" : "") + " — " + y[0].pts + " ochko · " + (g.icon || "") + " " + esc(g.name || "") +
        (y[1] ? "<br>🥈 " + esc(y[1].name) + " — " + y[1].pts + (y[2] ? " &nbsp; 🥉 " + esc(y[2].name) + " — " + y[2].pts : "") : "") + " · jami " + y.length + " ishtirokchi</div>";
    }
    function topRender() {
      var el = root.querySelector("#kmTop"); if (!el || !TOP) return;
      var d = kunNo(), my = hisob(), rows, head;
      if (TOPT === "hafta") {
        var S = {}; TOP.filter(function (x) { return x.day > d - 7; }).forEach(function (x) { var s2 = S[x.uid] || (S[x.uid] = { uid: x.uid, name: x.name, group: x.group, pts: 0, k: 0 }); s2.pts += x.pts; s2.k++; });
        rows = Object.keys(S).map(function (k) { return S[k]; }); head = "<th>#</th><th>O'quvchi</th><th>Guruh</th><th>Ochko (7 kun)</th><th>Kun</th>";
      } else {
        var dd = TOPT === "kecha" ? d - 1 : d;
        rows = TOP.filter(function (x) { return x.day === dd && (TOPT !== "guruh" || (my && x.group === my.group)); }); head = "<th>#</th><th>O'quvchi</th><th>Guruh</th><th>Ochko</th><th>To'g'ri</th>";
      }
      rows.sort(function (a, b) { return b.pts - a.pts; });
      if (!rows.length) { el.innerHTML = TOPT === "kecha" ? "Kecha hech kim qatnashmagan." : "Hali hech kim qatnashmagan — birinchi bo'ling! 🚀"; return; }
      var myI = my ? rows.findIndex(function (x) { return x.uid === my.cloud; }) : -1;
      el.innerHTML = (myI >= 0 ? '<div class="dim" style="margin-bottom:6px">Sizning o\'rningiz: <b style="color:var(--gold)">' + (myI + 1) + "</b> / " + rows.length + "</div>" : "") +
        "<table><thead><tr>" + head + "</tr></thead><tbody>" + rows.slice(0, 50).map(function (x, i) {
          return '<tr' + (my && x.uid === my.cloud ? ' class="me"' : "") + "><td>" + medal(i) + "</td><td>" + esc(x.name) + "</td><td>" + esc(x.group || "") + "</td><td><b>" + x.pts + "</b></td><td>" + (TOPT === "hafta" ? x.k : x.ok + "/" + x.n) + "</td></tr>";
        }).join("") + "</tbody></table>";
    }
    function kunYuborish(box) {
      var t = kunTryLocal() + 1; kunTrySet(t);
      if (!hisob()) { box.innerHTML = '⚠️ Natija reytingga yozilmadi — <b>akkauntga kiring</b> (yuqoridagi 👤), keyin qayta qatnashing.'; return; }
      box.textContent = "Natija reytingga yozilmoqda…";
      bulut().then(function (K) { return K.chempionatYoz({ game: SO.g, day: SO.daily, pts: SO.pts, ok: SO.ok, n: SO.qs.length }); }).then(function (r) {
        kunTrySet(r.tries);
        box.innerHTML = (r.yangi ? "🎉 Bugungi eng yaxshi natijangiz yangilandi: <b>" : "Bugungi eng yaxshi natijangiz: <b>") + r.best + "</b> ochko · urinish " + r.tries + "/3" +
          (r.tries < 3 ? " — yana " + (3 - r.tries) + " ta urinish bor." : " — bugungi urinishlar tugadi.");
      }).catch(function (e) { box.textContent = window.kaCloud && window.kaCloud.uzError ? window.kaCloud.uzError(e) : "Natijani yozib bo'lmadi."; });
    }

    /* ===================== YAKKA REJIM ===================== */
    function soloKey(g) { return "km.solo." + g; }
    function soloBest(g) { try { return JSON.parse(localStorage.getItem(soloKey(g)) || "null"); } catch (e) { return null; } }
    function soloRec() { var el = root.querySelector("#kmSoloRec"), g = N.GAMES[selGame] || {}, b = soloBest(selGame); if (el) el.innerHTML = (g.icon || "") + " <b>" + esc(g.name || "") + "</b> · " + (b ? "🏅 Rekordingiz: <b>" + b.p + "</b> ochko (" + b.c + "/" + b.n + ")" : "hali rekord yo'q"); }
    var SO = null;
    function soloStart() {
      if (!readMe()) return;
      var n = +root.querySelector("#kmSoloN").value, dur = +root.querySelector("#kmSoloT").value;
      SO = { g: selGame, qs: N.makeQuestions(selGame, n), i: 0, ok: 0, pts: 0, dur: dur, miss: [], t0: 0, tm: null, ans: false };
      soloQ();
    }
    function soloQ() {
      var g = N.GAMES[SO.g] || {};
      if (SO.i >= SO.qs.length) return soloEnd();
      var q = SO.qs[SO.i]; SO.ans = false; SO.t0 = Date.now();
      root.innerHTML = '<div class="card"><div class="hdr"><span>' + (g.icon || "") + " " + esc(g.name || "") + (SO.daily ? " · 🏆 kunlik chempionat" : " · yakka") + '</span><span>Savol ' + (SO.i + 1) + "/" + SO.qs.length + ' · ⭐ <b>' + SO.pts + '</b> · <b id="kmSec"></b></span></div><div class="tbar"><i id="kmT"></i></div><div class="q">' + esc(q.q) + "</div>" + optsHtml(q.opts, null, -1, false) + '<div class="big" id="kmSt"></div><div class="actions"><button id="kmSoloStop">⏹ To\'xtatish</button></div></div>';
      root.querySelectorAll(".opt").forEach(function (b) { b.onclick = function () { soloAns(+b.dataset.k); }; });
      root.querySelector("#kmSoloStop").onclick = function () { clearInterval(SO.tm); soloEnd(); };
      clearInterval(SO.tm);
      SO.tm = setInterval(function () {
        var left = Math.max(0, SO.dur - (Date.now() - SO.t0) / 1000), t = root.querySelector("#kmT"), sc = root.querySelector("#kmSec");
        if (t) t.style.width = (left / SO.dur * 100) + "%"; if (sc) sc.textContent = Math.ceil(left) + " s";
        if (left <= 0) soloAns(-1);
      }, 100);
    }
    function soloAns(k) {
      if (SO.ans) return; SO.ans = true; clearInterval(SO.tm);
      var q = SO.qs[SO.i], ok = k === q.a, left = Math.max(0, SO.dur - (Date.now() - SO.t0) / 1000), add = ok ? 100 + Math.round(left / SO.dur * 100) : 0;
      if (ok) { SO.ok++; SO.pts += add; } else SO.miss.push(q.q + " → " + q.opts[q.a]);
      var box = root.querySelector(".opts"); if (box) box.outerHTML = optsHtml(q.opts, q.a, k, true);
      var st = root.querySelector("#kmSt"); if (st) st.innerHTML = ok ? "✅ To'g'ri! +" + add : k < 0 ? "⏰ Vaqt tugadi. Javob: " + esc(q.opts[q.a]) : "❌ Xato. Javob: " + esc(q.opts[q.a]);
      SO.i++; setTimeout(soloQ, ok ? 900 : 1900);
    }
    function soloEnd() {
      var g = N.GAMES[SO.g] || {}, n = Math.max(SO.i, 1), b = SO.daily ? null : soloBest(SO.g), rec = !SO.daily && (!b || SO.pts > b.p);
      if (rec && SO.i) try { localStorage.setItem(soloKey(SO.g), JSON.stringify({ p: SO.pts, c: SO.ok, n: SO.i, d: Date.now() })); } catch (e) {}
      try { if (SO.i && window.kaAccount) window.kaAccount.sendResult((g.name || SO.g) + (SO.daily ? " (kunlik chempionat)" : " (yakka)"), SO.ok, SO.i); } catch (e) {}
      try { var SK = { xotira: "xotira", mental: "hisob", rubik: "fazo" }, P = JSON.parse(localStorage.getItem("kav.skills") || "{}"), id = SK[SO.g] || "mantiq"; P[id] = (P[id] || 0) + SO.ok * 3; P.tezlik = (P.tezlik || 0) + SO.ok; localStorage.setItem("kav.skills", JSON.stringify(P)); } catch (e) {}
      root.innerHTML = '<div class="card" style="text-align:center"><h2>' + (rec && SO.i ? "🎉 Yangi rekord!" : "🏁 O'yin tugadi") + '</h2><div class="dim">' + (g.icon || "") + " " + esc(g.name || "") + (SO.daily ? ' · 🏆 kunlik chempionat' : ' · yakka') + '</div><div class="code" style="font-size:42px;letter-spacing:2px">⭐ ' + SO.pts + '</div><div class="big">✅ ' + SO.ok + " / " + SO.i + " to'g'ri · aniqlik " + Math.round(SO.ok / n * 100) + "%</div>" +
        (b && !rec ? '<div class="dim">🏅 Rekordingiz: ' + b.p + " ochko</div>" : "") +
        (SO.miss.length ? '<div style="text-align:left;margin-top:12px"><b>📒 Xatolaringiz:</b>' + SO.miss.slice(0, 15).map(function (m) { return '<div class="pl">' + esc(m) + "</div>"; }).join("") + "</div>" : '<div class="big">🌟 Birorta ham xato yo\'q!</div>') +
        (SO.daily ? '<div class="ann" id="kmKunRes" style="text-align:left">…</div>' : "") +
        '<div class="actions" style="justify-content:center"><button class="main" id="kmSoloAg">' + (SO.daily ? "🔁 Yana urinish" : "🔁 Yana o\'ynash") + '</button><button id="kmSoloHome">' + (SO.daily ? "🏆 Reyting" : "🏠 Bosh ekran") + '</button></div></div>';
      if (SO.daily) { kunYuborish(root.querySelector("#kmKunRes")); root.querySelector("#kmSoloAg").onclick = function () { kunStart(); }; root.querySelector("#kmSoloHome").onclick = function () { home(); setTimeout(function () { var k = root.querySelector("#kmKun"); if (k) k.scrollIntoView({ behavior: "smooth" }); }, 100); }; return; }
      root.querySelector("#kmSoloAg").onclick = function () { var nn = SO.qs.length, dd = SO.dur; SO = { g: SO.g, qs: N.makeQuestions(SO.g, nn), i: 0, ok: 0, pts: 0, dur: dd, miss: [], tm: null }; soloQ(); };
      root.querySelector("#kmSoloHome").onclick = function () { home(); };
    }

    /* ===================== HOST (xona egasi) ===================== */
    var H = null; // host holati
    function createRoom() {
      var m = readMe(); if (!m) return;
      var cfg = {
        game: selGame, max: +root.querySelector("#kmMax").value, nq: +root.querySelector("#kmNq").value, dur: +root.querySelector("#kmDur").value,
        teams: CH ? 0 : +root.querySelector("#kmTeams").value,
        format: CH ? root.querySelector("#kmFmt").value : "jamoa",
        rounds: CH ? +root.querySelector("#kmRounds").value : 1,
        hostPlays: CH ? false : root.querySelector("#kmPlay").checked
      };
      busy(true, "⏳ Xona ochilmoqda…");
      H = { cfg: cfg, phase: "lobby", round: 0, qi: -1, qs: [], players: {}, order: [], timer: 0, api: null };
      if (cfg.hostPlays) addPlayer("HOST", m.name, m.group);
      N.host({
        onConn: function (id, hello) {
          if (H.phase !== "lobby") return "O'yin allaqachon boshlangan.";
          if (countPlayers() >= cfg.max) return "Xona to'lgan (" + cfg.max + " kishi).";
          var nm = String(hello.name || "").trim().slice(0, 30); if (nm.length < 2) return "Ism yozilmagan.";
          for (var k in H.players) if (H.players[k].name.toLowerCase() === nm.toLowerCase()) return "Bu ism band — boshqa ism yozing.";
          return true;
        },
        onJoin: function (id, hello) { addPlayer(id, String(hello.name).trim().slice(0, 30), String(hello.group || "").slice(0, 15)); hostRender(); syncLobby(); },
        onMsg: function (id, msg) { if (msg.type === "ans") onAns(id, msg.i, msg.c); },
        onLeave: function (id) {
          var p = H.players[id]; if (!p) return;
          if (H.phase === "lobby") { delete H.players[id]; H.order = H.order.filter(function (x) { return x !== id; }); syncLobby(); }
          else { p.online = false; maybeEarlyReveal(); }
          hostRender();
        },
        onError: function () {}
      }).then(function (api) {
        H.api = api; hostRender(); window.addEventListener("beforeunload", warnLeave);
      }).catch(function (e) { H = null; home("Xona ochilmadi: internetni tekshiring. (" + (e && (e.type || e.message) || e) + ")"); });
    }
    function warnLeave(e) { if (H && H.phase !== "end") { e.preventDefault(); e.returnValue = ""; } }
    function countPlayers() { return Object.keys(H.players).length; }
    function addPlayer(id, name, group) {
      var t = -1;
      if (H.cfg.teams > 0) { var cnt = []; for (var i = 0; i < H.cfg.teams; i++) cnt.push(0); for (var k in H.players) cnt[H.players[k].team]++; t = cnt.indexOf(Math.min.apply(null, cnt)); }
      H.players[id] = { id: id, name: name, group: group, team: t, total: 0, rs: 0, hist: [], correct: 0, answered: 0, out: 0, ans: null, ms: 0, pts: 0, online: true };
      H.order.push(id);
    }
    function plist() { return H.order.map(function (id) { return H.players[id]; }).filter(Boolean); }
    function pubPlayers() { return plist().map(function (p) { return { id: p.id, name: p.name, team: p.team, total: p.total, rs: p.rs, out: p.out, online: p.online, pts: p.pts, correct: p.correct }; }); }
    function teamScores() {
      var out = []; for (var t = 0; t < H.cfg.teams; t++) { var ms = plist().filter(function (p) { return p.team === t; }); var s = ms.reduce(function (a, p) { return a + p.total; }, 0); out.push({ t: t, n: ms.length, score: ms.length ? Math.round(s / ms.length) : 0 }); }
      return out;
    }
    function lobbyMsg() { return { type: "lobby", cfg: H.cfg, code: H.api.code, players: pubPlayers() }; }
    function syncLobby() { if (H.api) H.api.broadcast(lobbyMsg()); }
    function active() { return plist().filter(function (p) { return !p.out; }); }

    function startGame() {
      if (countPlayers() < 2) return;
      H.round = 0; plist().forEach(function (p) { p.total = 0; p.correct = 0; p.answered = 0; p.out = 0; p.hist = []; });
      startRound();
    }
    function startRound() {
      H.round++; H.qs = N.makeQuestions(H.cfg.game, H.cfg.nq); H.qi = -1;
      active().forEach(function (p) { p.rs = 0; });
      H.api.broadcast({ type: "round", round: H.round, players: pubPlayers() });
      nextQ();
    }
    function nextQ() {
      clearTimeout(H.timer);
      H.qi++;
      if (H.qi >= H.qs.length) { endRound(); return; }
      H.phase = "q"; H.qStart = Date.now();
      plist().forEach(function (p) { p.ans = null; p.ms = 0; p.pts = 0; });
      var q = H.qs[H.qi];
      var msg = { type: "q", i: H.qi, n: H.qs.length, round: H.round, q: q.q, opts: q.opts, dur: H.cfg.dur };
      H.api.broadcast(msg);
      H.timer = setTimeout(reveal, H.cfg.dur * 1000 + 500);
      if (H.cfg.hostPlays && !H.players.HOST.out) clientShowQ(msg, "HOST");
      else hostRender();
    }
    function onAns(id, i, c) {
      var p = H.players[id];
      if (!p || H.phase !== "q" || i !== H.qi || p.out || p.ans !== null || typeof c !== "number") return;
      p.ans = c; p.ms = Date.now() - H.qStart;
      if (!H.cfg.hostPlays) hostRender();
      maybeEarlyReveal();
    }
    function maybeEarlyReveal() {
      if (H.phase !== "q") return;
      var waiting = active().filter(function (p) { return p.online && p.ans === null; });
      if (!waiting.length) { clearTimeout(H.timer); H.timer = setTimeout(reveal, 700); }
    }
    function reveal() {
      if (H.phase !== "q") return;
      clearTimeout(H.timer);
      H.phase = "reveal";
      var q = H.qs[H.qi], durMs = H.cfg.dur * 1000, pts = {};
      active().forEach(function (p) {
        p.answered++;
        if (p.ans === q.a) { p.pts = Math.max(100, 500 + Math.round(500 * (1 - Math.min(p.ms, durMs) / durMs))); p.correct++; }
        else p.pts = 0;
        p.total += p.pts; p.rs += p.pts; pts[p.id] = { p: p.pts, c: p.ans };
      });
      var msg = { type: "reveal", i: H.qi, a: q.a, pts: pts, players: pubPlayers(), teams: teamScores(), last: H.qi === H.qs.length - 1 };
      H.api.broadcast(msg);
      if (H.cfg.hostPlays) clientReveal(msg, "HOST"); else hostRender(msg);
      H.timer = setTimeout(nextQ, 3800);
    }
    function endRound() {
      var A = active();
      A.forEach(function (p) { p.hist[H.round - 1] = p.rs; });
      if (H.cfg.format === "jamoa") return endGame();
      if (H.cfg.format === "liga") {
        if (H.round >= H.cfg.rounds) return endGame();
        H.phase = "roundEnd";
        var m1 = { type: "roundEnd", round: H.round, of: H.cfg.rounds, players: pubPlayers(), out: [] };
        H.api.broadcast(m1); hostRender(m1); return;
      }
      // olimpiya
      if (A.length <= 2) return endGame();
      var sorted = A.slice().sort(function (a, b) { return b.rs - a.rs || b.correct - a.correct; });
      var keep = Math.max(2, Math.ceil(A.length / 2)), outIds = [];
      sorted.slice(keep).forEach(function (p) { p.out = H.round; outIds.push(p.id); });
      H.phase = "roundEnd";
      var m2 = { type: "roundEnd", round: H.round, players: pubPlayers(), out: outIds, left: keep, final: keep <= 2 };
      H.api.broadcast(m2); hostRender(m2);
    }
    function ranking() {
      var ps = plist().slice();
      if (H.cfg.format === "olimpiya") {
        ps.sort(function (a, b) {
          var ra = a.out || 999, rb = b.out || 999; if (ra !== rb) return rb - ra;
          var la = a.hist[(a.out || H.round) - 1] || 0, lb = b.hist[(b.out || H.round) - 1] || 0;
          return lb - la || b.total - a.total;
        });
      } else ps.sort(function (a, b) { return b.total - a.total || b.correct - a.correct; });
      return ps.map(function (p, i) { return { id: p.id, name: p.name, group: p.group, team: p.team, total: p.total, correct: p.correct, answered: p.answered, place: i + 1, out: p.out }; });
    }
    function endGame() {
      clearTimeout(H.timer); H.phase = "end";
      var rk = ranking(), ts = teamScores(), win = -1;
      if (H.cfg.teams > 0) { var best = ts.slice().sort(function (a, b) { return b.score - a.score; }); win = best.length > 1 && best[0].score === best[1].score ? -2 : best[0].t; }
      var msg = { type: "end", ranking: rk, teams: ts, win: win, cfg: H.cfg };
      H.api.broadcast(msg);
      if (CH) {
        try { var h = getHof(); h.unshift({ game: H.cfg.game, date: new Date().toLocaleDateString("uz-UZ"), p: rk.slice(0, 3).map(function (r) { return r.name; }), n: rk.length, f: H.cfg.format }); localStorage.setItem(HOF, JSON.stringify(h.slice(0, 50))); } catch (e) {}
      }
      if (H.cfg.hostPlays) clientEnd(msg, "HOST"); else hostRender(msg);
    }
    function backToLobby() {
      clearTimeout(H.timer); H.phase = "lobby"; H.round = 0;
      plist().filter(function (p) { return !p.online; }).forEach(function (p) { delete H.players[p.id]; });
      H.order = H.order.filter(function (id) { return H.players[id]; });
      plist().forEach(function (p) { p.total = 0; p.out = 0; p.rs = 0; p.correct = 0; p.answered = 0; });
      syncLobby(); hostRender();
    }

    // Host ekrani (lobby + tashkilotchi ko'rinishi)
    function hostRender(msg) {
      if (!H || !H.api) return;
      if (H.phase === "lobby") return renderLobby(lobbyMsg(), true);
      if (H.cfg.hostPlays && (H.phase === "q" || H.phase === "reveal")) return; // host o'yinchi ekranida
      if (H.phase === "q") {
        var q = H.qs[H.qi], ans = active().filter(function (p) { return p.ans !== null; }).length, tot = active().filter(function (p) { return p.online; }).length;
        root.innerHTML = '<div class="card">' + qHeader(H.round, H.qi, H.qs.length, H.cfg) + '<div class="tbar"><i id="kmT"></i></div><div class="q">' + esc(q.q) + "</div>" + optsHtml(q.opts, null, -1, true) +
          '<div class="big">✋ Javob berdi: ' + ans + " / " + tot + "</div></div>" + standingsCard(pubPlayers(), null);
        runTimer(H.cfg.dur);
        return;
      }
      if (H.phase === "reveal" && msg) {
        var q2 = H.qs[H.qi];
        root.innerHTML = '<div class="card">' + qHeader(H.round, H.qi, H.qs.length, H.cfg) + '<div class="q">' + esc(q2.q) + "</div>" + optsHtml(q2.opts, msg.a, -1, true) + "</div>" + teamsCard(msg.teams) + standingsCard(msg.players, null, msg.pts);
        return;
      }
      if (H.phase === "roundEnd" && msg) {
        root.innerHTML = roundEndHtml(msg, null) + '<div class="actions"><button class="main" id="kmNext">▶ ' + (H.cfg.format === "olimpiya" && msg.final ? "Finalni boshlash" : "Keyingi raund") + '</button><button id="kmStop">■ Turnirni yakunlash</button></div>';
        root.querySelector("#kmNext").onclick = startRound;
        root.querySelector("#kmStop").onclick = endGame;
        return;
      }
      if (H.phase === "end" && msg) { root.innerHTML = endHtml(msg, null); hostEndButtons(); }
    }
    function hostEndButtons() {
      var a = el('<div class="actions"><button class="main" id="kmAgain">🔁 Shu xonada yana o\'ynash</button><button id="kmHome">🏠 Bosh sahifa</button></div>');
      root.appendChild(a);
      root.querySelector("#kmAgain").onclick = backToLobby;
      root.querySelector("#kmHome").onclick = function () { H.api.close(); H = null; window.removeEventListener("beforeunload", warnLeave); home(); };
    }

    /* ===================== MIJOZ (qo'shiluvchi) ===================== */
    var C = null; // {conn, id, lastQ, myAns}
    function joinRoom() {
      var m = readMe(); if (!m) return;
      var code = N.normCode(root.querySelector("#kmCode").value);
      if (code.length !== 5) { root.querySelector("#kmErr").textContent = "Kod 5 ta harfdan iborat."; return; }
      busy(true, "⏳ Ulanmoqda…");
      C = { id: null, conn: null, code: code, lastQ: null, myAns: null, ended: false };
      N.join(code, { name: m.name, group: m.group }, {
        onMsg: onClientMsg,
        onClose: function () { if (C && !C.ended) { C = null; home("❌ Xona yopildi yoki internet uzildi."); } }
      }).then(function (api) { C.conn = api; C.id = api.id; }).catch(function (e) { C = null; home(e.message); });
    }
    function onClientMsg(msg) {
      if (!C) return;
      if (!C.id && C.conn) C.id = C.conn.id;
      var myId = C.conn ? C.conn.id : null;
      if (msg.type === "lobby") { C.cfg = msg.cfg; renderLobby(msg, false, myId); }
      else if (msg.type === "q") clientShowQ(msg, myId);
      else if (msg.type === "reveal") clientReveal(msg, myId);
      else if (msg.type === "roundEnd") { root.innerHTML = roundEndHtml(msg, myId) + '<p class="dim" style="text-align:center">Tashkilotchi keyingi raundni boshlashini kuting…</p>'; }
      else if (msg.type === "round") { /* keyingi savol keladi */ }
      else if (msg.type === "end") { C.ended = true; clientEnd(msg, myId); }
      else if (msg.type === "kick") { C.ended = true; var c = C; C = null; try { c.conn.close(); } catch (e) {} home("Xona egasi sizni xonadan chiqardi."); }
    }
    function sendAns(i, c) {
      if (H && H.cfg.hostPlays) onAns("HOST", i, c);
      else if (C && C.conn) C.conn.send({ type: "ans", i: i, c: c });
    }

    /* ===================== UMUMIY EKRANLAR ===================== */
    var tmr = 0;
    function runTimer(dur) {
      clearInterval(tmr); var t0 = Date.now(), bar = root.querySelector("#kmT"), lbl = root.querySelector("#kmSec");
      tmr = setInterval(function () {
        var left = Math.max(0, dur - (Date.now() - t0) / 1000);
        if (bar) bar.style.width = (left / dur * 100) + "%"; if (lbl) lbl.textContent = Math.ceil(left) + " s";
        if (left <= 0) clearInterval(tmr);
      }, 100);
    }
    function qHeader(round, i, n, cfg) {
      var g = N.GAMES[cfg.game] || {};
      return '<div class="hdr"><span>' + (g.icon || "") + " " + esc(g.name || "") + (cfg.format !== "jamoa" ? " · " + round + "-raund" : "") + "</span><span>Savol " + (i + 1) + "/" + n + ' · <b id="kmSec"></b></span></div>';
    }
    function optsHtml(opts, right, picked, ro) {
      return '<div class="opts">' + opts.map(function (o, k) {
        var cls = "opt"; if (right != null) cls += k === right ? " right" : " dimmed"; else if (picked === k) cls += " pick"; else if (picked >= 0) cls += " dimmed";
        return '<button class="' + cls + '" data-k="' + k + '" style="background:' + OPT[k].c + '"' + (ro ? " disabled" : "") + "><b>" + OPT[k].s + "</b>" + esc(o) + "</button>";
      }).join("") + "</div>";
    }
    function renderLobby(msg, isHost, myId) {
      var cfg = msg.cfg, g = N.GAMES[cfg.game] || {}, pl = msg.players, link = N.joinUrl(CH ? "chempionat.html" : "jamoa.html", msg.code);
      var head = '<div class="card" style="text-align:center"><div class="dim">' + (CH ? "Turnir kodi" : "Xona kodi") + '</div><div class="code">' + esc(msg.code) + "</div>" +
        '<div class="dim">' + (g.icon || "") + " " + esc(g.name || "") + " · " + (cfg.format === "olimpiya" ? "Olimpiya tizimi" : cfg.format === "liga" ? "Liga, " + cfg.rounds + " raund" : (cfg.teams ? cfg.teams + " jamoa" : "har kim o'zi uchun")) + " · " + cfg.nq + " savol · " + cfg.dur + " s</div>" +
        (isHost ? '<div class="share" style="margin-top:10px"><input readonly value="' + esc(link) + '" id="kmLink"><button id="kmCopy">📋</button></div>' : "") + "</div>";
      var body;
      if (cfg.teams > 0) {
        body = '<div class="teams">' + TEAMS.slice(0, cfg.teams).map(function (t, ti) {
          var ms = pl.filter(function (p) { return p.team === ti; });
          return '<div class="team" style="border-color:' + t.color + '"><h4 style="color:' + t.color + '">' + t.name + " (" + ms.length + ")</h4>" + ms.map(function (p) { return plHtml(p, isHost, myId, cfg); }).join("") + "</div>";
        }).join("") + "</div>";
      } else body = '<div class="teams"><div class="team">' + pl.map(function (p) { return plHtml(p, isHost, myId, cfg); }).join("") + "</div></div>";
      root.innerHTML = head + '<div class="card"><h3>👥 O\'yinchilar: ' + pl.length + " / " + cfg.max + "</h3>" + (pl.length ? body : '<p class="dim">Hali hech kim yo\'q. Kodni ayting yoki havolani yuboring.</p>') +
        (isHost ? '<div class="actions"><button class="main" id="kmStart"' + (pl.length < 2 ? " disabled" : "") + ">▶ " + (CH ? "Turnirni boshlash" : "O'yinni boshlash") + '</button><button id="kmClose">✕ Xonani yopish</button></div>' + (pl.length < 2 ? '<p class="dim">Kamida 2 o\'yinchi kerak.</p>' : "") + (cfg.teams > 0 ? '<p class="dim">“⇄” tugmasi o\'yinchini boshqa jamoaga o\'tkazadi.</p>' : "")
          : '<p class="dim">✅ Siz xonadasiz. Xona egasi o\'yinni boshlashini kuting…</p>') + "</div>";
      if (isHost) {
        root.querySelector("#kmStart").onclick = startGame;
        root.querySelector("#kmClose").onclick = function () { H.api.broadcast({ type: "kick", why: "closed" }); setTimeout(function () { H.api.close(); H = null; window.removeEventListener("beforeunload", warnLeave); home(); }, 300); };
        root.querySelector("#kmCopy").onclick = function () { var i = root.querySelector("#kmLink"); i.select(); try { navigator.clipboard.writeText(i.value); } catch (e) { document.execCommand("copy"); } this.textContent = "✅"; };
        root.querySelectorAll("[data-kick]").forEach(function (b) { b.onclick = function () { var id = b.dataset.kick; H.api.kick(id); delete H.players[id]; H.order = H.order.filter(function (x) { return x !== id; }); syncLobby(); hostRender(); }; });
        root.querySelectorAll("[data-mv]").forEach(function (b) { b.onclick = function () { var p = H.players[b.dataset.mv]; p.team = (p.team + 1) % H.cfg.teams; syncLobby(); hostRender(); }; });
      }
    }
    function plHtml(p, isHost, myId, cfg) {
      var isMe = p.id === myId || (isHost && p.id === "HOST");
      return '<div class="pl' + (isMe ? " me" : "") + '"><span>' + esc(p.name) + (p.id === "HOST" ? " 👑" : "") + "</span><span>" +
        (isHost && cfg.teams > 0 ? '<button class="mv" data-mv="' + esc(p.id) + '">⇄</button>' : "") +
        (isHost && p.id !== "HOST" ? '<button class="x" data-kick="' + esc(p.id) + '" title="Chiqarish">✕</button>' : "") + "</span></div>";
    }
    function clientShowQ(msg, myId) {
      var mine = null;
      if (H && myId === "HOST") mine = H.players.HOST;
      var amOut = C && C.out;
      if (H && myId === "HOST" && H.players.HOST.out) amOut = true;
      C && (C.myAns = null);
      var picked = -1;
      root.innerHTML = '<div class="card">' + qHeader(msg.round, msg.i, msg.n, (C && C.cfg) || (H && H.cfg)) + '<div class="tbar"><i id="kmT"></i></div><div class="q">' + esc(msg.q) + "</div>" +
        optsHtml(msg.opts, null, -1, amOut) + '<div class="big" id="kmSt">' + (amOut ? "👀 Siz kuzatuvchisiz" : "") + "</div></div>";
      runTimer(msg.dur);
      if (amOut) return;
      var t0 = Date.now();
      root.querySelectorAll(".opt").forEach(function (b) {
        b.onclick = function () {
          if (picked >= 0 || Date.now() - t0 > msg.dur * 1000) return;
          picked = +b.dataset.k; sendAns(msg.i, picked);
          root.querySelectorAll(".opt").forEach(function (x) { x.classList.toggle("pick", x === b); x.classList.toggle("dimmed", x !== b); x.disabled = true; });
          root.querySelector("#kmSt").textContent = "✅ Javob qabul qilindi — natijani kuting";
          if (navigator.vibrate) navigator.vibrate(30);
        };
      });
    }
    function clientReveal(msg, myId) {
      clearInterval(tmr);
      var cfg = (C && C.cfg) || (H && H.cfg), my = msg.pts[myId];
      var q = root.querySelector(".q") ? root.querySelector(".q").textContent : "";
      var opts = Array.prototype.map.call(root.querySelectorAll(".opt"), function (b) { return b.textContent.slice(1); });
      var res = !my ? '<div class="big">👀 Kuzatuvchi</div>' : my.p > 0 ? '<div class="pts good">✅ +' + my.p + "</div>" : '<div class="pts no">' + (my.c === null ? "⏰ Ulgurmadingiz" : "❌ Noto'g'ri") + "</div>";
      root.innerHTML = '<div class="card"><div class="q">' + esc(q) + "</div>" + optsHtml(opts, msg.a, my ? my.c : -1, true) + res + "</div>" + teamsCard(msg.teams, cfg) + standingsCard(msg.players, myId, msg.pts);
    }
    function clientEnd(msg, myId) {
      clearInterval(tmr);
      root.innerHTML = endHtml(msg, myId);
      var mine = msg.ranking.filter(function (r) { return r.id === myId; })[0];
      if (mine) {
        var g = N.GAMES[msg.cfg.game] || {}, lbl = (CH ? "Chempionat" : "Jamoaviy") + ": " + (g.name || msg.cfg.game);
        var title = lbl + " — " + mine.place + "-o'rin / " + msg.ranking.length + " (ball " + mine.total + (mine.team >= 0 && msg.cfg.teams ? ", " + TEAMS[mine.team].name : "") + ")";
        var coins = addCoins(mine.correct, mine.answered, lbl);
        if (window.kaOyinSert && mine.answered) setTimeout(function () { kaOyinSert.done(title, mine.correct, mine.answered, { full: me.name }); }, 1500); // sertifikat + jadval
        else N.postResult({ name: me.name, group: me.group, topic: title, correct: mine.correct, total: mine.answered, date: new Date().toLocaleString("uz-UZ") });
        root.appendChild(el('<p class="dim" style="text-align:center">📨 Natijangiz o\'qituvchining Google jadvaliga yuborildi' + (coins ? " · 🪙 +" + coins + " tanga" : "") + ".</p>"));
      }
      if (H && myId === "HOST") hostEndButtons();
      else root.appendChild(el('<div class="actions" style="justify-content:center"><span class="dim" style="align-self:center">⏳ Xona egasi yana boshlasa — shu yerda qoling</span><button id="kmLeave">🚪 Chiqish</button></div>')), root.querySelector("#kmLeave").onclick = function () { var c = C; C = null; try { c.conn.close(); } catch (e) {} home(); };
    }
    function teamsCard(ts, cfg) {
      if (!ts || !ts.length) return "";
      if (ts.length === 2) {
        var a = ts[0].score, b = ts[1].score, pos = 50 - Math.max(-42, Math.min(42, (a - b) / Math.max(a + b, 1) * 60));
        return '<div class="card"><div class="tscores"><span style="color:' + TEAMS[0].color + '">' + TEAMS[0].name + ": " + a + '</span><span style="color:' + TEAMS[1].color + '">' + TEAMS[1].name + ": " + b + "</span></div>" +
          '<div class="rope" style="--t0:' + TEAMS[0].color + "33;--t1:" + TEAMS[1].color + '33"><div class="line"></div><div class="mid"></div><div class="knot" style="left:' + pos + '%">🪢</div></div><p class="dim" style="text-align:center;margin:4px 0 0">Jamoa bali = a\'zolar balining o\'rtachasi</p></div>';
      }
      var mx = Math.max.apply(null, ts.map(function (t) { return t.score; }).concat([1]));
      return '<div class="card bars">' + ts.map(function (t) { return '<div class="b"><span style="width:90px;color:' + TEAMS[t.t].color + ';font-weight:700">' + TEAMS[t.t].name + '</span><i style="width:' + (t.score / mx * 60) + "%;background:" + TEAMS[t.t].color + '"></i><b>' + t.score + "</b></div>"; }).join("") + "</div>";
    }
    function standingsCard(players, myId, pts) {
      var ps = players.slice().sort(function (a, b) { return (a.out ? 1 : 0) - (b.out ? 1 : 0) || b.total - a.total; });
      var cfg = (C && C.cfg) || (H && H.cfg) || {};
      var showRound = cfg.format === "olimpiya";
      var top = ps.slice(0, 10); var mi = ps.findIndex(function (p) { return p.id === myId; });
      if (mi >= 10) top.push(ps[mi]);
      return '<div class="card"><h3>📊 Reyting</h3><table><thead><tr><th>#</th><th>Ism</th>' + (showRound ? "<th>Raund</th>" : "") + "<th>Ball</th><th></th></tr></thead><tbody>" + top.map(function (p) {
        var d = pts && pts[p.id] ? pts[p.id].p : null;
        return '<tr class="' + (p.id === myId ? "me" : "") + (p.out ? " out" : "") + '"><td>' + (ps.indexOf(p) + 1) + "</td><td>" + teamDot(p.team) + esc(p.name) + (p.online === false ? " 📴" : "") + (p.out ? ' <span class="tag">chiqdi</span>' : "") + "</td>" + (showRound ? "<td>" + p.rs + "</td>" : "") + "<td><b>" + p.total + "</b></td><td>" + (d ? '<span style="color:#5ee6a0">+' + d + "</span>" : "") + "</td></tr>";
      }).join("") + "</tbody></table></div>";
    }
    function roundEndHtml(msg, myId) {
      var ps = msg.players.slice().filter(function (p) { return !p.out || p.out === msg.round; }).sort(function (a, b) { return (msg.out.indexOf(a.id) >= 0) - (msg.out.indexOf(b.id) >= 0) || b.rs - a.rs; });
      var amOut = msg.out.indexOf(myId) >= 0; if (amOut && C) C.out = true;
      var title = msg.out.length ? (msg.final ? "🔥 Finalga " + msg.left + " kishi chiqdi!" : "➡️ Keyingi raundga " + msg.left + " kishi o'tdi") : "📋 " + msg.round + "-raund yakunlandi" + (msg.of ? " (" + msg.round + "/" + msg.of + ")" : "");
      return '<div class="card"><h2>' + title + "</h2>" + (myId ? (amOut ? '<p class="big">😔 Siz bu raundda chiqib ketdingiz — kuzatib turing!</p>' : msg.out.length ? '<p class="big">🎉 Siz keyingi bosqichdasiz!</p>' : "") : "") +
        '<table><thead><tr><th>#</th><th>Ism</th><th>Raund bali</th><th>Jami</th><th></th></tr></thead><tbody>' + ps.map(function (p, i) {
          var o = msg.out.indexOf(p.id) >= 0;
          return '<tr class="' + (p.id === myId ? "me" : "") + (o ? " out" : "") + '"><td>' + (i + 1) + "</td><td>" + esc(p.name) + "</td><td>" + p.rs + "</td><td><b>" + p.total + "</b></td><td>" + (o ? "❌" : msg.out.length ? "✅" : "") + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    function endHtml(msg, myId) {
      var rk = msg.ranking, cfg = msg.cfg, g = N.GAMES[cfg.game] || {};
      var banner = "";
      if (cfg.teams > 0) banner = msg.win === -2 ? '<h2 style="text-align:center">🤝 Durang!</h2>' : '<h2 style="text-align:center;color:' + TEAMS[msg.win].color + '">🏆 ' + TEAMS[msg.win].name + " jamoasi g'olib!</h2>";
      else banner = '<h2 style="text-align:center">🏆 ' + (CH ? (g.name || "") + " chempioni" : "G'olib") + ": " + esc(rk[0] ? rk[0].name : "—") + "</h2>";
      var pod = [rk[1], rk[0], rk[2]], hs = [90, 130, 70], cols = ["#c0c7d4", "#f4c430", "#d98c4a"], md = ["🥈", "🥇", "🥉"];
      var podium = '<div class="podium">' + pod.map(function (r, i) { return r ? '<div class="pod"><div class="nm">' + md[i] + " " + esc(r.name) + '<br><span class="dim">' + r.total + ' ball</span></div><div class="blk" style="height:' + hs[i] + "px;background:" + cols[i] + '">' + r.place + "</div></div>" : '<div class="pod"></div>'; }).join("") + "</div>";
      var mine = rk.filter(function (r) { return r.id === myId; })[0];
      return '<div class="card">' + banner + (cfg.teams > 0 ? teamsCard(msg.teams, cfg).replace('<div class="card">', '<div>').replace('<div class="card bars">', '<div class="bars">') : "") + podium +
        (mine ? '<p class="big">Sizning o\'rningiz: ' + mine.place + " / " + rk.length + " · " + mine.total + " ball · " + mine.correct + "/" + mine.answered + " to'g'ri</p>" : "") + "</div>" +
        '<div class="card"><h3>📋 To\'liq natijalar</h3><table><thead><tr><th>O\'rin</th><th>Ism</th><th>Ball</th><th>To\'g\'ri</th></tr></thead><tbody>' + rk.map(function (r) {
          return '<tr class="' + (r.id === myId ? "me" : "") + '"><td>' + r.place + "</td><td>" + teamDot(r.team) + esc(r.name) + (r.group ? ' <span class="dim">' + esc(r.group) + "</span>" : "") + "</td><td><b>" + r.total + "</b></td><td>" + r.correct + "/" + r.answered + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }

    home();
  }

  window.KAMusobaqa = { mount: mount };
})();
