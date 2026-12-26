/**
 * Ability rank part.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AbilityRankPart(Base) {
  /**
   * @mixin
   * @property {TeriockActiveEffect<"ability">} parent
   */
  class AbilityRankPart extends Base {
    /** @inheritDoc */
    getLocalRollData() {
      const data = super.getLocalRollData();
      if (this.parent.parent?.type === "rank") {
        const rank = /** @type {TeriockItem<"rank">} */ this.parent.parent;
        data[`rank.archetype.${rank.system.archetype}`] = 1;
        data[`rank.class.${rank.system.class}`] = 1;
        data["rank.number"] = rank.system.number;
      }
      return data;
    }
  }

  return AbilityRankPart;
}
