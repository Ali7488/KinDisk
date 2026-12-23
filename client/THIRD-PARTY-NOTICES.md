# Third-party evidence for this frontend branch

This record extends the completed baseline research at `26011e7`; it is not a fresh broad license audit or a legal compatibility opinion. The baseline inventory is referenced in the project handoff.

## Exact changes

The only dependency changes are removal of unused `@fontsource-variable/fraunces@5.3.0` and `@fontsource-variable/manrope@5.3.0`. Final lockfile entries retain all other baseline resolved versions; no library was added. `dependency-evidence.csv` preserves baseline installed/metadata-only/platform-only evidence, minus those two removed rows. It does not promote optional platform packages to verified installation. The baseline's 37 platform variants remain uninstalled/package-level unverified; baseline metadata-only notice gaps remain unresolved. No node_modules, native build tooling or optional platform packages are included in the review ZIP or production browser bundle.

## Redistributed browser assets

- IBM Plex Sans official release `@ibm/plex-sans@1.3.6`, three unmodified complete WOFF2 files (Regular 400, Medium 500, SemiBold 600). Source URL and exact SHA-256 values: `FONT-ASSETS.json`. Both original release and font-local notices are preserved in `fonts/ibm-plex-sans/`. Copyright © 2017 IBM Corp., Reserved Font Name “Plex”, SIL Open Font License 1.1. Original font-local notice also ships as `public/notices/IBM-Plex-Sans-OFL.txt`. Data-URL encoding in CSS preserves the exact bytes and avoids runtime font requests; fallback is the system sans stack.
- Existing React `19.3.1`, React DOM `19.3.1`, scheduler `0.28.0`: exact installed package LICENSE files (MIT, Meta Platforms, Inc. and affiliates) copied verbatim to `public/notices/`. Production build includes their runtime modules.
- Existing Vite `8.3.6`: module-preload browser helper in build; exact installed `LICENSE.md` retained as `public/notices/vite-LICENSE.md`. Build-time dependencies are not thereby part of the browser bundle.
- Existing Rolldown `1.2.16`: generated browser runtime helper appears in the production module graph. Exact installed MIT notice (Copyright 2024-present VoidZero Inc. & Contributors) and its referenced original THIRD-PARTY-LICENSE are copied verbatim to `public/notices/`. Native build tooling is not included.
- Phosphor Icons `@phosphor-icons/core@2.1.1`: the filled folder and duotone file-type paths in `src/components/icons/fileIcons.js`, copied unmodified from the official npm package (no dependency added). Copyright (c) 2023 Phosphor Icons, MIT; the notice ships verbatim as `public/notices/phosphor-LICENSE.txt`.
- Original generic navigation SVG glyphs, green-dot KinDisk wordmark, K favicon, CSS spinner and layout are authored in this task; no brand mark was imported. No claim of public-domain status is made.

## Installed vs shipped evidence

The original baseline distinguished 389 installed versions and 37 optional platform variants; removing the two Fontsource packages leaves 424 locked distinct package versions. This branch checks the changed lockfile, exact font notices/hashes, installed runtime manifests/notices and the final production module graph. Backend packages remain baseline installation evidence only, not a claim of backend runtime tests. MPL-2.0 Lightning CSS, CC-BY-4.0 caniuse-lite and Blue Oak tooling remain build/install inventory entries, not vendored browser assets. External Playwright/Chromium acceptance tools are installed outside the repository and are not redistributed.

KinDisk had no overall project LICENSE in the inspected baseline. This task does not add, infer or change the owner's project license. The third-party notices apply to their respective included assets.
