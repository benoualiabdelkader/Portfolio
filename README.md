# Abdelkader Benouali: portfolio

AI agent developer and master's student in AI and cybersecurity, from Beni Saf, Algeria.

![Portfolio cover](assets/img/og.jpg)

A single-page site in English and Arabic, written in plain HTML, CSS and JavaScript. There is no build step.

## Projects shown

| Project | What it is | Code |
|---|---|---|
| Baseera | Digital-literacy coach for Android. 1st place, VIRTUALLYEDU Digital Skills Hackathon 2026 | [Repository](https://github.com/benoualiabdelkader/VirtuallyEDU-Erasmus-Project) |
| EchoBreaker | Feed simulator showing how algorithms narrow what you see, for the UNESCO MIL Youth Hackathon | [Repository](https://github.com/benoualiabdelkader/echobreaker) |
| LaborWise AI | Agent for Algerian labour law that answers only from retrieved sources | [Repository](https://github.com/benoualiabdelkader/LaborWise-AI) |
| DzBac-RAG | Data pipeline that prepares an Algerian baccalaureate corpus for retrieval | [Repository](https://github.com/benoualiabdelkader/DzBac-RAG) |
| NeuraSight | Object and face detection with YOLOv8 and OpenCV | [Repository](https://github.com/benoualiabdelkader/NeuraSight) |

More projects and interface designs are on the page itself.

## Structure

```
index.html              page content: English in the markup, Arabic in data-ar attributes
assets/css/style.css    all styles
assets/js/main.js       feed demo, dot chart, language switch
assets/img/             compressed images used by the page
archive/                original files, not loaded by the page
  certificates/  presentations/  profile/  screenshots/  ui-design/  voice-over/
```

## Run it locally

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Editing text

Change the English inside the element and the Arabic in its `data-ar` attribute. Both live on the same line in `index.html`.

## Contact

[LinkedIn](https://www.linkedin.com/in/benouali-abdelkader-yahia-zakaria-4a917a247/) · [GitHub](https://github.com/benoualiabdelkader) · [Behance](https://www.behance.net/abdelkabenouali)

## License

MIT, see [LICENSE](LICENSE).
