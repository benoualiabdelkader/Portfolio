/* A dashboard about this visit. The numbers never leave the tab. */
import { T, stage, ease, box, mesh, paint, sheet, type, sun, calm } from "../engine.js";
import { PROJECT } from "./career.js";

const IDS = Object.keys(PROJECT), BAR = { baseera: "#ff5f8f", career: "#4aa3ff", echobreaker: "#ff8a4c", dzbac: "#7f9cff", timetable: "#39d0b4", analytics: "#ffce2e" };

export function analytics(host, ui) {
  const list = ui.querySelector("dl"), say = ui.querySelector("output"), time = Object.fromEntries(IDS.map((i) => [i, 0]));
  let labels = () => {}, wake = () => {}, max = 1;
  const name = (i) => (window.ar ? PROJECT[i].ar : PROJECT[i].en);
  const span = (n) => (n < 60 ? tr(`${n} s`, `${n} ث`) : tr(`${Math.floor(n / 60)} min ${n % 60} s`, `${Math.floor(n / 60)} د ${n % 60} ث`));

  const rows = Object.fromEntries(IDS.map((i) => { const d = document.createElement("div"), a = document.createElement("dt"), b = document.createElement("dd"); a.style.setProperty("--c", BAR[i]); d.append(a, b); list.append(d); return [i, { a, b }]; }));
  function draw() {
    IDS.forEach((i) => { rows[i].a.textContent = name(i); rows[i].b.textContent = span(Math.round(time[i])); });
    const order = [...IDS].sort((a, b) => time[b] - time[a]), top = order[0], none = IDS.filter((i) => time[i] < 1);
    max = Math.max(1, time[top]); wake();
    say.textContent = time[top] < 1 ? tr("Scroll through the projects and come back.", "تصفّح المشاريع ثم عُد.")
      : tr(`${name(top)} held your attention longest.`, `${name(top)} شدّ انتباهك أكثر.`) + (none.length ? tr(` You have not looked at ${name(none[0])} yet.`, ` لم تشاهد ${name(none[0])} بعد.`) : "");
  }
  let before = performance.now();
  setInterval(() => {
    const now = performance.now(), dt = Math.min(1, (now - before) / 1000); before = now;
    if (document.hidden) return;
    const mid = innerHeight / 2, at = IDS.find((i) => { const r = document.getElementById(i).getBoundingClientRect(); return r.top < mid && r.bottom > mid; });
    if (at) { time[at] += dt; draw(); }
  }, 500);
  ui.querySelector(".reset").addEventListener("click", () => { IDS.forEach((i) => { time[i] = 0; }); draw(); });
  addEventListener("lang", () => { draw(); labels(); });

  stage(host, {
    fov: 28, limit: 0.8,
    build(s) {
      const { scene, camera, root } = s; wake = () => calm && s.wake();
      sun(scene, { x: 6, y: 9, z: 7, sky: "#e4dcff", ground: "#2b1c70", fill: 1.7, power: 2.4, reach: 6 });
      const base = new T.Group(); root.add(base); base.position.y = -1.9;
      box(7.4, 0.24, 3.1, "#2c2068", 0, -0.12, 0.35, base);
      for (let i = 1; i < 5; i++) box(7.2, 0.015, 0.025, paint("#6a58c4"), 0, i * 0.92, -0.72, base).castShadow = false;
      const items = IDS.map((id, i) => {
        const x = -2.95 + i * 1.18, m = mesh(new T.BoxGeometry(0.82, 1, 0.82).translate(0, 0.5, 0), BAR[id], x, 0, 0, base);
        const sh = sheet(300, 110, (g, w) => { g.fillStyle = "#fff"; g.textAlign = "center"; g.direction = window.ar ? "rtl" : "ltr"; let z = 42; type(g, z, 700); const word = name(id).split(" ")[window.ar && id !== "baseera" && name(id).includes(" ") ? name(id).split(" ").length - 1 : 0]; while (g.measureText(word).width > w - 8 && z > 20) type(g, --z, 700); g.fillText(word, w / 2, 66); });
        mesh(new T.PlaneGeometry(1.14, 0.42).rotateX(-Math.PI / 2 + 0.35), new T.MeshBasicMaterial({ map: sh.map, transparent: true }), x, 0.1, 1.28, base).castShadow = false;
        return { m, sh, h: 0.06 };
      });
      labels = () => { items.forEach((i) => i.sh.redraw()); s.wake(); };
      document.fonts?.load("700 40px Alexandria").then(labels);
      return {
        resize(w, h) { const need = Math.max(6.2, 8.4 / (w / h)), d = need / 2 / Math.tan(T.MathUtils.degToRad(14)); camera.position.set(0, d * 0.3, d * 0.95); camera.lookAt(0, -0.1, 0); },
        update(dt, t) {
          base.rotation.y = ease(base.rotation.y, -0.28 + s.pointer.x * 0.2, dt, 3);
          items.forEach((it, i) => { const goal = 0.06 + (time[IDS[i]] / max) * 3.7; it.h = calm ? goal : ease(it.h, goal, dt, 3); it.m.scale.y = it.h * (1 + Math.sin(t * 2 + i) * 0.006); });
        },
      };
    },
  });
  draw();
}
