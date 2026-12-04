import EffectDurationUnitModel from "./effect-duration-unit-model.mjs";

export default class ExecutedDurationUnitModel extends EffectDurationUnitModel {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.MODELS.Duration"];

  /**
   * @inheritDoc
   * @returns {Teriock.Units.UnitEntry[]}
   */
  static get zeroChoiceEntries() {
    return [{ id: "instant", label: "TERIOCK.MODELS.Duration.UNITS.instant" }];
  }

  /** @inheritDoc */
  prepareUpdaterContext() {
    return { ...super.prepareUpdaterContext(), abbreviation: "", data: this.label, source: this.clone().label };
  }
}
