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
      const fieldChip = (key, icon, wrappers) => ({
        icon,
        label: _loc(`TERIOCK.ABILITY.FIELDS.${key}.label`),
        wrappers,
      });
      const time = this.maneuver === "slow"
        ? this.executionTime.slow.tag
        : TERIOCK.CONFIG.ability.maneuver[this.maneuver].executionTimes[this.executionTime.base]?.label;
      const chips = this._withKindChip([
        {
          icon: icons.executionTime[this.executionTime.base]
            ?? icons.execution[this.executionTime.base]
            ?? icons.maneuver[this.maneuver],
          label: _loc("TERIOCK.ABILITY.FIELDS.executionTime.base.label"),
          wrappers: [time],
        },
        (this.isRanged || this.range.unitType !== "zero") && fieldChip("range", icons.ability.range, [this.range.tag]),
        this.piercing.value
        && {
          icon: this.piercing.icon,
          label: _loc("TERIOCK.PIERCING.FIELDS.raw.label"),
          wrappers: [this.piercing.label],
        },
        fieldChip("delivery", icons.ability.delivery, [TERIOCK.CONFIG.ability.delivery[this.delivery]?.label]),
        fieldChip("interaction", icons.interaction[this.interaction] ?? icons.ability.interaction, [
          TERIOCK.CONFIG.ability.interaction[this.interaction]?.label,
          this.interaction === "feat" ? TERIOCK.CONFIG.attribute[this.featSaveAttribute]?.abbreviation : "",
        ]),
        ...Panel.toChips(
          icons.ability.target,
          "TERIOCK.ABILITY.FIELDS.targets.label",
          Array.from(this.targets, t => TERIOCK.CONFIG.ability.targets[t]?.label),
        ),
        fieldChip("duration", icons.ability.duration, [this.duration.tag]),
        ...this._expansionChips,
        ...Panel.toChips(icons.ability.cost, "TERIOCK.ABILITY.FIELDS.costs.label", [
          ...this._costTagsPrimary,
          ...Object.entries(TERIOCK.CONFIG.cost.tweaks).filter(([k]) => this.costs.tweaks[k] > 0).map(([k, v]) => ({
            icon: v.icon,
            label: _loc("TERIOCK.ABILITY.CostTweak", { label: v.label, value: this.costs.tweaks[k] }),
          })),
        ]),
        ...Panel.toChips(
          icons.ability.components,
          "TERIOCK.ABILITY.FIELDS.costs.components.label",
          this._costTagsComponents,
        ),
        ...this._consumableChips,
        ...this._provisionChips,
        ...this._metaphysicsChips,
      ]);
      return {
        ...(await super.getPanelParts()),
        chips,
        classes: this.provisions.has("elderSorcery") ? ["elder-sorcery", this.elementClass] : [],
      };
    }
  }

  return AbilityPanelPart;
}
