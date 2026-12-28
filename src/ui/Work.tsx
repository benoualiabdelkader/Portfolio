import { useEffect, useState } from "react";
import { PROJECTS, type Project } from "../content";
import { useT } from "../lang";
import { DzField } from "./DzField";
import { Icon } from "./Icon";

/** Every project is on the page, one under the other. The list beside them follows the reader. */
export function Work() {
  const t = useT(), [at, setAt] = useState(PROJECTS[0].id);
  useEffect(() => { const seen = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setAt(e.target.id); }, { rootMargin: "-35% 0px -60% 0px" }); for (const p of PROJECTS) seen.observe(document.getElementById(p.id)!); if (PROJECTS.some((p) => "#" + p.id === location.hash)) document.getElementById(location.hash.slice(1))!.scrollIntoView(); return () => seen.disconnect(); }, []);
  return <section className="work" id="work"><h2>{t(["Six projects. Try each one.", "ستة مشاريع. جرّب كل واحد."])}</h2>
    <div className="viewer"><nav className="names" aria-label={t(["Projects", "المشاريع"])}>{PROJECTS.map((x) => <a key={x.id} href={"#" + x.id} aria-current={x.id === at ? "true" : undefined}><Icon n={x.icon} fill={x.id === at} /><span><b>{t(x.name)}</b><small>{t(x.proof)}</small></span></a>)}</nav>
      <div className="projects">{PROJECTS.map((p) => <One key={p.id} p={p} />)}</div></div></section>;
}
function One({ p }: { p: Project }) {
  const t = useT(), [live, setLive] = useState(false);
  return <article className="project" id={p.id}>
        <div className={`window glassy ${p.soon ? "soon" : ""}`}>{p.id === "dzbac" ? <DzField /> : p.soon ? <div className="wait"><Icon n={p.icon} /><span>{t(["Coming soon", "قريبا"])}</span></div> : <><div className="strip"><span lang="en" dir="ltr">{p.open!.replace(/^https:\/\/|\/$/g, "")}</span><button className="tryit" onClick={() => setLive(!live)} aria-pressed={live}><Icon n={live ? "stop-circle" : "play-circle"} fill />{live ? t(["Close", "أغلق"]) : t(["Try it here", "جرّبه هنا"])}</button></div><div className="view">{live ? <iframe src={p.open} title={t(p.name)} /> : <a href={p.open} target="_blank" rel="noopener" aria-label={t([`Open ${p.name[0]}`, `افتح ${p.name[1]}`])}><img src={`./work/${p.shot}.webp`} alt="" loading="lazy" width="1280" height="800" /></a>}</div></>}</div>
        <div className="about"><div><h3><Icon n={p.icon} fill />{t(p.name)}</h3><p className="lede">{t(p.line)}</p>{!p.soon && <div className="acts"><a className="btn" href={p.open} target="_blank" rel="noopener">{p.id === "dzbac" ? <img src="./logos/hf.svg" alt="" width="22" height="22" /> : <Icon n="arrow-square-out" />}{p.id === "dzbac" ? t(["Dataset on Hugging Face", "البيانات على Hugging Face"]) : t(["Open the app", "افتح التطبيق"])}</a>{p.code ? <a className="btn line" href={p.code} target="_blank" rel="noopener"><Icon n="github-logo" />{t(["Code", "الكود"])}</a> : <span className="private"><Icon n="lock-simple" />{t(["Private code, shown on request", "الكود خاص، أعرضه عند الطلب"])}</span>}{p.more && <a className="btn line" href={p.more[1]} target="_blank" rel="noopener"><Icon n="android-logo" />{t(p.more[0])}</a>}</div>}</div>
          {!p.soon && <div><ul className="facts">{p.facts.map((f) => <li key={f[0]}><Icon n="check" />{t(f)}</li>)}</ul><dl><div><dt>{t(["Role", "الدور"])}</dt><dd>{t(p.role)}</dd></div><div><dt>{t(["When", "الفترة"])}</dt><dd>{t(p.when)}</dd></div><div><dt>{t(["Made with", "أُنجز بـ"])}</dt><dd lang="en" dir="ltr">{p.stack}</dd></div></dl></div>}</div>
  </article>;
}
