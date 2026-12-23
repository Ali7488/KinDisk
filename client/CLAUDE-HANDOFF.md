# KinDisk UI foundation — canonical Claude handoff

## Status and run

This is the current local frontend foundation on `kin/mock-frontend`, descended from public main `f1535338c7567aa507a0c43500e68dc1283f5c45`. These sections describe the 2026-12-06 state; the dated sections at the end record what changed later. The earlier planning-only task was canceled. All subsequent work was explicitly authorized frontend work. The only API client is the contents loader described under 2026-12-10. There is no auth/session implementation, database use, file-byte read/write, persistent preference store, or production credential handling.

Node 24+ and Yarn 4: `corepack yarn install --immutable`, then `corepack yarn dev:client`. Open `http://127.0.0.1:3000/`. Root `dev` also starts Express and is unnecessary here. Vite's existing API proxy is unchanged and carries the contents request. Production build: `corepack yarn build`.

## Routes and state ownership

| Route                    | Current behavior                                                                                                                                                                                          |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                      | Direct development file-browser entry; empty unless caller supplies metadata or the user creates transient local entries. No auth gate is inferred.                                                       |
| `/?folder=<id>&q=<term>` | Current folder and filename search in the complete already-loaded user tree. Search is case-insensitive and includes parent-path disambiguation. Clearing search preserves the folder and focuses search. |
| `/shared`                | Empty Shared view by default; `sharedItems` may later be supplied. It does not fabricate sharing grants or support writes.                                                                                |
| `/settings`              | Working System (default), Light/Dark, 12/24-hour and Relative/Exact display preferences. Account section is honestly unavailable. Example time is a labeled display example, not a user file.             |
| `/admin-settings`        | Empty administrative shell with no toggles, privileged data or invented authorization.                                                                                                                    |
| `/login`                 | Clean sign-in screen; inputs and submission disabled and an unavailable status visible. Submit guard prevents default. Back to files is navigation, never sign-in success.                                |
| Any unknown path         | Not-found view. Supplied `authState` signed-in → `/`, signed-out → `/login` after 2 seconds using history replacement. Default pending does not guess, redirect or loop. Direct links remain available.   |

`src/main.jsx` mounts App and local styles. `src/App.jsx` owns URL/history handling, route focus/scroll restoration, sidebar collapse and transient local metadata. It accepts `items`, `sharedItems`, `storage: {used,total}`, `transfers`, `loading` and `authState` as plain supplied-state seams. Supplied `items` remain caller-owned; session-local created entries are separate and never presented as saved. Back/Forward restores folder URLs and stored scroll position when practical. Only route/scroll navigation state enters browser history; preferences and file contents do not.

`src/context/UserPreferences.jsx` owns in-memory preferences and OS color-scheme subscription. Explicit Light/Dark overrides OS changes; System follows them. Reload resets preferences. `src/SettingsPage.jsx` renders native labeled selects and uses the same timestamp formatter as file rows. `src/lib/format.js` formats decimal bytes, computes unknown/normal/over-quota capacity, and formats elapsed upload age or exact local date/time honoring clock style. Relative rows refresh their local clock once per minute only when metadata exists; this is not network polling.

## File interactions and component seams

