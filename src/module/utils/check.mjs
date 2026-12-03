/**
 * @import { ApplicationV2 } from "@client/applications/api/_module.mjs";
 */

/**
 * Check if what's provided exists or is an empty array or set.
 * @param {Teriock.System.Existable<*>} existable
 * @param {string} [message]
 * @param {string} [type]
 * @param {object} [options]
 * @returns {boolean}
 */
export function checkExists(existable, message, type = "error", options = { localize: true }) {
  let valid = true;
  if (!existable) { valid = false; }
  if (Array.isArray(existable) && !existable.length) { valid = false; }
  if (existable instanceof Set && existable.size === 0) { valid = false; }
  if (message && !valid) { ui.notifications.notify(message, type, options); }
  return valid;
}

/**
 * Check if there's actors and give a warning if not.
 * @param {Teriock.System.Existable<TeriockActor>} actors
 * @returns {boolean}
 */
export function checkActors(actors) {
  return checkExists(actors, "TERIOCK.DIALOGS.Common.ERRORS.noActor");
}

/**
 * Check if a sheet or document is editable and give a warning if not.
 * @param {ApplicationV2|TeriockDocument} appOrDoc
 * @returns {boolean}
 */
export function checkEditable(appOrDoc) {
  const sheet = appOrDoc instanceof foundry.abstract.Document ? appOrDoc.sheet : appOrDoc;
  return checkExists(sheet.isEditable, "TERIOCK.DIALOGS.Common.ERRORS.notEditable");
}

/**
 * Check if there's an active scene and give a warning if not.
 * @returns {boolean}
 */
export function checkScene() {
  return checkExists(canvas?.scene, "TERIOCK.DIALOGS.Common.ERRORS.noScene");
}

/**
 * Check if there's tokens and give a warning if not.
 * @param {Teriock.System.Existable<TeriockToken|TeriockTokenDocument>} tokens
 * @returns {boolean}
 */
export function checkTokens(tokens) {
  return checkExists(tokens, "TERIOCK.DIALOGS.Common.ERRORS.noToken");
}
