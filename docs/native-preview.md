# Native Android demo

The opening section shows Home beside the download on desktop and below it on
mobile. The visitor can open the forecast and return to Home with the same
button. The estimate stays at its original brightness while the rest of Home
dims. The forecast chart remains fully visible. The page follows the selected
theme and translates the instructions and accessible descriptions. The app
screens are in Brazilian Portuguese and contain synthetic data.

## Capture source

The four PNGs in `src/assets/demo/` come from the Native project's
`AppScreenshotCaptureInstrumentationTest` run on 2026-12-16 with the catalogue
scope. The Android project validated all 28 frames on a disposable AOSP API 35
emulator at 824 × 1768 px and 320 dpi. The site's `capture.json` contains the
corresponding subset of the validated manifest, including the source commit,
original filenames and SHA-256 digests. The demo does not identify the version
offered by the download button.

## Updating the demo

1. Run the Native instrumentation and screenshot validator with demo data.
   Copy the two themes of `home.png` and `prediction.png` as
   `<screen>-<theme>.png`. Refresh the four entries and capture metadata from
   the validated manifest.
2. Check the estimate's bounds in both themes. The percentages in
   `GlucoseDemo.module.css` are relative to the full PNG. Update them together
   with image dimensions, test expectations and accessible descriptions if the
   UI or sample data changes.
3. Run `npm run check` with Playwright Chromium installed. Inspect Home and
   the forecast at mobile and desktop widths before deploying the site.

Vite fingerprints these images at build time. Publishing the separate
`screenshots` branch cannot move the estimate out of alignment on the live site.
If either image fails to load, the download and watch links remain available.
