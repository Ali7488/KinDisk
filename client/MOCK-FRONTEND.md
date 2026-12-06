# KinDisk frontend mock

This branch replaces the development API listing with a frontend-only React mock. It starts empty. No request is made to `/api`, no backend is needed, and no browser or server storage is used. New folders exist only in React state; refreshing or switching sample views discards them. Sample files are fictional metadata with no byte contents. There is no upload, download, authentication or sharing flow.

## Run

From the repository root with Node 24+ and the project's Yarn 4:

```sh
corepack yarn install --immutable
corepack yarn dev:client
```

Open `http://127.0.0.1:3000`. Use `dev:client`, not the root `dev` command, which also starts the backend. The existing Vite proxy configuration is unchanged and unused by the mock.

Create a folder, open it, and return through the breadcrumb. The local search filters the current folder. Use **Show sample layout** to opt into fictional file rows and a nested folder; leaving it returns to a fresh empty view. Keyboard users can reach the skip link, navigation, search and actions. The native new-folder dialog supports Enter, Escape, focus containment and returning focus to its trigger.

## Verify

```sh
corepack yarn test:client
corepack yarn lint
corepack yarn build
```

Browser acceptance with backend stopped: open `/`, confirm an empty view and zero application API requests; create and navigate a folder; cancel the dialog using Escape and check restored focus; check desktop and phone widths and long names for horizontal overflow. Reloading must return to empty. Production assets use system fonts, inline SVG icons and no remote resources.

## Review and integration

Base: `f1535338c7567aa507a0c43500e68dc1283f5c45` from public `Ali7488/KinDisk@main`.
Branch: `kin/mock-frontend` in a separate checkout. No backend files, manifests or lockfiles changed. No push, merge or deployment.

The supplied patch applies to the base commit. Review/apply it on a new branch (`git apply --check kindisk-mock-frontend.patch`, then `git apply kindisk-mock-frontend.patch`) or inspect the scoped local commit. Do not apply over conflicting client edits. This mock intentionally replaces the old initial fetch; restoring real data later requires an explicit separate integration and contract review. Native dialog behavior is checked in a real browser because jsdom only receives a minimal dialog shim in component tests.
