/**
 * Ability panel part.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AbilityPanelPart(Base) {
  /**
   * @mixin
   * @property {TeriockActiveEffect<"ability">} parent
   */
  class AbilityPanelPart extends Base {
    /** @inheritDoc */
    get chips() {
      const icons = TERIOCK.DISPLAY.icons.manifest;
      const fieldChip = (key, icon, label) => ({ icon, label, tooltip: `TERIOCK.ABILITY.FIELDS.${key}.label` });
      const time = TERIOCK.CONFIG.ability.maneuver[this.maneuver].executionTimes[this.executionTime.base];
      const saveAttribute = TERIOCK.CONFIG.attribute[this.featSaveAttribute];
      return [
        this._kindChip,
        fieldChip(
          "executionTime.base",
          time?.icon ?? icons.maneuver[this.maneuver],
          this.maneuver === "slow" ? this.executionTime.slow.tag : time?.label,
        ),
        (this.isRanged || this.range.unitType !== "zero") && fieldChip("range", icons.ability.range, this.range.tag),
        this.piercing.value
        && { icon: this.piercing.icon, label: this.piercing.label, tooltip: "TERIOCK.PIERCING.FIELDS.raw.label" },
        fieldChip("delivery", icons.ability.delivery, TERIOCK.CONFIG.ability.delivery[this.delivery]?.label),
        fieldChip(
          "interaction",
          icons.interaction[this.interaction] ?? icons.ability.interaction,
          TERIOCK.CONFIG.ability.interaction[this.interaction]?.label,
        ),
        this.interaction === "feat" && fieldChip("featSaveAttribute", saveAttribute?.icon, saveAttribute?.abbreviation),
        ...Array.from(
          this.targets,
          t => fieldChip("targets", icons.ability.target, TERIOCK.CONFIG.ability.targets[t]?.label),
        ),
        fieldChip("duration", icons.ability.duration, this.duration.tag),
        ...this._expansionChips,
        ...this._costChipsPrimary,
        ...Object.entries(TERIOCK.CONFIG.cost.tweaks).filter(([k]) => this.costs.tweaks[k] > 0).map(([k, v]) =>
          fieldChip("costs", v.icon, _loc("TERIOCK.ABILITY.CostTweak", { label: v.label, value: this.costs.tweaks[k] }))
        ),
        ...this._costChipsComponents,
        ...this._consumableChips,
        ...this._provisionChips,
        ...this._metaphysicsChips,
      ].filter(Boolean);
    }

    /** @inheritDoc */
    async getPanelParts() {
      return {
        ...(await super.getPanelParts()),
        classes: this.provisions.has("elderSorcery") ? ["elder-sorcery", this.elementClass] : [],
      };
    }
  }

  return AbilityPanelPart;
}
