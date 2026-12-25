/* --- js/backup.js — DC.backup: rolling 5-snapshot auto backup --- */
(function () {
'use strict';

DC.backup = DC.backup || {};

/* Aliases to already-loaded modules (read once, at load time). */
var MAX_SNAPS = DC.const.MAX_SNAPS;
var announce = DC.announce.announce;
var el = DC.el;
var persist = DC.store.persist;
var showToast = DC.modal.showToast;
var state = DC.state;
var syncItemsRef = DC.state.syncItemsRef;
var t = DC.i18n.t;


/* ================= Snapshots (rolling window of 5) ================= */
/* Snapshots are kept in ONE localStorage key as an array, newest first.
   This avoids key collisions when several mutations happen in the same
   millisecond and makes pruning trivial. */
var LS_SNAPS = 'depotCatalog.snaps.v1';
function readSnaps(){
  try {
    var arr = JSON.parse(localStorage.getItem(LS_SNAPS));
    if (!Array.isArray(arr)) return [];
    /* Fix (category + snapshot recovery): migrate snapshots on read so an old snapshot
       (items without `category`/`amount`) is repaired before any consumer sees it.
       Silent — no announcements, no writes here. */
    normalizeSnapshots(arr);
    return arr;
  } catch(e){ return []; }
}
/* Fix (category + snapshot recovery): in-place, defensive normalization of a snapshot
   array. Anything that is not a string (missing key, null, number) becomes '' — the same
   rule loadState uses. Amounts use loadState's rule too: a finite, non-negative integer
   is kept; anything else becomes 1. */
function normalizeSnapshots(snaps){
  for (var s = 0; s < snaps.length; s++){
    var entry = snaps[s];
    var dps = (entry && entry.data && Array.isArray(entry.data.depots)) ? entry.data.depots : null;
    if (!dps) continue;
    for (var d = 0; d < dps.length; d++){
      var items = (dps[d] && Array.isArray(dps[d].items)) ? dps[d].items : null;
      if (!items) continue;
      for (var i = 0; i < items.length; i++){
        if (!items[i]) continue;
        if (typeof items[i].category !== 'string') items[i].category = '';
        var amount = items[i].amount;
        if (typeof amount !== 'number' || !isFinite(amount) ||
            amount < 0 || amount % 1 !== 0) items[i].amount = 1;
        /* Fix (date columns): repair dates the same way — an absent or unparseable value
           becomes null (never a fabricated date). Silent, in memory only. */
        items[i].dateAdded = DC.utils.normalizeIsoDate(items[i].dateAdded);
        items[i].dateModified = DC.utils.normalizeIsoDate(items[i].dateModified);
      }
    }
  }
  return snaps;
}
/* Fix (snapshot recovery): deep, defensive normalization for one snapshot entry. The
   output is a detached object, so restoring can never alias the selected list item or
   localStorage payload. Snapshot storage itself is unchanged: the result still has the
   existing {ts, data:{version:2, ...}} shape. Mirrors loadState()'s item/depot rules,
   with one deliberate recovery-specific rule: an entry with no usable depot is rejected
   instead of replacing the current catalog with an unusable state. */
function normalizeSnapshot(snapshot){
  try {
    if (!snapshot || typeof snapshot !== 'object') return null;
    var ts = snapshot.ts;
    if (typeof ts !== 'number' || !isFinite(ts) || ts <= 0) return null;
    var d = snapshot.data;
    if (!d || d.version !== 2 || !Array.isArray(d.depots)) return null;

    var depots = [], maxDepot = 0, maxItem = 0;
    for (var i = 0; i < d.depots.length; i++){
      var dp = d.depots[i];
      if (!dp || typeof dp.name !== 'string') continue;
      var items = [];
      if (Array.isArray(dp.items)){
        for (var j = 0; j < dp.items.length; j++){
          var it = dp.items[j];
          if (!it || typeof it.name !== 'string') continue;
          var rec = {
            id: (typeof it.id === 'number' && isFinite(it.id)) ? it.id : null,
            name: String(it.name).slice(0, 200),
            location: (typeof it.location === 'string') ? String(it.location).slice(0, 200) : '',
            amount: (typeof it.amount === 'number' && isFinite(it.amount) &&
                     it.amount >= 0 && it.amount % 1 === 0) ? it.amount : 1,
            category: (typeof it.category === 'string') ? String(it.category).slice(0, 200) : '',
            /* Fix (date columns): restored items keep their dates (null when absent) */
            dateAdded: DC.utils.normalizeIsoDate(it.dateAdded),
            dateModified: DC.utils.normalizeIsoDate(it.dateModified)
          };
          if (rec.id !== null && rec.id > maxItem) maxItem = rec.id;
          items.push(rec);
        }
      }
      var depId = (typeof dp.id === 'number' && isFinite(dp.id)) ? dp.id : null;
      if (depId !== null && depId > maxDepot) maxDepot = depId;
      depots.push({ id: depId, name: String(dp.name).slice(0, 60), items: items });
    }
    if (!depots.length) return null;

    var nextItemId = (typeof d.nextItemId === 'number' && d.nextItemId > maxItem)
      ? d.nextItemId : maxItem + 1;
    depots.forEach(function(dp2){
      if (dp2.id === null) dp2.id = nextItemId++;
      dp2.items.forEach(function(r){ if (r.id === null) r.id = nextItemId++; });
    });

    var active = null;
    if (typeof d.activeDepotId === 'number'){
      for (var k = 0; k < depots.length; k++){
        if (depots[k].id === d.activeDepotId){ active = d.activeDepotId; break; }
      }
    }
    if (active === null) active = depots[0].id;

    var icons = {};
    if (d.depotIcons && typeof d.depotIcons === 'object'){
      Object.keys(d.depotIcons).forEach(function(key){
        var value = d.depotIcons[key];
        var idn = parseInt(key, 10);
        if (isFinite(idn) && typeof value === 'string' &&
            value.length > 0 && value.length <= 8) icons[idn] = value;
      });
    }

    return {
      ts: ts,
      data: {
        version: 2,
        depots: depots,
        activeDepotId: active,
        nextDepotId: (typeof d.nextDepotId === 'number' && d.nextDepotId > maxDepot)
          ? d.nextDepotId : maxDepot + 1,
        nextItemId: nextItemId,
        depotIcons: icons
      }
    };
  } catch(e){ return null; }
}

function writeSnaps(snaps){
  try {
    localStorage.setItem(LS_SNAPS, JSON.stringify(snaps));
    return true;
  } catch(e){ return false; }
}
function snapshotCurrentData(){
  if (!DC.store.ok) return false;
  var entry = {
    ts: Date.now(),
    data: {
      version: 2,
      nextDepotId: state.nextDepotId,
      nextItemId: state.nextItemId,
      activeDepotId: state.activeDepotId,
      depots: state.depots,
      depotIcons: state.depotIcons // Fix (depot icon picker): snapshots carry the icon map too
    }
  };
  var snaps = readSnaps();
  snaps.unshift(entry);
  while (snaps.length > MAX_SNAPS) snaps.pop(); // rolling window: keep newest 5
  if (writeSnaps(snaps)) return true;
  // Quota likely exceeded: drop oldest snapshots and retry
  while (snaps.length > 1){
    snaps.pop();
    if (writeSnaps(snaps)) return true;
  }
  showToast(t('storageWarn'), 'warn');
  announce(t('storageWarn'), true);
  return false;
}
/* Fix (snapshot recovery): return only snapshots that can actually be restored, as
   detached normalized objects, newest first. Ties keep their stored order. No writes and
   no persisted metadata — the snapshot schema stays exactly {ts, data}. */
function listSnapshots(){
  var snaps = readSnaps();
  var entries = [];
  for (var i = 0; i < snaps.length; i++){
    var normalized = normalizeSnapshot(snaps[i]);
    if (normalized) entries.push({ snapshot: normalized, order: i });
  }
  entries.sort(function(a, b){
    if (b.snapshot.ts !== a.snapshot.ts) return b.snapshot.ts - a.snapshot.ts;
    return a.order - b.order;
  });
  return entries.map(function(entry){ return entry.snapshot; });
}

/* Fix (snapshot recovery): restore one normalized snapshot.
   Order matters: validate first, save the CURRENT in-memory data as a reversible
   snapshot second, then replace state and persist. A failed pre-snapshot or failed main
   write leaves the visible/in-memory catalog exactly as it was. */
function restoreSnapshot(snapshot){
  var normalized = normalizeSnapshot(snapshot);
  if (!normalized) return { ok: false, reason: 'invalid' };

  var previous = {
    depots: state.depots,
    activeDepotId: state.activeDepotId,
    nextDepotId: state.nextDepotId,
    nextItemId: state.nextItemId,
    depotIcons: state.depotIcons
  };
  if (!snapshotCurrentData()) return { ok: false, reason: 'snapshot' };

  var restored = normalized.data;
  state.depots = restored.depots;
  state.activeDepotId = restored.activeDepotId;
  state.nextDepotId = restored.nextDepotId;
  state.nextItemId = restored.nextItemId;
  state.depotIcons = restored.depotIcons;
  syncItemsRef();

  if (!persist()){
    state.depots = previous.depots;
    state.activeDepotId = previous.activeDepotId;
    state.nextDepotId = previous.nextDepotId;
    state.nextItemId = previous.nextItemId;
    state.depotIcons = previous.depotIcons;
    syncItemsRef();
    return { ok: false, reason: 'persist' };
  }

  /* The restored catalog replaces the current view: clear transient UI state, but keep
     preferences such as language, theme, font/icon scale and page size. */
  state.filter = '';
  state.sort = { key: null, dir: null };
  state.selectedIds = {};
  state.editingId = null;
  state.page = 1;
  if (el.inpSearch) el.inpSearch.value = '';
  if (el.btnClearSearch) el.btnClearSearch.classList.add('hidden');
  if (el.formCard) el.formCard.classList.add('hidden');
  if (el.btnToggleAdd){
    el.btnToggleAdd.classList.remove('invisible');
    el.btnToggleAdd.setAttribute('aria-expanded', 'false');
  }
  if (DC.csv && DC.csv.hideImportReport) DC.csv.hideImportReport();

  if (DC.list && DC.list.render) DC.list.render();
  if (DC.favicon && DC.favicon.applyFavicon) DC.favicon.applyFavicon();
  if (DC.store.markSaved) DC.store.markSaved();
  if (DC.store.showSavedIndicator) DC.store.showSavedIndicator();
  announce(t('recoverSuccess'));
  return { ok: true };
}

function evictOldestSnapshot(){
  var snaps = readSnaps();
  if (snaps.length === 0) return false;
  snaps.pop();
  return writeSnaps(snaps);
}
/* Fix (clear actions): drop the whole rolling window. Used by Settings > Clear backup
   history / Clear all data. Removes the key entirely (so a fresh write starts a new
   window) and never creates a snapshot itself. */
function clearSnapshots(){
  try { localStorage.removeItem(LS_SNAPS); return true; }
  catch(e){ return false; }
}

/* Exports. */
DC.backup.clearSnapshots = clearSnapshots;
DC.backup.evictOldestSnapshot = evictOldestSnapshot;
DC.backup.listSnapshots = listSnapshots;
DC.backup.restoreSnapshot = restoreSnapshot;
DC.backup.snapshotCurrentData = snapshotCurrentData;
})();

