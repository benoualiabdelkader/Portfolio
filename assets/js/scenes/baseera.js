/* Type a post; the phone shows how hard it pushes and asks one question back. */
import { T, stage, ease, mesh, paint, slab, sheet, type, wrap, sun, calm } from "../engine.js";
import { scorePost } from "../logic.js";

const ASK = {
  urgency: ["What would change if you shared this tomorrow instead of now?", "ماذا سيتغيّر لو شاركته غدًا بدل الآن؟"],
  share: ["Who gains if you pass this on?", "من المستفيد إذا نشرتَ هذا؟"],
  emotion: ["Which word made you feel something, and is there a fact behind it?", "أي كلمة أثّرت فيك، وهل وراءها حقيقة؟"],
  absolute: ["Where is the source for a claim this certain?", "أين مصدر ادّعاء بهذا اليقين؟"],
  privacy: ["Why would this post need your private details?", "لماذا يحتاج هذا المنشور إلى معلوماتك الخاصة؟"],
  none: ["Who wrote this, and how do they know?", "من كتب هذا، وكيف عرف؟"],
};
const KIND = { urgency: ["urgency", "استعجال"], share: ["push to share", "دفع للنشر"], emotion: ["emotion", "عاطفة"], absolute: ["certainty", "يقين مفرط"], privacy: ["privacy", "خصوصية"] };
const SAMPLES = {
  loud: ["SHOCKING! Doctors don't want you to know this miracle cure. SHARE NOW before they delete it!!", "صادم! الأطباء يخفون هذا العلاج المعجزة. شارك الآن قبل أن يحذفوه!!"],
  calm: ["The city library will open at 9:00 on Monday, according to its website.", "تفتح مكتبة المدينة أبوابها على التاسعة يوم الإثنين، حسب موقعها."],
  trap: ["You won! Send your phone number and bank card immediately, last chance today only.", "مبروك! أرسل رقم هاتفك وحسابك البنكي فورا، آخر فرصة اليوم."],
};

