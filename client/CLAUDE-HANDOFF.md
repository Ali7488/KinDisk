# KinDisk UI foundation — Claude handoff

## Run and entry points

Use Node 24+ and the repository's Yarn 4. From the root, run `corepack yarn install --immutable`, then `corepack yarn dev:client`. Open `http://127.0.0.1:3000/` (files) or `/login` (sign-in). Do not use root `dev` when checking frontend isolation: that also starts Express. Vite's existing API proxy is unchanged and unused.

- `src/main.jsx` mounts React and loads CSS tokens/global styles.
- `src/App.jsx` owns the two local routes, Back/Forward handling, document titles and focus after navigation. There is no auth gate or account/session state. `/` stays directly accessible for current development.
- `src/FileBrowser.jsx` owns folder navigation, search text, dialog visibility and announcements. It receives `items` (empty by default) and an optional async `onCreateFolder({ name, parentId })` callback. No creation button is shown without that callback. The caller owns authoritative item updates; the browser does not manufacture or persist records. Current row fields (`id`, `name`, `parent`, `kind`, `modified`, `size`) are display-model fields, not a finalized API contract.
- `src/NewFolderDialog.jsx` owns name validation, pending/error state and native modal focus. It awaits the supplied creation callback and stays open on failure. It is exercised through test-only data/callbacks; App does not connect it to a backend.
- `src/LoginPage.jsx` renders sign-in. Username, password and submit are disabled; a neutral unavailable status is visible. A submit guard also prevents default form submission. It never reads credentials, creates a session or navigates on sign-in. `Back to files` is navigation only.
- `src/Brand.jsx` and `src/Icon.jsx` are shared presentation components. `src/App.css` and `src/styles/` define the restrained responsive design using system fonts and inline SVG.

## Still needs integration

Agree actual server contracts before mapping file data into FileBrowser or supplying its mutation callback. Add loading/error handling around real requests and update items only from authoritative results. Authentication needs a real session flow and server-side ownership/permission checks before enabling sign-in or introducing protected routes. Replace the disabled sign-in boundary only when that integration exists; never infer successful login from local navigation. Upload/download, rename/move/delete, sharing, quotas and persistence are not implemented here. No speculative API client, framework or endpoints were added.

The current file browser starts with an actual empty array; no seeded runtime content or fixture controls remain. Tests may provide isolated fixtures. No API calls, browser storage writes, remote assets or backend changes occur in this implementation.

## Checks

Run `corepack yarn test:client`, `corepack yarn lint`, and `corepack yarn build`. Component tests cover empty rendering, fixture-driven navigation/search, async creation callback success/failure and disabled sign-in. Real-browser checks cover direct routes/reload, Back/Forward, focus/keyboard access, desktop/phone overflow, absence of preview copy and zero application API requests with Express stopped. The review ZIP includes current screenshots, results and patches with their exact bases. Native dialog behavior needs browser verification because jsdom uses a minimal dialog shim.

## Change history and continuation — 2026-12-06

- `f1535338c7567aa507a0c43500e68dc1283f5c45`: verified public starting point; Express has health and nested contents reads, not connected by this frontend branch.
- `774848f6ed7d152735e992599d85106c0bc5345c`: initial isolated file-browser work; six component tests and eleven Chromium acceptance checks; delivered `kindisk-mock-review.zip`, patch and desktop/phone PNGs.
- `26011e7b9004b58e050481c612a85fe53812e8da`: initial sign-in page and local route navigation; nine component tests and nine Chromium checks; delivered `kindisk-login-review.zip`, incremental/full patches and five distinct screenshots. Its unverified sign-in continuation and fixture controls are superseded by the foundation work.
- `7349652`: preserved the interrupted foundation edits, removed runtime fixtures and preview controls, split shared presentation and file/sign-in components, and disabled unconnected sign-in. Six component tests, lint and build passed before checkpointing.
- Current authorized extension: individually reachable Shared, Settings, Admin Settings; session-only preferences; storage math and meter; local metadata creation and byte-free file selection; whole-loaded-tree search; common file glyphs; accessible menus/selection; supplied-state loading/transfers; auth-aware not-found routing; exact font/notices verification. The earlier planning-only scope remains canceled. No implementation was authorized until the later explicit frontend requests.
- Pure support modules in `src/lib/` define decimal byte formatting, unknown/over-capacity math, elapsed/exact timestamps, safe local names, file types, cycle-bounded parent paths and complete-loaded-tree filename matching. Test fixtures cover normal/near/full/over capacity, invalid/zero data, timestamp styles, case-insensitive types/search and invalid names. First extended run: 37 passed, one failure showed trimming hid trailing control characters; fixed validation to inspect the original input. Recheck: all 38 component/pure tests, lint and build passed.
- `a1c0d95`: forward commit of pure helpers, capacity presentation and session-preference primitives. The 38-test working-tree check also covered the subsequent UI integration, which is committed separately.
- Browser acceptance initially found two harness targeting issues: a hard-coded click landed in main padding instead of the file region, and the open Add menu covered the attempted outside-click target. The file region now includes its whole visible background for the requested intake/actions; the harness uses measured coordinates and a genuinely outside target. These were not successful checks until rerun.
- Dependency delta is only removal of the two unused Fontsource 5.3.0 packages; IBM Plex Sans is official pinned 1.3.6, unmodified and embedded. Production module graph additionally identified a Rolldown runtime helper; its MIT and referenced third-party notice were preserved with the React/React DOM/scheduler/Vite and font notices. Baseline platform-only and metadata-only gaps stay explicitly unresolved.
