/* --- js/columns.js — DC.columns: optional stock-list column visibility --- */
(function () {
'use strict';

DC.columns = DC.columns || {};

/* Aliases to already-loaded modules (read once, at load time). */
var el = DC.el;
var state = DC.state;
var t = DC.i18n.t;

/* Fix (column visibility): per-depot view preference key. Kept module-private (the
   same convention store.js/backup.js use for their own keys) because no other module
   reads or writes it. Stored shape (depot ids are object keys):
     { "<depotId>": { order: string[], hidden: string[] } } */
var LS_COLUMNS = 'depotCatalog.columns';

/* Column registry. `id` is the storage/registry id; `itemKey` the item property (note
   `loc` -> `location`), `cellClass` the value-cell class (note `category` -> class
   `.category` while the mobile grid area is `cat`), `track` the desktop grid track,
   `area` the mobile grid-area name, `btnKey`/`headKey` the sort button and header
   element ids. `name` is locked visible. */
var REGISTRY = [
  { id: 'name',     labelKey: 'colName',     locked: true,  sortable: true,  sortKey: 'name',     itemKey: 'name',     cellClass: 'name',     track: '2fr',   area: 'name',   btnKey: 'btnSortName', headKey: 'colNameHead' },
  { id: 'loc',      labelKey: 'colLoc',      locked: false, sortable: true,  sortKey: 'location', itemKey: 'location', cellClass: 'loc',      track: '1.5fr', area: 'loc',    btnKey: 'btnSortLoc',  headKey: 'colLocHead' },
  { id: 'category', labelKey: 'colCategory', locked: false, sortable: true,  sortKey: 'category', itemKey: 'category', cellClass: 'category', track: '1.4fr', area: 'cat',    btnKey: 'btnSortCat',  headKey: 'colCategoryHead' },
  { id: 'amount',   labelKey: 'amount',      locked: false, sortable: false, sortKey: null,       itemKey: 'amount',   cellClass: 'amount',   track: '.6fr',  area: 'amount', btnKey: null,          headKey: 'colAmountHead' },
  /* Fix (date columns): read-only timestamps, appended after Amount. Both use the same
     three-state sort cycle as Name/Location/Category; normalizeEntry() appends missing
     registry ids, so stored column preferences gain them without a migration. */
  { id: 'dateAdded',    labelKey: 'colDateAdded',    locked: false, sortable: true, sortKey: 'dateAdded',    itemKey: 'dateAdded',    cellClass: 'dateAdded',    track: '1.4fr', area: 'dateAdded',    btnKey: 'btnSortDateAdded',    headKey: 'colDateAddedHead' },
  { id: 'dateModified', labelKey: 'colDateModified', locked: false, sortable: true, sortKey: 'dateModified', itemKey: 'dateModified', cellClass: 'dateModified', track: '1.4fr', area: 'dateModified', btnKey: 'btnSortDateModified', headKey: 'colDateModifiedHead' }
];

/* In-memory preferences: String(depotId) -> { order: [ids], hidden: [ids] } */
var prefs = {};

/* ================= Normalization / storage ================= */
function canonicalIds(){
  return REGISTRY.map(function(c){ return c.id; });
}
function getColumn(id){
  for (var i = 0; i < REGISTRY.length; i++){
    if (REGISTRY[i].id === id) return REGISTRY[i];
  }
  return null;
}
function isRegistryId(id){
  return !!getColumn(id);
}
/* Keep only known registry ids, removing duplicates (first occurrence wins). */
function uniqueKnown(arr){
  var out = [];
  if (!Array.isArray(arr)) return out;
  arr.forEach(function(v){
    if (typeof v === 'string' && isRegistryId(v) && out.indexOf(v) === -1) out.push(v);
  });
  return out;
}
/* A malformed entry becomes that depot's default. Missing registry ids are appended to
   `order` in canonical order; a valid non-canonical order is preserved. Locked columns
   can never be hidden. Normalization is in memory only (does not write). */
function normalizeEntry(entry){
  var order = uniqueKnown(entry && entry.order);
  canonicalIds().forEach(function(id){ if (order.indexOf(id) === -1) order.push(id); });
  var hidden = uniqueKnown(entry && entry.hidden).filter(function(id){
    var c = getColumn(id);
    return !!c && !c.locked;
  });
  return { order: order, hidden: hidden };
}
function load(){
  prefs = {};
  var raw = null;
  try { raw = localStorage.getItem(LS_COLUMNS); } catch(e){ return; }
  if (!raw) return;
  var parsed = null;
  try { parsed = JSON.parse(raw); } catch(e){ return; }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return;
  Object.keys(parsed).forEach(function(key){
    prefs[key] = normalizeEntry(parsed[key]);
  });
}
/* Persist the complete normalized preferences object. A failed write is swallowed on
   purpose: the in-memory state still applies for this session (same convention as the
   other preference writes), and no toast/exception is raised. */
function write(){
  try { localStorage.setItem(LS_COLUMNS, JSON.stringify(prefs)); } catch(e){}
}
function activeKey(){
  return (state.activeDepotId === null || state.activeDepotId === undefined)
    ? null : String(state.activeDepotId);
}
function activeEntry(){
  var k = activeKey();
  return (k === null) ? null : (prefs[k] || null);
}

/* ================= Visibility / order queries ================= */
function isVisible(id){
  var col = getColumn(id);
  if (!col) return false;
  if (col.locked) return true;
  var entry = activeEntry();
  if (!entry) return true;   // no stored preference -> visible
  return entry.hidden.indexOf(id) === -1;
}
/* Registry entries in stored display order, hidden entries excluded. Locked columns
   stay present; unknown/missing ids are appended defensively in canonical order. */
function visibleColumns(){
  var entry = activeEntry();
  var order = entry ? entry.order : canonicalIds();
  var out = [];
  order.forEach(function(id){
    var col = getColumn(id);
    if (!col) return;
    if (!isVisible(id)) return;
    if (out.indexOf(col) === -1) out.push(col);
  });
  REGISTRY.forEach(function(col){
    if (out.indexOf(col) === -1 && isVisible(col.id)) out.push(col);
  });
  return out;
}
/* Every registry entry in display order (visible and hidden) — used to place the
   static header nodes so they always agree with the generated row cells. */
function orderedColumns(){
  var entry = activeEntry();
  var order = entry ? entry.order : canonicalIds();
  var out = [];
  order.forEach(function(id){
    var c = getColumn(id);
    if (c && out.indexOf(c) === -1) out.push(c);
  });
  REGISTRY.forEach(function(c){
    if (out.indexOf(c) === -1) out.push(c);
  });
  return out;
}
function getGridTemplates(){
  var cols = visibleColumns();
  var desktopColumns = cols.map(function(c){ return c.track; }).join(' ');
  var mobileAreas = cols.map(function(c){ return '"check ' + c.area + ' actions"'; }).join(' ');
  return { desktopColumns: desktopColumns, mobileAreas: mobileAreas };
}

/* ================= Layout ================= */
/* Header visibility/order + both grid templates. Never removes `hidden` from anything
   except the value headers it owns. */
function applyLayout(){
  REGISTRY.forEach(function(col){
    var node = el[col.headKey];
    if (node) node.hidden = !isVisible(col.id);
  });
  var firstHead = el.colNameHead;
  var head = firstHead && firstHead.parentElement;
  if (head){
    var valueNodes = REGISTRY.map(function(c){ return el[c.headKey]; });
    var tail = null;
    /* The trailing header cell (the empty Actions column) is the last child that is not
       one of the value headers. Re-inserting the value headers before it keeps
       header and row order identical even for a stored non-canonical order. */
    for (var i = head.children.length - 1; i >= 0; i--){
      var ch = head.children[i];
      if (valueNodes.indexOf(ch) === -1){ tail = ch; break; }
    }
    if (tail){
      orderedColumns().forEach(function(col){
        var node = el[col.headKey];
        if (node) head.insertBefore(node, tail);
      });
    }
  }
  var templates = getGridTemplates();
  var listCard = el.listBody && el.listBody.parentElement;
  if (listCard){
    listCard.style.setProperty('--dc-desktop-columns', templates.desktopColumns);
    listCard.style.setProperty('--dc-mobile-areas', templates.mobileAreas);
  }
}

/* ================= Mutations ================= */
/* Flip a non-locked column for the active depot. Returns false for unknown/locked ids
   or a missing active depot. Hiding the column currently sorted on clears that sort
   (via DC.sort.resetSort when available) so the state is never stale. */
function toggle(id){
  var col = getColumn(id);
  if (!col || col.locked) return false;
  var key = activeKey();
  if (key === null) return false;
  if (DC.state.findDepot && !DC.state.findDepot(state.activeDepotId)) return false;
  if (!prefs[key]) prefs[key] = normalizeEntry(null);
  var entry = prefs[key];
  var idx = entry.hidden.indexOf(id);
  if (idx === -1) entry.hidden.push(id);
  else entry.hidden.splice(idx, 1);
  write();
  if (idx === -1 && col.sortable && state.sort.key === col.sortKey &&
      DC.sort && DC.sort.resetSort){
    DC.sort.resetSort();
  }
  return true;
}
/* Show every column for the active depot again (the stored order is preserved). */
function resetActiveDepot(){
  var key = activeKey();
  if (key === null) return false;
  var existing = prefs[key];
  var order = existing ? existing.order.slice() : canonicalIds();
  prefs[key] = normalizeEntry({ order: order, hidden: [] });
  write();
  return true;
}
/* Remove a deleted depot's preference entry and persist if one existed. */
function pruneDepot(depotId){
  var key = String(depotId);
  if (!Object.prototype.hasOwnProperty.call(prefs, key)) return false;
  delete prefs[key];
  write();
  return true;
}

/* ================= Popover ================= */
/* Generate the checkbox rows (every non-locked column: Location, Category, Amount and
   the two date columns — Name stays locked). The
   change events are delegated by app.js, so re-rendering never attaches listeners. */
function renderPopover(){
  var box = el.columnsOptions;
  if (!box) return;
  box.innerHTML = '';
  REGISTRY.forEach(function(col){
    if (col.locked) return;
    var row = document.createElement('label');
    row.className = 'columns-option';
    var cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.setAttribute('data-column-id', col.id);
    cb.checked = isVisible(col.id);
    row.appendChild(cb);
    var span = document.createElement('span');
    span.className = 'columns-option-label';
    span.textContent = t(col.labelKey);
    row.appendChild(span);
    box.appendChild(row);
  });
}
/* Re-localize labels and sync checked states IN PLACE — never rebuilds the popover, so
   an open popover keeps its focus and open state across a language switch. */
function applyText(){
  if (!el.btnColumns) return;
  var lbl = t('columnsButton');
  el.lblColumns.textContent = lbl;
  el.btnColumns.title = lbl;
  if (el.columnsPopover) el.columnsPopover.setAttribute('aria-label', lbl);
  if (el.btnColumnsReset) el.btnColumnsReset.textContent = t('columnsReset');
  if (el.columnsOptions){
    var boxes = el.columnsOptions.querySelectorAll('input[data-column-id]');
    for (var i = 0; i < boxes.length; i++){
      var cb = boxes[i];
      var col = getColumn(cb.getAttribute('data-column-id'));
      if (!col) continue;
      cb.checked = isVisible(col.id);
      var sib = cb.nextElementSibling;
      if (sib && sib.classList.contains('columns-option-label')) sib.textContent = t(col.labelKey);
    }
  }
}
function openPopover(){
  if (!el.columnsPopover || !el.columnsOptions) return;
  renderPopover();   // synchronize with the active depot
  applyText();       // labels + checked states immediately
  el.columnsPopover.classList.remove('hidden');
  el.btnColumns.setAttribute('aria-expanded', 'true');
  var first = el.columnsOptions.querySelector('input[type="checkbox"]');
  if (first){ try { first.focus(); } catch(e){} }
}
function closePopover(){
  if (!el.columnsPopover) return;
  el.columnsPopover.classList.add('hidden');
  if (el.btnColumns) el.btnColumns.setAttribute('aria-expanded', 'false');
}
function popoverIsOpen(){
  return !!(el.columnsPopover && !el.columnsPopover.classList.contains('hidden'));
}

/* ================= Init ================= */
function init(){
  load();
  renderPopover();
  applyText();
  applyLayout();
}

/* Exports. */
DC.columns.applyLayout = applyLayout;
DC.columns.applyText = applyText;
DC.columns.closePopover = closePopover;
DC.columns.getColumn = getColumn;
DC.columns.getGridTemplates = getGridTemplates;
DC.columns.init = init;
DC.columns.isVisible = isVisible;
DC.columns.openPopover = openPopover;
DC.columns.popoverIsOpen = popoverIsOpen;
DC.columns.pruneDepot = pruneDepot;
DC.columns.registry = REGISTRY;
DC.columns.renderPopover = renderPopover;
DC.columns.resetActiveDepot = resetActiveDepot;
DC.columns.toggle = toggle;
DC.columns.visibleColumns = visibleColumns;
})();
