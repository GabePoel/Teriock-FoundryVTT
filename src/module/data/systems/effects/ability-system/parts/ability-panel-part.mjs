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
        { icon: icons.ability.execution, label: _loc("TERIOCK.COMMON.ExecutionTime"), wrappers: [time] },
        fieldBar("delivery", icons.ability.delivery, [
          this.piercing.label,
          TERIOCK.CONFIG.ability.delivery[this.delivery]?.label,
        ]),
        fieldBar("interaction", icons.ability.interaction, [
          this.interaction === "feat" ? TERIOCK.CONFIG.attribute[this.featSaveAttribute]?.label : "",
          TERIOCK.CONFIG.ability.interaction[this.interaction]?.label,
        ]),
        fieldBar("range", icons.ability.range, [this.isRanged || this.range.unitType !== "zero" ? this.range.tag : ""]),
        fieldBar(
          "targets",
          icons.ability.target,
          Array.from(this.targets, t => TERIOCK.CONFIG.ability.targets[t]?.label),
        ),
        fieldBar("duration", icons.ability.duration, [this.duration.tag]),
        fieldBar("expansion", icons.ability.expansion, this._expansionWrappers),
        fieldBar("costs", icons.ability.cost, [
          ...Panel.simplifyTags(this._costTagsPrimary),
          ...Object.entries(TERIOCK.CONFIG.cost.tweaks).filter(([k]) => this.costs.tweaks[k] > 0).map(([k, v]) =>
            _loc("TERIOCK.SYSTEMS.Ability.PANELS.tweak", { label: v.label, value: this.costs.tweaks[k] })
          ),
        ]),
        {
          icon: icons.ability.components,
          label: _loc("TERIOCK.COMMON.Components"),
          wrappers: Panel.simplifyTags(this._costTagsComponents),
        },
        this._consumableBar,
        { icon: icons.ui.info, label: _loc("TERIOCK.COMMON.Provisions"), wrappers: Panel.simplifyTags(this._infoTags) },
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
