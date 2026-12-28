const MOVES: [selector: string, move: string][] = [["main > section:not(.hero) > h2", "title"], [".names > a", "side"], [".window", "stand"], [".about > div", "rise"], [".cards > article", "rise"], [".leg > h3", "side"], [".stop", "rise"], [".praise > figure", "rise"], [".issuers > article", "rise"], [".earlier li", "rise"], [".contact > *", "rise"]];
/** Each block arrives once, when the reader gets to it. Neighbours follow one another. Without this script, or with less motion, everything is simply there. */
export function reveal(): () => void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const seen = new IntersectionObserver((es) => { let n = 0; for (const e of es) if (e.isIntersecting) { const el = e.target as HTMLElement; el.style.setProperty("--wait", `${Math.min(n++, 6) * 90}ms`); el.dataset.show = "in"; seen.unobserve(el); el.addEventListener("animationend", (a) => { if (a.target === el) delete el.dataset.show; }); } }, { rootMargin: "0px 0px -8% 0px" });
  for (const [q, move] of MOVES) for (const el of document.querySelectorAll<HTMLElement>(q)) { el.dataset.show = "wait"; el.dataset.move = move; seen.observe(el); }
  return () => { seen.disconnect(); for (const el of document.querySelectorAll<HTMLElement>("[data-show]")) delete el.dataset.show; };
}
