"use strict";
/* Language. English lives in the HTML, Arabic in data-ar attributes.
   Scripts ask tr(en, ar) and listen for the "lang" event. */
window.ar = false;
window.tr = (en, ar) => (window.ar ? ar : en);
{
  const root = document.documentElement, btn = document.getElementById("lang");
  const parts = [...document.querySelectorAll("[data-ar]")].map((el) => [el, el.innerHTML, el.dataset.ar]);
  function setLang(ar) {
    window.ar = ar;
    root.lang = ar ? "ar" : "en";
    root.dir = ar ? "rtl" : "ltr";
    for (const [el, en, a] of parts) el.innerHTML = ar ? a : en;
    btn.textContent = ar ? "English" : "العربية";
    btn.lang = ar ? "en" : "ar";
    btn.setAttribute("aria-label", ar ? "Switch to English" : "التبديل إلى العربية");
    try { localStorage.setItem("lang", root.lang); } catch { /* private mode */ }
    dispatchEvent(new Event("lang"));
  }
  btn.addEventListener("click", () => setLang(!window.ar));
  try { if (localStorage.getItem("lang") === "ar") setLang(true); } catch { /* private mode */ }
}