- `src/FileBrowser.jsx`: current-folder view, whole-loaded-tree search, breadcrumbs, announcements, selection, background/row menus, file/folder picker refs and drag affordance. The display-model shape is `id`, `name`, `parent` (nullable ID), `kind` (`Folder` or a file type), `createdAt`, `sizeBytes`, and optional `local`. This is not a finalized server contract. Parent traversal is cycle-bounded. All filenames are available in full text/title; narrow rows prioritize name, selection and ellipsis, hiding size/date.
- `src/lib/files.js`: extension recognition, complete-tree case-insensitive search, parent paths, name validation and row-action registry. Original generic icons cover folders, PDF, documents/text, images, audio, video, spreadsheets, archives, code and fallback; type text is accessible and color is supplemental.
- Background right-click, Menu/Shift+F10 and visible Add share exactly four actions: Upload file, Upload folder, Create folder, Create file. `src/components/ContextMenu.jsx` handles arrow/Home/End focus, Escape/Tab dismissal, outside click and measured viewport clamping. Row right-click and its touch/keyboard ellipsis share a separate registry: Open folder where applicable, Show location during search, and Select/Deselect. No unimplemented download/share commands are displayed.
- Native pickers and drag/drop inspect selection counts only. No FileReader, file byte methods, uploads, filesystem traversal, persistent writes or API calls occur. Folder picker uses `webkitdirectory` where supported and reports unavailability otherwise. Selection acknowledgment is neutral: files selected, nothing uploaded. Browser default file navigation is prevented on drop.
- `src/CreateItemDialog.jsx` validates names (1–120 characters, no slashes/control characters; files include an extension), awaits `onCreateItem({name,parentId,kind})`, and handles pending/error/native modal focus. Current App adds only transient metadata with a UUID and timestamp, not a disk file or bytes; UI labels it Not saved. Duplicate names are allowed. Callers must supply authoritative updates when real mutation integration replaces local creation.
- Selection stays in `FileBrowser` as a Set of IDs. The small bottom tray has count and clear/Escape; it is separate from transfer progress.
- `src/components/StorageMeter.jsx`: pure number-or-null usage presentation, green used/free track plus readable used/free/total/remaining text. Unknown/invalid/zero capacity never gets fabricated numbers or meter semantics. Over-capacity clamps only the visual bar; real used/overage text remains.
- `src/components/Spinner.jsx`: hidden unless loading is supplied; original theme-aware green spinner, accessible status and static reduced-motion fallback.
- `src/components/TransferPanel.jsx`: hidden when supplied jobs are empty; compact, collapsible, nonmodal panel. Job fields are `id`, `name`, `direction`, `completedBytes`, `totalBytes`, optional `status`. Known totals give determinate progress; unknown totals stay unlabeled numerically. It creates no jobs, timers, requests or fake completion.
- `src/Brand.jsx`, `src/Icon.jsx` and CSS: accessible KinDisk name with green dots on both lowercase i letters; KD when collapsed. Light/dark/system colors, restrained surfaces/rules, original generic glyphs and responsive navigation. IBM Plex Sans is embedded locally with system fallback and no runtime font request.

## Integration still missing

Agree actual backend DTOs and error contracts before mapping user/shared metadata into these components. Add real loading/error boundaries, ownership/permission enforcement, auth/session flows and file lifecycle APIs separately. Replace local metadata creation only after real mutation/reconciliation semantics exist. The current sign-in guard must not be enabled based on navigation alone. Shared and Admin Settings do not establish permission checks. Storage display is not quota enforcement. Transfers are presentation of supplied jobs, not implemented uploads/downloads. No rename/delete/share, resumable upload, document preview or account administration service is claimed. Do not silently seed runtime data or infer user identity from this UI.

## Assets and license evidence

`FONT-ASSETS.json` pins official IBM Plex Sans 1.3.6 source/archive and font SHA-256 values. `fonts/ibm-plex-sans/` preserves unmodified WOFF2 bytes and original OFL notices; CSS encodes those exact bytes. `THIRD-PARTY-NOTICES.md`, `dependency-evidence.csv` and `public/notices/` separate installed evidence, optional platform-only gaps and redistributed browser assets. The only npm delta removes unused Fontsource Fraunces/Manrope 5.3.0. Production runtime owners are React 19.3.1, React DOM 19.3.1, scheduler 0.28.0, Vite 8.3.6's preload helper and Rolldown 1.2.16's runtime; their exact original notices ship. Baseline metadata-only and 37 platform-only package evidence remain unresolved, not blanket-cleared. No overall KinDisk project license is added or changed.

## Verification and review artifacts

