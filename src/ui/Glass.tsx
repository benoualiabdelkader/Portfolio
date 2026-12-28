import { useEffect, useRef } from "react";
/** The page works without WebGL: the still picture under the canvas stays. */
export function Glass() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { let stop = () => {}, gone = false; const go = () => import("../glass").then((m) => { if (gone || !ref.current) return; try { stop = m.glass(ref.current); } catch { /* no WebGL here */ } }).catch(() => {}); const t = setTimeout(go, 120); return () => { gone = true; clearTimeout(t); stop(); }; }, []);
  return <div className="back" aria-hidden="true"><canvas ref={ref} /></div>;
}
