const { fields } = foundry.data;

/**
 * @import { TypeDataModel } from "@common/abstract/_module.mjs";
 */

/**
 * Add GM notes to the system.
 * @template {MixinBase<typeof TypeDataModel>} T
 * @param {T} Base
 */
export default function GmNotesSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.GmNotesSystemData}
   */
  class GmNotesSystem extends /** @type {InitializedDataModel<T, Teriock.Models.GmNotesSystemData>} */ (Base) {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.GmNotes"];

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), { gmNotes: new fields.HTMLField({ gm: true }) });
    }

    /** @inheritDoc */
    get _displayFields() {
      return [{ path: "system.gmNotes" }, ...super._displayFields];
    }
  }

  return GmNotesSystem;
}
