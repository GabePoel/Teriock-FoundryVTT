import { mergeMetadata } from "../../../../utils/_module.mjs";
import LengthUnitModel from "../normal-unit-models/length-unit-model.mjs";

export default class UnlimitedLengthUnitModel extends LengthUnitModel {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { unitOptions: { initial: "ft" }, unlimited: true });
}
