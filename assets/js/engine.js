/* One WebGL renderer feeds every 3D stage on the page. Each stage owns a
   plain 2D canvas; only stages on screen are drawn, then copied across.
   That keeps one GPU context alive however many scenes there are. */
import * as T from "./vendor/three.js";
export { T };

export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const small = matchMedia("(max-width: 720px)");
const stages = new Set();
let renderer = null, dead = false, quality = Math.min(devicePixelRatio || 1, 2);
let last = 0, slow = 0, seen = 0, looping = false;

function gpu() {
  if (renderer || dead) return renderer;
  try {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.setScissorTest(true);
  } catch {
    dead = true;
    document.documentElement.classList.add("no-3d");
  }
  return renderer;
}

/* host: the element to fill. build(ctx) returns { update, tap, hover, resize }. */
export function stage(host, { fov = 30, build, drag = true, limit = Infinity, label }) {
  const canvas = document.createElement("canvas"), pen = canvas.getContext("2d");
  if (label) { canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", label); }
  host.prepend(canvas);
  const s = {
    host, canvas, pen, w: 0, h: 0, on: false, api: null, dirty: true, t: 0,
    scene: new T.Scene(), camera: new T.PerspectiveCamera(fov, 1, 0.1, 400), root: new T.Group(),
    pointer: new T.Vector2(0, 0), spin: 0, yaw: 0, held: false,
  };
  s.scene.add(s.root);
  s.wake = () => { s.dirty = true; start(); };

  const ray = new T.Raycaster(), at = new T.Vector2();
  s.cast = (e) => {
    const r = canvas.getBoundingClientRect();
    at.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(at, s.camera);
    return ray;
  };

  let down = null;
  canvas.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY, last: e.clientX, moved: false }; s.held = true; });
  addEventListener("pointermove", (e) => {
    if (!s.on) return;
    const r = canvas.getBoundingClientRect();
    s.pointer.set(T.MathUtils.clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1), T.MathUtils.clamp(1 - ((e.clientY - r.top) / r.height) * 2, -1, 1));
    if (down) {
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 7) down.moved = true;
      if (drag && down.moved) { s.spin = (e.clientX - down.last) * 0.0075; s.yaw += s.spin; }
      down.last = e.clientX;
    } else if (e.target === canvas && s.api?.hover) canvas.style.cursor = s.api.hover(s.cast(e)) ? "pointer" : drag ? "grab" : "default";
    if (calm) s.wake();
  }, { passive: true });
  addEventListener("pointerup", (e) => {
    if (down && !down.moved && e.target === canvas) s.api?.tap?.(s.cast(e), e);
    down = null; s.held = false; s.wake();
  });
  addEventListener("pointercancel", () => { down = null; s.held = false; });

  s.turn = (dt) => {                       // inertial drag, shared by every stage
    if (!drag) return;
    if (!s.held) { s.yaw += s.spin; s.spin *= Math.exp(-dt * 3.2); }
    if (limit < Infinity) {
      s.yaw = T.MathUtils.clamp(s.yaw, -limit, limit);
      if (!s.held) s.yaw *= Math.exp(-dt * 0.8);
    }
    s.root.rotation.y = s.yaw;
  };

  const fit = () => {
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    s.cssW = r.width; s.cssH = r.height;
    s.w = canvas.width = Math.round(r.width * quality);
    s.h = canvas.height = Math.round(r.height * quality);
    s.camera.aspect = r.width / r.height;
    s.api?.resize?.(r.width, r.height);
    s.camera.updateProjectionMatrix();
    s.wake();
  };
  s.fit = fit;
  s.sizes = new ResizeObserver(fit);
  s.view = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !s.api && gpu()) {
      s.api = build(s) || {};
      fit();
    }
    s.on = e.isIntersecting;
    if (s.on) s.wake();
  }, { rootMargin: "160px" });
  s.sizes.observe(host);
  s.view.observe(host);
  stages.add(s);
  return s;
}

