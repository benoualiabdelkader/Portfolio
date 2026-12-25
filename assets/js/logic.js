/* The rules behind the project demos. No DOM and no 3D here, so every
   function can be read and tested on its own. */

/* ---------- Baseera: how hard is a post pushing you? ---------- */
const plain = (s) => s.toLowerCase().normalize("NFKC").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي");
const SIGNS = {
  urgency: { w: 14, words: ["now", "urgent", "hurry", "immediately", "before they delete", "before it's deleted", "before it is deleted", "last chance", "breaking", "today only", "عاجل", "الان", "فورا", "بسرعة", "قبل ان يحذف", "قبل الحذف", "اخر فرصة"] },
  share: { w: 12, words: ["share", "forward", "send this", "repost", "tell everyone", "شارك", "انشر", "ارسل", "شاركها"] },
  emotion: { w: 15, words: ["shocking", "disgusting", "terrifying", "furious", "destroy", "evil", "miracle", "secret", "don't want you to know", "scandal", "صادم", "كارثة", "خطير", "معجزة", "فضيحة", "سر ", "مرعب"] },
  absolute: { w: 9, words: ["always", "never", "everyone", "nobody", "100%", "proven", "guaranteed", "all chronic", "الجميع", "مضمون", "دائما", "ابدا", "لا احد"] },
  privacy: { w: 18, words: ["phone number", "password", "id card", "bank", "your address", "رقم هاتفك", "رقم الهاتف", "كلمة السر", "بطاقة التعريف", "حسابك البنكي"] },
};
export function scorePost(text) {
  const t = " " + plain(text) + " ", hits = [], sum = {};
  for (const [kind, { w, words }] of Object.entries(SIGNS)) {
    for (const word of words) {
      const latin = /^[a-z0-9]/.test(word);
      const found = latin
        ? new RegExp(`(^|[^a-z0-9])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`).test(t)
        : t.includes(word);
      if (found) { hits.push({ word: word.trim(), kind }); sum[kind] = (sum[kind] || 0) + w; }
    }
  }
  const caps = Math.min(16, (text.match(/\b[A-Z]{3,}\b/g) || []).length * 4);
  const bangs = Math.min(16, (text.match(/!/g) || []).length * 4);
  const score = Math.min(100, Object.values(sum).reduce((a, b) => a + b, 0) + caps + bangs);
  const top = Object.entries(sum).sort((a, b) => b[1] - a[1])[0];
  return { score, hits, caps, bangs, lead: top ? top[0] : "none" };
}

/* ---------- EchoBreaker: likes narrow the feed ---------- */
export function dealFeed(likes, size, pull) {
  const w = likes.map((n) => pull ** n), sum = w.reduce((a, b) => a + b, 0);
  const exact = w.map((x) => (x / sum) * size), want = exact.map(Math.floor);
  const rest = exact.map((x, i) => [x - want[i], i]).sort((a, b) => b[0] - a[0]);
  let left = size - want.reduce((a, b) => a + b, 0);
  for (let k = 0; left > 0; left--, k++) want[rest[k][1]]++;
  return want;
}
/* Normalised Shannon entropy: 1 is an even mix, 0 is a single topic. */
export function diversity(counts) {
  const n = counts.reduce((a, b) => a + b, 0);
  const h = -counts.filter(Boolean).reduce((a, k) => a + (k / n) * Math.log(k / n), 0);
  return Math.max(0, h / Math.log(counts.length));
}

/* ---------- Timetable: many random runs, keep the best ---------- */
export const DAYS = 5, SLOTS = 6;
/* The gym is only free on Monday and Wednesday afternoon (days 1 and 3). */
export const GYM = new Set([10, 11, 22, 23]);
export const SUBJECTS = [
  { id: "math", n: 5, en: "Maths", ar: "رياضيات", c: "#1d5a8f" },
  { id: "phys", n: 4, en: "Physics", ar: "فيزياء", c: "#a63f2b" },
  { id: "bio", n: 4, en: "Science", ar: "علوم", c: "#2f7d4f" },
  { id: "arab", n: 3, en: "Arabic", ar: "عربية", c: "#8e1c46" },
  { id: "fren", n: 2, en: "French", ar: "فرنسية", c: "#6a4bc4" },
  { id: "engl", n: 2, en: "English", ar: "إنجليزية", c: "#0f8a8a" },
  { id: "hist", n: 2, en: "History", ar: "تاريخ", c: "#8a5a16" },
  { id: "sport", n: 2, en: "Sport", ar: "رياضة", c: "#ffce2e", gym: true },
];
export const LESSONS = SUBJECTS.reduce((a, s) => a + s.n, 0);

