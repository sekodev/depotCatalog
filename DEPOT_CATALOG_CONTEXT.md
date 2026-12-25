# Depot Catalog — Project Context Snapshot

**Repo:** `c:\Users\serka\Documents\Projects\depotCatalog` · branch `main`
**Last updated:** after recovery + page-size + English-default + README truth pass + user manual
**Size:** 51 source files (32 JS + 14 CSS + `index.html` + `translations.js` + `manual.js` + `changelog.js` + `README.md`), plus `assets/`, `.nojekyll`, `.gitattributes`, `LICENSE`, and this file
**Only in-repo spec:** `README.md` (kept current) and this file.

> **How to use this file:** when starting a new chat, paste this document first and ask the model to (a) read the actual project files, (b) confirm or correct each claim below, (c) report any drift before proposing changes.

---

## 0. Recent changes since the previous snapshot

1. **README truth pass.** CSV header corrected to `Name,Location,Category,Amount`, "optional Category" claim removed, snapshot behavior qualified by auto-save, storage-key list completed, undocumented features added (multi-depot, auto-save, clear actions, category dropdown, depot-icon CSV line, `beforeunload`).
2. **English default + fallback.** `<html lang="en">`. Resolution rule: saved preference → device language (if `tr` or `en`) → `en`. Turkish is used only when the saved preference or device language is Turkish.
3. **Page size persisted.** New key `depotCatalog.pageSize`. Validated on load; accepts only 5/10/15/20; defaults to 5. No longer reset on depot switch.
4. **Recovery UI.** `DC.backup.listSnapshots` + `DC.backup.restoreSnapshot`. Settings → Recover opens a modal listing snapshots, confirms before replacing data, saves a pre-restore snapshot. `normalizeSnapshots()` now repairs `amount` alongside `category`, so old snapshots restore safely.
5. **User manual.** `?` button opens a 12-section manual. **Shortcuts are now one section inside it.** Old shortcuts modal removed entirely. Manual content lives in root `manual.js` (editable like `translations.js`); renderer in `js/manual.js`; styles in `css/manual.css`.
6. **LICENSE corrected.** Verified as **Unlicense / public domain**, not "MIT-style" as the previous snapshot claimed. About section reflects this.
7. **Orientation hint (phones only).** New `js/orientation.js` + `css/orientation.css`. On phone-sized touch devices (coarse pointer + short side < 600), a full-screen tap-to-dismiss overlay appears at first load, once per browser session. Portrait shows "rotate for desktop view" and landscape shows "rotate for mobile view", each with a **2D** phone rotation in one continuous eased move toward the target orientation — no mid-leg pause, no 3D lean, **5-second duration per leg**. Rotating the device while visible **dismisses** the hint; the message never flips to the opposite orientation. Runs **regardless of the OS `prefers-reduced-motion` setting** — an explicit design decision, not an oversight. Not shown on tablets or iPads. Dismissal key: `sessionStorage: depotCatalog.orientDismissed`.
On foldables, unfolding from a phone-sized to a wider viewport dismisses the overlay immediately (the `!isPhoneLike()` check in `onViewportChange()`). Folding back returns to mobile layout without re-showing the overlay (session-dismissed state persists). The mobile breakpoint is 700px; unfolded foldables therefore get the desktop layout.
8. **Mobile cell labels.** On phones (≤700px), list cells carry `data-label` attributes set from existing translation keys (`colName`, `colLoc`, `colCategory`, `amount`). A single CSS rule inside the existing `max-width:700px` block in `css/responsive.css` renders `content: attr(data-label) ": "` before each value, so stacked rows remain readable without column headers. Labels hide in inline edit mode via `.row:not(.editing) > [data-label]`. No emoji, no new translation keys, no desktop changes.
9. **Column visibility (per depot).** Toolbar **Columns** button opens a non-modal popover with checkboxes for Location, Category, and Amount. Product name is locked visible; the checkbox and actions columns are structural. Preferences stored per depot in `localStorage: depotCatalog.columns` as `{ "<depotId>": { order, hidden } }`. Hiding a column removes its header cell and its row cell; desktop tracks are computed into `--dc-desktop-columns` and mobile areas into `--dc-mobile-areas` on `.list-card`. Hiding the currently sorted column resets sort to none (`aria-sort="none"`). Search matches visible columns only — name always, Location/Category gated on visibility, Amount never searched. Inline edit shows only visible fields; the Enter chain skips hidden fields and hidden values are preserved. Reset ("Show all") clears the active depot's hidden list only. Reordering is **not** implemented, but `order` is stored and respected so a later reorder needs no migration. CSV export/import remains canonical `Name,Location,Category,Amount` regardless of visibility.
10. **Dated changelog ("Since your last visit").** New root content file `changelog.js` (`window.DEPOT_CHANGELOG` — array of `{ date: ISO, en, tr? }`, newest first, editable by non-technical users) and new module `js/changelog.js` (`DC.changelog`). First load sets a watermark `localStorage['depotCatalog.changelogSeen']` to `max(now, newest entry date)` and shows no popup. Subsequent loads show unseen entries in a `DC.modal.showAlert` popup titled via `changelogTitle` ("Since your last visit" / "Son ziyaretinizden bu yana") with entries as newline-joined `"<local date> — <localized text>"` lines, newest first, OK button (reuses existing `ok` key). On dismiss, watermark advances to `max(now, newest shown entry date)` — `acknowledgeTime()` — so a fresh install never surfaces future-dated seeded entries. Manual gets a `whatsNew` section (13 sections total, between `shortcuts` and `about`) using a new `{ type: "changelog" }` block type that delegates to `DC.changelog.renderInto(container)`. Changelog popup sequences after orientation: if `DC.orientation.isVisible()` at init, the popup is deferred to `DC.changelog.onOrientationDismissed()`, called from a `setTimeout` wrapper in `js/orientation.js` `dismiss()` so it fires after `finalizeDismiss()` on every dismissal path. Init focus gate in `js/app.js`: orientation → changelog popup → search. `DC.expected` 31 → 32; `DC.el` unchanged (164). `changelogWhatsNew` was dropped — the manual section title stays literal like every other section.
11. Dead-code cleanup (partial). Removed 15 unused alias declarations across items.js, depot.js, icon-picker.js, batch.js, bulk.js, csv.js, inline-edit.js and app.js; deleted the orphan chooseDepotIcon() from js/icon-picker.js; removed orphan translation keys shortcutsTitle and ksClose from translations.js; removed the empty untracked state/ directory. CSV dead code (Section 6.1) deliberately deferred — the optional-Category product decision is still open. No behavior change; 44/44 smoke checks passed.
12. **Per-item added/modified dates.** Each item now has `dateAdded: string|null` and `dateModified: string|null` (ISO 8601 UTC with milliseconds). Old items have `null` — no backfill. Displayed as date-only via `Intl.DateTimeFormat(state.lang, { year: 'numeric', month: 'short', day: 'numeric' })`; `null` shows `-`. Both are toggleable, sortable columns (registry entries `dateAdded`, `dateModified`; desktop track `1.4fr` each; mobile areas `dateAdded`, `dateModified`). Sortable with nulls to the end in both asc and desc. **Eager model:** both set to the same timestamp at creation; `dateModified` updates on inline edit save only if at least one field value actually changed, on bulk edit apply only for items with an actual change, on bulk merge (survivor keeps its `dateAdded`, gets `dateModified = now`), and on category dropdown change (through inline-edit change detection — `js/category.js` unchanged). `js/search.js` delegates sort comparison to `DC.sort.compareItems` (one-line change; filtering untouched). CSV export is 6 columns: `Name,Location,Category,Amount,DateAdded,DateModified`. CSV import accepts 4-, 5-, or 6-column headers: 4 → both null; 5 → `dateModified = dateAdded` (eager); 6 → both parsed independently; empty/invalid `DateModified` with valid `DateAdded` → `dateModified = dateAdded`; empty `DateAdded` with valid `DateModified` → `dateAdded = null, dateModified = preserved` (edited old item round-trip). Dates canonicalize to `new Date(Date.parse(v)).toISOString()` at every storage/import boundary; invalid dates become `null` without rejecting rows. Dates are not searched. `DC.expected` unchanged at 32; `DC.el` 164 → 168.

