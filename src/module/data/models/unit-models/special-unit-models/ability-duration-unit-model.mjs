import { mergeMetadata } from "../../../../utils/_module.mjs";
import ExecutedDurationUnitModel from "./executed-duration-unit-model.mjs";

export default class AbilityDurationUnitModel extends ExecutedDurationUnitModel {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { icon: TERIOCK.DISPLAY.icons.manifest.ability.duration });

  /**
   * @inheritDoc
   * @returns {Teriock.Units.UnitEntry[]}
   */
  static get infiniteChoiceEntries() {
    return [...super.infiniteChoiceEntries, { id: "passive", label: "TERIOCK.DURATION.UNITS.passive" }];
  }

  /** @inheritDoc */
  get label() {
    if (this.unit === "passive") { return _loc("TERIOCK.DURATION.UNITS.alwaysActive"); }
    return super.label;
  }
}
