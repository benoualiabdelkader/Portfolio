import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import * as C from "../src/content";
import { whatsappLink } from "../src/message";

/** Every [English, Arabic] pair found anywhere in the content. */
const pairs = (v: unknown): [string, string][] => Array.isArray(v) ? (v.length === 2 && v.every((x) => typeof x === "string") ? [v as [string, string]] : v.flatMap(pairs)) : v && typeof v === "object" ? Object.values(v).flatMap(pairs) : [];
const { PROJECTS, DZBAC, SKILLS, PATH, CERTS, EARLIER, CONTACT } = C;

test("every picture the content names is in the repository", () => {
  const files = [...PROJECTS.flatMap((p) => (p.shot ? [`work/${p.shot}.webp`] : [])), ...PATH.flatMap((g) => g.steps).concat(CERTS as never).flatMap((x) => (x.logo ? [`logos/${x.logo}`] : [])), ...CERTS.flatMap((c) => c.items).flatMap((x) => (x.img ? [`certificates/${x.img}`] : [])), ...SKILLS.flatMap((k) => k.tools).flatMap(([, i]) => (i.startsWith("tool:") ? [`logos/tools/${i.slice(5)}.svg`] : [])), "logos/hf.svg", "photo.webp", "og.jpg", "favicon.svg"];
  expect(files.filter((f) => !existsSync("public/" + f))).toEqual([]);
});
test("every proof points at a project that exists", () => {
  const ids = new Set([...PROJECTS.map((p) => p.id), ...EARLIER.map((e) => e.id)]);
  expect([...SKILLS.flatMap((s) => s.proof), ...PATH.flatMap((g) => g.steps.flatMap((s) => s.shows ?? []))].filter((id) => !ids.has(id))).toEqual([]);
});
test("every link is https", () => { const links = JSON.stringify(C).match(/"[a-z]+:\/\/[^"]+"/g) ?? []; expect(links.length).toBeGreaterThan(30); expect(links.filter((l) => !l.startsWith('"https://'))).toEqual([]); });
test("every step and issuer has a logo or an icon", () => { for (const x of [...PATH.flatMap((g) => g.steps), ...CERTS]) expect(!!x.logo || !!x.icon).toBe(true); });
test("every stop on the path has a story to open", () => { for (const x of PATH.flatMap((g) => g.steps)) expect(x.more.length, x.what[0]).toBeGreaterThan(1); });
test("a project is either ready to open or marked as coming", () => { for (const p of PROJECTS) expect(!!p.open, p.id).toBe(!p.soon); });
test("the dataset's three groupings count the same 2,103 files", () => { for (const d of DZBAC) expect(d.rows.reduce((n, r) => n + r[1], 0)).toBe(2103); });
test("both languages are filled in, without long dashes", () => { for (const [a, b] of pairs(C)) { expect(a && b, a).toBeTruthy(); expect(a + b).not.toMatch(/[\u2013\u2014]/); } expect(CONTACT.length).toBeGreaterThan(3); });
test("every icon used exists in the icon font", () => {
  const css = readFileSync("node_modules/@phosphor-icons/web/src/bold/style.css", "utf8"), src = ["App", "ui/Work", "ui/Step", "ui/ContactForm"].map((f) => readFileSync(`src/${f}.tsx`, "utf8")).join(""), used = [...PROJECTS.map((p) => p.icon), ...CONTACT.map((c) => c[1]), ...PATH.map((g) => g.icon), ...PATH.flatMap((g) => g.steps.flatMap((x) => x.more.map((m) => m[0]))), ...SKILLS.flatMap((k) => [k.icon, ...k.tools.map((x) => x[1]).filter((i) => !i.startsWith("tool:"))]), ...[...PATH.flatMap((g) => g.steps), ...CERTS].flatMap((x) => x.icon ?? []), ...[...src.matchAll(/ n="([a-z-]+)"/g)].map((m) => m[1]), "stop-circle", "play-circle", "rocket-launch", "briefcase", "handshake", "chat-circle-dots"];
  expect(used.filter((n) => !css.includes(`.ph-${n}:before`))).toEqual([]);
});
test("the form's message survives the trip to WhatsApp", () => {
  const u = new URL(whatsappLink("https://wa.me/000", [["Name", " Lina & co "], ["Reply to", "  "], ["About", "عمل"]], "50% + 1?\nمرحبا #2"));
  expect(u.host).toBe("wa.me"); expect(u.searchParams.get("text")).toBe("Name: Lina & co\nAbout: عمل\n\n50% + 1?\nمرحبا #2"); expect(u.href).not.toContain("+");
});