---

## 1. File structure

### Root

| File | Lines | Purpose |
|---|---|---|
| `index.html` | ~570 | Markup: head (3 pre-paint inline scripts, 13 CSS links), header, `<main>`, footer, overlays, 29 `<script src>`, bootstrap guard. |
| `translations.js` | ~660 | `window.DEPOT_LANGUAGES` — 281 string keys per language (274 UI + 7 manual chrome). |
| `manual.js` | ~475 | `window.DEPOT_MANUAL` — 13 sections per language (EN + TR), supported block types only. Editable by non-technical users. |
| `changelog.js` | ~15 | `window.DEPOT_CHANGELOG` — dated entries (EN + TR), newest first. Editable by non-technical users. |
| `README.md` | — | File map, feature list, usage, translations editing guide, deploy, data notes. Kept current. |
| `assets/icon.png` | — | Static fallback favicon (replaced at runtime by a canvas-drawn emoji data URL). |
| `.nojekyll` | 0 | GitHub Pages: skip Jekyll. |
| `.gitattributes` | 66 B | Line-ending normalization. |
| `LICENSE` | — | Unlicense (public domain). |
| `DEPOT_CATALOG_CONTEXT.md` | — | This file. |

### `css/` — 14 files

`base.css` · `layout.css` · `list.css` · `toolbar.css` · `modals.css` · `forms.css` · `footer.css` · `depot.css` · `shortcuts.css` · `manual.css` (90 lines) · `orientation.css` (new — 2D phone rotation, 5s per leg; no reduced-motion branch) · `a11y.css` · `pagination.css` · `responsive.css`

