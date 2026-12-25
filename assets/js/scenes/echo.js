/* A world made of posts. Every like makes it narrower, in colour and in size. */
import { T, stage, ease, slab, sun, calm } from "../engine.js";
import { TOPIC_COLORS } from "../props.js";
import { dealFeed, diversity } from "../logic.js";

const NAMES = [["Science", "علوم"], ["Sport", "رياضة"], ["News", "أخبار"], ["Music", "موسيقى"], ["Health", "صحة"], ["Travel", "سفر"]];
const N = 180, PULL = 2.1;

export function echo(host, ui) {
  const row = ui.querySelector(".topics"), say = ui.querySelector("output"), pct = ui.querySelector(".meter b"), bar = ui.querySelector(".meter u");
  const likes = Array(6).fill(0), posts = Array.from({ length: N }, (_, i) => (i * 5 + Math.floor(i / 6)) % 6);
  let paintBall = () => {}, div = 1;
  const count = () => NAMES.map((_, k) => posts.filter((p) => p === k).length);

  function deal() {
    const want = dealFeed(likes, N, PULL), have = count(), order = [...posts.keys()].sort(() => Math.random() - 0.5);
    for (const i of order) {
      if (have[posts[i]] <= want[posts[i]]) continue;
      const to = have.findIndex((n, k) => n < want[k]);
      have[posts[i]]--; have[to]++; posts[i] = to;
    }
  }
  function draw() {
    const n = count(), total = likes.reduce((a, b) => a + b, 0), i = window.ar ? 1 : 0;
    div = diversity(n);
    const p = Math.round(div * 100), top = n.indexOf(Math.max(...n)), share = Math.round((n[top] / N) * 100);
    pct.textContent = p + "%"; bar.style.width = p + "%";
    say.textContent = !total ? tr("Tap a post you like. Then do it again.", "اضغط على منشور يعجبك، ثم كرّر.")
      : tr(`After ${total} ${total === 1 ? "like" : "likes"}, ${share}% of the feed is ${NAMES[top][0]}.`, `بعد ${total} إعجاب، ${share}% من الخلاصة «${NAMES[top][1]}».`);
    [...row.children].forEach((b, k) => { b.lastChild.textContent = NAMES[k][i]; b.style.setProperty("--n", n[k] / N); });
    paintBall();
  }
  const like = (k) => { likes[k]++; deal(); draw(); };
  NAMES.forEach((_, k) => {
    const b = document.createElement("button"), dot = document.createElement("i"); b.type = "button";
    dot.style.background = TOPIC_COLORS[k]; b.append(dot, document.createElement("span")); b.addEventListener("click", () => like(k)); row.append(b);
  });
  ui.querySelector(".reset").addEventListener("click", () => { likes.fill(0); deal(); draw(); });
  addEventListener("lang", draw);

  stage(host, {
    fov: 28,
    build(s) {
      const { scene, camera, root } = s;
      sun(scene, { x: 5, y: 8, z: 9, sky: "#ffffff", ground: "#d8b98a", fill: 2, power: 2.2, shadow: false });
      const ball = new T.InstancedMesh(slab(0.47, 0.47, 0.1, 0.09, 0.02).plate, new T.MeshStandardMaterial({ roughness: 0.55 }), N), core = new T.Mesh(new T.SphereGeometry(2.2, 32, 24), new T.MeshStandardMaterial({ color: "#efdfc4", roughness: 1 }));
      const holder = new T.Group(); holder.add(ball, core); holder.rotation.x = 0.18; root.add(holder);
      const o = new T.Object3D(), c = new T.Color(), now = Array.from({ length: N }, (_, i) => new T.Color(TOPIC_COLORS[posts[i]])), pop = new Float32Array(N).fill(1), dirs = [];
      for (let i = 0; i < N; i++) { const y = 1 - ((i + 0.5) / N) * 2, a = i * 2.399963, q = Math.sqrt(1 - y * y); dirs.push(new T.Vector3(Math.cos(a) * q, y, Math.sin(a) * q)); ball.setColorAt(i, now[i]); }
      const old = [...posts];
      paintBall = () => { posts.forEach((p, i) => { if (p !== old[i]) { pop[i] = 0; old[i] = p; } }); s.wake(); };
      let size = 1, over = -1;
      paintBall();
      return {
        resize(w, h) { const need = Math.max(6.1, 5.9 / (w / h)); camera.position.set(0, 0, need / 2 / Math.tan(T.MathUtils.degToRad(14))); camera.lookAt(0, 0, 0); },
        tap(ray) { const hit = ray.intersectObject(ball)[0]; if (hit) like(posts[hit.instanceId]); },
        hover(ray) { const hit = ray.intersectObject(ball)[0]; over = hit ? hit.instanceId : -1; return !!hit; },
        update(dt, t) {
          if (!s.held && !calm) s.yaw += dt * 0.16;
          size = calm ? 0.62 + div * 0.38 : ease(size, 0.62 + div * 0.38, dt, 3);
          for (let i = 0; i < N; i++) {
            pop[i] = calm ? 1 : Math.min(1, pop[i] + dt * (1.4 + (i % 7) * 0.2));
            const flip = Math.sin(pop[i] * Math.PI), r = 2.42 + flip * 0.5 + (i === over ? 0.14 : 0) + Math.sin(t * 1.2 + i) * 0.015;
            o.position.copy(dirs[i]).multiplyScalar(r); o.lookAt(o.position.x * 2, o.position.y * 2, o.position.z * 2); o.rotateY(flip * Math.PI);
            o.scale.setScalar(1 + (i === over ? 0.1 : 0)); o.updateMatrix(); ball.setMatrixAt(i, o.matrix);
            now[i].lerp(c.set(TOPIC_COLORS[posts[i]]), pop[i] > 0.45 ? (calm ? 1 : 1 - Math.exp(-dt * 12)) : 0); ball.setColorAt(i, now[i]);
          }
          ball.instanceMatrix.needsUpdate = ball.instanceColor.needsUpdate = true; ball.computeBoundingSphere();
          holder.scale.setScalar(size);
        },
      };
    },
  });
  draw();
}
