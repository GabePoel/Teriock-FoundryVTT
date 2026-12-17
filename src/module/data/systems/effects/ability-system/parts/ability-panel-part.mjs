import { Panel } from "../../../../pseudo-documents/_module.mjs";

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
    async getPanelParts() {
      const icons = TERIOCK.DISPLAY.icons.manifest;
      const fieldBar = (key, icon, wrappers) => ({
        icon,
        label: _loc(`TERIOCK.SYSTEMS.Ability.FIELDS.${key}.label`),
        wrappers,
      });
      const time = this.maneuver === "slow"
        ? this.executionTime.slow.tag
        : TERIOCK.CONFIG.ability.maneuver[this.maneuver].executionTimes[this.executionTime.base]?.label;
      const bars = this._withKindBar([
        {
          icon: icons.executionTime[this.executionTime.base]
            ?? icons.execution[this.executionTime.base]
            ?? icons.maneuver[this.maneuver],
          label: _loc("TERIOCK.COMMON.ExecutionTime"),
          wrappers: [time],
        },
        fieldBar("delivery", icons.ability.delivery, [TERIOCK.CONFIG.ability.delivery[this.delivery]?.label]),
        {
          icon: this.piercing.icon,
          label: _loc("TERIOCK.MODELS.Piercing.FIELDS.raw.label"),
          wrappers: [this.piercing.label],
        },
        fieldBar("interaction", icons.interaction[this.interaction] ?? icons.ability.interaction, [
          TERIOCK.CONFIG.ability.interaction[this.interaction]?.label,
          this.interaction === "feat" ? TERIOCK.CONFIG.attribute[this.featSaveAttribute]?.abbreviation : "",
        ]),
        fieldBar("range", icons.ability.range, [this.isRanged || this.range.unitType !== "zero" ? this.range.tag : ""]),
        ...Panel.toBars(
          icons.ability.target,
          "TERIOCK.SYSTEMS.Ability.FIELDS.targets.label",
          Array.from(this.targets, t => TERIOCK.CONFIG.ability.targets[t]?.label),
        ),
        fieldBar("duration", icons.ability.duration, [this.duration.tag]),
        ...this._expansionBars,
        ...Panel.toBars(icons.ability.cost, "TERIOCK.SYSTEMS.Ability.FIELDS.costs.label", [
          ...this._costTagsPrimary,
          ...Object.entries(TERIOCK.CONFIG.cost.tweaks).filter(([k]) => this.costs.tweaks[k] > 0).map(([k, v]) => ({
            icon: v.icon,
            label: _loc("TERIOCK.SYSTEMS.Ability.PANELS.tweak", { label: v.label, value: this.costs.tweaks[k] }),
          })),
        ]),
        ...Panel.toBars(icons.ability.components, "TERIOCK.COMMON.Components", this._costTagsComponents),
        ...this._consumableBars,
        ...this._provisionBars,
        ...this._metaphysicsBars,
      ]);
      return {
        ...(await super.getPanelParts()),
        bars,
        classes: this.provisions.has("elderSorcery") ? ["elder-sorcery", this.elementClass] : [],
      };
    }
  }

  return AbilityPanelPart;
}