Link order in `index.html` (specificity is load-bearing): `shortcuts.css` → **`manual.css`** → `a11y.css`.

### `js/` — 32 classic scripts

Previous 28 plus **`manual.js`** (405 lines), **`orientation.js`**, **`columns.js`**.

| File | Role |
|---|---|
| `namespace.js` | Creates `window.DC` and `DC.expected` — now **32 modules**. |
| `constants.js` | `DC.const`: storage keys and limits. Includes the new page-size key. |
| `utils.js` | `$()` + `DC.el` — **168-entry DOM ref table**, 0 dangling, 0 duplicates. |
| `state.js` | The single mutable `state` object; `syncItemsRef` re-points `state.items` at the active depot. |
| `i18n.js` | `languagesValid`, `getLang`, `detectLang` (saved → device → `en`), `t()` with `{placeholder}` + `en` fallback, `setLang`. |
| **`columns.js`** | **New.** `DC.columns` — column registry (name locked; `loc` ↔ `location`; `category` ↔ mobile area `cat`; `amount`), validated per-depot preferences in `depotCatalog.columns`, visibility/order API, popover rendering, grid-template computation, `pruneDepot()` on depot delete. |
| `announcer.js` | `announce(msg, assertive)` into `aria-live` regions. |
| `modals.js` | `showToast` plus promise-based `askConfirm` / `askInput` / `showAlert` / `closeConfirm`. Saves/restores focus. |
| `store.js` | `persist`, `loadState` (+ legacy migration), `checkStorage`, save-indicator helpers, `save`, `saveNow`, `setAutoSave`, `syncBeforeUnload`. |
| `backup.js` | Rolling snapshots **and now recovery**: `snapshotCurrentData`, `evictOldestSnapshot`, `clearSnapshots`, **`listSnapshots`**, **`restoreSnapshot`**. |
| `theme.js` | Light/dark, pre-paint. |
| `favicon.js` | Wrapper over the head helper. |
| `input.js` | `autoCapitalizeFirst`, name-suggestion listbox, IME flag. **No auto-dash insertion** — capitalizes an existing leading letter only. |
| `validation.js` | `parseAmount`, `setInvalid`. |
| `search.js` | `getFilteredItems()` — the only filter+sort pipeline. |
| `pagination.js` | `renderPagination`, `hidePagination`, `visiblePageItems`. |
| `list.js` | `applyStaticText()` — the single localization pass. **Now also calls `DC.manual.applyText()` via guarded call-time lookup.** |
| `sort.js` | 3-state sort + `aria-sort`. |
| `items.js` | Add (duplicate + missing-location gates), single delete, form reset. |
| `inline-edit.js` | `buildEditRow`, `startEdit`, `cancelInlineEdit`, `saveInlineEdit`. |
| `category.js` | Derives category list, `<select>` with sentinel "Add new", new-category modal. |
| `csv.js` | Export (active depot only) + RFC-4180 parser, import analysis, summary confirm, report. |
| `settings.js` | Settings dialog, language/font/icon/auto-save, Reset, Clear backup history, Clear all data, Save-now, Tab trap. **Includes Settings → Recover entry point.** |
| `depot.js` | Depot dropdown, switch, add/rename/delete. **No longer resets `pageSize` on switch.** |
| `icon-picker.js` | 20-emoji grid, pending vs. applied, Save/Cancel, arrow-key nav, focus trap. |
| `shortcuts.js` | **Refactored: now only `DC.shortcuts.renderInto(container)`.** Cheat-sheet definitions preserved; `openShortcuts`/`closeShortcuts` removed. |
| **`manual.js`** | **New.** `DC.manual` — validation, language resolution, rendering, responsive navigation, dialog behavior, accessibility. |
| **`changelog.js`** | **New.** `DC.changelog` — changelog normalization, per-visit watermark, popup sequencing, focus restoration, manual `{ type: "changelog" }` rendering. |
| **`orientation.js`** | **New.** `DC.orientation` — phone detection, session-only dismissal via `sessionStorage`, overlay lifecycle, localization, temporary listener cleanup, keyboard/focus handling. Orientation is frozen at `show()`; a real orientation change dismisses (no message flip); `refreshText()` only re-localizes. |
| `batch.js` | Page-scoped multi-select, select-all tri-state, delete-selected. |
| `bulk.js` | Three-step bulk edit; `mergeDuplicates()` (lowest id kept, amounts summed). |
| `app.js` | All event wiring + `init()`. `?` button → `DC.manual.open()`; `?` key → `DC.manual.open('shortcuts')`; Escape → manual close. |

---

