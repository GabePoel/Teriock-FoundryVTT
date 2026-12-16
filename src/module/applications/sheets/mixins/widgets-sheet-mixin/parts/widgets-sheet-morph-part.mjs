/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 */

/**
 * Sheet part to support applying presets to morph automations.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function WidgetsSheetMorphPart(Base) {
  /** @mixin */
  class WidgetsSheetMorphPart extends Base {
    /**
     * Apply a transformation level preset to a morph automation or effect.
     * @param {PointerEvent} _event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     */
    static async #onApplyMorphPreset(_event, target) {
      const doc = await fromUuid(target.dataset.uuid);
      const preset = TERIOCK.CONFIG.morph.presets[target.dataset.preset];
      if (!doc || !preset) { return; }
      const { attributes, override, resets, suppress, transformationLevel } = preset;
      const morph = { attributes, override, resets, suppress };
      await doc.update(
        doc instanceof foundry.abstract.Document
          ? { system: { morph, transformationLevel } }
          : { ...morph, transformationLevel },
      );
    }

    /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
    static DEFAULT_OPTIONS = { actions: { applyMorphPreset: this.#onApplyMorphPreset } };
  }

  return WidgetsSheetMorphPart;
}
