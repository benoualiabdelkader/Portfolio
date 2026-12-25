/* The six project objects, small enough to stand on an island. */
import { T, box, mesh, paint, slab } from "./engine.js";

export function phone(face = "#8e1c46") {
  const g = new T.Group(), { plate } = slab(1, 2, 0.16, 0.1);
  mesh(plate, paint("#0c1626", { roughness: 0.35 }), 0, 1.15, 0, g);
  mesh(slab(0.92, 1.9, 0.12, 0.1).face, new T.MeshBasicMaterial({ color: "#fff8f6" }), 0, 1.15, 0.085, g).castShadow = false;
  mesh(slab(0.72, 0.62, 0.08, 0.1).face, new T.MeshBasicMaterial({ color: face }), 0, 1.55, 0.09, g).castShadow = false;
  mesh(new T.TorusGeometry(0.13, 0.035, 8, 20), new T.MeshBasicMaterial({ color: "#fff" }), 0, 1.55, 0.1, g).castShadow = false;
  [0.95, 0.75, 0.55].forEach((y, i) => { mesh(slab(i === 2 ? 0.42 : 0.72, 0.1, 0.04, 0.1).face, new T.MeshBasicMaterial({ color: "#e7c9d3" }), i === 2 ? -0.15 : 0, y, 0.09, g).castShadow = false; });
  g.rotation.y = 0.25;
  return g;
}
export function papers() {
  const g = new T.Group();
  ["#dfe6ec", "#ffffff", "#ffffff"].forEach((c, i) => { const p = box(1.35, 1.8, 0.05, c, i * 0.14 - 0.1, 1.05 + i * 0.05, i * 0.13, g); p.rotation.z = (i - 1) * -0.1; });
  const top = new T.Group(); top.position.set(0.18, 1.15, 0.31); top.rotation.z = -0.1; g.add(top);
  box(0.75, 0.16, 0.03, "#0c2338", -0.18, 0.62, 0, top);
  ["#1d5a8f", "#a63f2b", "#2f7d4f", "#1d5a8f"].forEach((c, i) => box([1.05, 0.9, 1.05, 0.7][i], 0.11, 0.03, c, [0, -0.07, 0, -0.17][i], 0.3 - i * 0.26, 0, top));
  return g;
}
export const TOPIC_COLORS = ["#1d5a8f", "#2f7d4f", "#a63f2b", "#ffce2e", "#e9a4b4", "#0c2338"];
export function tileBall(n = 60, r = 0.95, size = 0.3) {
  const m = new T.InstancedMesh(slab(size, size, size * 0.2, 0.05, 0.012).plate, new T.MeshStandardMaterial({ roughness: 0.6 }), n), o = new T.Object3D(), c = new T.Color();
  for (let i = 0; i < n; i++) {
    const y = 1 - ((i + 0.5) / n) * 2, a = i * 2.399963, q = Math.sqrt(1 - y * y);
    o.position.set(Math.cos(a) * q * r, y * r, Math.sin(a) * q * r); o.lookAt(o.position.clone().multiplyScalar(2)); o.updateMatrix();
    m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(TOPIC_COLORS[(i * 5 + (i >> 2)) % 6]));
  }
  m.castShadow = true;
  const g = new T.Group(); m.position.y = r + 0.35; g.add(m); g.userData.spin = m;
  return g;
}
export function books() {
  const g = new T.Group(), set = [["#1238c8", 1.7, 0.3], ["#ffce2e", 1.5, 0.24], ["#ffffff", 1.62, 0.34], ["#a63f2b", 1.4, 0.22], ["#1d5a8f", 1.55, 0.28], ["#e9a4b4", 1.3, 0.24]];
  let y = 0.05;
  set.forEach(([c, w, h], i) => { const b = new T.Group(); b.position.set(0, y + h / 2, 0); b.rotation.y = [0.1, -0.16, 0.24, -0.05, 0.3, -0.1][i]; box(w, h, 1.1, c, 0, 0, 0, b); box(w - 0.12, h - 0.09, 1.08, "#fffdf6", 0.09, 0, 0.03, b); g.add(b); y += h; });
  return g;
}
export function planner() {
  const g = new T.Group(), b = new T.Group(); b.position.y = 1.1; b.rotation.x = -0.2; g.add(b);
  box(2.15, 1.7, 0.12, "#ffffff", 0, 0, 0, b);
  const c = ["#1d5a8f", "#a63f2b", "#2f7d4f", "#ffce2e", "#6a4bc4", "#0f8a8a"];
  for (let x = 0; x < 5; x++) for (let y = 0; y < 4; y++) if ((x * 7 + y * 3) % 9) box(0.34, 0.31, 0.14, c[(x * 2 + y * 5) % 6], -0.8 + x * 0.4, 0.57 - y * 0.38, 0.1, b);
  return g;
}
export function bars() {
  const g = new T.Group(), c = ["#6a4bc4", "#e9a4b4", "#ffce2e", "#a63f2b"], h = [0.8, 1.3, 1.05, 2];
  g.userData.bars = h.map((v, i) => { const m = mesh(new T.BoxGeometry(0.4, 1, 0.5).translate(0, 0.5, 0), c[i], -0.8 + i * 0.52, 0.05, 0, g); m.scale.y = v; return m; });
  return g;
}
export function lighthouse() {
  const g = new T.Group();
  ["#ffffff", "#a63f2b", "#ffffff", "#a63f2b", "#ffffff"].forEach((c, i) => mesh(new T.CylinderGeometry(0.62 - i * 0.07, 0.69 - i * 0.07, 0.85, 14), c, 0, 0.42 + i * 0.85, 0, g));
  mesh(new T.CylinderGeometry(0.55, 0.45, 0.14, 14), "#0c2338", 0, 4.3, 0, g);
  mesh(new T.CylinderGeometry(0.26, 0.26, 0.5, 10), new T.MeshBasicMaterial({ color: "#ffe27a" }), 0, 4.6, 0, g).castShadow = false;
  mesh(new T.ConeGeometry(0.42, 0.4, 14), "#a63f2b", 0, 5.05, 0, g);
  return g;
}
export function boat() {
  const g = new T.Group(), outline = new T.Shape();
  outline.moveTo(0, 1.55); outline.quadraticCurveTo(0.62, 0.75, 0.52, -0.55); outline.lineTo(0.4, -1.05); outline.lineTo(-0.4, -1.05); outline.lineTo(-0.52, -0.55); outline.quadraticCurveTo(-0.62, 0.75, 0, 1.55);
  const hull = (depth, k) => {
    const geo = new T.ExtrudeGeometry(outline, { depth, bevelEnabled: false, curveSegments: 10 }), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const f = k + (1 - k) * (p.getZ(i) / depth); p.setX(i, p.getX(i) * f); p.setY(i, p.getY(i) * (0.55 + 0.45 * f)); }
    geo.rotateX(Math.PI / 2); geo.scale(1, -1, 1);
    const n = geo.index; if (!n) { const a = p.array; for (let i = 0; i < a.length; i += 9) for (let k2 = 0; k2 < 3; k2++) { const t = a[i + 3 + k2]; a[i + 3 + k2] = a[i + 6 + k2]; a[i + 6 + k2] = t; } }
    geo.computeVertexNormals();
    return geo;
  };
  mesh(hull(0.5, 0.62), paint("#1d5a8f", { side: T.DoubleSide }), 0, -0.16, 0, g);
  const rim = mesh(hull(0.16, 0.97), paint("#ffffff", { side: T.DoubleSide }), 0, 0.32, 0, g); rim.scale.set(1.05, 1, 1.05);
  box(0.62, 0.5, 0.62, "#ffffff", 0, 0.68, -0.4, g); box(0.76, 0.09, 0.78, "#a63f2b", 0, 0.97, -0.4, g);
  box(0.64, 0.17, 0.4, "#0c2338", 0, 0.76, -0.36, g);
  mesh(new T.CylinderGeometry(0.035, 0.045, 2.3, 6), "#7a4a24", 0, 1.5, 0.28, g);
  const sail = new T.Shape(); sail.moveTo(0, 0); sail.quadraticCurveTo(0.5, 0.75, 0.02, 1.75); sail.lineTo(0, 0);
  const s = mesh(new T.ExtrudeGeometry((() => { const q = new T.Shape(); q.moveTo(0.05, 0); q.lineTo(1.15, 0.12); q.quadraticCurveTo(0.5, 0.9, 0.05, 1.75); q.lineTo(0.05, 0); return q; })(), { depth: 0.03, bevelEnabled: false }), paint("#ffce2e", { side: T.DoubleSide }), 0, 0.85, 0.28, g);
  s.rotation.y = Math.PI / 2 - 0.35;
  g.userData.sail = s;
  return g;
}
