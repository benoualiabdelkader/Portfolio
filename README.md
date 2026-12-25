# Abdelkader Benouali: portfolio

AI agent developer and master's student in AI and cybersecurity, from Beni Saf, Algeria.

![Portfolio cover](assets/img/og.jpg)

An interactive 3D portfolio in English and Arabic. You sail a small fishing boat around a bay; each island is a project, and each project has something to try. Plain HTML, CSS and JavaScript with three.js, and no build step.

## Projects shown

| Project | What you can do on the page | Code |
|---|---|---|
| Baseera | Write a post and see how hard it pushes, then get one question back. 1st place, VIRTUALLYEDU Digital Skills Hackathon 2026 | [Repository](https://github.com/benoualiabdelkader/VirtuallyEDU-Erasmus-Project) |
| Career Application Agent | Pick job requirements; only the ones with evidence join the CV | Private |
| EchoBreaker | Like a few posts and watch the feed narrow | [Repository](https://github.com/benoualiabdelkader/echobreaker) |
| DzBac | Follow 2,103 files until they become 62,399 chunks, one point each | [Repository](https://github.com/benoualiabdelkader/DzBac-RAG) |
| School Timetable Generator | Block slots; a small solver runs 200 candidates and keeps the best | Private |
| AI Analytics Platform | A live dashboard of your own visit, kept in your browser | Private |

The demos are small versions written for this page. They do not call the real products, and nothing you type leaves the browser.

## Structure

```
index.html                 page content: English in the markup, Arabic in data-ar attributes
assets/css/style.css       all styles
assets/js/main.js          language switch
assets/js/app.js           starts the 3D scenes
assets/js/engine.js        one WebGL renderer shared by every scene, plus small helpers
assets/js/props.js         the objects on the islands
assets/js/logic.js         demo logic without graphics: scoring, feed, timetable solver
assets/js/scenes/          one file per scene
assets/js/vendor/three.js  three.js, trimmed to the parts used (MIT)
assets/img/                compressed images used by the page
archive/                   original files, not loaded by the page
```

Only the scenes on screen are drawn, and the resolution drops if a device cannot keep up. With reduced motion turned on, nothing moves by itself. Without WebGL, the text, links and controls still work.

## Run it locally

The scripts are JavaScript modules, so open the page through a server, not by double-clicking the file:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Editing text

Change the English inside the element and the Arabic in its `data-ar` attribute. Both live on the same line in `index.html`.

## Contact

[LinkedIn](https://www.linkedin.com/in/benouali-abdelkader-yahia-zakaria-4a917a247/) · [GitHub](https://github.com/benoualiabdelkader) · [Behance](https://www.behance.net/abdelkabenouali)

## License

MIT, see [LICENSE](LICENSE). three.js is also MIT, © its authors.
