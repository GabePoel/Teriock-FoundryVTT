/**
 * @import { ApplicationV2 } from "@client/applications/api/_module.mjs";
 */

/**
 * Check if what's provided exists or is an empty array or set.
 * @param {Teriock.System.Existable<*>} existable
 * @param {string} [message]
 * @returns {boolean}
 */
export function checkExists(existable, message) {
  let valid = true;
  if (!existable) { valid = false; }
  if (Array.isArray(existable) && !existable.length) { valid = false; }
  if (existable instanceof Set && existable.size === 0) { valid = false; }
  if (message && !valid) { ui.notifications.error(message, { localize: true }); }
  return valid;
}

/**
 * Check if there's actors and give a warning if not.
 * @param {Teriock.System.Existable<TeriockActor>} actors
 * @returns {boolean}
 */
export function checkActors(actors) {
  return checkExists(actors, "TERIOCK.WARNING.NoActor");
}

/**
 * Check if a sheet is editable and give a warning if not.
 * @param {ApplicationV2} app
 * @returns {boolean}
 */
export function checkEditable(app) {
  return checkExists(app.isEditable, "TERIOCK.WARNING.NotEditable");
}

/**
 * Check if there's an active scene and give a warning if not.
 * @returns {boolean}
 */
export function checkScene() {
  return checkExists(canvas?.scene, "TERIOCK.WARNING.NoScene");
}

/**
 * Check if there's tokens and give a warning if not.
 * @param {Teriock.System.Existable<TeriockToken|TeriockTokenDocument>} tokens
 * @returns {boolean}
 */
export function checkTokens(tokens) {
  return checkExists(tokens, "TERIOCK.WARNING.NoToken");
}
