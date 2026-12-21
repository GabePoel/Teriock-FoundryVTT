import { getName } from "../../../../../utils/_module.mjs";
import { Panel } from "../../../../pseudo-documents/_module.mjs";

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
    get _shouldShowTierWrapper() {
      return !this.isTierSecret && super._shouldShowTierWrapper;
    }

    /** @inheritDoc */
    async getPanelParts() {
      const icons = TERIOCK.DISPLAY.icons.manifest;
      const chips = this._withKindChip([
        this.equipmentType
        && {
          icon: icons.equipment.equipmentType,
          label: _loc("TERIOCK.EQUIPMENT.FIELDS.equipmentType.label"),
          wrappers: [getName(`equipment:${this.equipmentType}`)],
        },
        ...this._offenseChips,
        ...this._defenseChips,
        ...this._rangeChips,
        this.ammunition.enabled
        && {
          icon: icons.equipment.ammunition,
          label: _loc("TERIOCK.EQUIPMENT.FIELDS.ammunition.type.label"),
          wrappers: [
            getName(`equipment:${this.ammunition.type}`),
            _loc("TERIOCK.CONSUMABLE.PerUse", { value: this.ammunition.amount }),
          ],
        },
        ...this._consumableChips,
        ...this._classificationChips,
        ...this._metaphysicsChips,
        ...Panel.toChips(icons.armament.load, "TERIOCK.ARMAMENT.Load", [{
          icon: icons.equipment.weight,
          label: this.weight.tag,
        }, { icon: icons.equipment.minStr, label: _loc("TERIOCK.EQUIPMENT.MinStr", { value: this.minStr }) }]),
        this._shouldShowTierWrapper && this._attunableChip,
        ...this._priceChips,
        ...Panel.toChips(
          icons.equipment.identify,
          "TERIOCK.EQUIPMENT.FIELDS.identification.label",
          this._identificationTags,
        ),
        ...Panel.toChips(
          icons.equipment.storage,
          "TERIOCK.EQUIPMENT.FIELDS.storage.enabled.label",
          this.storage.enabled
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
            }, {
              icon: icons.equipment.maxWeight,
              label: this.storage.weight.max.unitType !== "finite"
                ? _loc("TERIOCK.EQUIPMENT.CarriedWeightNoMax", { value: this.storage.weight.value })
                : _loc("TERIOCK.EQUIPMENT.CarriedWeight", {
                  max: this.storage.weight.max.value.toString(),
                  value: this.storage.weight.value,
                }),
            }, {
              icon: icons.equipment.weightMultiplier,
              label: _loc("TERIOCK.EQUIPMENT.WeightMultiplier", { value: this.storage.weight.multiplier }),
            }]
            : [],
        ),
      ]);
      return { ...(await super.getPanelParts()), chips };
    }
  }

  return EquipmentPanelPart;
}