export function baseera(host, ui) {
  const input = ui.querySelector("textarea"), out = ui.querySelector("output");
  let result, shown = 0, redraw = () => {}, chips = () => {}, wake = () => {}, sample = "loud";

  function run() {
    result = scorePost(input.value);
    const i = window.ar ? 1 : 0, kinds = [...new Set(result.hits.map((h) => h.kind))].map((k) => KIND[k][i]);
    if (result.caps) kinds.push(tr("capitals", "أحرف كبيرة"));
    if (result.bangs) kinds.push(tr("exclamation marks", "علامات تعجب"));
    out.innerHTML = "";
    const b = document.createElement("b"), p = document.createElement("span");
    b.textContent = `${result.score}/100`; b.dir = "ltr";
    p.textContent = kinds.length ? tr("Signals: ", "الإشارات: ") + kinds.join(window.ar ? "، " : ", ") : tr("No pushy signals found.", "لا إشارات ضغط.");
    out.append(b, p);
    chips(); redraw(); wake();
  }
  function fill(key) { sample = key; input.value = SAMPLES[key][window.ar ? 1 : 0]; run(); }
  ui.querySelectorAll("[data-sample]").forEach((b) => b.addEventListener("click", () => fill(b.dataset.sample)));
  input.addEventListener("input", () => { sample = null; run(); });
  addEventListener("lang", () => (sample ? fill(sample) : run()));
  fill("loud");

  stage(host, {
    fov: 26, limit: 0.9,
    build(s) {
      const { scene, camera, root } = s;
      sun(scene, { x: 4, y: 6, z: 9, sky: "#ffffff", ground: "#5b2036", fill: 1.5, power: 2.4, shadow: false });
      const rim = new T.DirectionalLight("#ff5f98", 3); rim.position.set(-6, 2, -4); scene.add(rim);
      const body = new T.Group(); root.add(body);
      mesh(slab(2.62, 5.4, 0.42, 0.22, 0.05).plate, paint("#1a2436", { roughness: 0.28, metalness: 0.55, flatShading: false }), 0, 0, 0, body);

      const W = 620, H = 1290;
      const face = sheet(W, H, (g) => {
        const rtl = window.ar, L = rtl ? W - 46 : 46, i = rtl ? 1 : 0;
        g.fillStyle = "#fffaf8"; g.fillRect(0, 0, W, H);
        g.direction = rtl ? "rtl" : "ltr"; g.textAlign = "start";
        g.fillStyle = "#10151f"; g.beginPath(); g.roundRect(W / 2 - 84, 22, 168, 42, 21); g.fill();
        g.fillStyle = "#8e1c46"; type(g, 42, 800); g.fillText(rtl ? "بصيرة" : "Baseera", L, 138);
        g.fillStyle = "#f3e3e8"; g.beginPath(); g.roundRect(34, 172, W - 68, 292, 26); g.fill();
        g.fillStyle = "#2b1a20"; type(g, 29, 500); wrap(g, input.value || tr("Write a post…", "اكتب منشورًا…"), L + (rtl ? -16 : 16), 224, W - 134, 43, 6);
        /* gauge */
        const cx = W / 2, cy = 716, r = 166, v = shown / 100;
        g.lineWidth = 36; g.lineCap = "round";
        g.strokeStyle = "#ecd8de"; g.beginPath(); g.arc(cx, cy, r, Math.PI, 0); g.stroke();
        g.strokeStyle = shown > 60 ? "#c2183f" : shown > 25 ? "#e08a1e" : "#2f7d4f";
        if (v > 0.004) { g.beginPath(); g.arc(cx, cy, r, Math.PI, Math.PI * (1 + v)); g.stroke(); }
        g.fillStyle = "#2b1a20"; g.textAlign = "center"; type(g, 104, 800); g.fillText(Math.round(shown), cx, cy - 6);
        type(g, 28, 600); g.fillText(tr("emotional pressure", "الضغط العاطفي"), cx, cy + 50);
        g.textAlign = "start";
        g.fillStyle = "#8e1c46"; g.beginPath(); g.roundRect(34, 816, W - 68, 372, 30); g.fill();
        g.fillStyle = "#ffd3df"; type(g, 26, 600); g.fillText(tr("Before you share", "قبل أن تشارك"), L + (rtl ? -16 : 16), 872);
        g.fillStyle = "#fff"; type(g, 41, 700); wrap(g, ASK[result.lead][i], L + (rtl ? -16 : 16), 936, W - 136, 57, 5);
        g.fillStyle = "#2b1a20"; g.beginPath(); g.roundRect(W / 2 - 90, H - 38, 180, 10, 5); g.fill();
      });
      mesh(slab(2.5, 5.28, 0.38, 0.1).face, new T.MeshBasicMaterial({ map: face.map }), 0, 0, 0.165, body);

      /* The words that raised the score float out of the phone */
      const tags = [];
      chips = () => {
        tags.splice(0).forEach((t) => { root.remove(t); t.material.map.dispose(); t.material.dispose(); });
        result.hits.slice(0, 5).forEach((h, i) => {
          const pen = document.createElement("canvas").getContext("2d"); type(pen, 44, 700);
          const w = Math.ceil(pen.measureText(h.word).width) + 64;
          const { map } = sheet(w, 88, (g) => { g.fillStyle = i % 2 ? "#fff" : "#ffce2e"; g.beginPath(); g.roundRect(0, 0, w, 88, 44); g.fill(); g.fillStyle = "#0c1626"; type(g, 44, 700); g.textAlign = "center"; g.direction = window.ar ? "rtl" : "ltr"; g.fillText(h.word, w / 2, 60); });
          const t = new T.Sprite(new T.SpriteMaterial({ map, transparent: true }));
          t.userData = { w: w / 88 * 0.42, side: i % 2 ? 1 : -1, y: 1.9 - i * 0.92, i, k: 0 };
          root.add(t); tags.push(t);
        });
      };
      redraw = () => face.redraw(); wake = s.wake;
      document.fonts?.load("700 40px Alexandria").then(() => { chips(); face.redraw(); s.wake(); });
      chips();
      return {
        resize(w, h) { const need = w / h < 0.95 ? 5.4 / (w / h) * 1.02 : 6.3; camera.position.set(0, 0, need / 2 / Math.tan(T.MathUtils.degToRad(13))); camera.lookAt(0, 0, 0); s.edge = (camera.position.z - 0.9) * Math.tan(T.MathUtils.degToRad(13)) * (w / h) - 0.06; s.gap = Math.min(2.15, s.edge - 0.55); },
        update(dt, t) {
          if (Math.abs(shown - result.score) > 0.4) { shown = calm ? result.score : ease(shown, result.score, dt, 4); face.redraw(); }
          else if (shown !== result.score) { shown = result.score; face.redraw(); }
          body.rotation.y = ease(body.rotation.y, -0.3 + s.pointer.x * 0.25, dt, 3); body.rotation.x = ease(body.rotation.x, 0.04 - s.pointer.y * 0.12, dt, 3);
          body.position.y = Math.sin(t * 0.9) * 0.06;
          tags.forEach((m) => { const u = m.userData; u.k = ease(u.k, 1, dt, 3 - u.i * 0.3); const z = Math.min(1, s.gap / 1.75); m.scale.set(u.w * u.k * z, 0.42 * u.k * z, 1); m.position.set(u.side * Math.min(s.gap, s.edge - u.w * z / 2) * u.k, u.y + Math.sin(t * 1.3 + u.i * 1.9) * 0.1, 0.9); });
        },
      };
    },
  });
}
