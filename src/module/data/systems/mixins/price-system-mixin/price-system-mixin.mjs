import { UnitField } from "../../../fields/_module.mjs";
import { levelField } from "../../../fields/tools/builders.mjs";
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
        rarity: levelField(TERIOCK.CONFIG.rarity.levels, { secret: true }),
      });
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [...super._displayInputs, ...["system.price", "system.rarity"].map(path => ({ fieldset: "value", path }))];
    }

    /**
     * Price and rarity chips.
     * @returns {Teriock.Panels.PanelChip[]}
     */
    get _priceChips() {
      if (this.hasSecrets) { return []; }
      const { price, rarity } = this.schema.fields;
      const { icon, label } = TERIOCK.CONFIG.rarity.levels[this.rarity];
      return [
        this.price.unitType === "finite"
        && { icon: TERIOCK.DISPLAY.icons.manifest.stat.gp, label: price.label, wrappers: [this.price.tag] },
        this.rarity && { icon, label: rarity.label, wrappers: [label] },
      ].filter(Boolean);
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
