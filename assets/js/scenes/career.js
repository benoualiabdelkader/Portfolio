/* Pick what a job asks for. Lines with evidence join the CV; the rest stay off it. */
import { T, stage, ease, mesh, box, paint, slab, sheet, type, sun, calm } from "../engine.js";
import { NEEDS, JOBS } from "../logic.js";

export const PROJECT = {
  baseera: { en: "Baseera", ar: "بصيرة", c: "#8e1c46" }, career: { en: "Career Agent", ar: "وكيل التوظيف", c: "#1d5a8f" },
  echobreaker: { en: "EchoBreaker", ar: "EchoBreaker", c: "#a63f2b" }, dzbac: { en: "DzBac", ar: "DzBac", c: "#1238c8" },
  timetable: { en: "Timetable Generator", ar: "مولّد الجداول", c: "#0f7a6c" }, analytics: { en: "Analytics Platform", ar: "منصة التحليلات", c: "#5a3bb0" },
};
const MAX = 7;

export function career(host, ui) {
  const chips = ui.querySelector(".chips"), list = ui.querySelector(".proof"), sum = ui.querySelector("output");
  let picked = [...JOBS.agent], sync = () => {}, job = "agent";
  const t = (o) => (window.ar ? o.ar : o.en);

  function draw() {
    chips.replaceChildren(...NEEDS.map((n) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = t(n);
      b.setAttribute("aria-pressed", picked.includes(n.id));
      b.addEventListener("click", () => { job = null; if (picked.includes(n.id)) picked = picked.filter((x) => x !== n.id); else picked = [...picked, n.id].slice(-MAX); draw(); chips.children[NEEDS.indexOf(n)].focus(); });
      return b;
    }));
    ui.querySelectorAll("[data-job]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.job === job));
    const rows = picked.map((id) => NEEDS.find((n) => n.id === id)), good = rows.filter((n) => n.from);
    sum.textContent = rows.length
      ? tr(`${good.length} of ${rows.length} requirements have evidence`, `${good.length} من ${rows.length} متطلبات لها دليل`)
      : tr("Pick a requirement to start.", "اختر متطلبًا للبدء.");
    list.replaceChildren(...rows.map((n) => {
      const li = document.createElement("li"), b = document.createElement("b"), p = document.createElement("span");
      b.textContent = t(n); li.append(b, p);
      if (n.from) { p.textContent = (window.ar ? n.pa : n.pe) + ". "; const a = document.createElement("a"); a.href = "#" + n.from; a.textContent = t(PROJECT[n.from]); p.append(a); }
      else { li.className = "gap"; p.textContent = tr("No evidence, so it stays off the CV.", "لا دليل، إذن لا يدخل السيرة."); }
      return li;
    }));
    sync();
  }
  ui.querySelectorAll("[data-job]").forEach((b) => b.addEventListener("click", () => { job = b.dataset.job; picked = [...JOBS[job]]; draw(); }));
  addEventListener("lang", draw);

  stage(host, {
    fov: 28, limit: 0.8,
    build(s) {
      const { scene, camera, root } = s;
      sun(scene, { x: -4, y: 8, z: 9, sky: "#fffdf0", ground: "#ffe9a8", fill: 1.7, power: 1.8, reach: 7 });
      const desk = new T.Group(); root.add(desk); desk.rotation.set(-0.32, -0.3, 0.06);
      [["#f7f3e6", -0.16, -0.22, 0.07], ["#fbf9f1", 0.1, -0.11, -0.04]].forEach(([c, x, z, r]) => { const p = mesh(slab(4.5, 5.9, 0.1, 0.05, 0.01).plate, c, x, -0.05, z, desk); p.rotation.z = r; });
      mesh(slab(4.5, 5.9, 0.1, 0.06, 0.012).plate, "#ffffff", 0, 0, 0, desk);
      const head = sheet(900, 210, (g) => { g.fillStyle = "#0c2338"; g.direction = window.ar ? "rtl" : "ltr"; g.textAlign = "start"; const x = window.ar ? 890 : 10; type(g, 74, 800); g.fillText(tr("Abdelkader Benouali", "عبد القادر بنعوالي"), x, 84); type(g, 38, 500); g.fillStyle = "#44586a"; g.fillText(tr("AI agent developer", "مطوّر وكلاء ذكاء اصطناعي"), x, 150); });
      const title = mesh(new T.PlaneGeometry(3.86, 0.9), new T.MeshBasicMaterial({ map: head.map, transparent: true }), 0, 2.32, 0.06, desk); title.castShadow = false;
      const plate = slab(3.86, 0.52, 0.07, 0.1, 0.012), lines = new Map();
      const HOLE = paint("#e3b000"); mesh(slab(3.5, 0.02, 0.01, 0.02, 0).plate, "#0c2338", 0, 1.86, 0.05, desk);

      const line = (n) => {
        const g = new T.Group(), p = n.from && PROJECT[n.from];
        const label = sheet(900, 122, (c) => {
          c.direction = window.ar ? "rtl" : "ltr"; c.fillStyle = p ? "#fff" : "#6b5200"; type(c, 46, 700);
          c.textAlign = "start"; c.fillText(t(n), window.ar ? 872 : 28, 78);
          c.textAlign = "end"; type(c, 33, 500); c.fillText(p ? t(p) : tr("no evidence", "لا دليل"), window.ar ? 28 : 872, 76);
        });
        mesh(plate.plate, p ? p.c : HOLE, 0, 0, 0, g);
        mesh(new T.PlaneGeometry(3.86, 0.52), new T.MeshBasicMaterial({ map: label.map, transparent: true }), 0, 0, 0.068, g).castShadow = false;
        g.userData = { label, goal: new T.Vector3(), tilt: 0, n }; g.position.set(7, 3, 4); g.rotation.z = 1; desk.add(g);
        return g;
      };
      sync = () => {
        for (const [id, g] of lines) if (!picked.includes(id)) { g.userData.out = true; lines.delete(id); gone.push(g); }
        let y = 1.42, off = 0;
        for (const id of picked) {
          const n = NEEDS.find((x) => x.id === id); if (!lines.has(id)) lines.set(id, line(n));
          const u = lines.get(id).userData;
          if (n.from) { u.goal.set(0, y, 0.12); u.tilt = 0; y -= 0.63; } else { u.goal.set(1.35 - off * 0.3, -3.35 - off * 0.55, 0.9); u.tilt = -0.13 + off * 0.2; off++; }
        }
        s.wake();
      };
      const gone = [];
      const relabel = () => { head.redraw(); lines.forEach((g) => g.userData.label.redraw()); s.wake(); };
      addEventListener("lang", relabel); document.fonts?.load("700 40px Alexandria").then(relabel);
      sync();
      return {
        resize(w, h) { const need = Math.max(8.1, 6.9 / (w / h)); camera.position.set(0, -0.25, need / 2 / Math.tan(T.MathUtils.degToRad(14))); camera.lookAt(0, -0.35, 0); },
        update(dt, time) {
          desk.position.y = Math.sin(time * 0.8) * 0.05;
          desk.rotation.y = ease(desk.rotation.y, -0.3 + s.pointer.x * 0.22, dt, 3);
          for (const g of lines.values()) { const u = g.userData, k = calm ? 1 : 1 - Math.exp(-dt * 5); g.position.lerp(u.goal, k); g.rotation.z += (u.tilt - g.rotation.z) * k; }
          for (let i = gone.length - 1; i >= 0; i--) { const g = gone[i]; g.position.x += dt * 14; g.rotation.z -= dt * 2; if (g.position.x > 9 || calm) { desk.remove(g); g.userData.label.map.dispose(); gone.splice(i, 1); } }
        },
      };
    },
  });
  draw();
}
