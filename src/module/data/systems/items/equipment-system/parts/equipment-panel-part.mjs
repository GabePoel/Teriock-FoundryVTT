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
      const bars = this._withKindBar([
        {
          icon: TERIOCK.DISPLAY.icons.manifest.equipment.equipmentType,
          label: _loc("TERIOCK.SYSTEMS.Equipment.FIELDS.equipmentType.label"),
          wrappers: [this.equipmentType && getName(`equipment:${this.equipmentType}`)],
        },
        this._offenseBar,
        this._defenseBar,
        this._rangeBar,
        {
          icon: TERIOCK.DISPLAY.icons.manifest.equipment.ammunition,
          label: _loc("TERIOCK.SYSTEMS.Equipment.FIELDS.ammunition.type.label"),
          wrappers: this.ammunition.enabled
            ? [
              getName(`equipment:${this.ammunition.type}`),
              _loc("TERIOCK.SYSTEMS.Consumable.EMBED.perUse", { value: this.ammunition.amount }),
            ]
            : [],
        },
        this._consumableBar,
        {
          icon: TERIOCK.DISPLAY.icons.manifest.equipment.classifications,
          label: _loc("TERIOCK.SYSTEMS.Armament.FIELDS.classifications.label"),
          wrappers: [...Panel.simplifyTags(this._classificationTags)],
        },
        ...this._metaphysicsBars,
        {
          icon: TERIOCK.DISPLAY.icons.manifest.armament.load,
          label: _loc("TERIOCK.SYSTEMS.Armament.PANELS.load"),
          wrappers: [this.weight.tag, _loc("TERIOCK.SYSTEMS.Equipment.PANELS.minStr", { value: this.minStr })],
        },
        {
          icon: TERIOCK.DISPLAY.icons.manifest.stat.gp,
          label: _loc("TERIOCK.SYSTEMS.Attunable.PANELS.value"),
          wrappers: [
            ...this._attunableWrappers,
            !this.hasSecrets && this.price.unitType === "finite" ? this.price.tag : "",
          ],
        },
        {
          icon: TERIOCK.DISPLAY.icons.manifest.equipment.identify,
          label: _loc("TERIOCK.SYSTEMS.Equipment.FIELDS.identification.label"),
          wrappers: Panel.simplifyTags(this._identificationTags),
        },
        {
          icon: TERIOCK.DISPLAY.icons.manifest.equipment.storage,
          label: _loc("TERIOCK.SYSTEMS.Equipment.FIELDS.storage.enabled.label"),
          wrappers: this.storage.enabled
            ? [
              _loc(
                `TERIOCK.SYSTEMS.Equipment.PANELS.carriedCount${this.storage.count.max === Infinity ? "NoMax" : ""}${
                  this.storage.count.value === 1 ? "Singular" : ""
                }`,
                {
                  max: this.storage.count.max === Infinity ? "" : this.storage.count.max.toString(),
                  value: this.storage.count.value,
                },
              ),
              this.storage.weight.max.unitType !== "finite"
                ? _loc("TERIOCK.SYSTEMS.Equipment.PANELS.carriedWeightNoMax", { value: this.storage.weight.value })
                : _loc("TERIOCK.SYSTEMS.Equipment.PANELS.carriedWeight", {
                  max: this.storage.weight.max.value.toString(),
                  value: this.storage.weight.value,
                }),
              _loc("TERIOCK.SYSTEMS.Equipment.PANELS.weightMultiplier", { value: this.storage.weight.multiplier }),
            ]
            : [],
        },
      ]);
      return { ...(await super.getPanelParts()), bars };
    }
  }

  return EquipmentPanelPart;
}
