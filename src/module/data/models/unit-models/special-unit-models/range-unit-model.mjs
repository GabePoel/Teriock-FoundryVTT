import { mergeMetadata } from "../../../../utils/_module.mjs";
import LengthUnitModel from "../normal-unit-models/length-unit-model.mjs";

export default class RangeUnitModel extends LengthUnitModel {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    formula: true,
    rawOptions: { placeholder: "COMMON.None" },
    unlimited: true,
  });

  /**
   * @inheritDoc
   * @returns {Teriock.Units.UnitEntry[]}
   */
  static get zeroChoiceEntries() {
    return [{ id: "melee", label: "TERIOCK.RANGE.Melee" }, { id: "self", label: "TERIOCK.RANGE.Self" }];
  }
}
