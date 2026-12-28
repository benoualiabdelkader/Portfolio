import { useEffect, useState } from "react";
import { CERTS, CONTACT, EARLIER, PATH, PRAISE, PROJECTS, SKILLS, type T } from "./content";
import { LangContext, useT, type Lang } from "./lang";
import { Backdrop } from "./ui/Backdrop";
import { reveal } from "./reveal";
import { ContactForm } from "./ui/ContactForm";
import { Icon } from "./ui/Icon";
import { Plate } from "./ui/Plate";
import { Step } from "./ui/Step";
import { Tool } from "./ui/Tool";
import { Work } from "./ui/Work";

const NAV: [string, T][] = [["work", ["Projects", "المشاريع"]], ["skills", ["Skills", "المهارات"]], ["path", ["Path", "المسار"]], ["certificates", ["Certificates", "الشهادات"]], ["contact", ["Contact", "تواصل"]]];
const saved = (): Lang => { try { const l = localStorage.getItem("portfolio.lang"); if (l === "ar" || l === "en") return l; } catch { /* storage is off */ } return /^ar/.test(navigator.language) ? "ar" : "en"; };
export function App() {
  const [lang, setLang] = useState(saved);
  useEffect(() => { dispatchEvent(new Event("page-ready")); return reveal(); }, []);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; try { localStorage.setItem("portfolio.lang", lang); } catch { /* storage is off */ } }, [lang]);
  return <LangContext value={lang}><Backdrop /><Page lang={lang} onLang={() => setLang(lang === "ar" ? "en" : "ar")} /></LangContext>;
}
const projectOf = (id: string) => PROJECTS.find((p) => p.id === id);
/** A button that opens the project which proves the claim beside it. */
function Proof({ id }: { id: string }) { const t = useT(), old = EARLIER.find((e) => e.id === id), p = projectOf(id); return old ? <a className="proof" href={old.link} target="_blank" rel="noopener">{old.name}<Icon n="arrow-up-right" /></a> : p ? <a className="proof" href={"#" + id}><Icon n={p.icon} fill />{t(p.name)}</a> : null; }

