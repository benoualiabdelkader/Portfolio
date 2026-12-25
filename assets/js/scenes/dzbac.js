/* 62,399 points, one per retrieval chunk, moving through the pipeline. */
import { T, stage, ease, calm } from "../engine.js";

const CHUNKS = 62399, FILES = 2103, KEPT = 1862, EXACT = 98;
/* Files per subject in the published taxonomy report (all 2,103 files). */
const SUBJECTS = [[902, "#ffffff"], [332, "#ffce2e"], [189, "#ff9db4"], [170, "#7fa0ff"], [153, "#6fe0ff"], [146, "#ff8a4c"], [72, "#c6a8ff"], [40, "#9ff0c0"], [33, "#ffe9a0"], [28, "#ffc2d1"], [25, "#a9c3ff"], [13, "#ffffff"]];
const SAY = [
  ["2,103 files arrive in one heap: lessons, tests and past exams.", "2,103 ملفات تصل كومة واحدة: دروس وفروض ومواضيع سابقة."],
  ["Every file is sorted by subject. Maths is the big white block; 170 files had no clear subject.", "كل ملف يُصنّف حسب المادة. الرياضيات هي الكتلة البيضاء الكبيرة، و170 ملفًا بلا مادة واضحة."],
  ["Duplicates and doubtful files leave. 1,862 clean documents stay.", "تخرج النسخ المكررة والملفات المشكوك فيها، وتبقى 1,862 وثيقة نظيفة."],
  ["The documents split into 62,399 chunks an AI can search.", "تنقسم الوثائق إلى 62,399 مقطعًا يستطيع الذكاء الاصطناعي البحث فيها."],
];

