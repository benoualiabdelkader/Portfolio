import { useEffect, useRef, useState } from "react";
import { DZBAC } from "../content";
import { useT } from "../lang";
/** One ramp from rose through burgundy to deep wine: the larger the group, the lighter its dots. */
const STOPS = [[240, 163, 180], [179, 32, 63], [84, 16, 34]], shade = (i: number, n: number) => { const p = n < 2 ? 0 : (i / (n - 1)) * 2, k = Math.min(1, Math.floor(p)); return `rgb(${STOPS[k].map((v, c) => Math.round(v + (STOPS[k + 1][c] - v) * (p - k))).join(" ")})`; };
/** One dot for each of the 2,103 source files. The dots walk to their new group when you sort them again. */
export function DzField() {
  const t = useT(), ref = useRef<HTMLCanvasElement>(null), dots = useRef<{ x: number; y: number }[]>([]), [by, setBy] = useState(0), [hot, setHot] = useState(-1), rows = DZBAC[by].rows, total = rows.reduce((n, r) => n + r[1], 0);
  useEffect(() => {
    const c = ref.current!, g = c.getContext("2d")!; let id = 0; const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const run = () => {
      cancelAnimationFrame(id); const w = c.clientWidth, h = c.clientHeight, k = Math.min(2, devicePixelRatio); if (!w) return; c.width = w * k; c.height = h * k; g.setTransform(k, 0, 0, k, 0, 0);
      const step = Math.sqrt((w * h) / (total * 1.06)), per = Math.max(1, Math.floor(h / step)), goal: { x: number; y: number; r: number }[] = []; rows.forEach((row, r) => { for (let i = 0; i < row[1]; i++) { const n = goal.length; goal.push({ x: (Math.floor(n / per) + 0.5) * step, y: ((n % per) + 0.5) * step, r }); } });
      const at = goal.map((_, i) => dots.current[i] ?? { x: Math.random() * w, y: Math.random() * h }); dots.current = at; const t0 = performance.now(), from = at.map((p) => ({ ...p }));
      const draw = (now: number) => { const p = still ? 1 : Math.min(1, (now - t0) / 900); g.clearRect(0, 0, w, h); goal.forEach((q, i) => { const e = Math.min(1, Math.max(0, p * 1.5 - (i / total) * 0.5)), s = 1 - (1 - e) ** 3, d = at[i]; d.x = from[i].x + (q.x - from[i].x) * s; d.y = from[i].y + (q.y - from[i].y) * s; g.globalAlpha = hot < 0 || hot === q.r ? 1 : 0.16; g.fillStyle = shade(q.r, rows.length); g.beginPath(); g.arc(d.x, d.y, step * 0.36, 0, 7); g.fill(); }); if (p < 1) id = requestAnimationFrame(draw); }; id = requestAnimationFrame(draw);
    }; run(); const ro = new ResizeObserver(run); ro.observe(c); return () => { cancelAnimationFrame(id); ro.disconnect(); };
  }, [by, hot]);
  return <div className="field"><div className="sort" role="group" aria-label={t(["Sort the files", "رتّب الملفات"])}>{DZBAC.map((d, i) => <button key={i} aria-pressed={by === i} onClick={() => { setBy(i); setHot(-1); }}>{t(d.by)}</button>)}</div><canvas ref={ref} role="img" aria-label={t([`2,103 files as dots`, "2103 ملف على شكل نقاط"])} /><ul>{rows.map((r, i) => <li key={i}><button aria-pressed={hot === i} onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(-1)} onFocus={() => setHot(i)} onBlur={() => setHot(-1)} onClick={() => setHot(i)}><i style={{ background: shade(i, rows.length) }} />{t(r[0])}<b>{r[1]}</b></button></li>)}</ul></div>;
}
