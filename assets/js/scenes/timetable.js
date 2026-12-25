/* A real little solver: block a slot, 200 runs compete, the best one lands. */
import { T, stage, ease, box, mesh, paint, sheet, type, sun, calm } from "../engine.js";
import { SUBJECTS, DAYS, SLOTS, LESSONS, GYM, solveTimetable } from "../logic.js";

const DAY = [["Sun", "الأحد"], ["Mon", "الإثنين"], ["Tue", "الثلاثاء"], ["Wed", "الأربعاء"], ["Thu", "الخميس"]];
const HOURS = ["8:00", "9:00", "10:00", "11:00", "13:30", "14:30"];

export function timetable(host, ui) {
  const say = ui.querySelector("output"), relaxBtn = ui.querySelector(".relax"), table = ui.querySelector("table");
  const blocked = new Set([12]); let anywhere = false, state, place = () => {};
  const i18 = (o) => (window.ar ? o.ar : o.en);

  function solve() { state = solveTimetable(blocked, anywhere); draw(); place(); }
  function draw() {
    relaxBtn.hidden = !state.why;
    if (state.grid) say.textContent = tr(`${state.solved} of ${state.runs} runs worked. Soft-conflict score: best ${state.best}, worst ${state.worst}.`, `نجحت ${state.solved} من ${state.runs} محاولة. درجة التعارضات الخفيفة: أفضلها ${state.best} وأسوأها ${state.worst}.`);
    else if (state.why === "space") say.textContent = tr(`Bottleneck: ${LESSONS} lessons, but only ${state.open} open slots.`, `عنق زجاجة: ${LESSONS} حصة، و${state.open} خانة متاحة فقط.`);
    else if (state.why === "sport") say.textContent = tr("Bottleneck: Sport needs two gym slots, Monday or Wednesday after 13:30.", "عنق زجاجة: الرياضة تحتاج خانتين في القاعة، الإثنين أو الأربعاء بعد 13:30.");
    else say.textContent = tr("Bottleneck: no run could place every lesson.", "عنق زجاجة: لم تنجح أي محاولة في وضع كل الحصص.");
    /* The same grid as a real table, for keyboards and screen readers */
    table.replaceChildren(...HOURS.map((h, s) => {
      const r = document.createElement("tr"), th = document.createElement("th"); th.textContent = h; r.append(th);
      DAY.forEach((d, x) => { const c = x * SLOTS + s, td = document.createElement("td"), b = document.createElement("button"); b.type = "button"; const v = blocked.has(c) ? tr("blocked", "محجوزة") : state.grid && state.grid[c] >= 0 ? i18(SUBJECTS[state.grid[c]]) : tr("free", "فارغة"); b.textContent = `${d[window.ar ? 1 : 0]} ${h}: ${v}`; b.addEventListener("click", () => toggle(c)); td.append(b); r.append(td); });
      return r;
    }));
  }
  function toggle(c) { if (!blocked.delete(c)) blocked.add(c); solve(); }
  ui.querySelector(".again").addEventListener("click", solve);
  relaxBtn.addEventListener("click", () => {
    if (state.why === "sport") anywhere = true;
    else while (DAYS * SLOTS - blocked.size < LESSONS + 1) blocked.delete([...blocked].pop());
    solve();
  });
  ui.querySelector(".clear").addEventListener("click", () => { blocked.clear(); anywhere = false; solve(); });

  stage(host, {
    fov: 28, limit: 0.75,
    build(s) {
      const { scene, camera, root } = s;
      sun(scene, { x: -5, y: 11, z: 6, sky: "#ffffff", ground: "#e08aa0", fill: 1.9, power: 2.3, reach: 6.5 });
      const X = (d) => (d - 2) * 1.22 * (window.ar ? -1 : 1), Z = (h) => (h - 2.5) * 0.92, board = new T.Group(); root.add(board);
      box(6.6, 0.3, 6.3, "#ffffff", 0, -0.17, 0.12, board);
      const cells = [];
      const pad = new T.BoxGeometry(1.1, 0.06, 0.8), lock = paint("#0c2338"), gym = paint("#ffe9a0"), free = paint("#f6e3e8");
      for (let c = 0; c < DAYS * SLOTS; c++) { const m = mesh(pad, GYM.has(c) ? gym : free, 0, 0.01, Z(c % SLOTS), board); m.userData.cell = c; const post = box(1.02, 0.34, 0.72, lock, 0, -0.4, Z(c % SLOTS), board); post.userData.cell = c; cells.push({ m, post, up: 0 }); }

      const flat = (w, h, draw, sx, sy) => { const sh = sheet(w, h, draw), m = mesh(new T.PlaneGeometry(sx, sy).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: sh.map, transparent: true }), 0, 0, 0, board); m.castShadow = m.receiveShadow = false; return { m, sh }; };
      const write = (text, color, size) => (g, w, h) => { g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle"; g.direction = window.ar ? "rtl" : "ltr"; type(g, size, 700); g.fillText(text(), w / 2, h / 2 + size * 0.05); };
      const days = DAY.map((d) => flat(260, 90, write(() => d[window.ar ? 1 : 0], "#0c2338", 50), 1.1, 0.38));
      const hours = HOURS.map((h) => flat(200, 80, write(() => h, "#7a4152", 44), 0.8, 0.32));
      const caps = SUBJECTS.map((x) => sheet(330, 240, (g, w, h) => { g.fillStyle = x.c; g.fillRect(0, 0, w, h); write(() => i18(x), x.gym ? "#0c2338" : "#fff", 62)(g, w, h); }));
      const geo = new T.BoxGeometry(1.02, 0.42, 0.74);
      const mat = SUBJECTS.map((x, k) => { const side = paint(x.c), top = new T.MeshStandardMaterial({ map: caps[k].map, roughness: 0.8 }); return [side, side, top, side, side, side]; });
      const blocks = SUBJECTS.flatMap((x, k) => Array.from({ length: x.n }, () => { const m = mesh(geo, mat[k], 0, 6, 0, board); m.visible = false; return { m, k, goal: new T.Vector3(), wait: 0 }; }));

      place = () => {
        const pool = SUBJECTS.map((_, k) => blocks.filter((b) => b.k === k));
        blocks.forEach((b, i) => { if (!state.grid) { b.goal.set((i % 6 - 2.5) * 1.5, 7 + (i % 4), -2); b.wait = 0; } });
        state.grid?.forEach((k, c) => {
          if (k < 0) return; const b = pool[k].pop(), d = Math.floor(c / SLOTS), h = c % SLOTS;
          b.goal.set(X(d), 0.25, Z(h));
          if (!b.m.visible) { b.m.position.set(X(d), 7 + h, Z(h)); b.m.visible = true; }
          b.wait = (d + h) * 0.045; b.m.userData.cell = c;
        });
        layout(); s.wake();
      };
      const layout = () => {
        cells.forEach(({ m, post }, c) => { m.position.x = post.position.x = X(Math.floor(c / SLOTS)); });
        days.forEach((d, i) => d.m.position.set(X(i), 0.02, 2.9)); hours.forEach((h, i) => h.m.position.set(window.ar ? 3.72 : -3.72, -0.12, Z(i)));
      };
      const relabel = () => { [...days, ...hours].forEach((x) => x.sh.redraw()); caps.forEach((c) => c.redraw()); place(); };
      addEventListener("lang", relabel); document.fonts?.load("700 40px Alexandria").then(relabel); place();
      const pick = (ray) => ray.intersectObjects([...cells.flatMap((c) => (c.up > 0.5 ? [c.post, c.m] : [c.m])), ...blocks.filter((b) => b.m.visible).map((b) => b.m)])[0]?.object.userData.cell;
      return {
        tap(ray) { const c = pick(ray); if (c !== undefined) toggle(c); },
        hover: (ray) => pick(ray) !== undefined,
        resize(w, h) { const need = Math.max(7.6, 9.6 / (w / h)), d = need / 2 / Math.tan(T.MathUtils.degToRad(14)); camera.position.set(0, d * 0.8, d * 0.62); camera.lookAt(0, -0.2, 0.1); },
        update(dt, t) {
          board.rotation.y = ease(board.rotation.y, -0.16 + s.pointer.x * 0.12, dt, 3); board.position.y = Math.sin(t * 0.8) * 0.04;
          for (const b of blocks) {
            if ((b.wait -= dt) > 0 && !calm) continue;
            const p = b.m.position, far = Math.hypot(b.goal.x - p.x, b.goal.z - p.z), k = calm ? 1 : 1 - Math.exp(-dt * 7);
            p.x += (b.goal.x - p.x) * k; p.z += (b.goal.z - p.z) * k;                       // glide across...
            p.y += (b.goal.y + Math.min(1.5, far * 0.9) - p.y) * k;                          // ...in a small hop
          }
          cells.forEach((c, i) => { c.up = calm ? +blocked.has(i) : ease(c.up, blocked.has(i) ? 1 : 0, dt, 9); c.post.position.y = -0.4 + c.up * 0.61; c.post.visible = c.up > 0.02; });
        },
      };
    },
  });
  addEventListener("lang", draw);
  solve();
}
