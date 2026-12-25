import { hero } from "./scenes/hero.js";
import { baseera } from "./scenes/baseera.js";
import { career } from "./scenes/career.js";
import { echo } from "./scenes/echo.js";
import { dzbac } from "./scenes/dzbac.js";
import { timetable } from "./scenes/timetable.js";
import { analytics } from "./scenes/analytics.js";

document.documentElement.classList.add("js");
hero(document.querySelector(".bay"), document.querySelector(".isles"));
for (const [id, start] of Object.entries({ baseera, career, echobreaker: echo, dzbac, timetable, analytics })) {
  const el = document.getElementById(id);
  start(el.querySelector(".stage"), el.querySelector(".play"));
}