- `corepack yarn test:client`: 41 tests pass across pure formatting/file logic, components/routes and exact asset/notice comparisons. `corepack yarn lint`, build and immutable install pass. Changed authored files are formatted; copied legal notices retain original bytes.
- Private Chromium harness: 13 acceptance groups pass with backend port 8000 refusing connection. Covered all routes, OS-following/manual themes, preferences, menus/keyboard/outside click/clamping, native picker and drop, zero byte reads, local creation/extension validation, folder Back/Forward, whole-tree search and paths, row action parity, selection/Escape, 320–1440px long names, unknown/over-capacity, supplied loading/transfers, reduced motion, and not-found supplied-auth behavior.
- Zero application API requests, remote assets, runtime font requests, non-GET application requests, cookies or local/session storage entries; no page errors in the successful final run. Backend tests/DB integration were not run because backend behavior was untouched.
- `src/test/browser-fixtures.jsx` is test-only. The private harness explicitly serves it with a Component test fixtures banner; it is not imported by main or the 33-module production graph. Data in those screenshots is test input, never seeded user data.
- Versioned review package: `kindisk-ui-foundation-v3.zip`. Contains forward patch series, Git bundle, exact commit ledger and changed-path manifest, handoff, notices/evidence, test results, production graph and 15 inspected PNGs. Main UI screenshots: files-empty-desktop, login-desktop, shared-desktop, settings-system-desktop, settings-dark-desktop, admin-settings-desktop, not-found-pending-desktop, login-dark-phone, files-dark-phone. Clearly labeled component-test images: search, phone-files, collapsed, capacity, loading and transfers. Binary/font patches require `git am` or `git apply` with the documented base; the bundle preserves all scoped commits.
- Failed/intermediate checks are historical evidence: initial control-character validation failure fixed; fixture-harness click targets corrected; exact-text locator changed to the drop element; custom fixture HTML needed Vite's transform/preamble and was fixed. These harness failures were not counted as acceptance until the successful rerun.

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
- `fabe357`: integrated the route shell, Shared/Admin shells, local item creation and byte-free intake, separate background/row menus, selection tray, whole-loaded-tree search, metadata rows/glyphs, conditional spinner/transfers and auth-aware not-found component. The private browser fixture entry is imported only by the acceptance harness, not by the application entry or production module graph.
- Typography and redistribution verification: official release archive and original WOFF2/notice hashes are in `FONT-ASSETS.json`; exact installed runtime notices and matching tests are retained. The production graph has React, React DOM, scheduler, Vite's module-preload polyfill and Rolldown's generated runtime. No optional native/platform tooling is shipped. IBM font data is inline CSS; system fallback remains. The only lockfile change removes unused Fraunces/Manrope 5.3.0. Immutable installation passed. All 41 component/pure/asset tests passed, and lint/build passed; the test-only fixture import warning was removed.

- `07586a6`: pinned local IBM typography and exact redistributed notices/assets; three asset verification tests brought the suite to 41. The final documentation/evidence commit is discoverable in this file’s Git history and the package commit ledger, avoiding a self-referential hash.

- Final acceptance rerun also exercised the native folder picker with a two-file test directory, alongside a native file picker and synthetic external-file drop; byte-read counters stayed zero. Final theme-aware link styling was inspected. All 13 browser groups and 41 tests passed after fixes; backend remained stopped.

- `5a262e5`: canonical handoff and final verified acceptance record. Patch-tree replay then exposed expected CRLF whitespace warnings in preserved upstream notices and the derived CSV. Upstream bytes remain untouched; client attributes recognize CRLF for vendor notice paths, and only the derived inventory is normalized to LF. The commit ledger includes the final follow-up without rewriting history.
- `95b3cd1`: normalized the derived CSV and retained upstream notice whitespace. Full-range review also identified original trailing spaces in IBM/Vite notices, not authored code defects. Vendor font/notice paths now explicitly disable EOL conversion and whitespace cleanup so exact license-byte tests work across checkouts; authored-code full-range diff checks remain enabled. No upstream legal text was reformatted.

## Contents API wiring — 2026-12-10

- `src/main.jsx` now mounts `src/ContentsApp.jsx`, which loads `GET /api/user/contents` and passes `items`, `loading` and `error` into App. App itself still makes no requests, so its tests and supplied-state seams are unchanged.
- `src/lib/contents.js` is the only file that knows the server's nested `{folders, files}` shape. It flattens it into the display model above (`kind` is `Folder` or `File`; BIGINT `storage_used` becomes `sizeBytes` only when it is a safe integer). Replace it when the Axios + TanStack Query layer lands.
- App shows a load error as an alert on `/` ; reloading the page retries. The Refresh button was removed on 2026-12-22.
- The API does not select `files.created_at`, so the Uploaded column shows "—". The adapter already reads `created_at` if the query adds it. Backend unchanged.

## Integrity pass and demo mode — 2026-12-22

