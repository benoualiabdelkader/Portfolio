import { useEffect, useState, type PointerEvent } from "react";
import { PROJECTS, type Project } from "../content";
import { useT } from "../lang";
import { DzField } from "./DzField";
import { Icon } from "./Icon";

/** Every project is a world of its own colour. The bar on top follows the reader, and so does the planet behind. */
export function Work() {
  const t = useT(), [at, setAt] = useState(0);
  useEffect(() => { const seen = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setAt(PROJECTS.findIndex((p) => p.id === e.target.id)); }, { rootMargin: "-40% 0px -55% 0px" }); for (const p of PROJECTS) seen.observe(document.getElementById(p.id)!); if (PROJECTS.some((p) => "#" + p.id === location.hash)) document.getElementById(location.hash.slice(1))!.scrollIntoView(); return () => seen.disconnect(); }, []);
  useEffect(() => { dispatchEvent(new CustomEvent("world", { detail: at % 4 })); const bar = document.querySelector<HTMLElement>(".names")!, a = bar.children[at] as HTMLElement; bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: "smooth" }); }, [at]);
  return <section className="work" id="work"><h2>{t(["Six projects. Try each one.", "ستة مشاريع. جرّب كل واحد."])}</h2>
    <nav className="names glassy" aria-label={t(["Projects", "المشاريع"])}>{PROJECTS.map((x, i) => <a key={x.id} href={"#" + x.id} data-world={i % 4} aria-current={i === at ? "true" : undefined}><Icon n={x.icon} fill={i === at} /><b>{t(x.name)}</b></a>)}</nav>
    <div className="projects">{PROJECTS.map((p, i) => <One key={p.id} p={p} world={i % 4} />)}</div></section>;
}
/** The window leans towards the pointer, a few degrees. */
const lean = (e: PointerEvent<HTMLElement>) => { if (e.pointerType !== "mouse") return; const r = e.currentTarget.getBoundingClientRect(), s = e.currentTarget.style; s.setProperty("--y", `${((e.clientX - r.left) / r.width - 0.5) * 7}deg`); s.setProperty("--x", `${(0.5 - (e.clientY - r.top) / r.height) * 7}deg`); };
const rest = (e: PointerEvent<HTMLElement>) => { for (const n of ["--x", "--y"]) e.currentTarget.style.removeProperty(n); };
function One({ p, world }: { p: Project; world: number }) {
  const t = useT(), [live, setLive] = useState(false);
  return <article className={`project ${live ? "live" : ""}`} id={p.id} data-world={world}>
    <div className="about"><h3><span className="orb"><Icon n={p.icon} fill /></span>{t(p.name)}</h3><p className="promise">{t(p.proof)}</p><p className="lede">{t(p.line)}</p>
      {!p.soon && <><ul className="facts">{p.facts.map((f) => <li key={f[0]}><Icon n="check" />{t(f)}</li>)}</ul>
        <div className="acts"><a className="btn" href={p.open} target="_blank" rel="noopener">{p.id === "dzbac" ? <img src="./logos/hf.svg" alt="" width="22" height="22" /> : <Icon n="arrow-square-out" />}{p.id === "dzbac" ? t(["Dataset on Hugging Face", "البيانات على Hugging Face"]) : t(["Open the app", "افتح التطبيق"])}</a>{p.code ? <a className="btn line" href={p.code} target="_blank" rel="noopener"><Icon n="github-logo" />{t(["Code", "الكود"])}</a> : <span className="private"><Icon n="lock-simple" />{t(["Private code, shown on request", "الكود خاص، أعرضه عند الطلب"])}</span>}{p.more && <a className="btn line" href={p.more[1]} target="_blank" rel="noopener"><Icon n="android-logo" />{t(p.more[0])}</a>}</div>
        <dl><div><dt>{t(["Role", "الدور"])}</dt><dd>{t(p.role)}</dd></div><div><dt>{t(["When", "الفترة"])}</dt><dd>{t(p.when)}</dd></div><div><dt>{t(["Made with", "أُنجز بـ"])}</dt><dd lang="en" dir="ltr">{p.stack}</dd></div></dl></>}</div>
    <div className="stand" onPointerMove={live ? undefined : lean} onPointerLeave={rest}><div className={`window glassy ${p.soon ? "soon" : ""}`}>{p.id === "dzbac" ? <DzField /> : p.soon ? <div className="wait"><Icon n={p.icon} /><span>{t(["Coming soon", "قريبا"])}</span></div> : <><div className="strip"><span lang="en" dir="ltr">{p.open!.replace(/^https:\/\/|\/$/g, "")}</span><button className="tryit" onClick={() => setLive(!live)} aria-pressed={live}><Icon n={live ? "stop-circle" : "play-circle"} fill />{live ? t(["Close", "أغلق"]) : t(["Try it here", "جرّبه هنا"])}</button></div><div className="view">{live ? <iframe src={p.open} title={t(p.name)} /> : <a href={p.open} target="_blank" rel="noopener" aria-label={t([`Open ${p.name[0]}`, `افتح ${p.name[1]}`])}><img src={`./work/${p.shot}.webp`} alt="" loading="lazy" width="1280" height="800" /></a>}</div></>}</div></div>
  </article>;
}
