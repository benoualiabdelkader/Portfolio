# Portfolio

**https://benoualiabdelkader.github.io/Portfolio/**

The site of Abdelkader Benouali, AI developer. One idea holds it together: *I build AI that shows its work*, so the page does the same. A skill opens the project that uses it, a certificate opens its verification page or its picture where there is one, and a project opens and runs inside the page.

| Project | Try it | Code |
|---|---|---|
| Career Agent | [open](https://benoualiabdelkader.github.io/career-agent/) | private |
| Hissa | [open](https://benoualiabdelkader.github.io/hissa/) | private |
| Baseera | [open](https://benoualiabdelkader.github.io/VirtuallyEDU-Erasmus-Project/) | [public](https://github.com/benoualiabdelkader/VirtuallyEDU-Erasmus-Project) |
| EchoBreaker | [open](https://benoualiabdelkader.github.io/echobreaker/) | [public](https://github.com/benoualiabdelkader/echobreaker) |
| WriteLens | [open](https://benoualiabdelkader.github.io/writelens/) | private |
| DzBac | [statistics](https://huggingface.co/datasets/abdelkaderbenouali/DzBac) | the texts are private |

## Run it

Node 22 or newer.

```
npm ci
npm run dev      # work on it
npm test         # links, pictures, icons and numbers
npm run build    # writes dist/
```

A push to `main` runs the tests and publishes the site (`.github/workflows/ci.yml`).

## Change it

| To change | Edit |
|---|---|
| Any text, date, link, project or certificate, in English and Arabic | `src/content.ts` |
| A project's picture | `public/work/`, 1280 x 800 webp |
| A certificate's picture | `public/certificates/` |
| An institution's logo | `public/logos/`, shown on a light plate so its own colours stay true |
| A tool's logo | `public/logos/tools/`, from [Simple Icons](https://simpleicons.org) (CC0), drawn in the page's colour |
| Colours, glass and spacing | `src/colours.css` for the twelve colours, `src/app.css` for the rest |
| The moving background | `src/galaxy.ts` |
| The loading screen | `index.html`; it waits for the photo, the page and its typeface, and never longer than 7 seconds |
| The photo | `public/photo.jpg`, square; the original is in `archive/profile/` |

`npm test` fails if the content names a picture, icon or project that does not exist.

## Colours

| Name | Value | Job |
|---|---|---|
| `black` | `#06040B` | the page |
| `panel` | `#150D1B` | a raised surface |
| `wine-deep` | `#320B18` | shade and depth |
| `wine-dark` | `#5C1429` | quiet marks |
| `wine` | `#851938` | the one action, and what is selected |
| `wine-light` | `#A32547` | the same, under the pointer |
| `rose` | `#E6B3B8` | icons, links, focus and what is open |
| `white` | `#F7F1EF` | text |
| `soft` | `#CDC3D2` | second-rank text |
| `blue` | `#5B99FF` | light of a world: Career Agent, WriteLens |
| `violet` | `#A880FF` | light of a world: Hissa, DzBac |
| `gold` | `#FFC26B` | light of a world: EchoBreaker |

Lines and fills are these colours made see-through. Official logos and the photo keep their own colours. A test fails when any other colour appears.

## How it is made

React, TypeScript and Vite. The type is Alexandria for Latin and Arabic. Icons are Phosphor. The background is a sky in WebGL, with no library: a nebula at low resolution and one cloud of stars that changes shape on the way down, from a galaxy around the portrait to a planet for each project, a network for the skills, a spiral for the path and a star for the contact. A slow machine gets fewer pixels and frames, and the sky stands still when the reader asks for less motion. Without WebGL a plain gradient stays. The site keeps one thing in the browser, the chosen language, and sends nothing anywhere.

Logos belong to their institutions. `archive/` holds older presentations, screenshots and certificates.