function start() { if (!looping) { looping = true; last = performance.now(); requestAnimationFrame(frame); } }

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000), live = [...stages].filter((s) => s.on && s.api && s.w);
  watch(now - last);
  last = now;
  const need = live.filter((s) => !calm || s.dirty);
  if (need.length) {
    const W = Math.max(...need.map((s) => s.w)), H = Math.max(...need.map((s) => s.h)), size = renderer.getSize(new T.Vector2());
    if (size.x < W || size.y < H) renderer.setSize(Math.max(size.x, W), Math.max(size.y, H), false);
    const full = renderer.domElement.height;
    for (const s of need) {
      s.t += dt; s.dirty = false;
      s.turn(dt);
      s.api.update?.(calm ? 1 : dt, s.t);
      renderer.setViewport(0, 0, s.w, s.h);
      renderer.setScissor(0, 0, s.w, s.h);
      renderer.render(s.scene, s.camera);
      s.pen.clearRect(0, 0, s.w, s.h);
      s.pen.drawImage(renderer.domElement, 0, full - s.h, s.w, s.h, 0, 0, s.w, s.h);
    }
  }
  if (live.length && !calm && !document.hidden) requestAnimationFrame(frame);
  else looping = false;
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) start(); });

/* If frames keep arriving late, draw fewer pixels instead of stuttering. */
function watch(ms) {
  if (ms > 200) return;
  seen++; if (ms > 26) slow++;
  if (seen < 90) return;
  if (slow > 40 && quality > 0.8) { quality = Math.max(0.8, quality * 0.78); stages.forEach((s) => s.w && s.fit()); }
  seen = slow = 0;
}

/* ---------- Small shared kit ---------- */
export const ease = (now, goal, dt, k = 6) => now + (goal - now) * (1 - Math.exp(-dt * k));
const mats = new Map();
export function paint(color, extra) {
  const key = color + JSON.stringify(extra || "");
  if (!mats.has(key)) mats.set(key, new T.MeshStandardMaterial({ color, roughness: 0.75, flatShading: true, ...extra }));
  return mats.get(key);
}
export function mesh(geo, mat, x = 0, y = 0, z = 0, parent) {
  const m = new T.Mesh(geo, typeof mat === "string" ? paint(mat) : mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent?.add(m);
  return m;
}
export const box = (w, h, d, mat, x, y, z, parent) => mesh(new T.BoxGeometry(w, h, d), mat, x, y, z, parent);

export function slab(w, h, r, depth, bevel = 0.03) {          // rounded plate, centred
  const s = new T.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(0, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const plate = new T.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 8 });
  plate.translate(0, 0, -depth / 2);
  const face = new T.ShapeGeometry(s, 8), p = face.attributes.position, uv = face.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x) / w, (p.getY(i) - y) / h);
  return { plate, face };
}

/* A canvas that is also a texture. draw(g, w, h) may be called again any time. */
export function sheet(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"), map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  const redraw = (d = draw) => { g.clearRect(0, 0, w, h); g.save(); d(g, w, h); g.restore(); map.needsUpdate = true; };
  redraw();
  return { map, redraw, canvas: c };
}
export const type = (g, size, weight = 700) => { g.font = `${weight} ${size}px Alexandria, "Segoe UI", sans-serif`; };
export function wrap(g, text, x, y, width, line, max = 9) {
  const words = text.split(/\s+/); let row = "", n = 0;
  for (const word of words) {
    const next = row ? row + " " + word : word;
    if (g.measureText(next).width > width && row) {
      if (++n === max) { g.fillText(row + "…", x, y); return y; }
      g.fillText(row, x, y); y += line; row = word;
    } else row = next;
  }
  g.fillText(row, x, y);
  return y;
}
export function sun(scene, { x = 6, y = 11, z = 8, power = 2.6, sky = "#ffffff", ground = "#8fb0cc", fill = 1.7, reach = 8, shadow = true } = {}) {
  scene.add(new T.HemisphereLight(sky, ground, fill));
  const l = new T.DirectionalLight("#fff3d6", power);
  l.position.set(x, y, z);
  if (shadow) {
    l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.normalBias = 0.04;
    Object.assign(l.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 60 });
  }
  scene.add(l);
  return l;
}
