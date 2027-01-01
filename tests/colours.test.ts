import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
const read = (f: string) => readFileSync(f, "utf8"), RAW = /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(/gi, named = Object.fromEntries([...read("src/colours.css").matchAll(/--([a-z-]+): (#[0-9A-F]{6})/g)].map((m) => [m[1], m[2]]));
const light = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: string, b: string) => { const [x, y] = [light(named[a]), light(named[b])].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
test("the page uses the twelve named colours and no other", () => { expect(Object.keys(named)).toHaveLength(12); expect(read("src/app.css").match(RAW)).toBeNull(); });
test("the loading screen repeats the same values", () => { for (const [, n, v] of read("index.html").matchAll(/--([a-z-]+): (#[0-9A-F]{6})/g)) expect(named[n], n).toBe(v); });
test("text can be read on every surface it is placed on", () => { for (const [a, b] of [["white", "black"], ["white", "panel"], ["white", "wine"], ["white", "wine-light"], ["white", "wine-dark"], ["soft", "black"], ["soft", "panel"], ["soft", "wine-deep"], ["rose", "black"], ["rose", "wine-deep"]]) expect(contrast(a, b), `${a} on ${b}`).toBeGreaterThan(4.5); });
