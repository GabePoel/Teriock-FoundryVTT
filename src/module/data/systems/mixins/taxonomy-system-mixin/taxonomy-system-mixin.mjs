import { getName } from "../../../../utils/_module.mjs";
import { levelField, taxonomySchema } from "../../../fields/tools/builders.mjs";

/**
 * Data mixin to support taxonomy tags.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function TaxonomySystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.TaxonomySystemData}
   */
  class TaxonomySystem extends /** @type {InitializedDataModel<T, Teriock.Models.TaxonomySystemData>} */ (Base) {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.TAXONOMY"];

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        ...taxonomySchema(),
        undeadLevel: levelField(TERIOCK.CONFIG.species.undeadLevels, { info: "keyword:undead" }),
      });
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [
        ...super._displayInputs,
        ...["system.traits", ...(this.traits.has("undead") ? ["system.undeadLevel"] : []), "system.families"].map(
          path => ({ fieldset: "taxonomy", group: "tags", path })
        ),
      ];
    }

    /**
     * Taxonomy panel chips, one per tag.
     * @returns {Teriock.Display.DisplayChip[]}
     */
    get _taxonomyChips() {
      const icons = TERIOCK.DISPLAY.icons.manifest.species;
      const { families, traits, undeadLevel } = this.taxonomy;
      return [
        ...Array.from(
          families,
          f => ({
            icon: icons.families,
            label: TERIOCK.CONFIG.species.families[f]?.label ?? getName(`family:${f}`),
            tooltip: "TERIOCK.TAXONOMY.FIELDS.families.label",
          }),
        ),
        ...Array.from(
          traits,
          t => ({
            icon: icons.traits,
            label: TERIOCK.CONFIG.species.traits[t]?.label ?? getName(`trait:${t}`),
            tooltip: "TERIOCK.TAXONOMY.FIELDS.traits.label",
          }),
        ),
        ...(undeadLevel
          ? [{
            icon: icons.traits,
            label: TERIOCK.CONFIG.species.undeadLevels[undeadLevel],
            tooltip: "TERIOCK.TAXONOMY.FIELDS.undeadLevel.label",
          }]
          : []),
      ];
    }

    /**
     * The taxonomy describing this document.
     * @returns {Pick<Teriock.Models.TaxonomySystemData, "families" | "traits" | "undeadLevel">}
     */
    get taxonomy() {
      return { families: this.families, traits: this.traits, undeadLevel: this.undeadLevel };
    }

    /** @inheritDoc */
    getLocalRollData() {
      const data = super.getLocalRollData();
      const { families, traits, undeadLevel } = this.taxonomy;
      for (const f of families) { data[`family.${f}`] = 1; }
      for (const t of traits) { data[`trait.${t}`] = 1; }
      data.undead = undeadLevel;
      return data;
    }
  }

  return TaxonomySystem;
}
