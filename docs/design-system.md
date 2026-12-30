# Design System integration

Releases uses a pinned copy of the Web tokens, brand manifest and app mark from `@glucontinuum/design-system`. Both stable and nightly import the same roles via `src/index.css`. The site owns responsive layout and release discovery.

## Updating the snapshot

Run **Design System update** with the published version (`vX.Y.Z` or `X.Y.Z`). The release event accepts the same value. The workflow reads the tag's commit and the release asset's SHA-256 digest from GitHub using the existing read token. It downloads the exact versioned archive. If either reference is missing, wait for a complete release.

For a local rehearsal, supply the tag commit and the digest from the release metadata independently of the archive.

```sh
node scripts/update-design-system.mjs --archive "$ARCHIVE" --tag "$TAG" \
  --source-commit "$COMMIT" --digest "$DIGEST"
npm run check
```

Use a `vX.Y.Z` tag, a full 40-character commit and a `sha256:` digest followed by 64 lowercase hex digits. The updater requires Node 20 and tar. It checks the archive and release manifest, then prepares the four files in isolation. Only the generator's line comment becomes a CSS comment for Vite. The checksums in `design-system/version.json` cover the final bytes of `src/design-system/tokens.css`, `design-system/brand-manifest.json` and `public/favicon.svg`. The original pre-release snapshot has only the CSS checksum.

The updater runs the site build with a temporary output directory while it still holds the backup. A failed build restores all four files. The workflow checks the result before proposing a pull request. Check both themes and the download page before merging a change to brand assets.

## Restoring a snapshot

Revert the entire snapshot update and run `npm run check`. The checker recognizes the exact original files from `64477ab`, including both brand hashes absent from the old version file. If the last good deployment predates that set, restore those four paths from `64477ab` in a clean branch or regenerate the desired release with independent tag and digest metadata. Never label different files as the original snapshot.

`npm run test:design-system` exercises the same updater offline, including a repeated installation, a changed archive and a missing asset. The test uses generated local archives and does not publish a release.
