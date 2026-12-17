const { fields } = foundry.data;

/**
 * Ability overview part.
 *
 * Relevant wiki pages:
 * - [Competence](https://wiki.teriock.com/index.php/Core:Competence)
 * - [Heightening](https://wiki.teriock.com/index.php/Core:Heightening)
 *
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AbilityOverviewPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.AbilityOverviewPartData}
   * @property {TeriockActiveEffect<"ability">} parent
   */
  class AbilityOverviewPart
    extends /** @type {InitializedDataModel<T, Teriock.Models.AbilityOverviewPartData>} */ (Base)
  {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), { heightenable: new fields.BooleanField() });
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();
      if (this.hasSection("heightened")) { this.heightenable = true; }
    }
  }

  return AbilityOverviewPart;
}
