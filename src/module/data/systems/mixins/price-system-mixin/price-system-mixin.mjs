import { UnitField } from "../../../fields/_module.mjs";
import { MoneyUnitModel } from "../../../models/_module.mjs";

/**
 * Relevant wiki pages:
 * - [Price](https://wiki.teriock.com/index.php?title=Core:Price)
 *
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function PriceSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.PriceSystemData}
   */
  class PriceSystem extends /** @type {InitializedDataModel<T, Teriock.Models.PriceSystemData>} */ (Base) {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Price"];

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        price: new UnitField(MoneyUnitModel, { info: "core:price", secret: true }),
      });
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [...super._displayInputs, { fieldset: "value", path: "system.price" }];
    }

    /** @returns {Teriock.Panels.PanelBar} */
    get _priceBar() {
      return {
        icon: TERIOCK.DISPLAY.icons.manifest.stat.gp,
        info: "core:price",
        label: this.schema.fields.price.label,
        wrappers: this._priceWrappers,
      };
    }

    /**
     * Price wrappers.
     * @returns {string[]}
     */
    get _priceWrappers() {
      if (this.parent.isSecret || this.price.unitType !== "finite" || this.parent.parent?.type !== "inventory") {
        return [];
      }
      return [this.price.tag];
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), { price: this.price.rollValue });
    }
  }

  return PriceSystem;
}
