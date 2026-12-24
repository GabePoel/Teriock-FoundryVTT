import { getName, mergeMetadata } from "../../../../utils/_module.mjs";
import { factionsField } from "../../../fields/tools/builders.mjs";

/**
 * Data mixin to support faction affiliations.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AffiliationSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.AffiliationSystemData}
   */
  class AffiliationSystem extends /** @type {InitializedDataModel<T, Teriock.Models.AffiliationSystemData>} */ (Base) {
    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, { tags: { affiliation: true } });

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), { factions: factionsField() });
    }

    /**
     * Affiliation panel chips, one per faction.
     * @returns {Teriock.Display.DisplayChip[]}
     */
    get _affiliationChips() {
      return Array.from(
        this.affiliations,
        f => ({
          icon: TERIOCK.DISPLAY.icons.manifest.document.faction,
          label: getName(`faction:${f}`),
          tooltip: "TERIOCK.TAXONOMY.Factions",
        }),
      );
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [...super._displayInputs, { fieldset: "affiliation", group: "tags", path: "system.factions" }];
    }

    /** @inheritDoc */
    get _panelChips() {
      return [...super._panelChips, ...this._affiliationChips];
    }

    /**
     * The factions this document is affiliated with.
     * @returns {Set<Slug>}
     */
    get affiliations() {
      return this.factions;
    }

    /** @inheritDoc */
    getLocalRollData() {
      const data = super.getLocalRollData();
      for (const f of this.affiliations) { data[`faction.${f}`] = 1; }
      return data;
    }
  }

  return AffiliationSystem;
}
