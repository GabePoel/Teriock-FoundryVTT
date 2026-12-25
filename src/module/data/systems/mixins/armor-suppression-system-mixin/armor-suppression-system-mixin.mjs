import { asInf, safeInf } from "../../../../utils/_module.mjs";

const { fields } = foundry.data;

/**
 * Mixin that enables suppression due to maximum armor value.
 *
 * Relevant wiki pages:
 * - [Armor Value](https://wiki.teriock.com/index.php/Core:Armor_Value)
 *
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function ArmorSuppressionSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.ArmorSuppressionSystemData}
   */
  class ArmorSuppressionSystem
    extends /** @type {InitializedDataModel<T, Teriock.Models.ArmorSuppressionSystemData>} */ (Base)
  {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        maxAv: new fields.ExtendedNumberField({ info: "core:armor-class", integer: true, min: 0, required: true }),
      });
    }

    /**
     * Documents whose competence was weakened by armor during this preparation.
     * @type {(TeriockActiveEffect|TeriockItem)[]}
     */
    #weakened = [];

    /** @inheritDoc */
    get _displayInputs() {
      return [...super._displayInputs, { fieldset: "restrictions", group: "stats", path: "system.maxAv" }];
    }

    /**
     * Maximum armor value chip.
     * @returns {Teriock.Display.DisplayChip}
     */
    get _maxAvChip() {
      return {
        icon: TERIOCK.DISPLAY.icons.manifest.armament.av,
        label: this.maxAv === 0 ? "TERIOCK.POWER.NoArmor" : _loc("TERIOCK.POWER.MaxAV", { value: asInf(this.maxAv) }),
        tooltip: "TERIOCK.ITEM.FIELDS.maxAv.label",
      };
    }

    /** @inheritDoc */
    get chips() {
      return [...super.chips, this._maxAvChip];
    }

    /**
     * Whether this is above its maximum AV.
     * @returns {boolean}
     */
    get isAboveMaxAv() {
      return (this.actor?.system.defense.av.base ?? 0) > this.maxAv;
    }

    /** @inheritDoc */
    _getTipSuppressions() {
      return Object.assign(super._getTipSuppressions(), { armor: this._isSuppressedArmor.bind(this) });
    }

    /**
     * If this is suppressed due to worn armor exceeding maximum AV.
     * @returns {boolean}
     */
    _isSuppressedArmor() {
      return game.settings.get("teriock", "armorSuppressesRanks") && this.isAboveMaxAv;
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), { "av.max": safeInf(this.maxAv) });
    }

    /** @inheritDoc */
    prepareBaseData() {
      super.prepareBaseData();
      this.#weakened = [];
      if (game.settings.get("teriock", "armorWeakensRanks") && this.isAboveMaxAv) {
        for (const d of [this.parent, ...this.parent.effects]) {
          if (d.system.fixedPaths?.has("system.competence.raw")) { continue; }
          foundry.utils.setProperty(d, "system.competence.raw", TERIOCK.CONST.COMPETENCE_LEVELS.NONE);
          this.#weakened.push(d);
        }
      }
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();
      for (const d of this.#weakened) {
        foundry.utils.setProperty(d.overrides, "system.competence.raw", TERIOCK.CONST.COMPETENCE_LEVELS.NONE);
      }
    }
  }

  return ArmorSuppressionSystem;
}
