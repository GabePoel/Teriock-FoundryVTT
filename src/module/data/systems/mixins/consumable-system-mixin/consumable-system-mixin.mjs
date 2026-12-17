import { BaseRoll } from "../../../../dice/rolls/_module.mjs";
import { asInf, barClamp, mergeMetadata, safeInf } from "../../../../utils/_module.mjs";
import { FormulaField } from "../../../fields/_module.mjs";
import { documentSettingsModels } from "../../../models/_module.mjs";

const { fields } = foundry.data;

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function ConsumableSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.ConsumableSystemData}
   */
  class ConsumableSystem extends /** @type {InitializedDataModel<T, Teriock.Models.ConsumableSystemData>} */ (Base) {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Consumable"];

    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, {
      automationTags: { consumable: true },
      preserveOnRefresh: ["system.quantity.value", ...super.metadata.preserveOnRefresh],
      tags: { consumable: true },
    });

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        consumption: new fields.SchemaField({
          amount: new fields.NumberField({ initial: 1, integer: true, nullable: false, placeholder: "1" }),
          enabled: new fields.BooleanField({ initial: this.metadata.initialConsumable }),
        }, { info: "core:consumables" }),
        quantity: new fields.SchemaField({
          max: new fields.ExtendedNumberField({ min: 0, persisted: false, required: true }),
          maxFormula: new FormulaField({ deterministic: true, placeholder: _loc("COMMON.None") }),
          min: new fields.NumberField({ initial: 0, integer: true, persisted: false }),
          value: new fields.NumberField({ initial: 1, integer: true, nullable: false, placeholder: "1" }),
        }, { info: "core:consumables" }),
        settings: new fields.EmbeddedDataField(documentSettingsModels.consumable),
      });
    }

    /** @returns {Teriock.Panels.PanelChip[]} */
    get _consumableChips() {
      if (!this.consumption.enabled) { return []; }
      const icon = TERIOCK.DISPLAY.icons.manifest.ui.quantity;
      const label = _loc("TERIOCK.SYSTEMS.Consumable.FIELDS.quantity.value.label");
      return [{
        icon,
        label,
        wrappers: [
          _loc("TERIOCK.SYSTEMS.Consumable.EMBED.remaining", { value: this.quantity.value }),
          _loc("TERIOCK.SYSTEMS.Consumable.PANELS.max", { value: asInf(this.quantity.max) }),
        ],
      }, {
        icon,
        label,
        wrappers: [_loc("TERIOCK.SYSTEMS.Consumable.EMBED.perUse", { value: this.consumption.amount })],
      }];
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [...super._displayInputs, ...this._displayInputsConsumable];
    }

    /**
     * Consumable display inputs.
     * @returns {Teriock.Display.DisplayField[]}
     */
    get _displayInputsConsumable() {
      const inputs = [{ path: "system.consumption.enabled" }];
      if (this._source.consumption.enabled) {
        inputs.push({ path: "system.quantity.value" }, {
          path: "system.quantity.maxFormula",
          placeholder: _loc("TERIOCK.SYSTEMS.Consumable.PANELS.noMax"),
        }, { path: "system.consumption.amount" });
      }
      return inputs.map(f => ({ fieldset: "quantity", group: "consumption", ...f }));
    }

    /** @inheritDoc */
    get _embedActions() {
      return Object.assign(super._embedActions, {
        useOneDoc: { primary: async () => await this.useOne(), secondary: async () => await this.gainOne() },
      });
    }

    /** @inheritDoc */
    get embedParts() {
      const parts = super.embedParts;
      if (this.consumption.enabled) {
        parts.subtitleAction = "useOneDoc";
        parts.subtitleTooltip = _loc("TERIOCK.SYSTEMS.Consumable.EMBED.consumeOne");
        parts.subtitle = this.remainingString;
      }
      return parts;
    }

    /**
     * A string representing how many of these are remaining.
     * @returns {string}
     */
    get remainingString() {
      return this.quantity.max === Infinity
        ? _loc("TERIOCK.SYSTEMS.Consumable.EMBED.remaining", { value: this.quantity.value })
        : _loc("TERIOCK.SYSTEMS.Consumable.EMBED.remainingMax", { max: this.quantity.max, value: this.quantity.value });
    }

    /** @inheritDoc */
    _getTipSuppressions() {
      return Object.assign({ consumed: this._isSuppressedConsumed.bind(this) }, super._getTipSuppressions());
    }

    /**
     * If this is suppressed due to being consumed.
     * @returns {boolean}
     */
    _isSuppressedConsumed() {
      return this.consumption.enabled && this.quantity.value === 0;
    }

    /**
     * Adds one unit to the consumable item.
     * Increments the quantity by 1, respecting maximum quantity limits.
     * @returns {Promise<void>}
     */
    async gainOne() {
      if (this.consumption.enabled) {
        await this.parent.update({ "system.quantity.value": barClamp(this.quantity, 1) });
      }
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), {
        consumption: Number(this.consumption.enabled),
        "consumption.amount": this.consumption.amount,
        quantity: this.quantity.value,
        "quantity.max": safeInf(this.quantity.max),
      });
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();
      if (this.consumption.enabled) {
        this.quantity.max = this.quantity.maxFormula
          ? Math.max(0, Math.floor(BaseRoll.minValue(this.quantity.maxFormula, this.getRollData())))
          : Infinity;
        this.quantity.value = Math.clamp(this.quantity.value, this.quantity.min, this.quantity.max);
      } else {
        this.quantity.max = 1;
        this.quantity.value = 1;
      }
    }

    /**
     * Consumes one unit of the consumable item.
     * Decrements the quantity by 1, ensuring it doesn't go below 0.
     * @returns {Promise<void>}
     */
    async useOne() {
      if (this.consumption.enabled && this.consumption.amount) {
        await this.parent.update({ "system.quantity.value": Math.max(0, this.quantity.value - 1) });
      }
    }
  }

  return ConsumableSystem;
}
