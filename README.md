# Developer Lab

A collection of practical web engineering experiments,
JavaScript utilities and interactive browser tools.

Developed by **Ramazi Galustian**.

---

## 01 / Responsive Inspector

### Cosmic Aurora Edition

![Version](https://img.shields.io/badge/version-0.6.0-167D78)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E)
![HTML](https://img.shields.io/badge/HTML-5-E34F26)
![CSS](https://img.shields.io/badge/CSS-3-1572B6)
![Dependencies](https://img.shields.io/badge/runtime_dependencies-0-238636)
![Browser checks](https://img.shields.io/badge/browser_checks-79_pass-238636)

Explore horizontal layout overflow in a controlled,
interactive sample page. Switch viewport sizes,
reproduce intentional layout faults, highlight
affected elements and export inspection results.

**[Launch Live Demo](https://ramazigalustian.github.io/developer-lab/responsive-inspector/)**

[Source Code and Documentation](responsive-inspector/)

## Engineering Highlights

- Five device presets and independent viewport dimensions.
- Responsive phone, tablet and desktop preview frames.
- Fit and actual-size preview modes.
- Horizontal overflow detection and element highlighting.
- Structured JSON export and clipboard integration.
- Light and dark themes.
- Cinematic spacecraft, stars, meteors and orbital paths.
- Motion controls and system reduced-motion support.
- Native HTML, CSS and JavaScript.
- No runtime dependencies.

## Technical Architecture

```text
Viewport Controls
       |
       v
Same-origin Sample Iframe
       |
       v
Geometry Inspection Engine
       |
       +-- Overflow Measurements
       +-- Element Findings
       +-- Visual Highlights
       +-- JSON Reports
```

Decorative device frames and atmospheric animations
remain separate from the inspected document.

## Quality Assurance

| Validation | Recorded result |
|---|---|
| Functional browser QA | 73 passed, 0 failed |
| Deployment path compatibility | 6 passed, 0 failed |
| Geometry unit tests | 9/9 passed |
| Local HTTP checks | 5/5 passed |
| Chromium | Tested |
| Firefox | Tested |
| WebKit | Tested |
| GitHub Pages deployment | Successful |

Two clipboard permission automation checks were
skipped in Firefox and WebKit.

Browser checks were performed locally across
desktop, tablet and mobile viewport configurations.

## Performance

Recorded local Chromium benchmark:

| Viewport | Motion enabled |
|---|---|
| 1440 x 900 | 58.8 estimated FPS |
| 390 x 844 | 60 estimated FPS |

No long JavaScript tasks were recorded during
the short benchmark.

Desktop single-viewport layout checks passed at
1280 x 800, 1440 x 900 and 1920 x 1080.

Frame-rate figures are based on requestAnimationFrame
measurements and are not guaranteed hardware FPS.

## Run Locally

Requires Node.js 20 or newer.

```bash
git clone https://github.com/ramazigalustian/developer-lab.git
cd developer-lab/responsive-inspector
npm test
npm start
```

Open http://127.0.0.1:5193

No runtime package installation is required.

## Project Structure

```text
developer-lab/
  responsive-inspector/
    index.html
    demo.html
    style.css
    app.mjs
    overflow.mjs
    server.mjs
    package.json
    README.md
    test/
      overflow.test.mjs
```

## Scope and Limitations

Responsive Inspector currently examines its bundled
same-origin demonstration page.

It does not inspect arbitrary external websites,
emulate physical device hardware or replace a
complete responsive and accessibility audit.

Full hosted functional regression testing is
separate from local browser validation.

## Author

**Ramazi Galustian**

[GitHub Profile](https://github.com/ramazigalustian)

---

Developer Lab - Web Engineering Experiments