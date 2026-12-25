import { FormulaField } from "../../../fields/_module.mjs";
import { PiercingModel } from "../../../models/_module.mjs";

const { fields } = foundry.data;

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AttackSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.AttackSystemData}
   */
  class AttackSystem extends /** @type {InitializedDataModel<T, Teriock.Models.AttackSystemData>} */ (Base) {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.ATTACK"];

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        attackPenalty: new FormulaField({
          blank: false,
          deterministic: false,
          info: "core:multiple-attacks",
          initial: "-3",
          placeholder: "-3",
        }),
        hitBonus: new FormulaField({ deterministic: false, placeholder: _loc("COMMON.None") }),
        piercing: new fields.EmbeddedDataField(PiercingModel),
        warded: new fields.BooleanField({ info: "keyword:warded" }),
      });
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [...super._displayInputs, ...this._displayInputsAttack];
    }

    /**
     * Attack display inputs.
     * @returns {Teriock.Display.DisplayField[]}
     */
    get _displayInputsAttack() {
      const piercing =
        TERIOCK.CONFIG.piercing.levels[Math.max(this._source.piercing.raw, TERIOCK.CONST.PIERCING_LEVELS.AV0)];
      return [{ path: "system.hitBonus" }, { path: "system.attackPenalty" }, {
        info: piercing.identifier,
        path: "system.piercing.raw",
      }, { path: "system.warded" }].map(f => ({ fieldset: "attack", group: "combat", ...f }));
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), {
        ap: this.attackPenalty || 0,
        av0: Number(this.piercing.av0),
        hit: this.hitBonus || 0,
        ub: Number(this.piercing.ub),
        warded: Number(this.warded),
      });
    }
  }

  return AttackSystem;
}
