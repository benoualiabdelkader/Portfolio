import { useId, useState, type ReactNode } from "react";
import type { Step as Data } from "../content";
import { useT } from "../lang";
import { Icon } from "./Icon";
import { Plate } from "./Plate";
/** One stop on the path. Press it to read what happened there. */
export function Step({ s, children }: { s: Data; children?: ReactNode }) {
  const t = useT(), id = useId(), [open, setOpen] = useState(false);
  return <li className={`stop glassy ${open ? "open" : ""}`}><button className="head" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}><Plate logo={s.logo} icon={s.icon} /><span className="what"><strong>{t(s.what)}</strong><span>{t(s.where)}</span>{s.note && <small>{t(s.note)}</small>}</span><span className="when">{t(s.when)}</span><Icon n="caret-down" /></button>
    <div className="story" id={id} inert={!open}><div><ol>{s.more.map(([icon, text]) => <li key={text[0]}><span><Icon n={icon} fill /></span><p>{t(text)}</p></li>)}</ol>{s.link && <a className="proof" href={s.link} target="_blank" rel="noopener">{t(["Official site", "الموقع الرسمي"])}<Icon n="arrow-up-right" /></a>}</div></div>
    {children && <div className="row">{children}</div>}</li>;
}
