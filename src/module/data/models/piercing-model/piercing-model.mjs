import { BaseDataModel } from "../../abstract/_module.mjs";

const { fields } = foundry.data;

/**
 * Model for a common implementation of piercing settings.
 * @implements {Teriock.Functionality.ScalingModel}
 */
export default class PiercingModel extends BaseDataModel {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.PIERCING"];

  /** @inheritDoc */
  static defineSchema() {
    return {
      raw: new fields.NumberField({
        choices: TERIOCK.CONFIG.piercing.levels,
        initial: TERIOCK.CONST.PIERCING_LEVELS.NONE,
        max: TERIOCK.CONST.PIERCING_LEVELS.UB,
        min: TERIOCK.CONST.PIERCING_LEVELS.NONE,
        nullable: false,
        required: false,
      }),
    };
  }

  /**
   * Whether this is AV0.
   * @returns {boolean}
   */
  get av0() {
    return this.raw >= TERIOCK.CONST.PIERCING_LEVELS.AV0;
  }

  /** @inheritDoc */
  get icon() {
    return TERIOCK.CONFIG.piercing.levels[this.value].icon;
  }

  /** @inheritDoc */
  get label() {
    return this.value >= TERIOCK.CONST.PIERCING_LEVELS.AV0 ? TERIOCK.CONFIG.piercing.levels[this.value].label : "";
  }

  /**
   * Whether this is UB.
   * @returns {boolean}
   */
  get ub() {
    return this.raw >= TERIOCK.CONST.PIERCING_LEVELS.UB;
  }

  /**
   * A piercing value.
   * @returns {Teriock.System.PiercingLevel}
   */
  get value() {
    if (this.ub) { return TERIOCK.CONST.PIERCING_LEVELS.UB; }
    if (this.av0) { return TERIOCK.CONST.PIERCING_LEVELS.AV0; }
    return TERIOCK.CONST.PIERCING_LEVELS.NONE;
  }
}
