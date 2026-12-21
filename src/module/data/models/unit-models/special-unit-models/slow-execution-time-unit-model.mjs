import { mergeMetadata } from "../../../../utils/_module.mjs";
import TimeUnitModel from "../normal-unit-models/time-unit-model.mjs";

export default class SlowExecutionTimeUnitModel extends TimeUnitModel {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.DURATION", "TERIOCK.EXECUTION_TIME"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    formula: true,
    groupLabels: { infinite: "TERIOCK.EXECUTION_TIME.Rests" },
    icon: TERIOCK.DISPLAY.icons.manifest.ability.execution,
  });

  /** @inheritDoc */
  static get infiniteChoiceEntries() {
    return [{ id: "shortRest", label: "TERIOCK.ABILITY.EXECUTION_TIME.shortRest" }, {
      id: "longRest",
      label: "TERIOCK.ABILITY.EXECUTION_TIME.longRest",
    }];
  }
}
