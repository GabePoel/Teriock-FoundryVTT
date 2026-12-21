import { BaseDataModel } from "../../abstract/_module.mjs";

const { fields } = foundry.data;

export default class DefenseModel extends BaseDataModel {
  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      bonus: new fields.NumberField({ initial: 0, persisted: false }),
      raw: new fields.NumberField({ initial: 0, nullable: false, placeholder: _loc("TERIOCK.COMMON.None") }),
    });
  }

  /**
   * Total defense model value.
   * @returns {number}
   */
  get value() {
    return this.raw + this.bonus;
  }
}
