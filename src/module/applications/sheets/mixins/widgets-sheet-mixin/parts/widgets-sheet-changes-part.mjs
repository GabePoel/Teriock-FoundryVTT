/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 */

/**
 * Sheet part to support manipulating changes in changes automations.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function WidgetsSheetChangesPart(Base) {
  /** @mixin */
  class WidgetsSheetChangesPart extends Base {
    /**
     * Add a blank change to a changes automation.
     * @param {PointerEvent} _event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     */
    static async #onCreateChange(_event, target) {
      const automation = await fromUuid(target.dataset.uuid);
      if (!automation) { return; }
      const changes = [...automation.toObject().changes, {}];
      await automation.getNearestDocument().update({ [`${automation.localPath}.changes`]: changes });
    }

    /**
     * Delete a change from a changes automation.
     * @param {PointerEvent} _event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     */
    static async #onDeleteChange(_event, target) {
      const automation = await fromUuid(target.dataset.uuid);
      if (!automation) { return; }
      const changes = automation.toObject().changes;
      changes.splice(Number(target.dataset.index), 1);
      await automation.getNearestDocument().update({ [`${automation.localPath}.changes`]: changes });
    }

    /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
    static DEFAULT_OPTIONS = { actions: { createChange: this.#onCreateChange, deleteChange: this.#onDeleteChange } };
  }

  return WidgetsSheetChangesPart;
}
