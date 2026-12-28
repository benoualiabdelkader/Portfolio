/** Burgundy silk under a slow light, with a second sheet far behind it and dust in the beam. One triangle and one shader, drawn small and scaled up. */
const FRAG = `precision highp float; uniform vec2 size, light; uniform float t, dim, dir;
float fold(vec2 p) { p.x += .55 * sin(p.y * .9 + t * .11) + .22 * sin(p.y * 2.1 - t * .07); p.y += .3 * sin(p.x * 1.1 + t * .05); return .5 * sin(p.x * 2.3 + p.y * 1.5) + .24 * sin(p.x * 4.1 - p.y * .9 + 1.7 + t * .09) + .13 * sin(p.x * 7.3 + p.y * 2.2 - t * .06) + .05 * sin(p.x * 13. - p.y * 3.1 + t * .08); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float dust(vec2 p, float n) { p = p * n + vec2(t * .05, t * .11); vec2 c = floor(p), f = fract(p) - .5; float r = hash(c); vec2 o = vec2(hash(c + 3.1), hash(c + 7.7)) * .7 - .35; return step(.72, r) * smoothstep(.07 + .05 * r, 0., length(f - o)) * (.45 + .55 * sin(t * (.5 + r) + r * 40.)); }
void main() {
  vec2 q = gl_FragCoord.xy / size, p = (gl_FragCoord.xy - .5 * size) / min(size.y, size.x * 1.2) * 2.1; p.x *= dir; vec2 e = vec2(.012, 0.);
  float h = fold(p); vec3 n = normalize(vec3(h - fold(p + e.xy), h - fold(p + e.yx), .017)), l = normalize(vec3(light.x * dir * .5 - .45, light.y * .4 + .55, .62)), v = vec3(0., 0., 1.);
  float d = max(dot(n, l), 0.), s = pow(max(dot(n, normalize(l + v)), 0.), 30.), rim = pow(1. - max(n.z, 0.), 2.2);
  vec3 c = mix(vec3(.012, .005, .008), vec3(.36, .045, .12), d * d) + vec3(.66, .17, .28) * s * .5 + vec3(.24, .025, .075) * rim * .75;
  float far = fold(p * .55 + vec2(4., 1.7)); c += vec3(.13, .012, .035) * smoothstep(.1, .9, far) * (1. - d);
  float beam = smoothstep(.55, 0., abs(p.x * .8 + p.y * .55 - .75 - .15 * sin(t * .13))); c += vec3(.17, .03, .06) * beam * beam; c += vec3(.95, .55, .62) * (dust(p, 4.) * .5 + dust(p + 9., 7.) * .32) * (.25 + beam);
  float x = dir > 0. ? q.x : 1. - q.x; c *= mix(.2, 1., smoothstep(.1, .85, x + .18 * (q.y - .5))) * dim;
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 160.; gl_FragColor = vec4(c + vec3(.012, .006, .008), 1.); }`;
export function silk(canvas: HTMLCanvasElement): () => void {
  const g = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }); if (!g) { canvas.hidden = true; return () => {}; }
  const make = (type: number, src: string) => { const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); return s; }, prog = g.createProgram()!;
  g.attachShader(prog, make(g.VERTEX_SHADER, "attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }")); g.attachShader(prog, make(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(prog); if (!g.getProgramParameter(prog, g.LINK_STATUS)) { canvas.hidden = true; return () => {}; }
  g.useProgram(prog); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(prog, "a"); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  const at = (n: string) => g.getUniformLocation(prog, n), u = { size: at("size"), light: at("light"), t: at("t"), dim: at("dim"), dir: at("dir") }, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let x = 0, y = 0, tx = 0, ty = 0, id = 0, last = 0;
  const draw = (now: number) => { x += (tx - x) * 0.05; y += (ty - y) * 0.05; const p = Math.min(1, scrollY / innerHeight); g.uniform2f(u.size, canvas.width, canvas.height); g.uniform2f(u.light, x, y); g.uniform1f(u.t, still ? 9 : 9 + now / 1000 + scrollY * 0.004); g.uniform1f(u.dim, 1 - p * 0.55); g.uniform1f(u.dir, document.documentElement.dir === "rtl" ? -1 : 1); g.drawArrays(g.TRIANGLES, 0, 3); };
  const size = () => { const k = innerWidth < 800 ? 0.85 : 0.75; canvas.width = Math.round(innerWidth * k); canvas.height = Math.round(innerHeight * k); g.viewport(0, 0, canvas.width, canvas.height); draw(performance.now()); };
  const loop = (now: number) => { id = requestAnimationFrame(loop); if (document.hidden || now - last < (scrollY > innerHeight ? 60 : 30)) return; last = now; draw(now); };
  const point = (e: PointerEvent) => { if (e.pointerType === "mouse") { tx = (e.clientX / innerWidth) * 2 - 1; ty = 1 - (e.clientY / innerHeight) * 2; } }, redraw = () => draw(performance.now()), turned = new MutationObserver(redraw);
  addEventListener("resize", size); size(); turned.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] }); if (still) addEventListener("scroll", redraw, { passive: true }); else { addEventListener("pointermove", point, { passive: true }); id = requestAnimationFrame(loop); }
  return () => { cancelAnimationFrame(id); turned.disconnect(); removeEventListener("resize", size); removeEventListener("scroll", redraw); removeEventListener("pointermove", point); };
}
