# Depo Katalog / Depot Catalog

A dependency-free static web app (plain HTML/CSS/JS, **no build step**) for cataloging products. All data stays in your browser — nothing is sent to any server, and it works fully offline.

## Files

| Path | Purpose |
|---|---|
| `index.html` | Page structure: head, markup, the three pre-paint scripts (favicon / theme / scales) and the bootstrap guard |
| `css/` | 14 stylesheets, linked in the original source order: `base`, `layout`, `list`, `toolbar`, `modals`, `forms`, `footer`, `depot`, `shortcuts`, `manual`, `orientation`, `a11y`, `pagination`, `responsive` |
| `js/` | 32 classic scripts sharing one `DC` namespace: `namespace`, `constants`, `utils`, `state`, `i18n`, `columns`, `announcer`, `modals`, `store`, `backup`, `theme`, `favicon`, `input`, `validation`, `search`, `pagination`, `list`, `sort`, `items`, `inline-edit`, `category`, `csv`, `settings`, `depot`, `icon-picker`, `shortcuts`, `manual`, `changelog`, `orientation`, `batch`, `bulk`, `app` |
| `translations.js` | **All user-facing texts** (Turkish + English). Editable by non-technical users — see below |
| `manual.js` | **All in-app manual texts** (Turkish + English), as plain data — see below |
| `changelog.js` | **Dated changelog entries** (Turkish + English), as plain data — see below |
| `assets/icon.png` | Fallback app icon (the dynamic emoji favicon replaces it when a depot icon is set) |

The scripts are plain `<script src>` files (no ES modules, no bundler) so the app keeps working both from `file://` and from GitHub Pages. `js/namespace.js` creates `window.DC` and the `DC.expected` manifest that the bootstrap guard checks.

## Features