## 2. Architecture

**Style:** plain classic scripts sharing one global `DC` namespace. No ES modules, no bundler, no build step, no dependencies, no `package.json`. Works from `file://` and GitHub Pages.

**Consequences that shape the code:**

- **Load order is the dependency graph.** `index.html` sets it explicitly:
  `translations → manual (content) → changelog (content) → namespace → constants → utils → state → i18n → columns → announcer → modals → store → backup → theme → favicon → input → validation → search → pagination → list → sort → items → inline-edit → category → csv → settings → depot → icon-picker → shortcuts → manual (renderer) → changelog (renderer) → orientation → batch → bulk → app`
- **Load-time aliasing** (`var x = DC.ns.x`) is the norm, with **call-time forward references** used where a module must reach a later one. Manual integration follows the same pattern: `list.js` loads before `js/manual.js`, so `applyStaticText()` uses `if (DC.manual && DC.manual.applyText) DC.manual.applyText();`.
- **Two-layer state.** `state.depots[]` is the truth; `state.items` is a live alias of the active depot's array.
- **One DOM ref table.** `DC.el` — **168 entries**, 0 dangling, 0 duplicates. Modules never re-query by id.
- **One filter/sort pipeline.** `DC.search.getFilteredItems()`.
- **One re-render entry point.** `DC.list.render()` = `applyStaticText()` + `renderList()`.
- **Four pre-paint inline scripts** in `<head>`.
- **Three guards:** translations (`appName` sentinel), `DC.expected` script manifest (now 32), storage-unavailable in-memory mode.
- **Promise-based modals** for destructive flows.
- **`textContent`, never `innerHTML`, for user data.** `innerHTML` only for clearing and trusted static markup.
- **Zero inline event handlers.**

**Startup sequence** (`app.js:init`): validate translations → `checkStorage` → `detectLang` → apply font/icon scale → `loadState` (v2 → legacy → fresh) → assign state → `syncItemsRef` → write migrated state + snapshot → create default depot + persist if none → `bindEvents` → `applyTheme` → `DC.orientation.init()` → `render` → `applyFavicon` → changelog gate (`maybeShow()` if orientation not visible) → focus search (skipped when orientation overlay or changelog popup is visible).

**Manual-specific conventions:**

- Manual content (long-form prose) lives in `manual.js`, not `translations.js`. UI chrome strings live in `translations.js`.
- `DC.manual.applyText()` refreshes chrome, the `?` button's normal or unavailable label/tooltip, and re-renders an open manual on language change. Called from `applyStaticText()`.
- `open()` when already open is a deliberate no-op — it does **not** reset the reader's section. Confirmed as intended behavior (see §8.1).
- Missing/invalid `manual.js` disables the `?` button, localizes the tooltip via `t('manualUnavailable')`, logs a `console.error`, and leaves the app usable. The `?` key path shows `showToast(t('manualUnavailable'), 'warn')`.
- Mobile: list-then-detail with a Back button that is hidden and removed from tab order on desktop.
- Active section carries `aria-current`; section heading has `tabindex="-1"` and receives focus after navigation; title announced via the polite live region.

---

## 3. Data model, storage, backup

### In-memory (`DC.state`)

```
depots:         [{ id:number, name:string, items:[Item] }]
activeDepotId:  number|null
nextDepotId:    number
nextItemId:     number
items:          Item[]        // LIVE alias of activeDepot().items
depotIcons:     { [depotId]: "emoji" }
filter, sort{key,dir}, selectedIds{}, editingId, lang,
fontScale, iconScale, page, pageSize
```

`Item = { id:number, name:string, location:string, amount:non-negative-integer, category:string, dateAdded:string|null, dateModified:string|null }`

Transient (never persisted): `filter`, `sort`, `selectedIds`, `editingId`, `page`. **`pageSize` is now persisted.**

### `localStorage` keys — 11 total

