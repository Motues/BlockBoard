# AGENTS.md

BlockBoard is a real-time collaborative block board: a Hono + Socket.IO server in `src/` and dependency-free ES modules in `public/js/`, served without a bundler. Read the matching doc before editing code.

## Where the details live

| Topic | Document |
| --- | --- |
| Structure, server modules, dependency direction, config, static asset caching/minify | `doc/architecture.md` |
| Socket events, three first-load paths, incremental sync, broadcast coalescing, developer HTTP API, BBEX import/export | `doc/protocol.md` |
| 24-bit state, saves v3/v2/legacy, RLE, batched delta runs, regrid, IndexedDB state cache | `doc/state-format.md` |
| Client modules, render scheduling, large-board LOD, visibility animation, Edge gesture, i18n, canvas input, developer mode, localStorage keys | `doc/frontend.md` |
| Workflow, checklists, verification matrix, common pitfalls | `doc/development.md` |

Protocol, state, and frontend changes usually interact; do not read just one file.

## How to change things

1. Locate the topic and read its doc first: socket/HTTP → `doc/protocol.md`; cell values/saves → `doc/state-format.md`; `public/js/*` → `doc/frontend.md`.
2. Keep the dependency direction `server → board-sync → board-state → board-persist / board-config`. Never import backwards; when `board-state` needs broadcast or disk I/O, use the callbacks injected by `initBoardState()`.
3. Read config at runtime. Never cache `rows` / `cols` / `TOTAL_SQUARES`; use `liveConfig`, `getTotalSquares()`, `publicConfig()`. `gridState` is a `let` binding: always get the current reference via `getGridState()`; imports replace the whole object.
4. Keep protocol changes compatible with old clients: gate new fields and capabilities behind `caps`; do not drop legacy fields without confirming no old page exists. Recheck the three first-load paths, broadcast coalescing, incremental log, and chunked delivery together.
5. Frontend modules must not import each other. Share state through `shared.mjs` and communicate only via `setRenderHooks`, `onBrushChange`, `onLangChange`, `devEvents`. The only allowed import chains are `ring → picker → brush → cursor`, `i18n ← settings ← devtools`, `connection → loader`, and `keyboard → brush / picker / ring` (devtools still dismisses via `devEvents`).
6. After changing visual state, request a render yourself: cells/camera/layout → `requestRender()`; overlay only → `requestOverlayRender()`. `cleanupAnimations()` deletes pinwheels and must be followed by `markBoardDirty()`.
7. All user-facing text goes through i18n: static text via `data-i18n`, dynamic text via `t(key, params)` at render time (never cache results). Update both desktop and touch keys of the help dialog.
8. Before committing, run the checks in `doc/development.md`. `node --check` is not enough: also verify the module graph, minification, caching, touch, and incremental sync in a browser.

## Invariants (do not break)

- Never remove the `no-cache` middleware before `serveStatic`: with no bundling and bare relative module imports, removing it yields "new page + old modules" and breaks the canvas and online count.
- Register the minify middleware with `app.use` at module top level, passing `() => minified`. It must not be added after minification finishes, because Hono fixes its middleware stack on the first request.
- esbuild minification must keep `target: esnext` and `charset: utf8`: clients use top-level await, and the default ascii escapes CJK copy.
- `init-game` config and data exports must never contain `devPassword`; use `publicConfig()`, and `PRESERVED_FIELDS` keeps the current `liveConfig.devPassword` across import/export.
- Socket.IO client `auth` must be an object or callback, never `auth: () => ({ ... })` (socket.io-client 4.8 ignores the return value).
- `online-users` must not be `volatile`: join/leave events fire once and cannot be recovered if lost.
- Do not confuse `stateRev` (color-change counter, cache key, save-dirty flag) with `syncRev` (version of the state message sent). Call `flushSquareUpdates()` before sending a snapshot or save.
- `update-region` `runs` are not absolute offsets: the first varint is the gap from the end of the previous run; broadcasts must include `start`. Clients must call `toBytes()` before `readVarint()`.
- Never merge adjacent same-color cells into one `fillRect` on large boards: gaps are the visible grid lines; LOD takes over when grid lines become invisible.
- Visibility animations: `.hidden` needs both `opacity: 0` and `visibility: hidden`, and the element transition must include `visibility`. The bottom-menu "…"/"X" buttons use `.open` opacity/rotate/scale transitions, never `display`.
- Touch: `pointerPhase` must be recorded on pointerdown, because a successful pick calls `stopPicking()` immediately. Clear `suppressTouchContextMenu` only in `onContextMenu`, since the browser fires it after `touchend`.
- Clicking outside the ring modal only closes it; use `markRingJustClosed()` / `consumeRingJustClosed()`.
- Data import must roll back on failure: write the file first, then swap memory; if memory work throws, restore both the `game-config.json` bytes and the runtime config. Imports also hot-swap the grid, bump the epoch, and make clients `sync-request`.
- Multipart parsing must keep latin1 (`parseMultipart`), never UTF-8 text, or binary content is corrupted.
- Regridding must behave identically on both entry points: startup size mismatch and explicit `regridState` on import.
- `state-cache.mjs` must stay a leaf with no imports, to avoid cycles with `shared.mjs`. `interactions` must not import `devtools`; forward `leftdown/leftmove/leftup/leftcancel/contextmenu` through `devEvents` in `shared.mjs`.
- `/api/dev/draw` and selection JSON share one shape: `{ x, y, width, height, cells }` with `cells` as a 2D array of per-cell values, so exported files feed straight into AI and back. All `runs` in one request share one base: encode base, broadcast `start`, and response `range.start` must match (`paintValues` receives the base as a parameter and reports `PaintResult.start`).
- Import is not a logout: on `/api/dev/draw` 401, silently re-login and retry once; on failure show a notice only and keep the token and developer mode. `public/llms.txt` must never contain secrets or a hard-coded board size; it must match actual `paint`/`draw`/`session` behavior (color encoding, 200k-cell cap).

