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
        for (const key of ["archetype", "class", "specialization"]) {
          if (rank.system[key]) { data[`rank.${key}.${rank.system[key]}`] = 1; }
        }
        data["rank.number"] = rank.system.number;
      }
      return data;
    }
  }

  return AbilityRankPart;
}
