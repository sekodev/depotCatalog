/* --- js/search.js — DC.search: filter + sort pipeline --- */
(function () {
'use strict';

DC.search = DC.search || {};

/* Aliases to already-loaded modules (read once, at load time). */
var state = DC.state;

/* Fix (column visibility): a hidden column is not searched. Call-time lookup so a
   toggle takes effect without a reload; defaults to true if the module is absent. */
function colVisible(id){
  return (DC.columns && DC.columns.isVisible) ? DC.columns.isVisible(id) : true;
}
function getFilteredItems(){
  var q = state.filter.trim().toLowerCase();
  var list = state.items.slice();
  if (q){
    list = list.filter(function(it){
      /* Fix (category): search matches name, location AND category. Amount stays
         non-searchable (numbers are not part of the text filter).
         Fix (column visibility): Location and Category only participate while visible. */
      if (it.name.toLowerCase().indexOf(q) !== -1) return true;
      if (colVisible('loc') && it.location.toLowerCase().indexOf(q) !== -1) return true;
      if (colVisible('category') && it.category.toLowerCase().indexOf(q) !== -1) return true;
      return false;
    });
  }
  /* Fix (sortable columns): apply the active sort AFTER filtering (never bypasses
     search), case-insensitive via locale-aware comparison in the current language. */
  if (state.sort.key){
    /* Fix (date columns): the comparison moved to DC.sort.compareItems() so the two date
       columns can sort by timestamp (unknown values last) while text columns keep the
       existing locale-aware comparison. Filtering above is unchanged. Call-time forward
       reference — sort.js loads after this file, the comparison runs at render time. */
    var k = state.sort.key;
    list.sort(function(x, y){ return DC.sort.compareItems(x, y, k, state.sort.dir); });
  }
  return list;
}

/* Exports. */
DC.search.getFilteredItems = getFilteredItems;
})();