| Key | Shape / values | Written by | Read by |
|---|---|---|---|
| `depotCatalog.data.v2` | `{version:2, nextDepotId, nextItemId, activeDepotId, depots[], depotIcons{}}` | `store.persist()` | `store.loadState()`, pre-paint favicon script |
| `depotCatalog.snaps.v1` | `[{ts, data:{…same payload}}]`, newest first, **max 5** | `backup.writeSnaps` via `snapshotCurrentData()` | `backup.readSnaps()`, **`backup.listSnapshots()`, `backup.restoreSnapshot()`** |
| `depotCatalog.items.v1` | LEGACY flat `{items[], nextId}` | (never; removed by `persist()` after migration) | `store.loadState()` migration only |
| `depotCatalog.lang` | `'tr'` \| `'en'` | `i18n.setLang` | `i18n.detectLang`, `index.html` bootstrap guard |
| `depotCatalog.theme` | `'dark'` \| `'light'` | `theme.toggleTheme` | pre-paint theme script |
| `depotCatalog.fontScale` | `'small'\|'normal'\|'large'\|'xl'` | `settings.onSettingsFontChange` | pre-paint scale script + `app.init` |
| `depotCatalog.iconScale` | same 4 values | `settings.onSettingsIconChange` | pre-paint scale script + `app.init` |
| `depotCatalog.autoSave` | `'1'` / `'0'` | `store.setAutoSave` | `store.readAutoSave()` at module-load time |
| **`depotCatalog.pageSize`** | `'5'\|'10'\|'15'\|'20'` | page-size change handler | validated on `init`, defaults to 5 |
| **`depotCatalog.columns`** | `{ "<depotId>": { order: string[], hidden: string[] } }` | `DC.columns.toggle()` / `resetActiveDepot()` / `pruneDepot()` | `DC.columns.init()` on load |
| **`depotCatalog.changelogSeen`** | ISO timestamp | `DC.changelog` first-run seed and popup dismissal (`acknowledgeTime()`) | `DC.changelog.readWatermark()` |

Notes: `autoSave` is still declared locally in `store.js`, `snaps` locally in `backup.js`, and the new `pageSize` is in `constants.js`. Preference writes are `try/catch`-swallowed. `readAutoSave` repairs invalid values to `'1'`.
`columns` is module-private in `columns.js` (same convention as `autoSave` and `snaps`). Normalization is in-memory only — a fresh install does not write the key until the first toggle. Failed writes leave the session state active without a toast.

### `sessionStorage` key — 1 total

| Key | Value | Written by | Read by |
|---|---|---|---|
| `depotCatalog.orientDismissed` | `'1'` | `DC.orientation.dismiss()` | `DC.orientation.init()` at load |

Per-tab, per-session only. Not persisted across tab close or browser restart. Wrapped in `try/catch`; blocked storage is treated as "not dismissed" and the overlay shows on each load without error.

### Migration

`loadState()`: v2 validated record-by-record. `amount` → `1` unless finite non-negative integer; `category` → `''` unless string; ids backfilled; `activeDepotId` falls back to first depot; `depotIcons` entries dropped unless valid. Legacy `items.v1` wrapped into one depot named `t('defaultDepotName')`, then removed. **`normalizeSnapshots()` now repairs `amount` as well as `category`**, so older snapshots restore safely.

### Backup

**Internal snapshots** — rolling window of 5 in one key. Written by `save()` only when auto-save is ON, by `saveNow()`, and once after a legacy migration. `persist()` evicts oldest on quota failure and retries once. **Recoverable** via Settings → Recover (`listSnapshots` + `restoreSnapshot`).

**Manual CSV** — filename `depotCatalog_{sanitized depot name}_D{DDMMYY}_T{HHMM}.csv`, UTF-8 **with BOM**, CRLF. Optional first line `# depotIcon:<emoji>` only for a custom icon, then header exactly:

```
Name,Location,Category,Amount,DateAdded,DateModified
```

Import: RFC-4180-style parser; optional icon line consumed; header must match the 4 required columns in order, with optional trailing `DateAdded` and `DateModified` columns (4-, 5-, or 6-column headers accepted; old 4-column files still import with null dates). 5-column files set `dateModified = dateAdded` (eager); 6-column files parse both independently, mirror on empty/invalid `DateModified` when `DateAdded` is valid, and preserve a valid `DateModified` even when `DateAdded` is empty (edited-old-item round-trip). Rows classified valid/duplicate/missing-name; bad/empty Amount defaults to 1 and is counted; invalid dates become null without rejection. Import **appends** and never overwrites; a transported icon does overwrite.

---

## 4. i18n

**One external file, one global array, zero build step.**

```js
window.DEPOT_LANGUAGES = [
  { code: "en", label: "English", strings: { appName: "Depot Catalog", /* …281 keys */ } },
  { code: "tr", label: "Türkçe",  strings: { appName: "Depo Katalog",  /* …281 keys */ } }
];
```

- **281 keys per language** (274 UI + 7 manual chrome).
- **Resolution:** active language → English → the key itself. `t()` handles `{placeholder}` substitution; missing params leave braces visible rather than printing `undefined`.
- **`appName` is load-bearing:** visible name and the sentinel `languagesValid()` checks.
- **Wiring:** `document.documentElement.lang` and `document.title` set in `applyStaticText()`. `setLang()` persists, clears `editingId`, re-renders. Language switch re-localizes the open manual (via `applyText()`) and the open settings dialog.
- **Default/fallback:** English. Turkish used only when saved preference or device language is Turkish.
- **Deliberately not translated:** two bootstrap error strings, `'------'`, `'-'`, `'📦'`, `'2026 sekodev'`.
- **No orphan keys.** `shortcutsTitle` and `ksClose` were removed in the dead-code cleanup pass; both had zero call sites.

