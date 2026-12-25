/* --- js/orientation.js — DC.orientation: phone-only first-load orientation hint --- */
(function () {
'use strict';

DC.orientation = DC.orientation || {};

/* Aliases to already-loaded modules (read once, at load time). */
var el = DC.el;
var t = DC.i18n.t;

/* The dismissal is intentionally session-only: one hint per browser tab session. */
var SESSION_KEY = 'depotCatalog.orientDismissed';
var FADE_MS = 150;

var visible = false;
var dismissing = false;
var dismissed = false;
var fadeTimer = null;
var shownOrientation = null;

/* ================= Detection ================= */

/* A coarse primary pointer plus a phone-sized short side. Tablets/iPads are
   excluded by the strict 600px check; desktop windows never match. */
function isPhoneLike(){
  try {
    return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches) &&
      Math.min(screen.width, screen.height) < 600;
  } catch(e){ return false; }
}
function currentOrientation(){
  if (!window.matchMedia) return 'portrait';
  return window.matchMedia('(orientation: portrait)').matches
    ? 'portrait'
    : 'landscape';
}
function wasDismissed(){
  try { return sessionStorage.getItem(SESSION_KEY) !== null; }
  catch(e){ return false; }
}
function rememberDismissed(){
  dismissed = true;
  try { sessionStorage.setItem(SESSION_KEY, '1'); } catch(e){}
}

/* ================= Text / animation state ================= */

function refreshText(){
  if (!visible || dismissing) return;
  if (!el.orientOverlay || !el.orientTitle || !el.orientHint) return;
  el.orientTitle.textContent = t(shownOrientation === 'landscape'
    ? 'orientLandscapeTitle'
    : 'orientPortraitTitle');
  el.orientHint.textContent = t('orientHint');
  el.orientOverlay.setAttribute('aria-label', t('orientAriaLabel'));
}

/* ================= Focus / listeners ================= */

function focusOverlay(){
  if (!el.orientOverlay) return;
  try { el.orientOverlay.focus({ preventScroll: true }); }
  catch(e){
    try { el.orientOverlay.focus(); } catch(e2){}
  }
}
function onOverlayClick(){
  dismiss();
}
function onKeydown(ev){
  if (!visible) return;
  /* Tab is trapped on the dialog; the other dismiss keys are consumed here so
     they cannot activate background controls. Every other key passes through. */
  if (ev.key === 'Tab'){
    ev.preventDefault();
    ev.stopPropagation();
    focusOverlay();
    return;
  }
  if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar' || ev.key === 'Escape'){
    ev.preventDefault();
    ev.stopPropagation();
    dismiss();
  }
}
function onViewportChange(){
  if (!visible) return;
  if (!isPhoneLike() || currentOrientation() !== shownOrientation) dismiss();
}
function bindTemporaryListeners(){
  el.orientOverlay.addEventListener('click', onOverlayClick);
  document.addEventListener('keydown', onKeydown, true);
  window.addEventListener('resize', onViewportChange);
  window.addEventListener('orientationchange', onViewportChange);
}
function unbindTemporaryListeners(){
  el.orientOverlay.removeEventListener('click', onOverlayClick);
  document.removeEventListener('keydown', onKeydown, true);
  window.removeEventListener('resize', onViewportChange);
  window.removeEventListener('orientationchange', onViewportChange);
}

/* ================= Show / dismiss ================= */

function show(){
  if (visible || dismissed || !el.orientOverlay || !isPhoneLike()) return false;
  if (wasDismissed()){
    dismissed = true;
    return false;
  }
  clearTimeout(fadeTimer);
  fadeTimer = null;

  var o = currentOrientation();
  shownOrientation = o;

  visible = true;
  dismissing = false;
  el.orientOverlay.hidden = false;
  refreshText();
  el.orientPhoneWrap.classList.remove('orient-to-landscape', 'orient-to-portrait');
  el.orientPhoneWrap.classList.add(o === 'portrait' ? 'orient-to-landscape' : 'orient-to-portrait');
  document.body.classList.add('orient-scroll-lock');
  bindTemporaryListeners();
  focusOverlay();
  /* Establish the opacity-0 state before adding the class, so the fade-in runs. */
  void el.orientOverlay.offsetWidth;
  el.orientOverlay.classList.add('orient-visible');
  return true;
}
function finalizeDismiss(){
  /* Capture this before hiding: hiding the dialog moves focus to <body>. */
  var hadFocus = !!(el.orientOverlay && el.orientOverlay.contains(document.activeElement));
  unbindTemporaryListeners();
  document.body.classList.remove('orient-scroll-lock');
  if (el.orientOverlay){
    el.orientOverlay.hidden = true;
    el.orientOverlay.classList.remove('orient-visible');
  }
  if (el.orientPhoneWrap){
    el.orientPhoneWrap.classList.remove('orient-to-landscape', 'orient-to-portrait');
  }
  shownOrientation = null;
  visible = false;
  dismissing = false;
  fadeTimer = null;
  if (!hadFocus) return;
  var target = el.inpSearch || el.skipLink || document.getElementById('appMain');
  if (target && target.focus){
    try { target.focus(); } catch(e){}
  }
}
function dismiss(){
  if (!visible || dismissing) return false;
  dismissing = true;
  rememberDismissed();
  el.orientOverlay.classList.remove('orient-visible');
  clearTimeout(fadeTimer);
  fadeTimer = setTimeout(function(){
    finalizeDismiss();
    /* Fix (changelog): the "Since your last visit" popup waits until the hint is gone. */
    if (DC.changelog && DC.changelog.onOrientationDismissed) DC.changelog.onOrientationDismissed();
  }, FADE_MS);
  return true;
}
function isVisible(){
  return visible && !!el.orientOverlay && !el.orientOverlay.hidden;
}
function init(){
  if (wasDismissed()){
    dismissed = true;
    return false;
  }
  if (!isPhoneLike()) return false;
  return show();
}

/* Exports. */
DC.orientation.dismiss = dismiss;
DC.orientation.init = init;
DC.orientation.isVisible = isVisible;
DC.orientation.refreshText = refreshText;
DC.orientation.show = show;
})();
