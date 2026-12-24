import { getName } from "../../../../../utils/_module.mjs";

/**
 * Equipment panel part.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function EquipmentPanelPart(Base) {
  /**
   * @mixin
   * @property {TeriockItem<"equipment">} parent
   */
  class EquipmentPanelPart extends Base {
    /** @inheritDoc */
    get _shouldShowTier() {
      return !this.isTierSecret && super._shouldShowTier;
    }

    /** @inheritDoc */
    async getPanelParts() {
      const icons = TERIOCK.DISPLAY.icons.manifest;
      const chips = this._withKindChip([
        this.equipmentType
        && {
          icon: icons.equipment.equipmentType,
          label: getName(`equipment:${this.equipmentType}`),
          tooltip: "TERIOCK.EQUIPMENT.FIELDS.equipmentType.label",
        },
        ...this._offenseChips,
        ...this._defenseChips,
        ...this._rangeChips,
        ...(this.ammunition.enabled
          ? [{
            icon: icons.equipment.ammunition,
            label: getName(`equipment:${this.ammunition.type}`),
            tooltip: "TERIOCK.EQUIPMENT.FIELDS.ammunition.type.label",
          }, {
            icon: icons.ui.quantity,
            label: _loc("TERIOCK.CONSUMABLE.PerUse", { value: this.ammunition.amount }),
            tooltip: "TERIOCK.EQUIPMENT.FIELDS.ammunition.type.label",
          }]
          : []),
        ...this._consumableChips,
        ...this._classificationChips,
        ...this._metaphysicsChips,
        { icon: icons.equipment.weight, label: this.weight.tag, tooltip: "TERIOCK.ARMAMENT.Load" },
        {
          icon: icons.equipment.minStr,
          label: _loc("TERIOCK.EQUIPMENT.MinStr", { value: this.minStr }),
          tooltip: "TERIOCK.ARMAMENT.Load",
        },
        this._shouldShowTier && this._attunableChip,
        ...this._priceChips,
        ...this._identificationChips,
        ...(this.storage.enabled
          ? [{
            icon: icons.equipment.maxCount,
            label: _loc(
              `TERIOCK.EQUIPMENT.CARRIED${this.storage.count.max === Infinity ? "_NO_MAX" : ""}.${
                game.i18n.pluralRules.select(this.storage.count.value)
              }`,
              {
                max: this.storage.count.max === Infinity ? "" : this.storage.count.max.toString(),
                value: this.storage.count.value,
              },
            ),
            tooltip: "TERIOCK.EQUIPMENT.FIELDS.storage.enabled.label",
          }, {
            icon: icons.equipment.maxWeight,
            label: this.storage.weight.max.unitType !== "finite"
              ? _loc("TERIOCK.EQUIPMENT.CarriedWeightNoMax", { value: this.storage.weight.value })
              : _loc("TERIOCK.EQUIPMENT.CarriedWeight", {
                max: this.storage.weight.max.value.toString(),
                value: this.storage.weight.value,
              }),
            tooltip: "TERIOCK.EQUIPMENT.FIELDS.storage.enabled.label",
          }, {
            icon: icons.equipment.weightMultiplier,
            label: _loc("TERIOCK.EQUIPMENT.WeightMultiplier", { value: this.storage.weight.multiplier }),
            tooltip: "TERIOCK.EQUIPMENT.FIELDS.storage.enabled.label",
          }]
          : []),
      ]);
      return { ...(await super.getPanelParts()), chips };
    }
  }

  return EquipmentPanelPart;
}