## Check these when you touch that

| If you change | Also check |
| --- | --- |
| `src/state.ts`, `src/board-state.ts` | `doc/state-format.md`, `doc/protocol.md`, saves v3/v2/legacy, `syncRev`/`stateRev`, `flushSquareUpdates`, autosave dirty flag |
| `src/board-sync.ts` | `doc/protocol.md`, `doc/state-format.md`, three first-load paths, `caps`, incremental log, chunks, coalescing, token bucket, old-client compatibility |
| `src/dev-api.ts` | `doc/protocol.md`, password source, token, lockout after 5 failures, batch caps, `range` color fields, password in import/export, `/api/dev/draw` shape parity |
| `src/board-transfer.ts` | `doc/protocol.md`, BBEX validation, `devPassword` preservation, import rollback, `replaceGrid`, `resetBoardForClients` |
| `src/server.ts`, `src/minify.ts` | `doc/architecture.md`, `no-cache` middleware, top-level minify registration, esbuild target/charset, static paths |
| `public/llms.txt` | `doc/protocol.md` "drawing instructions for AI"; sync it whenever the API drifts; never include passwords or hard-coded board size |
| `public/js/*.mjs` | `doc/frontend.md`, matching protocol doc, module import direction, render requests, i18n, localStorage keys |
| `public/js/connection.mjs` | `doc/protocol.md`, first-load paths, `stateMode`, buffered replay, `syncInfo.claimable`, `sync-request` |
| `public/js/board.mjs`, `render.mjs` | `doc/state-format.md`, `doc/frontend.md`, `runs` parsing, LOD, `boardRevision`, `requestRender` |
| `public/js/interactions.mjs` | `doc/frontend.md` canvas input (desktop/touch), `pointerPhase`, `suppressTouchContextMenu`, `devEvents` |
| `public/js/devtools.mjs`, `settings.mjs` | `doc/frontend.md`, `doc/protocol.md`, password storage, import/export, i18n, mobile entry points |
| `public/js/i18n.mjs`, `index.html` copy | `doc/frontend.md` i18n, all `data-i18n` keys, both help-dialog key sets |
| `public/styles.css` | `doc/frontend.md` visibility animation, `.hidden`, `.glass-panel`, menu icon transitions |
| Config structure, `game-config.example.json`, `data/config/game-config.json` | `doc/architecture.md`, `doc/state-format.md`, `liveConfig`, `publicConfig()`, `getTotalSquares()` |
| Import/export/size changes | `doc/protocol.md`, `doc/state-format.md`, both `regridState` entry points, `gridState` reference, client resync |

## Verification

1. Static: run `node --check` or the project's lint/typecheck on changed JS/TS. It cannot catch module-graph, cache, or minify issues.
2. Browser: start the server; Console shows no module-load failures; the canvas appears and the online count is not `—`; JS/CSS are minified to one line and served with `Cache-Control: no-cache`; normal reload, hard reload, and reload after editing a module never mix a new page with old modules.
3. Protocol/sync: try all three first-load paths (`inline`/`chunks`/`client`); reconnect via `sync-delta` or `sync-done`; a corrupt cache recovers through `sync-request`; large boards use chunks; multi-cell broadcasts coalesce into `update-squares` while old clients still receive individual cells.
4. State/saves: autosave writes only when `stateRev !== savedRev`; v3, v2, and legacy base64 (24bit→32bit→4bit→1bit detection) all load; `rows`/`cols` changes regrid from the top-left; import hot-updates size, replaces the epoch, and clients auto-send `sync-request`.
5. Frontend: desktop left-click paints, right-click short-press opens the ring, right-click long-press pans, wheel zooms; touch tap paints, long-press opens the ring, one-finger drag pans, two-finger pinch zooms; the picker never paints; Esc closes selection → panel → modal, C centers the color picker, I toggles the eyedropper, 1–8 pick presets, and typing in color-code/password inputs triggers no shortcuts; settings language preview/rollback, password save, data backup; both help-dialog key sets; the Edge hint appears only on desktop Edge and stays dismissed after "Got it".
6. Developer tools/import/export: login, logout, lockout after 5 failures, token expiry; rectangular/closed-region fills with locally applied `range` colors; PNG and JSON export each download one file; all three JSON import origins (from file / current position / click on board), out-of-bounds reports an error without writing, Esc cancels picking; import paints once with no offset and stays in developer mode (silent re-login retry on 401); the click-to-place preview uses `IMPORT_PREVIEW_ALPHA` plus a green dashed box; `.bbx` export omits `devPassword`; import asks for confirmation, preserves `devPassword` on overwrite, and rolls back on failure.
7. Large boards: a million cells pan/zoom without freezing; the LOD path works; adjacent same-color `fillRect`s are not merged.
8. AI API: `GET /llms.txt` opens directly and matches actual `paint`/`draw`/`session` behavior (especially color encoding and the 200k-cell cap); `POST /api/dev/draw` writes an exported selection JSON back unchanged.

The full verification matrix is in `doc/development.md`.
