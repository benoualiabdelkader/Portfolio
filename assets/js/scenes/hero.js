/* The bay: six islands, one fishing boat. Tap the water to sail. */
import { T, stage, calm, small, ease, mesh, paint, sun } from "../engine.js";
import { phone, papers, tileBall, books, planner, bars, lighthouse, boat } from "../props.js";

/* Same three waves in the shader and here, so things float where the water is. */
const swell = (x, z, t) => Math.sin(x * 0.42 + t * 0.9) * 0.16 + Math.sin(z * 0.55 - t * 1.1 + x * 0.2) * 0.13 + Math.sin((x + z) * 0.9 + t * 1.6) * 0.05;

const WIDE = { baseera: [-9.6, 1], career: [-5, -3.8], echobreaker: [0, 0.2], dzbac: [4.9, -5], timetable: [9.8, -0.6], analytics: [5, 3] };
const TALL = { baseera: [-3.2, -3.5], career: [-3.9, -15], echobreaker: [3.3, -4.4], dzbac: [3.9, -17], timetable: [-2.7, 5], analytics: [2.8, 4.4] };
const MAKE = { baseera: phone, career: papers, echobreaker: tileBall, dzbac: books, timetable: planner, analytics: bars };

export function hero(host, links) {
  const names = Object.keys(WIDE), tags = Object.fromEntries(names.map((n) => [n, links.querySelector(`[data-isle="${n}"]`)]));
  let user = false;

  stage(host, {
    fov: 32, drag: false,
    build(s) {
      const { scene, camera, root } = s;
      sun(scene, { x: 9, y: 14, z: 10, reach: 15, sky: "#eaf6ff", ground: "#4a86b5", fill: 1.9, power: 2.5 });

      const disc = new T.Mesh(new T.CircleGeometry(15, 72), new T.MeshBasicMaterial({ color: "#ffce2e", fog: false }));
      root.add(disc);

      /* Sea */
      const isles = names.map(() => new T.Vector3());
      const seaMat = new T.ShaderMaterial({
        uniforms: { t: { value: 0 }, isles: { value: isles }, boat: { value: new T.Vector3() }, head: { value: new T.Vector2(0, 1) }, go: { value: 0 } },
        vertexShader: `uniform float t; varying vec3 p;
          void main(){ vec3 q = position;
            q.y = sin(q.x*.42+t*.9)*.16 + sin(q.z*.55-t*1.1+q.x*.2)*.13 + sin((q.x+q.z)*.9+t*1.6)*.05;
            p = q; gl_Position = projectionMatrix * modelViewMatrix * vec4(q,1.); }`,
        fragmentShader: `uniform float t; uniform vec3 isles[6]; uniform vec3 boat; uniform vec2 head; uniform float go; varying vec3 p;
          void main(){
            vec3 n = normalize(cross(dFdx(p), dFdy(p))); if (n.y < 0.) n = -n;
            float far = smoothstep(4., 58., -p.z);
            float lit = dot(n, normalize(vec3(.5,.8,.35)));
            vec3 c = mix(vec3(.075,.31,.52), vec3(.17,.50,.72), smoothstep(.62,.97,lit));
            c = mix(c, vec3(.53,.75,.88), far*.85);
            vec3 eye = normalize(cameraPosition - p);
            float glint = pow(max(dot(reflect(-normalize(vec3(.28,.34,-.9)), n), eye), 0.), 34.);
            c += vec3(1.,.82,.36) * glint * .6 * smoothstep(9.,0.,abs(p.x-13.+(p.z+62.)*.16));
            float foam = 0.;
            for (int i=0;i<6;i++){ float d = distance(p.xz, isles[i].xy) - isles[i].z;
              float a = atan(p.z-isles[i].y, p.x-isles[i].x);
              float w = sin(a*9.+t*1.3)*.05 + sin(a*5.-t)*.06;
              foam = max(foam, 1.-smoothstep(.10,.20,abs(d-.16-w)));
              foam = max(foam, .5*(1.-smoothstep(.05,.13,abs(d-.62-w*1.6-sin(t*.8)*.12)))); }
            vec2 r = p.xz - boat.xy; float back = -dot(r, head), side = abs(dot(r, vec2(head.y,-head.x)));
            float wake = smoothstep(.0,.6,back) * (1.-smoothstep(1.,6.,back)) * (1.-smoothstep(.05,.16,abs(side-.24-back*.26)));
            foam = max(foam, wake*go);
            c = mix(c, vec3(.96,.99,1.), foam*.92);
            gl_FragColor = vec4(c,1.);
            #include <colorspace_fragment>
          }`,
      });
      const water = new T.Mesh(new T.PlaneGeometry(150, 84, 130, 84).rotateX(-Math.PI / 2).translate(0, 0, -22), seaMat);
      root.add(water);

      /* Islands */
      const land = {};
      names.forEach((n, i) => {
        const g = new T.Group(), rock = new T.CylinderGeometry(1.5, 1.95, 0.9, 11, 1), top = new T.CylinderGeometry(1.52, 1.56, 0.2, 11);
        mesh(rock, "#caa46a", 0, -0.05, 0, g); mesh(top, "#f3dfae", 0, 0.46, 0, g);
        const thing = MAKE[n](); thing.position.y = 0.56; thing.scale.setScalar(1.12); g.add(thing);
        for (let k = 0; k < 3; k++) { const a = i * 1.7 + k * 2.1, stone = mesh(new T.IcosahedronGeometry(0.16 + (k % 2) * 0.1, 0), k === 1 ? "#b98f55" : "#d9b981", Math.cos(a) * 1.32, 0.6, Math.sin(a) * 1.32, g); stone.rotation.set(a, k, a); }
        g.rotation.y = -0.12 + (i % 3) * 0.1; g.userData.name = n; g.traverse((o) => { o.userData.isle = n; });
        root.add(g); land[n] = { g, thing, x: 0, z: 0, lift: 0 };
      });
      const cape = new T.Group();
      const hill = mesh(new T.IcosahedronGeometry(3.6, 1), "#c79f64", 0, -1.7, 0, cape); hill.scale.set(1.8, 0.85, 1);
      const cap = mesh(new T.IcosahedronGeometry(2.7, 1), "#7fa05a", -0.6, -0.55, -0.3, cape); cap.scale.set(1.7, 0.75, 0.9);
      const lamp = lighthouse(); lamp.position.set(1.4, 1.1, 0.3); cape.add(lamp); root.add(cape);

      /* Boat and gulls */
      const me = boat(); me.scale.setScalar(1.05); root.add(me);
      const pos = new T.Vector2(), goal = new T.Vector2(); let head = 0.6, pace = 0, wait = 3, tour = 2, keys = new Set();
      const gulls = [0, 1, 2, 3].map((i) => {
        const g = new T.Group(), wing = new T.Shape(); wing.moveTo(0, 0); wing.lineTo(0.62, 0.1); wing.lineTo(0.1, 0.24);
        const m = paint("#ffffff", { side: T.DoubleSide }), geo = new T.ShapeGeometry(wing).rotateX(-Math.PI / 2);
        const a = mesh(geo, m, 0, 0, 0, g), b = mesh(geo, m, 0, 0, 0, g); b.scale.x = -1; a.castShadow = b.castShadow = false;
        g.userData = { a, b, i }; root.add(g); return g;
      });

      const eye = new T.Vector3(), look = new T.Vector3(), v = new T.Vector3(), base = new T.Vector3(), aim = new T.Vector3();
      let spots = WIDE, size = 1;
      function resize(w, h) {
        const tall = w / h < 0.95; spots = tall ? TALL : WIDE; size = tall ? 0.8 : 1; me.scale.setScalar(1.05 * size);
        const back = tall ? 1 : Math.max(1, 1.66 / (w / h));      // step back on squarer screens, same horizon
        names.forEach((n, i) => { const [x, z] = spots[n]; land[n].x = x; land[n].z = z; land[n].g.position.set(x, 0, z); land[n].g.scale.setScalar(size); isles[i].set(x, z, 1.92 * size); });
        base.set(0, tall ? 15 : 11 * back, tall ? 31 : 29 * back - 2); aim.set(0, tall ? 7.4 : 5 * back, -2);
        camera.fov = tall ? 41 : 32;
        disc.position.set(tall ? 7 : 13, 1.5, -62); disc.scale.setScalar(tall ? 0.62 : 0.68);
        cape.position.set(tall ? -6.5 : 21, 0, tall ? -30 : -22);
        if (!s.placed) { pos.set(tall ? 0 : -3, tall ? 0.5 : 4); goal.copy(pos); s.placed = true; }
        eye.copy(base); look.copy(aim);
      }

      const flat = new T.Plane(new T.Vector3(0, 1, 0), 0);
      const dock = (n) => { const d = land[n], side = new T.Vector2(pos.x - d.x, pos.y - d.z); if (side.length() < 0.1) side.set(0, 1); side.y += 1.2; return side.setLength(2.75).add(v2.set(d.x, d.z)); };
      const v2 = new T.Vector2();
      const isleAt = (ray) => ray.intersectObjects(names.map((n) => land[n].g), true)[0]?.object.userData.isle;

      s.canvas.tabIndex = 0;
      s.canvas.addEventListener("keydown", (e) => { if (e.key.startsWith("Arrow")) { keys.add(e.key); user = true; e.preventDefault(); } });
      s.canvas.addEventListener("keyup", (e) => keys.delete(e.key));
      s.canvas.addEventListener("blur", () => keys.clear());

      function tap(ray) {
        user = true;
        const n = isleAt(ray);
        if (n) { goal.copy(dock(n)); if (near === n) tags[n].click(); return; }
        const hit = ray.ray.intersectPlane(flat, v);
        if (hit) goal.set(T.MathUtils.clamp(hit.x, -15, 15), T.MathUtils.clamp(hit.z, -20, 11));
      }

      let near = null;
      function update(dt, t) {
        seaMat.uniforms.t.value = t;
        if (!calm && !user && (wait -= dt) < 0) { goal.copy(dock(names[tour])); tour = (tour + 1) % names.length; wait = 7.5; }

        /* Steering: turn toward the goal, slow down on arrival, slide round islands */
        let dx = goal.x - pos.x, dz = goal.y - pos.y, left = Math.hypot(dx, dz), throttle = left > 0.35 ? Math.min(1, left / 2.4) : 0;
        if (keys.size) {
          const turn = (keys.has("ArrowLeft") ? 1 : 0) - (keys.has("ArrowRight") ? 1 : 0), push = (keys.has("ArrowUp") ? 1 : 0) - (keys.has("ArrowDown") ? 0.5 : 0);
          head += turn * dt * 2.4; throttle = push; goal.copy(pos);
        } else if (throttle) {
          for (const n of names) { const l = land[n], ox = pos.x - l.x, oz = pos.y - l.z, d = Math.hypot(ox, oz); if (d < 3.6) { const k = (3.6 - d) * 1.5 * Math.min(1, left / 2); dx += (ox / d - oz / d * 0.9) * k; dz += (oz / d + ox / d * 0.9) * k; } }
          let a = Math.atan2(dx, dz) - head; a = Math.atan2(Math.sin(a), Math.cos(a));
          head += a * (1 - Math.exp(-dt * 2.6)); throttle *= Math.max(0.25, Math.cos(a));
        }
        pace = calm ? 0 : ease(pace, throttle * 3.7, dt, 1.9);
        if (calm) pos.copy(goal);
        pos.x = T.MathUtils.clamp(pos.x + Math.sin(head) * pace * dt, -16, 16); pos.y = T.MathUtils.clamp(pos.y + Math.cos(head) * pace * dt, -20, 12);
        near = null; let best = 3.7;
        for (const n of names) {
          const l = land[n], d = Math.hypot(pos.x - l.x, pos.y - l.z);
          if (d < 2.45) { pos.x = l.x + (pos.x - l.x) / d * 2.45; pos.y = l.z + (pos.y - l.z) / d * 2.45; }
          if (d < best) { best = d; near = n; }
        }
        const y = swell(pos.x, pos.y, t), fx = Math.sin(head), fz = Math.cos(head);
        me.position.set(pos.x, y + 0.1, pos.y); me.rotation.set(0, head, 0);
        me.rotateX(-(swell(pos.x + fx, pos.y + fz, t) - y) * 0.7 - pace * 0.018); me.rotateZ((swell(pos.x + fz, pos.y - fx, t) - y) * 0.8);
        seaMat.uniforms.boat.value.set(pos.x, pos.y, 0); seaMat.uniforms.head.value.set(fx, fz); seaMat.uniforms.go.value = Math.min(1, pace / 1.6);

        for (const n of names) {
          const l = land[n]; l.lift = ease(l.lift, near === n ? 1 : 0, dt, 5);
          l.thing.position.y = 0.56 + l.lift * (0.28 + Math.sin(t * 2.2) * 0.07); l.thing.rotation.y = (n === "baseera" ? 0.25 : 0) + Math.sin(t * 1.1) * 0.3 * l.lift;
        }
        land.echobreaker.thing.userData.spin.rotation.y = t * 0.35;
        land.analytics.thing.userData.bars.forEach((b, i) => { b.scale.y = [0.8, 1.3, 1.05, 2][i] * (1 + Math.sin(t * 1.4 + i * 1.7) * 0.16); });
        for (const g of gulls) { const { a, b, i } = g.userData, k = t * 0.28 + i * 1.5; g.position.set(Math.cos(k) * (6 + i * 1.4) + 2, 5 + i * 0.35 + Math.sin(k * 2) * 0.4, Math.sin(k) * 4.6 - 6); g.rotation.y = -k; const f = Math.sin(t * 7 + i) * 0.45; a.rotation.z = f; b.rotation.z = -f; }

        /* Camera drifts with the boat and the pointer */
        const px = calm || small.matches ? 0 : s.pointer.x;
        eye.x = ease(eye.x, base.x + pos.x * 0.13 + px * 1.3, dt, 1.8); eye.y = ease(eye.y, base.y + (calm ? 0 : s.pointer.y * -0.5), dt, 1.8); eye.z = base.z;
        look.x = ease(look.x, pos.x * 0.07, dt, 1.8);
        camera.position.copy(eye); camera.lookAt(look); camera.updateMatrixWorld();

        for (const n of names) {
          v.set(land[n].x, 0.1, land[n].z + 1.7 * size).project(camera);
          const el = tags[n];
          el.style.transform = `translate(-50%,0) translate(${((v.x + 1) / 2 * s.cssW).toFixed(1)}px,${((1 - v.y) / 2 * s.cssH).toFixed(1)}px)`;
          el.classList.toggle("near", near === n);
        }
        links.classList.add("live");
      }
      return { update, tap, resize, hover: (ray) => !!isleAt(ray) };
    },
  });
}