**Manual content:** in `manual.js`, not `translations.js`. Structure:

```js
window.DEPOT_MANUAL = [
  { code: "en", sections: [ { id, title, blocks: [...] }, ... ] },
  { code: "tr", sections: [ ... ] }
];
```

Supported block types: `p`, `steps`, `list`, `note`, `warning`, `shortcuts`, `changelog`, `table`. The Shortcuts section contains exactly one `{ type: "shortcuts" }` block; the cheat sheet itself is rendered by `DC.shortcuts.renderInto(container)`, so no shortcut text is duplicated in `manual.js`. The What's new section contains exactly one `{ type: "changelog" }` block; entries are rendered by `DC.changelog.renderInto(container)`.

---

## 5. Features fully implemented

**Data & depots** — multi-depot add/rename/delete (auto-recreates a default if the last goes), switch with dropdown menu, per-depot item lists, active depot persisted. Sort/selection/filter/paging reset on switch. **Page size no longer resets.**

**Items** — add (name, location, category, amount), inline row edit (Enter jumps fields, Escape cancels), single delete with confirm.

**Per-item dates** — each item records `dateAdded` and `dateModified` (ISO 8601 UTC with milliseconds). Old items have `null` and display `-` (no backfill). Both columns are toggleable, sortable (nulls to end in both directions), visible by default. `dateModified` updates only on actual field changes: inline edit save, bulk edit apply, bulk merge (survivor keeps its `dateAdded`, gets `dateModified = now`), category dropdown change (through inline-edit change detection). Dates are not searched.

**Finding things** — live search across name/location/category, clear button, 3-state sorting with `aria-sort` and indicators, pagination 5/10/15/20. **Page-size preference persisted.**

**Bulk operations** — page-scoped selection, select-all tri-state, delete-selected, three-step bulk edit with merge groups computed before applying, lowest-id-kept/amounts-summed merging.

**Safety nets** — exact duplicate blocked, same-name-different-location warned, missing-location confirmation, first-letter auto-capitalization, IME guard, name-suggestion listbox. **No auto-dash insertion in the location field** (capitalizes an existing leading letter only).

**Categories** — `<select>` derived from active depot, sentinel "Add new category", casing resolution, transient option for unsaved values.

**Persistence & recovery** — auto-save toggle (persisted), Save-now, persistent unsaved indicator, `beforeunload` guard armed only when auto-save is OFF and data is unsaved, rolling 5-snapshot history, quota handling. **Recovery:** Settings → Recover lists snapshots (newest first, localized timestamp, item/depot counts), confirms before replacing, saves pre-restore snapshot, announces via live region.

**Maintenance** — Clear backup history, Clear all data, Reset to defaults.

**Customization** — depot icon picker (20 emoji, arrow-key grid, pending vs. applied, Save commits, 📦 removes), light/dark theme (pre-paint), font/icon size (4 steps, pre-paint).

**Backup/transfer** — CSV export with warning modal, sanitized filename, BOM, icon metadata; CSV import with full skip/default summary, confirm, dismissible report.

