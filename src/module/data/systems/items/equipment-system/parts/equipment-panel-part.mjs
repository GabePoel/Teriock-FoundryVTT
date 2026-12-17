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
        {
          icon: icons.equipment.equipmentType,
          label: _loc("TERIOCK.SYSTEMS.Equipment.FIELDS.equipmentType.label"),
          wrappers: [this.equipmentType && getName(`equipment:${this.equipmentType}`)],
        },
        ...this._offenseChips,
        ...this._defenseChips,
        ...this._rangeChips,
        {
          icon: icons.equipment.ammunition,
          label: _loc("TERIOCK.SYSTEMS.Equipment.FIELDS.ammunition.type.label"),
          wrappers: this.ammunition.enabled
            ? [
              getName(`equipment:${this.ammunition.type}`),
              _loc("TERIOCK.SYSTEMS.Consumable.EMBED.perUse", { value: this.ammunition.amount }),
            ]
            : [],
        },
        ...this._consumableChips,
        ...this._classificationChips,
        ...this._metaphysicsChips,
        ...Panel.toChips(icons.armament.load, "TERIOCK.SYSTEMS.Armament.PANELS.load", [{
          icon: icons.equipment.weight,
          label: this.weight.tag,
        }, {
          icon: icons.equipment.minStr,
          label: _loc("TERIOCK.SYSTEMS.Equipment.PANELS.minStr", { value: this.minStr }),
        }]),
        this._attunableChip,
        { ...this._priceChip, wrappers: [!this.hasSecrets && this.price.unitType === "finite" ? this.price.tag : ""] },
        ...Panel.toChips(
          icons.equipment.identify,
          "TERIOCK.SYSTEMS.Equipment.FIELDS.identification.label",
          this._identificationTags,
        ),
        ...Panel.toChips(
          icons.equipment.storage,
          "TERIOCK.SYSTEMS.Equipment.FIELDS.storage.enabled.label",
          this.storage.enabled
            ? [{
              icon: icons.equipment.maxCount,
              label: _loc(
                `TERIOCK.SYSTEMS.Equipment.PANELS.carriedCount${this.storage.count.max === Infinity ? "NoMax" : ""}${
                  this.storage.count.value === 1 ? "Singular" : ""
                }`,
                {
                  max: this.storage.count.max === Infinity ? "" : this.storage.count.max.toString(),
                  value: this.storage.count.value,
                },
              ),
            }, {
              icon: icons.equipment.maxWeight,
              label: this.storage.weight.max.unitType !== "finite"
                ? _loc("TERIOCK.SYSTEMS.Equipment.PANELS.carriedWeightNoMax", { value: this.storage.weight.value })
                : _loc("TERIOCK.SYSTEMS.Equipment.PANELS.carriedWeight", {
                  max: this.storage.weight.max.value.toString(),
                  value: this.storage.weight.value,
                }),
            }, {
              icon: icons.equipment.weightMultiplier,
              label: _loc("TERIOCK.SYSTEMS.Equipment.PANELS.weightMultiplier", {
                value: this.storage.weight.multiplier,
              }),
            }]
            : [],
        ),
      ]);
      return { ...(await super.getPanelParts()), chips };
    }
  }

  return EquipmentPanelPart;
}
