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
      return Object.assign(super.defineSchema(), {
        endCondition: new fields.HTMLField(),
        heightenable: new fields.BooleanField(),
        heightened: new fields.HTMLField(),
        overview: new fields.SchemaField({
          base: new fields.HTMLField(),
          fluent: new fields.HTMLField(),
          proficient: new fields.HTMLField(),
        }),
        requirements: new fields.HTMLField(),
        trigger: new fields.HTMLField(),
      });
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();
      if (this.heightened) { this.heightenable = true; }
    }
  }

  return AbilityOverviewPart;
}