- **CRUD**: add products (name + location + category + amount) via a toggleable add-form, inline row editing (Enter to jump/save, Escape to cancel), delete (with confirmation)
- **Dates**: each item automatically records when it was added and when it was last changed, both from the device clock. They are ordinary, hideable columns (see below); items created before this feature keep unknown dates and show `-`. An edit writes the change time only when a field actually changed, and a bulk apply stamps only the items it really changed.
- **Live search**: filters by name, location or category, case-insensitive; search box is focused on page load
- **Pagination**: selectable page size (5/10/15/20, default 5; saved in `localStorage` and restored on reload; changing it returns to page 1), numbered pages with previous/next; current page highlighted
- **Sorting**: click the "Product", "Location", "Category", "Date added" or "Date modified" column headers to cycle ascending → descending → insertion order; indicators (↑/↓/↕) show the state; items without a date always sort last in both directions; sort resets when switching depots and persists across searches
- **Column visibility**: the toolbar **Columns** button opens a per-depot popover with Location, Category, Amount, Date added and Date modified checkboxes plus **Show all**; Product name always stays visible. A hidden column loses its cell, its mobile label, its edit field, and its search matching, and hiding the column currently sorted on clears that sort. Preferences are stored per depot in `depotCatalog.columns` (display-only; CSV still uses the canonical `Name,Location,Category,Amount,DateAdded,DateModified` order)
- **Multi-depot management**: the depot-name menu switches between independent catalogs; add, rename, and delete depots from the same menu (deleting the last one creates a fresh default depot). Each depot keeps its own items and optional custom icon, and the active depot is remembered across reloads
- **Depot icons**: the icon left of the depot name opens a picker with 20 preset emoji (4×5 grid); clicking a tile marks it as the **pending** choice (applied icon keeps a subtle outline) and **Save** commits it — **Cancel/Escape** discard the change; the choice is stored per depot in a separate `depotIcons` map, drives the dynamic favicon (canvas → data URL, `assets/icon.png` kept as fallback), and 📦 removes the entry so the fallback applies
- **Categories**: in Add, inline edit, and Bulk edit, Category is a dropdown built from the active depot's saved categories (trimmed, case-insensitively unique, first-seen casing kept, sorted A→Z). The **Add new category** entry opens a modal; an existing category wins over different typed casing, and a new name becomes a regular option only after an item is saved with it
- **Batch selection**: row checkboxes plus a "select all" header checkbox (current page only); icon buttons "🗑️ (N)" (remove confirmation modal) and "✏️ (N)" (bulk edit) appear while rows are checked — their accessible name and hover tooltip read "Remove selected items (N)" / "Edit selected items (N)" (Turkish: "Seçilen kayıtları kaldır (N)" / "Seçilen kayıtları düzenle (N)"); the selection is cleared on search, depot switch and page change
- **Bulk edit**: "Edit selected (N)" opens a three-step dialog — 1) choose fields to change (Name / Location / Amount / Category; unchecked fields stay untouched), 2) a preview listing every affected item plus any **merge groups** (items that would end up with the same name + location, case-insensitive and trimmed, are combined — lowest id kept, amounts summed, always shown *before* applying), 3) a final report with the update/merge counts; empty Location or Category is allowed with a warning (an empty Category **clears** it), empty Amount defaults to 1, and the batch selection is cleared after applying
- **Duplicate protection**: while typing a product name in Add mode, matching products are listed under the input; exact duplicates (same name + location) are blocked with an alert; same name at a different location asks for confirmation
- **Missing location check**: adding without a location asks whether to continue anyway
- **Smart inputs**: first letters of name/location auto-capitalize, as do newly typed names in the **Add new category** modal; pasted or edited values are left untouched
- **Edit mode**: clicking Edit turns the row into inputs, highlights it, and moves focus to the Product Name field
- **Persistence and auto-save**: catalog data lives in `localStorage`. Auto-save is ON by default, and that preference survives reloads. While auto-save is ON, normal catalog changes are written immediately and add a rolling snapshot (the latest 5 are kept). Turning auto-save OFF requires confirmation; while it is OFF, normal changes stay in memory and `save()` writes neither catalog data nor a snapshot. The save-state area then shows a persistent **"Changes not saved."** state and a **Save now** button when changes are pending; **Save now** writes immediately and creates a snapshot, and turning auto-save back ON saves pending changes first. A native `beforeunload` warning is armed only when auto-save is OFF and changes are pending; the browser controls its exact wording
- **Backup (CSV)**: **Export to CSV** saves only the **active depot** as `depotCatalog_{depotName}_D{DDMMYY}_T{HHMM}.csv` (a warning modal reminds you that other depots are not included). The header is `Name,Location,Category,Amount,DateAdded,DateModified`; when the active depot has a custom icon, an optional `# depotIcon:<emoji>` line precedes it. **Import from CSV** appends valid rows after a summary listing duplicate rows, rows missing a name, rows with no location, and rows whose missing/invalid Amount was defaulted to 1 (a dismissible notice repeats the skipped/defaulted details). The four base header columns are required in that order and the two date columns are optional, so 4-, 5- and 6-column files all import; an individual Category value may be empty; duplicate detection remains name + location only. See [CSV format](#csv-format)
- **Snapshot recovery**: **Settings → Recover** lists usable snapshots newest first with their timestamp, item count, and depot count. Restoring asks for confirmation, first snapshots the current catalog (so the immediately preceding state stays in the rolling history), then replaces the visible catalog. An invalid snapshot or a failed pre-snapshot/main write leaves the current catalog untouched; language, theme, font/icon-size, and page-size preferences are preserved
- **Maintenance**: **Settings → Clear backup history** deletes all snapshots without changing catalog data, depot icons, or preferences, and without creating a replacement snapshot. **Settings → Clear all data** asks for confirmation, resets the catalog to one empty default depot, removes depot icons and all snapshots, and persists the cleared state without writing a snapshot; language, theme, and font/icon-size preferences are kept
- **i18n**: English is the default and fallback. Turkish is selected by a saved Turkish preference or, when no preference is saved, by Turkish device-language detection; other cases fall back to English, as do missing translation strings. Switch language inside the settings dialog
- **Settings** (⚙️ gear, right of the theme toggle): choose the language, the base **font size** (Small 90% / Normal 100% / Large 115% / Extra Large 130%) and the **icon size** (same four steps, applied to row actions, toolbar arrows, pagination arrows, theme and gear icons — not to the depot icon, which follows the title size); each change applies live, is announced to screen readers and is remembered in `localStorage` (`depotCatalog.lang` / `depotCatalog.fontScale` / `depotCatalog.iconScale`, applied before first paint to avoid a flash). The same dialog contains the auto-save toggle and the recovery/maintenance actions; **Reset to defaults** asks for confirmation, flushes pending changes first, restores the device-detected language using the same English/Turkish rule, returns font and icon sizes to Normal, and turns auto-save ON
- **In-app manual**: the header **?** button, or pressing **?**, opens a full manual — a contents list and 13 sections covering search, adding, editing, bulk actions, sorting, depots, CSV, saving and recovery, settings, the keyboard shortcuts, what's new and about. The old keyboard-shortcut cheat sheet is now the **Keyboard shortcuts** section, so there is only one copy of those texts. On phones the manual shows the contents first and then one section at a time with a **Back** button. The manual text lives in `manual.js` (see below); if that file is missing or invalid the app keeps working and the ? button reports that the manual is unavailable.
- **Changelog**: a changelog file (`changelog.js`) records shipped changes; a “Since your last visit” popup shows entries added since the last acknowledged visit, and the manual has a “What’s new” section listing all entries. Nothing is versioned or fetched: the entries are plain data in `changelog.js` and the last acknowledged visit is one local timestamp.
- **Orientation hint**: On phone-sized touch devices, a tap-to-dismiss orientation hint appears once per browser session; it does not appear on tablets or iPads, which already render the desktop layout. The mobile breakpoint is 700px; unfolded foldables therefore get the desktop layout, and the orientation hint dismisses when the device unfolds.
- **Privacy**: all prompts are custom in-app modals; footer shows "All data is stored locally on your device."
- **Responsive**: desktop and mobile; dark mode follows OS setting. On mobile (≤700px), list cells show a muted inline label (Name, Location, Category, Amount, Date added, Date modified) before each value, using the existing translation keys.

## Usage

No build step, no server required:

1. Keep the whole folder together (`index.html`, `translations.js`, `css/`, `js/`, `assets/`).
2. Double-click `index.html` — it opens in any modern browser.
3. Optional: serve locally with `python -m http.server 8000` or VS Code Live Server.

If a file is missing or failed to load (for example only `index.html` was copied), the app shows
`Application scripts failed to load. Please refresh or re-download the app.`
(Turkish: `Uygulama betikleri yüklenemedi. Lütfen yenileyin veya uygulamayı yeniden indirin.`)
instead of appearing silently broken.

## CSV format

CSV is the manual transfer format and always applies to the **active depot**. Exported files are UTF-8 with a BOM and use the following layout; the first line is optional and is written only when that depot has a custom icon (the 📦 fallback is not written):

```csv
# depotIcon:🧰
Name,Location,Category,Amount,DateAdded,DateModified
"Bolt, M8",A-1,Hardware,25,2026-12-25T09:14:02.115Z,2026-12-25T09:14:02.115Z
Spare washer,A-2,,,,,
```

- The four base header columns (`Name`, `Location`, `Category`, `Amount`) are required in that exact order; `DateAdded` and `DateModified` may follow them, in that order. Header names are matched case-insensitively and surrounding whitespace is ignored; the old `Name,Location,Amount,Category` order is rejected.
- Import accepts 4-, 5- or 6-column files. Without a `DateModified` column the modification date mirrors `DateAdded`; a 6-column row with a known `DateAdded` but an empty `DateModified` also falls back to `DateAdded`. An empty `DateAdded` with a valid `DateModified` is kept as-is (added unknown, modified known), which is the normal state of an old item edited after this feature.
- Exported dates are canonical ISO-8601 UTC strings (milliseconds and `Z`). An unknown date is written as an empty cell and imports as unknown; an invalid date never rejects a row.
- An individual Category value may be empty, but the Category column itself cannot be omitted.
- A row without a Name is skipped. An empty Location is allowed and reported. A missing or invalid Amount defaults to `1`.
- The optional `# depotIcon:<emoji>` line must come **before** the header. On import it applies that icon to the active depot; a file without this line imports normally.
- Import appends valid rows to the active depot after a summary. Duplicate detection uses Name + Location only, trimmed and case-insensitive.
- Column visibility is display-only: CSV export and import always use the canonical `Name,Location,Category,Amount,DateAdded,DateModified` order regardless of which columns are hidden in the list.

## Editing / Adding Languages (translations.js)

Open `translations.js` in any text editor. Each language is one block:

```js
{
  code: "en",              // short code, used internally
  label: "English",        // shown in the UI
  strings: {
    appName: "Depot Catalog",
    // ...one line per text
  }
}
```

- `appName` must exist in **every** block: it is the app name shown in the page title *and* the key the app checks to confirm `translations.js` loaded. Removing it makes the app show `Translation file missing or invalid.` and stay inert.
- To change a text, edit the value after the `:` (keep the quotes).
- To add a language (e.g. German), copy an entire `{ ... },` block, paste it inside the `[ ... ]` list, then change `code`, `label` and translate the values.
- Placeholders like `{name}`, `{cur}`, `{inc}`, `{query}`, `{n}` are filled in automatically — do not remove them or their braces.
- The file must remain valid JavaScript. If it is broken or missing, the app shows
  `Translation file missing or invalid.` and stops (this error message is intentionally
  hardcoded in English).

## Editing the user manual (manual.js)

The manual opened by **?** is plain data in `manual.js` in the project root: one block per language, each holding a list of named sections built from a few simple block types (`p`, `steps`, `list`, `note`, `warning`, `table`, `shortcuts`, `changelog`). English must stay first and must keep its `quickStart` section, and the section `id`s must be identical in every language because the **?** key opens the `shortcuts` section by id. The `changelog` block renders the dated list from `changelog.js` (the same data as the start-up popup). The comment block at the top of the file documents the whole format. If `manual.js` is missing or invalid, the app keeps working, the ? button is disabled, and its label comes from the `manualUnavailable` string in `translations.js`.

## Editing the changelog (changelog.js)

`changelog.js` in the project root holds the dated changelog as plain data — one block per entry, with an ISO `date`, a required English `en` text and an optional Turkish `tr` text (when `tr` is missing or empty, Turkish readers see the English text):

```js
{ date: "2026-12-25T14:30:00Z", en: "English text.", tr: "Türkçe metin." }
```

Entries are always sorted newest first. A reader sees an entry in the **“Since your last visit”** popup only when its date is newer than the last visit acknowledged on this device (`depotCatalog.changelogSeen`), while the manual's **What's new** section always lists every valid entry. On a first visit the timestamp is created without opening the popup, so the full history is never shown at once. Nothing is versioned, fetched, or served from anywhere. If `changelog.js` is missing or broken, the app keeps working: the popup never opens and the manual section shows the normal empty-section note.

## Deploy to GitHub Pages

```bash
git init
git add index.html translations.js README.md .nojekyll css js assets
git commit -m "Initial stock catalog"
git remote add origin https://github.com/<user>/depotCatalog.git
git push -u origin main
```

Then: repo → Settings → Pages → Source *Deploy from a branch* → `main` / root → Save.
The site will be live at `https://<user>.github.io/depotCatalog/`.

## Data notes

- Data is scoped to the browser **origin**, so entries made via `file://` are separate from those on the GitHub Pages URL. Use **Export to CSV / Import from CSV** to move data between origins or devices (exports are per-depot).
- Internal auto-backups are JSON snapshots kept in `localStorage` under `depotCatalog.snaps.v1` (rolling window of the last 5, newest first). **Settings → Recover** can restore a normalized snapshot; there is still no downloadable JSON backup — CSV is the downloadable transfer format.
- On main-data load, a missing or invalid `amount` becomes `1` (valid non-negative integers, including `0`, are kept), and a missing or non-string `category` becomes `""`.
- `readSnaps()` calls `normalizeSnapshots()` whenever snapshots are read. It applies the same Category and Amount rules, repairing non-string/missing categories to `""` and missing/invalid amounts to `1` (invalid includes non-number, non-finite, negative, or fractional values). These repairs are made in memory; reading snapshots does not write them back to storage.
- Dates are stored per item as canonical ISO-8601 UTC strings (`dateAdded`, `dateModified`) or `null` when unknown. A missing, non-string or unparseable date becomes `null` on main-data load, in `normalizeSnapshots()` / `normalizeSnapshot()` and on CSV import, so older data and older snapshots keep unknown dates instead of receiving fabricated ones.
- An empty category is displayed as `-` in the stock list but stored as an empty string, and it is never part of duplicate detection (which stays name + location only).

### Local storage keys

| Key | Contents |
|---|---|
| `depotCatalog.data.v2` | Current multi-depot catalog: depots and items, active depot, ID counters, and the per-depot icon map |
| `depotCatalog.items.v1` | Legacy pre-multi-depot catalog; read for one-time migration and removed after a successful write |
| `depotCatalog.snaps.v1` | Rolling snapshot array, newest first, maximum 5 |
| `depotCatalog.autoSave` | `"1"` for ON or `"0"` for OFF; missing defaults to ON |
| `depotCatalog.lang` | Saved language preference (`"en"` or `"tr"`) |
| `depotCatalog.theme` | Saved theme (`"light"` or `"dark"`) |
| `depotCatalog.fontScale` | Font scale (`small`, `normal`, `large`, or `xl`) |
| `depotCatalog.iconScale` | Icon scale (`small`, `normal`, `large`, or `xl`) |
| `depotCatalog.pageSize` | Page size (`"5"`, `"10"`, `"15"`, or `"20"`) |
| `depotCatalog.columns` | Per-depot stock-list column view preferences: `{ "<depotId>": { order: [...], hidden: [...] } }` (validated on read; missing = all visible) |
| `depotCatalog.changelogSeen` | ISO timestamp, initialized on the first visit and advanced when the “Since your last visit” popup is dismissed |

*Documentation last updated 2026-12-04 for the implementation through commit `b964ae3` (`b964ae39d9a7f5945299257f7d92cd84a5564add`).*

