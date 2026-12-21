/* Toshkent tuman 1-son texnikumi e-bazasi — jihoz pasportidagi jonli 3D model (GLB + Blender animatsiyasi).
   Modellar: assets/3d/m/*.glb, ro'yxat: assets/3d/modellar.json. three.js r160 (MIT) sayt ichidan yuklanadi. */
import * as THREE from "../three.module.min.js";
import { GLTFLoader } from "./GLTFLoader.js";
import { OrbitControls } from "./OrbitControls.js";
import { RoomEnvironment } from "./RoomEnvironment.js";

const BASE = new URL(".", import.meta.url).href;
let eski = null;

export function korsat(el, info) {
  if (eski) { eski(); eski = null; }
  el.innerHTML = '<div class="g3-st"><canvas></canvas><div class="g3-yuk">3D model yuklanmoqda…</div><div class="g3-nom" hidden></div>' +
    '<div class="g3-bar">' + (info.anim ? '<button type="button" data-a="play" aria-pressed="true">⏸ To‘xtatish</button><button type="button" data-a="tez">1×</button>' : "") +
    '<button type="button" data-a="ayl" aria-pressed="true">⟳ Aylanish</button><button type="button" data-a="qism" aria-pressed="false">🔎 Qismlar</button><button type="button" data-a="tik">⤢ To‘liq ekran</button></div></div>' +
    '<p class="small muted g3-m">' + (info.anim ? "Blender’da jonlantirilgan model: sichqoncha/barmoq bilan aylantiring, g‘ildirak bilan yaqinlashtiring. " : "Sichqoncha/barmoq bilan aylantiring, g‘ildirak bilan yaqinlashtiring. ") +
    (info.oxshash ? "<b>O‘xshash model</b> — " + esc(info.oxshash) + ". " : "") + manba(info) + "</p>";
  const st = el.querySelector(".g3-st"), cv = st.querySelector("canvas"), yuk = st.querySelector(".g3-yuk"), nomEl = st.querySelector(".g3-nom");
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(2, devicePixelRatio)); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const S = new THREE.Scene(); const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(R), 0.04).texture;
  const C = new THREE.PerspectiveCamera(35, 1, 0.005, 200);
  const O = new OrbitControls(C, cv); O.enableDamping = true; O.autoRotate = true; O.autoRotateSpeed = 1.2;
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); S.add(sun);
  const yer = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.ShadowMaterial({ opacity: 0.22 })); yer.rotation.x = -Math.PI / 2; yer.receiveShadow = true; S.add(yer);
  let mixer = null, actions = [], tez = 1, ishla = true, qismRejim = false, model = null, tirik = true;
  const soat = new THREE.Clock();
  function olcham() { const w = st.clientWidth, h = st.clientHeight; R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix(); }
  const ro = new ResizeObserver(olcham); ro.observe(st); olcham();
  new GLTFLoader().load(BASE + "m/" + info.f, (g) => {
    if (!tirik) return;
    model = g.scene; S.add(model);
    model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material && o.material.transparent) { o.material.depthWrite = false; o.renderOrder = 2; o.castShadow = false; } } });
    const box = new THREE.Box3().setFromObject(model), sz = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const r = Math.max(sz.x, sz.y, sz.z) || 1;
    model.position.sub(new THREE.Vector3(c.x, box.min.y, c.z));
    yer.scale.setScalar(r * 1.2); sun.position.set(r * 1.5, r * 3, r * 2); sun.shadow.camera.left = sun.shadow.camera.bottom = -r * 1.5; sun.shadow.camera.right = sun.shadow.camera.top = r * 1.5; sun.shadow.camera.far = r * 8; sun.shadow.camera.updateProjectionMatrix();
    O.target.set(0, sz.y * 0.45, 0); C.position.set(r * 1.25, sz.y * 0.75 + r * 0.45, r * 1.55); C.near = r / 200; C.far = r * 40; C.updateProjectionMatrix(); O.update();
    if (g.animations && g.animations.length) {
      mixer = new THREE.AnimationMixer(model);
      actions = g.animations.map((a) => { const x = mixer.clipAction(a); x.setLoop(THREE.LoopRepeat); x.play(); return x; });
    }
    yuk.remove();
  }, undefined, () => { yuk.textContent = "Model yuklanmadi. Internetni tekshiring."; });
  const ray = new THREE.Raycaster(), p = new THREE.Vector2(); let bos = null;
  cv.addEventListener("pointerdown", (e) => { bos = [e.clientX, e.clientY]; });
  cv.addEventListener("pointerup", (e) => {
    if (!qismRejim || !model || !bos || Math.hypot(e.clientX - bos[0], e.clientY - bos[1]) > 5) return;
    const b = cv.getBoundingClientRect(); p.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(p, C); const h = ray.intersectObject(model, true).find((x) => x.object.visible);
    if (!h) { nomEl.hidden = true; return; }
    let o = h.object; while (o && (!o.name || /^(mesh|Mesh|Object|Cube|Cylinder|Plane)/.test(o.name)) && o.parent && o.parent !== model) o = o.parent;
    nomEl.textContent = qismNomi(o.name || h.object.name); nomEl.hidden = false;
  });
  st.querySelector(".g3-bar").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const a = b.dataset.a;
    if (a === "play") { ishla = !ishla; b.textContent = ishla ? "⏸ To‘xtatish" : "▶ Harakat"; b.setAttribute("aria-pressed", ishla); }
    if (a === "tez") { tez = tez === 1 ? 0.35 : tez === 0.35 ? 2 : 1; b.textContent = (tez === 0.35 ? "0.35" : tez) + "×"; }
    if (a === "ayl") { O.autoRotate = !O.autoRotate; b.setAttribute("aria-pressed", O.autoRotate); }
    if (a === "qism") { qismRejim = !qismRejim; b.setAttribute("aria-pressed", qismRejim); nomEl.hidden = !qismRejim; nomEl.textContent = "Qismni bosing — nomi chiqadi"; if (qismRejim) O.autoRotate = false; }
    if (a === "tik") { if (document.fullscreenElement) document.exitFullscreen(); else if (st.requestFullscreen) st.requestFullscreen(); }
  });
  function loop() { if (!tirik) return; requestAnimationFrame(loop); const dt = soat.getDelta(); if (mixer && ishla) mixer.update(dt * tez); O.update(); R.render(S, C); }
  loop();
  eski = () => { tirik = false; ro.disconnect(); O.dispose(); R.dispose(); pm.dispose(); };
  return eski;
}
export function tozala() { if (eski) { eski(); eski = null; } }
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
function manba(i) {
  if (i.manba === "polyhaven") return 'Model: <a href="' + esc(i.url) + '" target="_blank" rel="noopener">' + esc(i.asl) + "</a> — Poly Haven" + (i.muallif ? " (" + esc(i.muallif) + ")" : "") + ", CC0 litsenziya; animatsiya — Blender.";
  return "Model va animatsiya: Toshkent tuman 1-son texnikumi e-bazasi, Blender’da yaratilgan (o‘quv sxemasi — qismlar soddalashtirilgan, harakat haqiqiy kinematika bo‘yicha).";
}
function qismNomi(n) { return String(n).replace(/[._]\d+$/, "").replace(/_/g, " ").replace(/\s+\d+$/, (m) => m); }