function Page({ lang, onLang }: { lang: Lang; onLang: () => void }) {
  const t = useT(), [shown, setShown] = useState<string | null>(null), [here, setHere] = useState("");
  useEffect(() => { const seen = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setHere(e.target.id); }, { rootMargin: "-35% 0px -60% 0px" }); for (const x of document.querySelectorAll("main > section")) seen.observe(x); return () => seen.disconnect(); }, []);
  return <><a className="skip" href="#work">{t(["Skip to projects", "انتقل إلى المشاريع"])}</a>
    <header className="top glassy"><a className="me" href="#home"><img src="./photo.jpg" alt="" width="40" height="40" />{t(["Abdelkader Benouali", "عبد القادر بن والي"])}</a><nav aria-label={t(["Sections", "الأقسام"])}>{NAV.map(([id, n]) => <a key={id} href={"#" + id} aria-current={id === here ? "true" : undefined}>{t(n)}</a>)}</nav><button className="lang" lang={lang === "ar" ? "en" : "ar"} onClick={onLang}>{lang === "ar" ? "English" : "العربية"}</button></header>
    <main>
      <section className="hero" id="home"><div><h1>{t(["Abdelkader Benouali", "عبد القادر بن والي"])}</h1><p className="motto">{t(["I build AI that shows its work.", "أبني ذكاءً اصطناعيا يُظهر دليله."])}</p><p>{t(["AI developer from Beni Saf, Algeria. Every skill here opens the project that proves it.", "مطوّر ذكاء اصطناعي من بني صاف، الجزائر. كل مهارة هنا تفتح المشروع الذي يثبتها."])}</p><div className="acts"><a className="btn" href="#work">{t(["See the projects", "شاهد المشاريع"])}</a><a className="btn line glassy" href="#contact">{t(["Contact me", "تواصل معي"])}</a></div><Social /></div>
        <div className="ring"><img src="./photo.jpg" alt={t(["Abdelkader Benouali, wearing a hat and glasses under a clear sky", "عبد القادر بن والي بقبعة ونظارات تحت سماء صافية"])} width="800" height="800" fetchPriority="high" /></div></section>
      <Work />
      <section id="skills" className="skills"><h2>{t(["What I can do, and where it shows", "ما أستطيع فعله، وأين يظهر"])}</h2><div className="cards">{SKILLS.map((k) => <article key={k.name[0]} className="glassy"><span className="plate drawn"><Icon n={k.icon} fill /></span><h3>{t(k.name)}</h3><ul lang="en" dir="ltr">{k.tools.map(([n, i]) => <Tool key={n} name={n} icon={i} />)}</ul><div className="row">{k.proof.map((id) => <Proof key={id} id={id} />)}</div></article>)}</div></section>
      <section id="path" className="path"><h2>{t(["The path so far", "المسار حتى اليوم"])}</h2>{PATH.map((g) => <div className="leg" key={g.title[0]}><h3><Icon n={g.icon} fill />{t(g.title)}</h3><ol className="stops">{g.steps.map((s) => <Step key={s.what[0]} s={s}>{s.shows?.map((id) => <Proof key={id} id={id} />)}</Step>)}</ol></div>)}</section>
      <section className="praise glassy" aria-label={t(["Recommendation", "توصية"])}><Icon n="quotes" fill /><figure><blockquote>{t(PRAISE.line)}</blockquote><figcaption><b lang="en" dir="ltr">{PRAISE.by}</b><span>{t(PRAISE.role)}</span><span>{t(PRAISE.when)}{lang === "ar" && "، مترجم من الإنجليزية"}</span></figcaption></figure><details><summary><Icon n="caret-down" />{t(["Read it all", "اقرأها كاملة بالإنجليزية"])}</summary><div lang="en" dir="ltr">{PRAISE.full.map((p) => <p key={p}>{p}</p>)}</div></details><a className="proof" href={PRAISE.link} target="_blank" rel="noopener"><Icon n="linkedin-logo" fill />{t(["On LinkedIn", "على LinkedIn"])}</a></section>
      <section id="certificates" className="certs"><h2>{t(["Certificates", "الشهادات"])}</h2><div className="issuers">{CERTS.map((c) => <article key={c.by[0]} className="glassy"><div className="issuer"><Plate logo={c.logo} icon={c.icon} wide />{!c.logo && <p>{t(c.by)}</p>}</div><ul>{c.items.map((x) => <li key={x.name[0]}><h3>{t(x.name)}</h3>{x.when && <p>{t(x.when)}</p>}{x.parts && <p className="parts" lang="en" dir="ltr">{x.parts.map(([n, l]) => <a key={n} href={l} target="_blank" rel="noopener">{n}</a>)}</p>}<div className="row">{x.link && <a className="proof" href={x.link} target="_blank" rel="noopener"><Icon n="seal-check" fill />{t(["Verify", "تحقق"])}</a>}{x.img && <button className="proof" onClick={() => setShown(x.img!)}><Icon n="image" />{t(["See it", "شاهدها"])}</button>}</div></li>)}</ul></article>)}</div></section>
      <section className="earlier"><h2>{t(["Earlier work", "أعمال سابقة"])}</h2><ul>{EARLIER.map((e) => <li key={e.name}><a href={e.link} target="_blank" rel="noopener"><b lang="en" dir="ltr">{e.name}</b><span>{t(e.what)}</span><Icon n="arrow-up-right" /></a></li>)}</ul></section>
      <section id="contact" className="contact glassy"><div><h2>{t(["Tell me what you are building.", "أخبرني ماذا تبني."])}</h2><p>{t(["Fill in the form, or find me here.", "املأ الاستمارة، أو تجدني هنا."])}</p><ul>{CONTACT.map(([n, i, l]) => <li key={n}><a className="btn line" href={l} target="_blank" rel="noopener"><Mark n={n} i={i} />{n}</a></li>)}</ul></div><ContactForm /></section>
    </main>
    {shown && <Shown img={shown} onClose={() => setShown(null)} />}</>;
}
const Mark = ({ n, i }: { n: string; i: string }) => n === "Hugging Face" ? <img src="./logos/hf.svg" alt="" width="24" height="24" /> : <Icon n={i} fill />;
/** The profiles, right under the contact button. */
function Social() { const t = useT(); return <ul className="social" aria-label={t(["Profiles", "حساباتي"])}>{CONTACT.map(([n, i, l]) => <li key={n}><a href={l} target="_blank" rel="noopener" aria-label={n} title={n}><Mark n={n} i={i} /></a></li>)}</ul>; }
function Shown({ img, onClose }: { img: string; onClose: () => void }) { const t = useT(); return <dialog ref={(d) => { if (d && !d.open) d.showModal(); }} aria-label={t(["Certificate", "شهادة"])} onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}><img src={`./certificates/${img}`} alt="" /><button className="btn" autoFocus onClick={onClose}>{t(["Close", "أغلق"])}</button></dialog>; }
