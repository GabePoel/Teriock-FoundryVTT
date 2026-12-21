import EffectDurationUnitModel from "./effect-duration-unit-model.mjs";

export default class ExecutedDurationUnitModel extends EffectDurationUnitModel {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.DURATION"];

  /**
   * @inheritDoc
   * @returns {Teriock.Units.UnitEntry[]}
   */
  static get zeroChoiceEntries() {
    return [{ id: "instant", label: "TERIOCK.DURATION.UNITS.instant" }];
  }

  /** @inheritDoc */
  prepareUpdaterContext() {
    return { ...super.prepareUpdaterContext(), abbreviation: "", data: this.label, source: this.clone().label };
  }
}