export function dzbac(host, ui) {
  const steps = [...ui.querySelectorAll("[data-step]")], say = ui.querySelector("output");
  let step = 0, touched = false, timer = 0, wake = () => {};
  const show = () => { steps.forEach((b, i) => b.setAttribute("aria-pressed", i === step)); say.textContent = SAY[step][window.ar ? 1 : 0]; wake(); };
  steps.forEach((b, i) => b.addEventListener("click", () => { touched = true; step = i; show(); }));
  addEventListener("lang", show); show();

  stage(host, {
    fov: 30,
    build(s) {
      const { camera, root } = s; wake = s.wake;
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
      const drop = new Uint8Array(FILES), order = [...Array(FILES).keys()].sort(() => rnd() - 0.5);
      order.slice(0, FILES - KEPT).forEach((f, i) => { drop[f] = i < EXACT ? 1 : 2; });
      const per = Math.floor(CHUNKS / KEPT), extra = CHUNKS - per * KEPT, total = CHUNKS + (FILES - KEPT) * per;
      const A = new Float32Array(total * 3), B = new Float32Array(total * 3), C = new Float32Array(total * 3), col = new Float32Array(total * 3), out = new Float32Array(total), rand = new Float32Array(total);
      const color = new T.Color();

      /* Sorted: one block of files per subject, block height follows the count */
      const plots = [[-2.35, 0], [0.55, 0.35], [2.05, -0.55], [2.05, 0.95], [3.25, -0.6], [3.25, 0.7], [0.55, -1.15], [-0.35, 1.75], [0.65, 1.75], [1.55, 2], [2.4, 2.05], [3.2, 1.8]];
      let k = 0, f = 0, kept = 0;
      SUBJECTS.forEach(([n, c], g) => {
        color.set(c); const side = Math.max(2, Math.round(Math.cbrt(n) * (g ? 0.92 : 0.95)));
        for (let j = 0; j < n; j++, f++) {
          const a = rnd() * 6.283, rad = Math.sqrt(rnd()) * 3.1, y = (1 - rad / 3.3) * rnd() * 3.4 - 1.7, hx = Math.cos(a) * rad, hz = Math.sin(a) * rad;
          const u = 0.25, bx = plots[g][0] + ((j % side) - (side - 1) / 2) * u, bz = plots[g][1] + ((Math.floor(j / side) % side) - (side - 1) / 2) * u, by = -1.75 + Math.floor(j / side / side) * u;
          const m = per + (!drop[f] && kept < extra ? 1 : 0); if (!drop[f]) kept++;
          for (let q = 0; q < m; q++, k++) {
            const i = k * 3, x = rnd() - 0.5, yy = rnd() - 0.5, z = rnd() - 0.5;
            A[i] = hx + x * 0.17; A[i + 1] = y + yy * 0.21; A[i + 2] = hz + z * 0.06;
            B[i] = bx + ((q % 3) - 1) * 0.075; B[i + 1] = by + ((Math.floor(q / 9) % 4) - 1.5) * 0.055; B[i + 2] = bz + ((Math.floor(q / 3) % 3) - 1) * 0.075;
            /* Chunks: a wide disc with two arms, dense in the middle */
            const r = 0.3 + Math.pow(rnd(), 0.7) * 3.2, arm = (k % 2) * Math.PI + r * 1.15 + (rnd() - 0.5) * (0.4 + 1.7 / (r + 0.5));
            C[i] = Math.cos(arm) * r; C[i + 1] = (rnd() + rnd() - 1) * (1.35 / (r * 0.75 + 0.7)); C[i + 2] = Math.sin(arm) * r;
            col[i] = color.r; col[i + 1] = color.g; col[i + 2] = color.b; out[k] = drop[f]; rand[k] = rnd();
          }
        }
      });
      const geo = new T.BufferGeometry(), put = (n, a, z) => geo.setAttribute(n, new T.BufferAttribute(a, z));
      put("position", A, 3); put("b", B, 3); put("c", C, 3); put("tint", col, 3); put("gone", out, 1); put("rnd", rand, 1);
      const mat = new T.ShaderMaterial({
        transparent: true, depthWrite: true,
        uniforms: { toB: { value: 0 }, clean: { value: 0 }, toC: { value: 0 }, t: { value: 0 }, px: { value: 6 } },
        vertexShader: `attribute vec3 b,c,tint; attribute float gone,rnd; uniform float toB,clean,toC,t,px; varying vec3 v; varying float a;
          float go(float p){ return smoothstep(0.,1.,clamp(p*1.7-rnd*.7,0.,1.)); }
          void main(){
            vec3 q = mix(position,b,go(toB)); float up = go(clean)*step(.5,gone);
            q.y += up*4.; q.x += up*sin(rnd*40.)*1.4; q = mix(q,c,go(toC));
            q += sin(vec3(t*.7+rnd*20.,t*.9+rnd*31.,t*.8+rnd*11.))*.015;
            a = 1.-up; v = tint; vec4 m = modelViewMatrix*vec4(q,1.);
            gl_Position = projectionMatrix*m; gl_PointSize = max(1.3, px*(1.-go(toC)*.18)/-m.z); }`,
        fragmentShader: `varying vec3 v; varying float a; void main(){ if (a<.03 || length(gl_PointCoord-.5)>.5) discard; gl_FragColor = vec4(v,a);
            #include <colorspace_fragment>
          }`,
      });
      const cloud = new T.Points(geo, mat); cloud.frustumCulled = false; const tilt = new T.Group(); tilt.add(cloud); root.add(tilt); s.yaw = 0.35;
      return {
        resize(w, h) { const need = Math.max(6.6, 8.4 / (w / h)); const d = need / 2 / Math.tan(T.MathUtils.degToRad(15)); camera.position.set(0, d * 0.36, d * 0.94); camera.lookAt(0, -0.25, 0); mat.uniforms.px.value = 0.027 * s.h / Math.tan(T.MathUtils.degToRad(15)) / 1.6; },
        update(dt, t) {
          const u = mat.uniforms, k = calm ? 1 : 0;
          u.toB.value = k ? +(step > 0) : ease(u.toB.value, step > 0 ? 1 : 0, dt, 1.7);
          u.clean.value = k ? +(step > 1) : ease(u.clean.value, step > 1 ? 1 : 0, dt, 1.7);
          u.toC.value = k ? +(step > 2) : ease(u.toC.value, step > 2 ? 1 : 0, dt, 1.7);
          u.t.value = t;
          if (!s.held && !calm) s.yaw += dt * 0.12;
          if (!touched && !calm && (timer += dt) > 4.2) { timer = 0; step = (step + 1) % 4; show(); }
        },
      };
    },
  });
}
