import { useEffect, useState } from "react";
import { PROJECTS } from "../content";
import { useT } from "../lang";
import { DzField } from "./DzField";
import { Icon } from "./Icon";

export const goTo = (id: string) => { history.replaceState(null, "", "#" + id); dispatchEvent(new HashChangeEvent("hashchange")); document.getElementById("work")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
const fromHash = () => Math.max(0, PROJECTS.findIndex((p) => "#" + p.id === location.hash));
export function Work() {
  const t = useT(), [at, setAt] = useState(fromHash), [live, setLive] = useState(false), p = PROJECTS[at];
  useEffect(() => { const f = () => { if (PROJECTS.some((x) => "#" + x.id === location.hash)) { setAt(fromHash()); setLive(false); } }; addEventListener("hashchange", f); if (location.hash.length > 1 && PROJECTS.some((x) => "#" + x.id === location.hash)) setTimeout(() => document.getElementById("work")?.scrollIntoView(), 60); return () => removeEventListener("hashchange", f); }, []);
  const pick = (i: number) => { setAt(i); setLive(false); history.replaceState(null, "", "#" + PROJECTS[i].id); };
  const keys = (e: React.KeyboardEvent) => { const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0; if (!d) return; e.preventDefault(); const n = (at + d + PROJECTS.length) % PROJECTS.length; pick(n); (e.currentTarget.children[n] as HTMLElement).focus(); };
  return <section className="work" id="work"><h2>{t(["Six projects. Try each one.", "ستة مشاريع. جرّب كل واحد."])}</h2>
    <div className="viewer"><div className="names" role="tablist" aria-orientation="vertical" aria-label={t(["Projects", "المشاريع"])} onKeyDown={keys}>{PROJECTS.map((x, i) => <button key={x.id} role="tab" id={"tab-" + x.id} aria-selected={i === at} aria-controls="project" tabIndex={i === at ? 0 : -1} onClick={() => pick(i)}><Icon n={x.icon} fill={i === at} /><span><b>{t(x.name)}</b><small>{t(x.proof)}</small></span></button>)}</div>
      <div className="project" id="project" role="tabpanel" aria-labelledby={"tab-" + p.id} key={p.id}>
        <div className={`window glassy ${p.soon ? "soon" : ""}`}>{p.id === "dzbac" ? <DzField /> : p.soon ? <div className="wait"><Icon n={p.icon} /><span>{t(["Coming soon", "قريبا"])}</span></div> : <><div className="strip"><span lang="en" dir="ltr">{p.open!.replace(/^https:\/\/|\/$/g, "")}</span><button className="tryit" onClick={() => setLive(!live)} aria-pressed={live}><Icon n={live ? "stop-circle" : "play-circle"} fill />{live ? t(["Close", "أغلق"]) : t(["Try it here", "جرّبه هنا"])}</button></div><div className="view">{live ? <iframe src={p.open} title={t(p.name)} /> : <a href={p.open} target="_blank" rel="noopener" aria-label={t([`Open ${p.name[0]}`, `افتح ${p.name[1]}`])}><img src={`./work/${p.shot}.webp`} alt="" width="1280" height="800" /></a>}</div></>}</div>
        <div className="about"><div><h3>{t(p.name)}</h3><p className="lede">{t(p.line)}</p>{!p.soon && <div className="acts"><a className="btn" href={p.open} target="_blank" rel="noopener">{p.id === "dzbac" ? <img src="./logos/hf.svg" alt="" width="22" height="22" /> : <Icon n="arrow-square-out" />}{p.id === "dzbac" ? t(["Dataset on Hugging Face", "البيانات على Hugging Face"]) : t(["Open the app", "افتح التطبيق"])}</a>{p.code ? <a className="btn line" href={p.code} target="_blank" rel="noopener"><Icon n="github-logo" />{t(["Code", "الكود"])}</a> : <span className="private"><Icon n="lock-simple" />{t(["Private code, shown on request", "الكود خاص، أعرضه عند الطلب"])}</span>}{p.more && <a className="btn line" href={p.more[1]} target="_blank" rel="noopener"><Icon n="android-logo" />{t(p.more[0])}</a>}</div>}</div>
          {!p.soon && <div><ul className="facts">{p.facts.map((f) => <li key={f[0]}><Icon n="check" />{t(f)}</li>)}</ul><dl><div><dt>{t(["Role", "الدور"])}</dt><dd>{t(p.role)}</dd></div><div><dt>{t(["When", "الفترة"])}</dt><dd>{t(p.when)}</dd></div><div><dt>{t(["Made with", "أُنجز بـ"])}</dt><dd lang="en" dir="ltr">{p.stack}</dd></div></dl></div>}</div>
      </div></div></section>;
}
