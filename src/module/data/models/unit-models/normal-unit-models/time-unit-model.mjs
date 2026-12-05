import { mergeMetadata } from "../../../../utils/_module.mjs";
import BaseUnitModel from "../base-unit-model/base-unit-model.mjs";

export default class TimeUnitModel extends BaseUnitModel {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { icon: TERIOCK.DISPLAY.icons.manifest.ui.time, unitConfig: "time" });

  /** @inheritDoc */
  get conversion() {
    if (!this.schema?.earth || this.unitType !== "finite") { return super.conversion; }
    return TERIOCK.CONFIG.time[this.unit].convert(true);
  }
}
