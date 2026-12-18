/* --- js/sort.js — DC.sort: sortable column headers --- */
(function () {
'use strict';

DC.sort = DC.sort || {};

/* Aliases to already-loaded modules (read once, at load time). */
var announce = DC.announce.announce;
var el = DC.el;
var renderList = DC.list.renderList;
var state = DC.state;
var t = DC.i18n.t;


/* Fix (sortable columns): header state — indicator char, aria-label and aria-sort
   for both sortable headers; the inactive sortable column reports aria-sort "none". */
/* Fix (column visibility): sortable columns come from the registry (id / labelKey /
   sortKey / btnKey / headKey), so the header list can never drift from the columns. */
function sortableColumns(){
  if (!DC.columns || !DC.columns.registry) return [];
  return DC.columns.registry.filter(function(c){ return c.sortable; });
}
function updateSortHeaders(){
  /* Fix (category): three sortable headers now (Name, Location, Category). Each keeps an
     indicator char, an aria-label and aria-sort; inactive columns report "none".
     Fix (column visibility): a hidden column is defensively presented as unsorted
     (never a stale ascending/descending); this function never touches `hidden`. */
  sortableColumns().forEach(function(c){
    var btn = el[c.btnKey], head = el[c.headKey];
    if (!btn || !head) return;
    var isShown = (DC.columns && DC.columns.isVisible) ? DC.columns.isVisible(c.id) : true;
    var ind = '\u2195', sort = 'none';
    var aria = t('sortAriaUnsorted', { col: t(c.labelKey) });
    if (isShown && state.sort.key === c.sortKey){
      if (state.sort.dir === 'asc'){
        ind = '\u2191'; sort = 'ascending';
        aria = t('sortAriaAsc', { col: t(c.labelKey) });
      } else {
        ind = '\u2193'; sort = 'descending';
        aria = t('sortAriaDesc', { col: t(c.labelKey) });
      }
    }
    btn.textContent = t(c.labelKey) + ' ' + ind;
    btn.setAttribute('aria-label', aria);
    head.setAttribute('aria-sort', sort);
  });
}
/* Fix (sortable columns): 3-state cycle per header — unsorted -> asc -> desc -> unsorted.
   Resets pagination to page 1; announces the new state via the polite live region. */
function cycleSort(key){
  if (state.sort.key === key){
    if (state.sort.dir === 'asc'){
      state.sort.dir = 'desc';
    } else {
      state.sort.key = null;
      state.sort.dir = null;
    }
  } else {
    state.sort.key = key;
    state.sort.dir = 'asc';
  }
  state.page = 1;         // sort change resets pagination
  state.editingId = null; // the editing row may sit on another page after reordering
  // Fix (sort clears selection): consistent with search/depot/pagination clears;
  // no redundant "selection cleared" announcement — the sort announcement below suffices
  state.selectedIds = {};
  updateSortHeaders();
  renderList();
  if (state.sort.key === null){
    announce(t('sortAnnCleared'));
  } else {
    /* Fix (column visibility): the label key now comes from the registry by sort key. */
    var colKey = 'colName';
    sortableColumns().forEach(function(c){ if (c.sortKey === state.sort.key) colKey = c.labelKey; });
    announce(t(state.sort.dir === 'asc' ? 'sortAnnAsc' : 'sortAnnDesc', { col: t(colKey) }));
  }
}
/* Fix (column visibility): clear the active sort without rendering. The columns handler
   owns the single re-render that follows, so hiding the sorted column adds no extra
   sort announcement. */
function resetSort(){
  state.sort = { key: null, dir: null };
  updateSortHeaders();
}

/* Exports. */
DC.sort.cycleSort = cycleSort;
DC.sort.resetSort = resetSort;
DC.sort.updateSortHeaders = updateSortHeaders;
})();