**User manual** — `?` button opens a 13-section manual (Quick start, Search, Add product, Edit/Delete, Bulk, Sorting, Depots, CSV, Saving, Settings, Shortcuts, What's new, About). Two-pane desktop, list-then-detail mobile. Accessible dialog with focus return, `aria-current`, `tabindex="-1"` heading focus, polite announcements. Content edited in `manual.js`; shortcuts and "What's new" are sections inside it. Missing/invalid content disables `?` with a localized tooltip and keeps the app usable.

**Orientation hint (phones only)** — full-screen tap-to-dismiss overlay on phone-sized touch devices at first load. Portrait: "rotate for desktop view" with a **2D** phone animation in one continuous eased move toward landscape. Landscape: "rotate for mobile view" with the animation reversed, one continuous move toward portrait. Animation duration is **5 seconds per leg**, `ease-in-out`, `alternate`. Rotating the device while visible **dismisses** the overlay; the message never flips to the opposite orientation. Runs **regardless of the OS `prefers-reduced-motion` setting** — deliberate, not an oversight. Once per session via `sessionStorage: depotCatalog.orientDismissed`. Not shown on tablets/iPads. Dismissible by tap, Enter, Space, Escape; Tab trapped; focus returns to search after dismissal.
 On foldables the overlay also dismisses on phone-like → not-phone-like viewport transition (unfolding), not only on orientation change.

**Mobile cell labels** — on phones (≤700px), each list row shows a muted inline label ("Product:", "Location:", "Category:", "Amount:") before its value, using existing translation keys via `data-label` and a `::before` rule. Labels hide in inline edit mode. Desktop layout unchanged.

**Column visibility (per depot)** — toolbar **Columns** button opens a non-modal popover with checkboxes for Location, Category, and Amount. Product name is locked visible. Hiding a column removes its header and cell (desktop tracks and mobile `grid-template-areas` computed from visible columns via CSS custom properties on `.list-card`). Hiding the currently sorted column resets sort to none. Search matches visible columns only. Inline edit shows only visible fields and preserves hidden values. Reset ("Show all") clears the active depot's hidden list. Preferences persist per depot in `depotCatalog.columns`. CSV export/import stays canonical `Name,Location,Category,Amount` regardless of visibility. No reordering UI yet — `order` is stored and respected for future use.

**Accessibility** — skip link, landmarks, `role="list"` rows, `aria-live` polite + assertive, `aria-invalid` on validated fields, `aria-labelledby`/`aria-describedby` throughout, Tab traps in every dialog, deterministic focus return, decorative emoji `aria-hidden`.

**Resilience** — translations guard, script-manifest guard (32), storage-unavailable in-memory mode, `try/catch` on every preference write.

---

## 6. Features partially implemented (real but incomplete)

1. **CSV "optional Category" is unreachable dead code.** `analyzeCsvImport` keeps `catIdx === -1` branches and sets `catIdx = 2`, but the preceding header check still requires `['name','location','category','amount']` as the first four columns (any accepted header fixes Category at index 2). After the per-item dates work, the header validator additionally accepts optional trailing `DateAdded` / `DateModified` columns (4/5/6 total), but Category is still at fixed index 2 in every accepted header — the optional-Category dead branches remain unreachable. Any future optional-Category work will need to consider the additional optional-column axis.
2. **`DC.el` count history.** Original context recorded 143. The manual plan predicted 144; Act measured **150** as the actual baseline. Manual work brought it to 154; orientation work brought it to 158; columns work brought it to 164; changelog work left it unchanged at 164; dates work brought it to **168** (current). Live verification at every Act found 0 duplicates and 0 dangling. The original 143 was likely a stale reading — the root cause of the 143-vs-150 gap was never investigated. Worth a 30-second check if it matters again: `Object.keys(DC.el).filter(k => !document.getElementById(k)).length` should be 0.

---

## 7. Features missing or pending

- **Whole-catalog export.** Export is scoped to the active depot. Backing up 5 depots means 5 manual CSVs.
- **Downloadable JSON backup / restore.** Explicitly out of scope by design — CSV is the transfer format. CSV is lossy (one depot, one icon, no ids).
- **Cross-depot search.** Scoped to `state.items` (active depot).
- **Import modes.** Append only; no replace / merge-into-existing.
- **PWA / offline install.** No `manifest.json`, no service worker. Offline-capable only in the static/`file://` sense.
- **Test suite, CI, tooling.** No `tests/`, no `.github/`, no `package.json`, no linter. All verification is manual/ad-hoc browser scripting.
- **Sort persistence.** Resets on reload by design (documented as UI state).
- **Item metadata beyond name/location/amount/category.** No notes, unit, barcode, min-stock, timestamps.
- **Print/PDF.** None. The manual has no print stylesheet either.
- **Item move between depots / depot menu pagination.** Only via export+import.
- **In-manual search.** Deliberate: 13 sections, not needed.

---

## 8. Open decisions and ambiguities

1. ~~**`?` while the manual is already open is a no-op** — it preserves the reader's current section rather than jumping to Shortcuts.~~ **Resolved:** keep the current no-op behavior. The reader keeps their place; `?` does not navigate to Shortcuts if the manual is already open. No code change.
2. **CSV: restore optional-Category support, or delete the dead branches?** The header rule and the `catIdx === -1` branches contradict each other. (Also: tolerate the old `…,Amount,Category` order for backwards compatibility, or keep rejecting?)
3. **Is the "no JSON backup" position still right?** CSV is lossy. A JSON export/import would be cheap now that `restoreSnapshot` exists. Contradicts a stated design decision, so it needs an explicit call.
4. **What does Reset to defaults own?** It resets language, font, icon size, auto-save; flushes pending; leaves catalog data, theme, page-size alone. Theme in particular is arguably a "default" it should touch.
5. **`beforeunload` wording** is browser-controlled and cannot be localized — accepted limitation.
6. **Bulk edit's empty-Category = clear** is deliberate and mirrors Location, but "leave category alone" and "clear category" are one checkbox apart. Undocumented nuance.
7. **Merge semantics in bulk edit** (lowest id kept, amounts summed) are irreversible and not previewed as counts-of-loss. Implemented, but not stated as policy.
8. **DC.el baseline measurement discrepancy** (see §6.2). Not a defect, but the cause of the 6-entry gap between the plan's static count and Act's measured count is unexplained.
9. **Bulk edit report counts selected items, not actually-changed items.** When the target value equals the current value on all selected items, the Step 3 report still says "N items updated." — before the dates feature this was invisible, but now the user sees `dateModified` unchanged on the items the report claims were updated. Pre-existing behavior; only the report text is affected (timestamps and data are correct). Minor UX inconsistency. Worth a small fix if bulk edit is ever revisited: count only items where at least one field actually changed, matching the existing `changed` boolean used by the timestamp logic.

---

## 9. Testing notes

- When testing over HTTP on Windows, ensure `.js` is served as `text/javascript`. A misconfigured registry MIME entry causes Chromium to silently refuse to execute scripts — looks like phantom app errors.
- `file://` and HTTP both need testing: CSS/JS load order is identical, but `fetch` restrictions differ.
- Manual verification is by hand: focus return to `?`, mobile list-then-detail at ≤700px, `Object.keys(DC.el).length`, `DC.expected.length === 32`, bootstrap guard, and `file://` console cleanliness.
- The orientation animation was iterated four times in one session: (1) targeting the SVG root failed because WebKit resolves `transform-origin` on SVG roots unreliably — fixed by wrapping the SVG in a `<div>` rotor; (2) `perspective()` was applied both on the parent and inside the keyframes, compounding the 3D tilt — fixed by keeping `perspective` on the parent only, then dropped entirely when the animation went 2D; (3) a `50%` keyframe forced the animation through 45°, producing a visible mid-leg pause — fixed by keeping only `0%` and `100%` keyframes with `ease-in-out`; (4) a `prefers-reduced-motion` static-phone-plus-framing-arrows branch was built, iterated three times (single-arc → two-arc with marker arrowhead → arrow removal), and finally **deleted entirely** in favor of letting the animation run at 5s regardless of the OS setting. The arrow SVG, the `#orient-arrowhead` marker, and every `.orient-phone-arrows` rule are gone from `index.html` and `css/orientation.css`.
- Orientation hint real-device verification (perceived 2D rotation smoothness at 5s, phone proportions) is the only item that cannot be checked from a Windows headless environment. The `prefers-reduced-motion` OS toggle no longer affects the overlay, so iOS Reduce Motion testing is no longer part of the orientation checklist.
- Mobile cell labels: headless viewport resize covers everything structural (media query activation, attribute presence, edit-mode suppression, language-switch re-localization, overflow at 360px). Real-device gap: iOS VoiceOver double-announcement on the Amount cell (the `.sr-only` span and the new `::before` could both fire). Manual iPhone check settles it.
- Column visibility: computed grid templates (`--dc-desktop-columns` on `.list-head`/`.row`, `--dc-mobile-areas` at `max-width:700px`) are the thing to assert, not just that cells are absent — `display:none` alone would leave empty tracks. The registry's `loc ↔ location` and `category ↔ cat` mappings are deliberate and worth guarding in tests. Escape priority is modal → columns popover → depot menu; clicking Settings is an outside click and closes the popover by design, so a "language switch while open" test must use the language API, not the Settings dialog.
- Changelog: the watermark uses `acknowledgeTime() = max(now, newest listed entry)` — without it, a fresh install with a future-dated seeded entry would falsely surface the whole history. Verify by clearing storage and confirming no popup even when the newest entry date is ahead of the device clock. Dismissal advances the watermark the same way. For testing "unseen" reliably, seed a far-future watermark (`2030-01-01T00:00:00.000Z`), not `new Date().toISOString()` — the latter can be behind a seeded entry date and cause a spurious popup in the test.
- Dead-code cleanup pass: after this pass, the only remaining known dead items in the codebase are the CSV optional-Category branches (Section 6.1) and DC.el count history (Section 6.2 — now a historical note).
- Per-item dates: the CSV 6-column round-trip must be tested for both `{ dateAdded: X, dateModified: X }` (never-edited new item) and `{ dateAdded: null, dateModified: Y }` (edited old item). The latter is the state an old item enters when edited after the feature ships — export writes empty DateAdded and ISO DateModified; import must preserve dateModified independently, not null it when dateAdded is empty. Null-date sort must be tested in both asc and desc — nulls stay at the end either way (if nulls float to top in desc, the null decision got multiplied by the direction reversal). Bulk-edit change-detection and merge timestamping were verified at scale in a subsequent runtime pass — 2 items changed, 1 untouched; no-op bulk leaves all dateModified identical; merge survivor keeps its own dateAdded and gets `dateModified = now`.

---

## 10. Recommended next step

**Confirm the one remaining one-line policy question, then stop.** Everything the previous snapshot recommended is now resolved: README is true, snapshots are recoverable, page size persists, English is the true default, the license is correct, the manual exists, and the `?`-when-open behavior is confirmed as a deliberate no-op.

The only genuinely open item is a product decision, not code:

1. **CSV dead code** — restore optional-Category, delete the branches, or accept as-is.

Everything else (whole-catalog export, JSON backup, cross-depot search, item metadata, PWA, test suite) is an explicit design decision that has not changed.

If and when new work starts, base it on this document, not on the older snapshot.