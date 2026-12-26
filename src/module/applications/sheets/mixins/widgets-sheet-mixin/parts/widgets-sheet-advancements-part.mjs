/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 */

/**
 * Sheet part to support making the choices in advancements.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function WidgetsSheetAdvancementsPart(Base) {
  /** @mixin */
  class WidgetsSheetAdvancementsPart extends Base {
    /**
     * Make the choice in an advancement.
     * @param {PointerEvent} _event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     */
    static async #onRunAdvancement(_event, target) {
      const advancement = await fromUuid(target.dataset.uuid);
      await advancement?.runOnDocument();
    }

    /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
    static DEFAULT_OPTIONS = { actions: { runAdvancement: this.#onRunAdvancement } };
  }

  return WidgetsSheetAdvancementsPart;
}
