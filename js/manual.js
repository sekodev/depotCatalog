/* --- js/manual.js — DC.manual: the in-app user manual ("?" button / "?" key) --- */
(function () {
'use strict';

DC.manual = DC.manual || {};

/* Aliases to already-loaded modules (read once, at load time). */
var announce = DC.announce.announce;
var el = DC.el;
var state = DC.state;
var t = DC.i18n.t;

/* The manual text lives in the root manual.js file (window.DEPOT_MANUAL) as plain
   data, so it can be edited without touching this renderer. This module validates
   that data, then renders it. Nothing is stored: opening the manual never writes
   to localStorage and never changes catalog data. */
var MANUAL = window.DEPOT_MANUAL;
var BLOCK_TYPES = ['p', 'steps', 'list', 'note', 'warning', 'shortcuts', 'changelog', 'table'];
var MOBILE_QUERY = '(max-width:700px)'; // the same breakpoint css/responsive.css uses

var available = false;       // manual content loaded and valid
var currentId = null;        // id of the section on screen
var mobileView = 'contents'; // 'contents' (mobile list) or 'detail' (one section)
var lastFocused = null;

/* ================= Validation ================= */
function isStringArray(v){
  if (!Array.isArray(v)) return false;
  for (var i = 0; i < v.length; i++){
    if (typeof v[i] !== 'string') return false;
  }
  return true;
}
function validBlock(b){
  if (!b || typeof b !== 'object') return false;
  if (typeof b.type !== 'string' || BLOCK_TYPES.indexOf(b.type) === -1) return false;
  switch (b.type){
    case 'p':
    case 'note':
    case 'warning':
      return typeof b.text === 'string';
    case 'steps':
    case 'list':
      return isStringArray(b.items);
    case 'table':
      if (!isStringArray(b.head) || !Array.isArray(b.rows)) return false;
      for (var r = 0; r < b.rows.length; r++){
        if (!isStringArray(b.rows[r])) return false;
      }
      return true;
    default: // 'shortcuts' and 'changelog' carry no text of their own (rendered by their own modules)
      return true;
  }
}
function validSection(sec){
  if (!sec || typeof sec !== 'object') return false;
  if (typeof sec.id !== 'string' || !sec.id) return false;
  if (typeof sec.title !== 'string' || !sec.title) return false;
  if (!Array.isArray(sec.blocks)) return false;
  for (var i = 0; i < sec.blocks.length; i++){
    if (!validBlock(sec.blocks[i])) return false;
  }
  return true;
}
function validLanguage(Lg){
  if (!Lg || typeof Lg !== 'object') return false;
  if (typeof Lg.code !== 'string' || !Lg.code) return false;
  if (typeof Lg.label !== 'string') return false;
  if (!Array.isArray(Lg.sections) || Lg.sections.length === 0) return false;
  for (var i = 0; i < Lg.sections.length; i++){
    if (!validSection(Lg.sections[i])) return false;
  }
  return true;
}
function findSection(lang, id){
  if (!lang || !Array.isArray(lang.sections)) return null;
  for (var i = 0; i < lang.sections.length; i++){
    if (lang.sections[i].id === id) return lang.sections[i];
  }
  return null;
}
/* English must exist and must keep its "quickStart" section: that pair is the
   sentinel, so a truncated or unrelated file is rejected instead of opening an
   empty dialog. */
function manualValid(arr){
  if (!Array.isArray(arr) || arr.length === 0) return false;
  var en = null;
  for (var i = 0; i < arr.length; i++){
    if (!validLanguage(arr[i])) return false;
    if (arr[i].code === 'en') en = arr[i];
  }
  return !!(en && findSection(en, 'quickStart'));
}
/* A language may translate everything, but it must keep the same section ids:
   the "?" key and the in-app references open sections by id. A mismatch is
   reported once and never disables the manual itself. */
function warnSectionMismatch(arr){
  var en = null, i, j;
  for (i = 0; i < arr.length; i++){
    if (arr[i].code === 'en') en = arr[i];
  }
  if (!en) return;
  for (i = 0; i < arr.length; i++){
    var lang = arr[i];
    if (lang === en) continue;
    for (j = 0; j < en.sections.length; j++){
      if (!findSection(lang, en.sections[j].id)){
        console.warn('DC.manual: manual.js language "' + lang.code + '" is missing the section "' +
                     en.sections[j].id + '".');
      }
    }
    for (j = 0; j < lang.sections.length; j++){
      if (!findSection(en, lang.sections[j].id)){
        console.warn('DC.manual: manual.js language "' + lang.code + '" has an unknown section "' +
                     lang.sections[j].id + '".');
      }
    }
  }
}

/* ================= Helpers ================= */
function isMobile(){
  try {
    if (window.matchMedia) return window.matchMedia(MOBILE_QUERY).matches;
  } catch(e){}
  return window.innerWidth <= 700;
}
/* The manual follows the app language, falls back to English, then to the first
   language that loaded. */
function resolveLanguage(){
  if (!available) return null;
  var i;
  for (i = 0; i < MANUAL.length; i++){
    if (MANUAL[i].code === state.lang) return MANUAL[i];
  }
  for (i = 0; i < MANUAL.length; i++){
    if (MANUAL[i].code === 'en') return MANUAL[i];
  }
  return MANUAL[0];
}
/* {app} is the only placeholder: the app name in the current language. */
function formatText(text){
  return String(text).split('{app}').join(t('appName'));
}
/* While the manual is unavailable the "?" button is disabled and says why, so a
   user who wonders where the manual went gets an answer instead of a dead button. */
function syncButtonLabel(){
  if (!el.btnShortcuts) return;
  if (available){
    el.btnShortcuts.disabled = false;
    el.btnShortcuts.setAttribute('aria-haspopup', 'dialog');
    el.btnShortcuts.setAttribute('aria-label', t('shortcutsAria'));
    el.btnShortcuts.setAttribute('title', t('shortcutsAria'));
  } else {
    el.btnShortcuts.disabled = true;
    el.btnShortcuts.removeAttribute('aria-haspopup');
    el.btnShortcuts.setAttribute('aria-label', t('manualUnavailable'));
    el.btnShortcuts.setAttribute('title', t('manualUnavailable'));
  }
}

/* ================= Rendering ================= */
function renderChrome(){
  el.manualTitle.textContent = t('manualTitle');
  el.manualContents.textContent = t('manualContents');
  el.manualNav.setAttribute('aria-label', t('manualSectionNavLabel'));
  el.manualBack.textContent = t('manualBack');
  el.manualClose.setAttribute('aria-label', t('close'));
  el.manualClose.title = t('close');
}
function markCurrent(id){
  var btns = el.manualNav.querySelectorAll('.manual-nav-btn');
  for (var i = 0; i < btns.length; i++){
    if (btns[i].getAttribute('data-section') === id) btns[i].setAttribute('aria-current', 'true');
    else btns[i].removeAttribute('aria-current');
  }
}
function renderSectionList(lang, activeId){
  var old = el.manualNav.querySelectorAll('.manual-nav-btn');
  for (var o = 0; o < old.length; o++){
    el.manualNav.removeChild(old[o]);
  }
  if (!lang) return;
  lang.sections.forEach(function(sec){
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'manual-nav-btn';
    b.setAttribute('data-section', sec.id);
    b.textContent = sec.title;
    if (sec.id === activeId) b.setAttribute('aria-current', 'true');
    b.addEventListener('click', function(){ selectSection(sec.id); });
    el.manualNav.appendChild(b);
  });
}
function renderBlock(b){
  var node;
  switch (b.type){
    case 'p':
      node = document.createElement('p');
      node.textContent = formatText(b.text);
      return node;
    case 'note':
      node = document.createElement('p');
      node.className = 'manual-note';
      node.textContent = formatText(b.text);
      return node;
    case 'warning':
      node = document.createElement('p');
      node.className = 'manual-warning';
      var mark = document.createElement('span');
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '\u26A0\uFE0F ';
      node.appendChild(mark);
      node.appendChild(document.createTextNode(formatText(b.text)));
      return node;
    case 'steps':
    case 'list':
      node = document.createElement(b.type === 'steps' ? 'ol' : 'ul');
      node.className = b.type === 'steps' ? 'manual-steps' : 'manual-list';
      b.items.forEach(function(item){
        var li = document.createElement('li');
        li.textContent = formatText(item);
        node.appendChild(li);
      });
      return node;
    case 'table':
      var wrap = document.createElement('div');
      wrap.className = 'manual-table-wrap';
      var table = document.createElement('table');
      var thead = document.createElement('thead');
      var headRow = document.createElement('tr');
      b.head.forEach(function(h){
        var th = document.createElement('th');
        th.scope = 'col';
        th.textContent = formatText(h);
        headRow.appendChild(th);
      });
      thead.appendChild(headRow);
      table.appendChild(thead);
      var tbody = document.createElement('tbody');
      b.rows.forEach(function(row){
        var tr = document.createElement('tr');
        row.forEach(function(cell){
          var td = document.createElement('td');
          td.textContent = formatText(cell);
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrap.appendChild(table);
      return wrap;
    case 'shortcuts':
      /* The cheat sheet is rendered by shortcuts.js, so there is exactly one copy
         of the shortcut texts and one source of truth. */
      node = document.createElement('div');
      node.className = 'manual-shortcuts';
      if (DC.shortcuts && DC.shortcuts.renderInto) DC.shortcuts.renderInto(node);
      return node;
    case 'changelog':
      /* The dated changelog is rendered by changelog.js from the root changelog.js file,
         looked up at call time (manual.js loads before js/changelog.js), so there is one
         editable list of entries. */
      node = document.createElement('div');
      node.className = 'manual-changelog';
      if (DC.changelog && DC.changelog.renderInto) DC.changelog.renderInto(node);
      return node;
    default:
      return null;
  }
}
/* focus=true is used for a deliberate navigation (heading focus + announcement);
   focus=false keeps the reading position when only the language changed. */
function renderSection(sec, focus){
  if (!sec) return;
  el.manualSectionTitle.textContent = sec.title;
  el.manualContent.innerHTML = '';
  for (var i = 0; i < sec.blocks.length; i++){
    var node = renderBlock(sec.blocks[i]);
    if (node) el.manualContent.appendChild(node);
  }
  if (sec.blocks.length === 0){
    var empty = document.createElement('p');
    empty.className = 'manual-note';
    empty.textContent = t('manualEmpty');
    el.manualContent.appendChild(empty);
  }
  if (focus){
    el.manualContent.scrollTop = 0;
    try { el.manualSectionTitle.focus(); } catch(e){}
    announce(t('manualSectionAnnouncement', { section: sec.title }));
  }
}
/* One place decides which part is visible: desktop always shows the navigation
   plus the content; mobile shows either the contents list or one section. */
function syncLayout(){
  var mobile = isMobile();
  var detail = mobileView === 'detail';
  el.manualNav.classList.toggle('hidden', mobile && detail);
  el.manualBack.classList.toggle('hidden', !(mobile && detail));
  el.manualSectionTitle.classList.toggle('hidden', mobile && !detail);
  el.manualContent.classList.toggle('hidden', mobile && !detail);
}
function selectSection(id){
  var lang = resolveLanguage();
  if (!lang) return;
  var sec = findSection(lang, id) || lang.sections[0];
  if (!sec) return;
  currentId = sec.id;
  mobileView = 'detail';
  syncLayout();
  renderSection(sec, true);
  markCurrent(sec.id);
}

/* ================= Public API ================= */
function isOpen(){
  return !!el.manualOverlay && !el.manualOverlay.classList.contains('hidden');
}
/* open() without an id starts at the contents list on mobile and at the first
   section on desktop; open('shortcuts') from the "?" key goes straight there.
   Returns false when the manual content is missing/invalid (nothing happens). */
function open(sectionId){
  if (!available) return false;
  if (isOpen()) return true; // already open: never reset the reader's place
  lastFocused = document.activeElement;
  var lang = resolveLanguage();
  var start = (typeof sectionId === 'string') ? findSection(lang, sectionId) : null;
  var requested = !!start;
  if (!start && lang && lang.sections.length) start = lang.sections[0];
  currentId = start ? start.id : null;
  mobileView = (isMobile() && !requested) ? 'contents' : 'detail';
  el.manualOverlay.classList.remove('hidden');
  renderChrome();
  renderSectionList(lang, currentId);
  syncLayout();
  if (mobileView === 'contents'){
    var first = el.manualNav.querySelector('.manual-nav-btn');
    try { (first || el.manualClose).focus(); } catch(e){}
  } else {
    renderSection(start, true);
  }
  return true;
}
function close(){
  if (!isOpen()) return;
  el.manualOverlay.classList.add('hidden');
  currentId = null;
  mobileView = 'contents';
  /* The "?" button is the only opener, so focus returns there deterministically. */
  var back = el.btnShortcuts || lastFocused;
  if (back && back.focus){ try { back.focus(); } catch(e){} }
  lastFocused = null;
}
/* Called from applyStaticText() on every render, so a language switch, a depot
   switch or any other re-render re-localizes the manual while it is open. */
function applyText(){
  syncButtonLabel();
  if (!isOpen()) return;
  var lang = resolveLanguage();
  if (!lang) return;
  var active = document.activeElement;
  var navIndex = -1;
  var btns = el.manualNav.querySelectorAll('.manual-nav-btn');
  for (var i = 0; i < btns.length; i++){
    if (btns[i] === active){ navIndex = i; break; }
  }
  var contentTop = el.manualContent.scrollTop;
  renderChrome();
  renderSectionList(lang, currentId);
  syncLayout();
  var sec = findSection(lang, currentId) || lang.sections[0];
  currentId = sec ? sec.id : null;
  renderSection(sec, false);
  el.manualContent.scrollTop = contentTop;
  /* The section buttons were rebuilt, so a focused button no longer exists: put
     focus back inside the dialog instead of letting it fall to the page. */
  if (active && active !== document.body && !document.contains(active)){
    var again = el.manualNav.querySelectorAll('.manual-nav-btn')[navIndex];
    if (again && !el.manualNav.classList.contains('hidden')){
      try { again.focus(); } catch(e){}
    } else {
      try { el.manualSectionTitle.focus(); } catch(e){}
    }
  }
}

/* ================= Init ================= */
available = manualValid(MANUAL);
if (!available){
  console.error('DC.manual: the user manual is disabled because manual.js is missing or ' +
                'invalid. Expected window.DEPOT_MANUAL to be a non-empty array of languages, ' +
                'each with valid sections, and an English "quickStart" section.');
} else {
  warnSectionMismatch(MANUAL);
}
syncButtonLabel();
/* The manual's own navigation (the section buttons and Back) belongs to this module;
   the dialog plumbing (opener, Close, backdrop, Tab trap, Escape) lives in app.js. */
el.manualBack.addEventListener('click', function(){
  mobileView = 'contents';
  syncLayout();
  var btn = el.manualNav.querySelector('.manual-nav-btn[aria-current="true"]') ||
            el.manualNav.querySelector('.manual-nav-btn');
  try { (btn || el.manualClose).focus(); } catch(e){}
});

/* Exports. */
DC.manual.applyText = applyText;
DC.manual.close = close;
DC.manual.isOpen = isOpen;
DC.manual.open = open;
})();