export function penalty(grid) {
  let p = 0;
  for (let d = 0; d < DAYS; d++) {
    const day = grid.slice(d * SLOTS, d * SLOTS + SLOTS);
    const last = day.findLastIndex((x) => x >= 0);
    day.forEach((x, s) => {
      if (x < 0) { if (s < last) p += 1; return; }            // a hole in the day
      if (SUBJECTS[x].id === "math" && s >= 3) p += 2;        // maths late in the day
      if (SUBJECTS[x].id === "phys" && s >= 4) p += 1;
    });
    SUBJECTS.forEach((_, k) => {                              // a double lesson that is split
      const at = day.flatMap((x, s) => (x === k ? [s] : []));
      if (at.length === 2 && at[1] - at[0] > 1) p += 2;
    });
  }
  return p;
}
function oneRun(open, sportAnywhere, rnd) {
  const grid = Array(DAYS * SLOTS).fill(-1), perDay = {};
  const jobs = SUBJECTS.flatMap((s, k) => Array(s.n).fill(k))
    .sort((a, b) => (SUBJECTS[b].gym ? 1 : 0) - (SUBJECTS[a].gym ? 1 : 0) || SUBJECTS[b].n - SUBJECTS[a].n || rnd() - 0.5);
  for (const k of jobs) {
    let best = -1, bestW = Infinity;
    for (const c of open) {
      if (grid[c] >= 0) continue;
      const d = Math.floor(c / SLOTS), s = c % SLOTS;
      if ((perDay[d + ":" + k] || 0) >= 2) continue;
      if (SUBJECTS[k].gym && !sportAnywhere && !GYM.has(c)) continue;
      const w = s * (SUBJECTS[k].gym ? 0 : 0.5) + (perDay[d + ":" + k] || 0) * 1.5 + rnd() * 3;
      if (w < bestW) { bestW = w; best = c; }
    }
    if (best < 0) return null;
    grid[best] = k;
    const key = Math.floor(best / SLOTS) + ":" + k;
    perDay[key] = (perDay[key] || 0) + 1;
  }
  return grid;
}
export function solveTimetable(blocked, sportAnywhere = false, runs = 200, rnd = Math.random) {
  const open = [...Array(DAYS * SLOTS).keys()].filter((c) => !blocked.has(c));
  if (open.length < LESSONS) return { why: "space", open: open.length };
  const gym = open.filter((c) => GYM.has(c)).length;
  if (!sportAnywhere && gym < 2) return { why: "sport", open: gym };
  let grid = null, best = Infinity, worst = -1, solved = 0;
  for (let i = 0; i < runs; i++) {
    const g = oneRun(open, sportAnywhere, rnd);
    if (!g) continue;
    solved++;
    const p = penalty(g);
    if (p < best) { best = p; grid = g; }
    if (p > worst) worst = p;
  }
  return grid ? { grid, best, worst, solved, runs } : { why: "tight", open: open.length };
}

/* ---------- Career agent: every requirement needs evidence ---------- */
export const NEEDS = [
  { id: "agents", en: "AI agents", ar: "وكلاء ذكاء اصطناعي", from: "career", pe: "Builds full application packages from verified evidence", pa: "يبني ملفات تقديم كاملة من أدلة موثقة" },
  { id: "rag", en: "RAG", ar: "RAG", from: "dzbac", pe: "62,399 retrieval chunks with a documented chunking policy", pa: "62,399 مقطعًا للاسترجاع بسياسة تقسيم موثقة" },
  { id: "llm", en: "LLM integration", ar: "دمج النماذج اللغوية", from: "baseera", pe: "Structured JSON output with a model fallback chain", pa: "مخرجات JSON منظمة مع سلسلة نماذج بديلة" },
  { id: "vision", en: "Vision models", ar: "نماذج الرؤية", from: "baseera", pe: "Reads screenshots and photos with a Qwen vision model", pa: "يقرأ لقطات الشاشة والصور بنموذج Qwen للرؤية" },
  { id: "react", en: "React, TypeScript", ar: "React وTypeScript", from: "analytics", pe: "Five-month full-stack platform build", pa: "منصة متكاملة خلال خمسة أشهر" },
  { id: "node", en: "Node.js", ar: "Node.js", from: "timetable", pe: "Backend wrapped around a scheduling engine", pa: "خادم يغلّف محرّك الجدولة" },
  { id: "python", en: "Python, FastAPI", ar: "Python وFastAPI", from: "career", pe: "A command line and a FastAPI web dashboard", pa: "سطر أوامر ولوحة ويب بـ FastAPI" },
  { id: "docker", en: "Docker", ar: "Docker", from: "timetable", pe: "Containerized for cloud deployment", pa: "مغلّف بحاويات للنشر السحابي" },
  { id: "android", en: "Android", ar: "أندرويد", from: "baseera", pe: "Working Capacitor app shown at the hackathon final", pa: "تطبيق Capacitor عُرض في نهائي الهاكاثون" },
  { id: "data", en: "Data cleaning", ar: "تنظيف البيانات", from: "dzbac", pe: "Hash-based duplicate detection over 2,103 files", pa: "كشف التكرار بالبصمة على 2,103 ملفات" },
  { id: "rtl", en: "Arabic interfaces", ar: "واجهات عربية", from: "timetable", pe: "Arabic-first, right-to-left control panel", pa: "لوحة تحكم عربية من اليمين إلى اليسار" },
  { id: "team", en: "International teams", ar: "فرق دولية", from: "baseera", pe: "Led the build with a team from five countries", pa: "قاد التطوير مع فريق من خمس دول" },
  { id: "k8s", en: "Kubernetes", ar: "Kubernetes", from: null },
  { id: "rust", en: "Rust", ar: "Rust", from: null },
];
export const JOBS = {
  agent: ["agents", "rag", "llm", "vision", "python", "k8s"],
  full: ["react", "node", "python", "docker", "rtl", "rust"],
  data: ["data", "rag", "python", "docker", "k8s"],
};
