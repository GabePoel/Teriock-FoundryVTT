import { mergeMetadata } from "../../../../utils/_module.mjs";
import WeightUnitModel from "../normal-unit-models/weight-unit-model.mjs";

/**
 * A weight model with special handling for going infinite.
 */
export default class StorageMaxWeightUnitModel extends WeightUnitModel {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.equipment.maxWeight,
    unitOptions: { initial: "unlimited" },
    unlimited: true,
  });
}