- `yarn demo` (Vite's `demo` mode) mounts `src/demo/DemoApp.jsx` with the invented values in `src/demo/mock/` (`files.js`, `storage.js`, `transfers.js`), assembled by `src/demo/data.js`. A banner labels every page as demo data and no API request is made. `yarn dev` and `yarn build` never include it; to remove it, delete `src/demo/`, the `demo` scripts and the mode check in `src/main.jsx`.
- `GET /api/user/contents` is still the only network request. An unreachable server and a reply that is not JSON now give readable errors.
- A failed load shows "Files unavailable" instead of "Nothing here yet" and a 0 count. An unknown folder is only reported after loading, and nothing can be created inside it. Shared no longer shows the loading state of My files, and its search paths start at Shared.
- The local-action notice moved above the list and stays in view. The sidebar stays in view on wide screens. Transfers start collapsed on phones, and the last rows can scroll clear of the panel.
- Restyle: neutral light and dark surfaces with green kept for actions, selection and state; animated sidebar and KD logo; row click selects, double click opens, with a Select mode; expandable storage breakdown (demo data only, the API supplies none); Account menu that only navigates (Switch account to `/login`, Sign out to `/`) until authentication exists.
- Settings has a Motion choice (System, Reduced, Full) applied as `data-motion` on the root element; like other preferences it resets on reload. The collapsed sidebar mark is drawn by its two lights.
- Explanatory subtext was removed; what is still useful sits in `components/Help.jsx` tooltips. Settings leads with `components/AccountPanel.jsx`. It is a full-width banner above the preferences and shows a placeholder `demo` user until authentication exists (an `account` prop overrides it). The motion setting is headed Motion.
- UI copy describes the product, not the prototype's limits: tooltips exist only on settings. The top bar holds the file search (My files and Shared) and no Sign in button.
- Route guard: `/`, `/shared`, `/settings` and `/admin-settings` show a loading state while `authState` is `pending` and redirect to `/login` when it is `signed-out`. The demo and the `yarn dev` server pass `signed-in` (`src/main.jsx`), since no login exists yet. **Do not merge until real login works:** nothing in the production build reports an auth state, so it stays on the loading state.
- The top bar holds a compact pill search and an avatar menu at the right: Switch user, Settings, Admin Settings (role admin, administrator or owner only) and a red Sign out. This hides the menu entry only; `/admin-settings` and the sidebar link are not role-checked.
- File and folder icons are now Phosphor glyphs (MIT, `src/lib/fileIcons.js`), replacing the original file-type drawings. Highlighted rows are rounded without the left accent bar, and breadcrumb parents are underlined links with the current folder bold.
- Under the title a text-only Select sits on the left, and the item count then Add on the right. Column headers sort one column at a time, ascending then descending (`sortItems` in `src/lib/files.js`); folders stay on top except when sorting by type. The sort resets on changing page or reloading.
- Corner radii were enlarged across the app (tokens 12px and 16px), and the Trash link turns red on hover.
- Trash (`/trash`, linked above Account) holds deleted items for 30 days with Restore and a two-press Delete forever. My files rows offer Move to Trash (menu, selection tray, Delete key); Shared does not. The storage meter shows a Trash figure and breakdown segment. All of it is browser-only session state (`src/lib/trash.js`): there is no delete API, so reload undoes it and nothing expires server-side.

## File viewer and layout — 2026-12-22

- Double-click, Enter or a tap on touch opens a file at `/file/:id`, full screen over the list. Esc, Close and Back return; Left and Right follow the order that was on screen. Images, video, audio, PDF and plain text are shown; anything else says the type is not supported, with Download (disabled when there is no URL) and Back. HTML and SVG are shown as source.
- `src/utils/fileUrl.js` is the only source of file URLs. The server has no download route, so only demo items (with samples from `src/demo/samples/`) have one. The viewer is the only new place that makes requests (text and PDF).
- Deleting asks first; Empty Trash holds Delete Permanently for five seconds. The selection bar shows only in Select mode or with two or more selected.
- Layout: `src/app/` (shell, hooks), `src/components/<category>/`, `src/pages/<Page>/`, `src/context/`, `src/utils/` (formerly `lib/`), `src/styles/`, `src/demo/`. Older sections of this file use the former paths.

## Auth and user context — 2026-12-22

- `src/context/AuthProvider.jsx` is a stub that the route guard reads through `useAuth`; `App` feeds it the `authState` prop and real auth belongs there. `src/context/UserContext.jsx` holds the current user (the `demo` user unless `account` is passed). `Preferences.jsx` is now `UserPreferences.jsx`. Behaviour is unchanged, so **do not merge until real login works** still applies.

## Settings navigation — 2026-12-22

- The sidebar Settings item is gone and Account is now a plain link to `/settings`, titled "Account Settings". "Admin Settings" is now "Group Settings" at `/group-settings` (`src/pages/GroupSettings/`); `/admin-settings` is not found. Role names are unchanged. Older sections of this file use the former names.

## Profile picture — 2026-12-22

- Six original avatars (`src/assets/avatars/`), initials, or an uploaded PNG, JPEG, WebP or GIF up to 5 MB, chosen on Account Settings. Held in `UserContext` for the visit only; saving and uploading need a backend route.

## Home and folder icons — 2026-12-22

- `/home` shows the ten newest files as cards. `/` is still My Files. Undated files (all of them until `GET /api/user/contents` returns `created_at`) follow dated ones; folders stand in when there are no files.
- Folders are drawn open when empty and closed over paper when they hold anything (`components/icons/FolderGlyph.jsx`, our own art).
