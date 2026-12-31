# AGENTS.md — Glucontinuum Releases

## Purpose and sources of truth

This repository hosts the public Glucontinuum site (React 19, TypeScript, Vite deployed to GitHub Pages), public GitHub Releases mirrored from upstream product repos, and the `screenshots` branch read by `src/services/native-preview.ts`.

- **Canonical docs:** `README.md`, `docs/site-deployment.md`, `docs/native-preview.md`, and `docs/design-system.md`. (`MIRROR_SETUP.md` is historical background referencing `glucontinuum-web`.)
- **Design System snapshots:** `src/design-system/tokens.css`, `design-system/brand-manifest.json`, `public/favicon.svg`, and `design-system/version.json` are pinned generated outputs from `Glucontinuum/glucontinuum-design-system` updated by `.github/workflows/design-system-update.yml`; Vite's CSS minifier requires valid `/* ... */` header comments (see `docs/design-system.md`).

## Validation and proof scope

Requires Node.js 20+.

| Purpose | Command |
| --- | --- |
| Full check | `npm run check` |
| Design System snapshot | `npm run check:design-system` |
| Native preview parser tests | `npm run test:preview` |
| Lint | `npm run lint` |
| Type check + build | `npm run build` |
| Carousel browser tests | `npm run test:carousel` |

For Playwright locally, install Chromium (`npx playwright install --with-deps chromium`) or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE`.

- **Local proof confirms:** Design System snapshot integrity, `native-preview.ts` manifest parsing against fixtures, ESLint rules, TypeScript/Vite build, and Playwright browser tests (`tests/*.spec.ts`) using fixture manifests and virtual time (no live GitHub API calls or remote writes).
- **Depends on CI / live environment:** live GitHub Releases API discovery (`src/services/github.ts`), live `screenshots` branch `latest.json` rendering, and GitHub Pages deployment (`.github/workflows/quality.yml`, which runs `npm run check` on PRs/pushes and deploys `dist/` only on `main` pushes or manual `main` runs).

## Blast radius and rollback

- `src/services/github.ts`, `src/services/native-preview.ts`, and `public/watch-faces/` affect public APK download resolution, hero preview validation, and watch-face asset paths; the `screenshots` branch and GitHub Releases are updated by upstream workflows rather than site PRs.
- Deployment uses GitHub Actions (`actions/deploy-pages`) from `main` rather than legacy `npm run deploy` (`gh-pages`). To roll back a broken site deployment, revert the offending commit on `main` (or manually dispatch `Quality` on a verified `main` commit).

## Agent skills

### Issue tracker

Issues and specs live in this repository's GitHub Issues; use the `gh` CLI.

### Triage labels

Use `policy:needs-triage`, `question`, shared `ready`, and `wontfix`.

### Domain docs

See `README.md`, [site deployment](docs/site-deployment.md), [native previews](docs/native-preview.md) and [Design System](docs/design-system.md).
