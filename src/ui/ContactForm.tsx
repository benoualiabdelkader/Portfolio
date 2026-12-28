import { useState, type FormEvent } from "react";
import { CONTACT, type T } from "../content";
import { useT } from "../lang";
import { whatsappLink } from "../message";
import { Icon } from "./Icon";

const ABOUT: [T, string][] = [[["A project", "مشروع"], "rocket-launch"], [["A job or internship", "عمل أو تربص"], "briefcase"], [["Working together", "تعاون"], "handshake"], [["Something else", "أمر آخر"], "chat-circle-dots"]];
/** The form writes the message, and WhatsApp carries it. Nothing is stored or sent by this site. */
export function ContactForm() {
  const t = useT(), [name, setName] = useState(""), [reply, setReply] = useState(""), [about, setAbout] = useState(0), [text, setText] = useState(""), [sent, setSent] = useState("");
  const send = (e: FormEvent) => { e.preventDefault(); const link = whatsappLink(CONTACT.find((c) => c[0] === "WhatsApp")![2], [[t(["Name", "الاسم"]), name], [t(["Reply to", "الرد على"]), reply], [t(["About", "الموضوع"]), t(ABOUT[about][0])]], text); setSent(link); const w = window.open(link, "_blank"); if (w) w.opener = null; };
  return <form className="form" onSubmit={send}>
    <label><span>{t(["Your name", "اسمك"])}</span><input value={name} onChange={(e) => setName(e.target.value)} required pattern=".*\S.*" maxLength={80} autoComplete="name" /></label>
    <label><span>{t(["Email or phone, if you like", "بريدك أو هاتفك، إن أردت"])}</span><input value={reply} onChange={(e) => setReply(e.target.value)} maxLength={120} autoComplete="email" dir="auto" /></label>
    <fieldset><legend>{t(["What is it about?", "ما الموضوع؟"])}</legend><div>{ABOUT.map(([n, i], k) => <label key={i}><input type="radio" name="about" checked={about === k} onChange={() => setAbout(k)} /><Icon n={i} fill />{t(n)}</label>)}</div></fieldset>
    <label className="wide"><span>{t(["Your message", "رسالتك"])}</span><textarea value={text} onChange={(e) => setText(e.target.value)} required maxLength={1500} rows={5} dir="auto" /></label>
    <div className="wide send"><button className="btn"><Icon n="whatsapp-logo" fill />{t(["Send on WhatsApp", "أرسل عبر واتساب"])}</button><p role="status">{sent ? <>{t(["Your message is ready in WhatsApp. Press send there.", "رسالتك جاهزة في واتساب. اضغط إرسال هناك."])} <a href={sent} target="_blank" rel="noopener">{t(["Open it again", "افتحه مرة أخرى"])}</a></> : t(["WhatsApp opens with your message already written.", "يفتح واتساب ورسالتك مكتوبة."])}</p></div>
  </form>;
}
