# Responsive Inspector

A small browser-based tool for exploring horizontal overflow in a controlled sample page. Device presets and independent width/height controls let you reproduce an oversized element, inspect the results and compare the corrected layout.

## Run locally

Requires Node.js 20 or newer. No runtime dependencies.

```sh
npm test
npm start
```

Open http://127.0.0.1:5193. Select a device preset, toggle demo overflow, then compare the results. Phone, tablet and desktop frames are decorative and do not change the inspected viewport. Fit scales the entire device visually without changing the inspected viewport; 1:1 allows scrolling the preview stage at actual size. Findings can be outlined, copied or exported as JSON. Light and dark themes are available. Device changes and explicit scans use brief decorative animations. The surrounding workspace adds an ambient aurora and orbital grid; these layers are outside the inspected iframe. Background motion pauses in hidden tabs. Motion can be disabled in the toolbar and respects the operating system reduced-motion preference. Animations never delay measurement or change iframe dimensions.

## How it works

A same-origin, script-disabled iframe contains the sample page. The inspector compares bounding rectangles against the iframe document's client width with a one-pixel tolerance, and checks its scroll width. The largest detected excursion or document overflow is reported. The available width may be smaller than the selected width when a vertical scrollbar occupies space. Geometry functions are isolated and tested with Node's built-in test runner.

## Limitations

Only the bundled demo is supported. Arbitrary external sites cannot be inspected due to browser origin restrictions. This is not a full responsive or accessibility audit: intentional off-screen elements, clipped content and pseudo-elements may require additional analysis. Descendants of an overflowing element can also be listed. Device presets simulate viewport dimensions, not device hardware, user agents or touch capabilities.

## Cosmic atmosphere

Decorative spacecraft, stars, orbital paths and meteors animate in the outer workspace margins. The background respects reduced motion and the existing Motion control. No external assets or runtime dependencies are required.
