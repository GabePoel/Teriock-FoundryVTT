import { BaseRoll } from "../../../../../../dice/rolls/_module.mjs";
import { UnitField } from "../../../../../fields/_module.mjs";
import { AbilityDurationUnitModel } from "../../../../../models/unit-models/_module.mjs";

/**
 * Ability duration part.
 *
 * Relevant wiki pages:
 * - [Duration](https://wiki.teriock.com/index.php/Core:Duration)
 *
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AbilityDurationPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.AbilityDurationPartData}
   * @property {TeriockActiveEffect<"ability">} parent
   */
  class AbilityDurationPart
    extends /** @type {InitializedDataModel<T, Teriock.Models.AbilityDurationPartData>} */ (Base)
  {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        duration: new UnitField(AbilityDurationUnitModel, { info: "core:duration" }),
      });
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [...super._displayInputs, { fieldset: "duration", group: "execution", path: "system.duration" }];
    }

    /** @inheritDoc */
    async getEffectData(execution, toggle) {
      const seconds = await BaseRoll.getValue(this.duration.formula, execution.getRollData());
      return foundry.utils.mergeObject(await super.getEffectData(execution, toggle), {
        duration: { expiry: null, seconds: seconds >= TERIOCK.CONST.INF / 10 ? undefined : seconds },
      });
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();

      // Clean passive durations
      if (this.maneuver === "passive") { this.duration.unit = "passive"; }
    }

    /** @inheritDoc */
    prepareSpecialData() {
      super.prepareSpecialData();

      // Gifted and inept modifications
      if (!(this.costs.tweaks.gifted || this.costs.tweaks.inept) || this.maneuver !== "passive") { return; }
      this.parent.override({
        system: { duration: { raw: "1", unit: "minute" }, executionTime: { base: "a1" }, maneuver: "active" },
      });
    }
  }

  return AbilityDurationPart;
}
