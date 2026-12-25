/* --- js/changelog.js — DC.changelog: "Since your last visit" popup + manual section --- */
(function () {
'use strict';

DC.changelog = DC.changelog || {};

/* Aliases to already-loaded modules (read once, at load time). */
var el = DC.el;
var state = DC.state;
var t = DC.i18n.t;

/* The changelog entries live in the root changelog.js file (window.DEPOT_CHANGELOG) as
   plain data, so they can be edited without touching this renderer. Nothing is stored
   except one watermark timestamp; the popup never writes to the catalog data. */
var CONTENT = window.DEPOT_CHANGELOG;
var STORAGE_KEY = 'depotCatalog.changelogSeen';

var popupPromise = null;    // in-flight alert promise: never stack two changelog popups
var acknowledged = false;   // dismissed in this page session (also when a write failed)
var orientHandled = false;  // one-shot guard for the orientation dismissal callback

/* ================= Loading / normalization ================= */
function load(){
  if (!Array.isArray(CONTENT)) return [];
  var out = [];
  for (var i = 0; i < CONTENT.length; i++){
    var e = CONTENT[i];
    if (!e || typeof e !== 'object') continue;
    if (typeof e.en !== 'string' || !e.en.trim()) continue;   // English text is required
    if (typeof e.date !== 'string') continue;
    if (!isFinite(Date.parse(e.date))) continue;              // unparseable date => ignored
    out.push({
      date: e.date,
      en: e.en,
      tr: (typeof e.tr === 'string' && e.tr.trim()) ? e.tr : ''
    });
  }
  /* Newest first. */
  out.sort(function(a, b){ return Date.parse(b.date) - Date.parse(a.date); });
  return out;
}

/* ================= Visit watermark ================= */
/* Stored as a raw ISO string, not JSON. Missing/corrupt => null (treated as first run). */
function readWatermark(){
  var v = null;
  try { v = localStorage.getItem(STORAGE_KEY); } catch(e){ return null; }
  if (typeof v !== 'string') return null;
  if (!isFinite(Date.parse(v))) return null;
  return v;
}
function writeWatermark(iso){
  try { localStorage.setItem(STORAGE_KEY, iso); return true; } catch(e){ return false; }
}
/* The timestamp used when acknowledging everything that is listed right now. A changelog
   entry can carry a date that is still ahead of this device's clock (a same-day release, or
   a device whose clock runs behind), so the acknowledged moment never falls before the
   newest listed entry. Otherwise a fresh install — and every dismissal — would keep showing
   that entry again. */
function acknowledgeTime(){
  var time = Date.now();
  var entries = load();
  if (entries.length){
    var newest = Date.parse(entries[0].date); // load() sorts newest first
    if (isFinite(newest) && newest > time) time = newest;
  }
  return new Date(time).toISOString();
}

/* ================= Presentation helpers ================= */
function formatDate(iso){
  var d = new Date(iso);
  try {
    return new Intl.DateTimeFormat(state.lang, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(d);
  } catch(e){
    return String(iso).slice(0, 10);
  }
}
function formatEntry(entry){
  if (state.lang === 'tr' && entry.tr) return entry.tr;
  return entry.en;
}
function lineFor(entry){
  return formatDate(entry.date) + ' \u2014 ' + formatEntry(entry);
}

/* ================= Popup ================= */
/* Only entries strictly newer than the stored watermark are "unseen". A missing or corrupt
   watermark means first run, so the whole seeded history is never dumped at once. */
function getUnseen(){
  var entries = load();
  if (!entries.length) return [];
  var wm = readWatermark();
  if (!wm) return [];
  var wmTime = Date.parse(wm);
  if (!isFinite(wmTime)) return [];
  var out = [];
  for (var i = 0; i < entries.length; i++){
    if (Date.parse(entries[i].date) > wmTime) out.push(entries[i]);
  }
  return out;
}
/* Any visible surface above the page keeps the popup from stealing focus afterwards. */
function anySurfaceOpen(){
  if (DC.orientation && DC.orientation.isVisible && DC.orientation.isVisible()) return true;
  if (DC.manual && DC.manual.isOpen && DC.manual.isOpen()) return true;
  var surfaces = [el.overlay, el.manualOverlay, el.settingsOverlay, el.recoveryOverlay,
    el.catOverlay, el.iconPickerOverlay, el.bulkOverlay1, el.bulkOverlay2, el.bulkOverlay3];
  for (var i = 0; i < surfaces.length; i++){
    if (surfaces[i] && !surfaces[i].classList.contains('hidden')) return true;
  }
  return false;
}
function focusSearchIfIdle(){
  if (anySurfaceOpen()) return;
  if (el.inpSearch && el.inpSearch.focus){
    try { el.inpSearch.focus(); } catch(e){}
  }
}
/* showAlert() takes plain text; css/modals.css already renders newlines (pre-line), so the
   entries are joined one per line, newest first. The dialog title announces itself through
   focus, so nothing is pushed into the live region here. */
function showPopup(entries){
  var lines = [];
  for (var i = 0; i < entries.length; i++) lines.push(lineFor(entries[i]));
  var p = DC.modal.showAlert({
    title: t('changelogTitle'),
    message: lines.join('\n')
  });
  popupPromise = p;
  p.then(function(){
    acknowledged = true;
    writeWatermark(acknowledgeTime());
    popupPromise = null;
    focusSearchIfIdle();
  });
  return p;
}
function maybeShow(){
  if (popupPromise || acknowledged) return false;   // already open or already dismissed
  if (anySurfaceOpen()) return false;               // never pop over another surface
  /* Defensive fresh-install check: never show the whole history on a brand-new install. */
  if (!readWatermark()){
    writeWatermark(acknowledgeTime());
    return false;
  }
  var unseen = getUnseen();
  if (!unseen.length) return false;
  return showPopup(unseen);
}
/* Called once by the orientation hint after it has finished dismissing (it is the only
   surface that can appear before the changelog popup). */
function onOrientationDismissed(){
  if (orientHandled) return false;
  orientHandled = true;
  return maybeShow();
}

/* ================= Manual section ================= */
/* Lists every valid entry regardless of the watermark, newest first. Called from the
   manual's { type: "changelog" } block, so a language switch re-renders it fresh. */
function renderInto(container){
  if (!container) return;
  container.innerHTML = '';
  var entries = load();
  if (!entries.length){
    var empty = document.createElement('p');
    empty.className = 'manual-note';
    empty.textContent = t('manualEmpty');
    container.appendChild(empty);
    return;
  }
  var list = document.createElement('ol');
  list.className = 'manual-list';
  for (var i = 0; i < entries.length; i++){
    var li = document.createElement('li');
    li.textContent = lineFor(entries[i]); // textContent => XSS-safe
    list.appendChild(li);
  }
  container.appendChild(list);
}

/* ================= Init ================= */
/* First run (or a corrupt watermark): start it now without opening a popup, so the seeded
   history is not shown in full — and so the watermark exists even while the orientation
   hint is still on screen. */
if (!readWatermark()) writeWatermark(acknowledgeTime());

/* Exports. */
DC.changelog.getAll = function(){ return load(); };
DC.changelog.maybeShow = maybeShow;
DC.changelog.onOrientationDismissed = onOrientationDismissed;
DC.changelog.renderInto = renderInto;
})();
