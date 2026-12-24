'use strict';

const padeditbar = require('ep_etherpad-lite/static/js/pad_editbar').padeditbar;

// How long typing has to pause before the fallback prompt appears.
const TYPING_PAUSE_MS = 5000;

// Per page-visit state. Both prompt paths share it so that a visitor is asked
// at most once: after the popup has been dismissed, or after a name was given,
// it never comes back on its own.
let asked = false;

const hasName = () => !!(window.pad && window.pad.myUserInfo && window.pad.myUserInfo.name);

// On read-only pads the name field is disabled, so there is nothing to fill in.
const isReadOnlyPad = () => !!(window.clientVars && window.clientVars.readonly);

const stillNeedsAName = () => !asked && !hasName() && !isReadOnlyPad();

// Open the user list the way the toolbar button does (that also highlights the
// button) and put the caret into the name field, so the name can be typed
// right away. A popup that is already open is left as it is.
const askForName = () => {
  if (!stillNeedsAName()) return;
  asked = true;
  // Core focuses the editor one tick after postAceInit on some versions, which
  // would take the caret back out of the name field. Queue this after that.
  window.setTimeout(() => {
    if (!$('#users').hasClass('popup-show')) padeditbar.toggleDropDown('users');
    $('#myusernameedit').trigger('focus');
  }, 0);
};

// Core shows a one-time "Save your pad deletion token" dialog to the creator of
// a new pad. Wait until it is gone, so the two dialogs are not shown on top of
// each other.
const whenDeletionTokenDialogClosed = (callback) => {
  const modal = document.getElementById('deletiontoken-modal');
  if (!modal || !modal.classList.contains('popup-show')) {
    callback();
    return;
  }
  const observer = new MutationObserver(() => {
    if (!modal.classList.contains('popup-show')) {
      observer.disconnect();
      callback();
    }
  });
  observer.observe(modal, {attributes: true, attributeFilter: ['class']});
};

exports.postAceInit = (hookName, context) => {
  // Fall back to window.clientVars in case the hook is called without context.
  const cv = context.clientVars || window.clientVars || {};
  const config = cv.ep_prompt_for_name || {};
  // Defaults to true: settings.json may leave the block out entirely.
  if (config.promptOnLoad === false) return;
  whenDeletionTokenDialogClosed(askForName);
};

exports.aceInitialized = () => {
  const innerWindow = window.frames.ace_outer.frames.ace_inner;
  let timer;
  // Fallback for visitors who were not asked when the pad loaded (for example
  // when the promptOnLoad setting is off): ask 5 seconds after they stop
  // typing. Once asked, this never arms again during the page visit.
  innerWindow.$(innerWindow.document).bind('keyup', () => {
    if (!stillNeedsAName()) return;
    innerWindow.clearTimeout(timer);
    timer = innerWindow.setTimeout(() => {
      // Also wait for the deletion-token dialog, so only one dialog shows at a time.
      whenDeletionTokenDialogClosed(askForName);
    }, TYPING_PAUSE_MS);
  });
};
