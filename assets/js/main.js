"use strict";
{
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  let ar = false;

  /* ---------- EchoBreaker mini feed ----------
     Every like multiplies a topic's weight; the feed is re-dealt in
     proportion to the weights. Diversity is normalised Shannon entropy. */
  const TOPICS = [
    { en: "Science", ar: "علوم", c: "#1d5a8f", t: "#fff" },
    { en: "Sport", ar: "رياضة", c: "#2f7d4f", t: "#fff" },
    { en: "News", ar: "أخبار", c: "#a63f2b", t: "#fff" },
    { en: "Music", ar: "موسيقى", c: "#ffce2e", t: "#0c2338" },
    { en: "Health", ar: "صحة", c: "#e9a4b4", t: "#0c2338" },
    { en: "Travel", ar: "سفر", c: "#0c2338", t: "#fff" },
  ];
  const SIZE = 24, PULL = 2.2;
  let likes, posts;
  const feed = $("feed");

  for (let i = 0; i < SIZE; i++) {
    const b = document.createElement("button");
    b.type = "button";
    b.addEventListener("click", () => { likes[posts[i]]++; deal(); draw(); });
    feed.append(b);
  }

  const counts = () => TOPICS.map((_, t) => posts.filter((p) => p === t).length);

  function deal() {
    const w = likes.map((n) => PULL ** n), sum = w.reduce((a, b) => a + b, 0);
    const exact = w.map((x) => (x / sum) * SIZE), want = exact.map(Math.floor);
    const rest = exact.map((x, t) => [x - want[t], t]).sort((a, b) => b[0] - a[0]);
    for (let left = SIZE - want.reduce((a, b) => a + b, 0), k = 0; left > 0; left--, k++) want[rest[k][1]]++;
    const have = counts(), order = [...posts.keys()].sort(() => Math.random() - 0.5);
    for (const i of order) {
      if (have[posts[i]] <= want[posts[i]]) continue;
      const to = have.findIndex((n, t) => n < want[t]);
      have[posts[i]]--; have[to]++; posts[i] = to;
    }
  }

  function draw() {
    const n = counts(), total = likes.reduce((a, b) => a + b, 0);
    [...feed.children].forEach((b, i) => {
      const t = TOPICS[posts[i]], name = ar ? t.ar : t.en;
      b.textContent = name;
      b.style.background = t.c;
      b.style.color = t.t;
      b.setAttribute("aria-label", ar ? `أعجبني: ${name}` : `Like a ${name} post`);
    });
    const h = -n.filter(Boolean).reduce((a, k) => a + (k / SIZE) * Math.log(k / SIZE), 0) / Math.log(TOPICS.length);
    const pct = Math.round(Math.max(0, h) * 100);
    $("pct").textContent = pct + "%";
    $("bar").style.width = pct + "%";
    const top = n.indexOf(Math.max(...n)), name = ar ? TOPICS[top].ar : TOPICS[top].en;
    $("say").textContent = !total
      ? (ar ? "اضغط على منشور يعجبك، ثم كرّر." : "Tap a post you like. Then do it again.")
      : ar ? `الإعجابات: ${total}. من أصل ${SIZE} منشورًا، ${n[top]} عن «${name}».`
           : `${total} ${total === 1 ? "like" : "likes"} in, ${n[top]} of ${SIZE} posts are ${name}.`;
  }

  function reset() {
    likes = TOPICS.map(() => 0);
    posts = Array.from({ length: SIZE }, (_, i) => (i * 5 + Math.floor(i / 6)) % TOPICS.length);
    draw();
  }
  $("reset").addEventListener("click", reset);
  reset();

  /* ---------- DzBac-RAG dot field: one dot per source file ---------- */
  const FILES = 2103, KEPT = 1862, cv = $("dots");
  function dots() {
    const w = cv.clientWidth;
    if (!w) return;
    const step = w < 500 ? 8 : 12, cols = Math.floor(w / step), h = Math.ceil(FILES / cols) * step;
    const d = Math.min(devicePixelRatio || 1, 2), g = cv.getContext("2d"), r = step * 0.34, pad = (w - cols * step) / 2;
    cv.width = w * d; cv.height = h * d; cv.style.height = h + "px";
    g.scale(d, d);
    g.fillStyle = "#fff"; g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 0.8;
    for (let i = 0; i < FILES; i++) {
      g.beginPath();
      g.arc(pad + (i % cols + 0.5) * step, (Math.floor(i / cols) + 0.5) * step, r, 0, 7);
      if (i < KEPT) g.fill(); else g.stroke();
    }
  }
  let lastW = 0;
  const watch = new ResizeObserver(() => { if (cv.clientWidth !== lastW) { lastW = cv.clientWidth; dots(); } });
  watch.observe(cv);

  /* ---------- Language: English lives in the HTML, Arabic in data-ar ---------- */
  const parts = [...document.querySelectorAll("[data-ar]")].map((el) => [el, el.innerHTML, el.dataset.ar]);
  const btn = $("lang");
  function setLang(next) {
    ar = next;
    root.lang = ar ? "ar" : "en";
    root.dir = ar ? "rtl" : "ltr";
    for (const [el, en, a] of parts) el.innerHTML = ar ? a : en;
    btn.textContent = ar ? "English" : "العربية";
    btn.lang = ar ? "en" : "ar";
    btn.setAttribute("aria-label", ar ? "Switch to English" : "التبديل إلى العربية");
    draw();
    try { localStorage.setItem("lang", root.lang); } catch { /* private mode */ }
  }
  btn.addEventListener("click", () => setLang(!ar));
  try { if (localStorage.getItem("lang") === "ar") setLang(true); } catch { /* private mode */ }

  /* ---------- The portrait drifts against the sun ---------- */
  if (matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches) {
    document.querySelector(".hero").addEventListener("pointermove", (e) => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      $("me").style.translate = `${x * -14}px ${Math.max(0, y * 10)}px`;
      document.querySelector(".sun").style.translate = `${x * 26}px ${y * 18}px`;
    });
  }
}
