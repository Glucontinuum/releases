# Design System integration

Releases consumes @glucontinuum/design-system v0.1.0 through the pinned snapshot in design-system/version.json and src/design-system/tokens.css. The generated web brand manifest is kept in design-system/brand-manifest.json and its app mark is served as public/favicon.svg.

This is currently a bootstrap snapshot from the full immutable commit recorded in
version.json. The upstream repository has not published its first SemVer asset;
the artifact field records the expected name, not proof of a published download.

The site imports generated semantic roles through src/index.css. Its colors, light and dark themes, typography, spacing, radii, focus ring and interactive component styling use Design System tokens. The responsive layout and release discovery remain local to this repository. Stable and nightly use the same snapshot.

The update workflow also converts the generator's JavaScript-style header comment to valid CSS comment syntax; without this small normalization, Vite's production CSS minifier rejects the published stylesheet.

SHA-256 checksums cover UTF-8 text with LF line endings for the normalized CSS,
generated brand manifest and favicon. CRLF from a Windows Git checkout is
normalized to LF for hashing; other content changes fail. `npm run check:design-system` verifies all three, so manual edits fail
even when token names or provenance comments remain present. Updating hashes is
part of a deliberate import from the pinned source, not a way to accept drift.

The release updater checks the requested tag against the release manifest, records
the full source commit and checksums, and runs `npm ci` and `npm run check` before
creating a PR containing only these generated snapshot files and version metadata.
The existing `GLU_DESIGN_SYSTEM_READ_TOKEN` secret has not been inspected: its
credential type, lifetime and scope remain unverified. DS ADR-004 prefers a
short-lived GitHub App installation token with minimum `Contents: read` access;
a permanent personal PAT is not acceptable. Confirm or migrate that credential
and exercise a real published release before claiming end-to-end readiness.

To update:

1. download the immutable Design System release artifact;
2. replace the generated Web tokens and brand manifest, and copy the generated app mark to public/favicon.svg;
3. update version.json with the release version, source commit and SHA-256 checksums of the normalized CSS, manifest and favicon;
4. run npm ci and npm run check;
5. open a pull request describing token, asset and breaking changes.
