import { TernaryField } from "../../../fields/_module.mjs";
import { nullStringField } from "../../../fields/tools/builders.mjs";
import MetaphysicsPreviewModel from "../metaphysics-preview-model/metaphysics-preview-model.mjs";

/**
 * @inheritDoc
 * @see {PropertySystem}
 */
export default class PropertyPreviewModel extends MetaphysicsPreviewModel {
  /** @inheritDoc */
  static defineFilters() {
    return Object.assign(super.defineFilters(), {
      consumable: new TernaryField({ label: "TERIOCK.SYSTEMS.Consumable.FIELDS.consumption.enabled.label" }),
      ignoredSuppression: nullStringField({
        choices: TERIOCK.CONFIG.tip.suppression,
        label: "TERIOCK.SYSTEMS.Child.FIELDS.ignoredSuppressions.label",
      }),
    });
  }

  /** @inheritDoc */
  get _formPathsSelect() {
    return [...super._formPathsSelect, "filters.ignoredSuppression"];
  }

  /** @inheritDoc */
  get _formPathsTernary() {
    return [...super._formPathsTernary, "filters.consumable"];
  }

  /**
   * @inheritDoc
   * @param {TeriockActiveEffect<"property">[]} documents
   * @returns {Generator<TeriockActiveEffect<"property">, void, void>}
   */
  *filterDocuments(documents) {
    const f = this.filters;
    for (const document of super.filterDocuments(documents)) {
      const s = document?.system;
      if (
        this._checkValueFilter(f.ignoredSuppression, s?.ignoredSuppressions)
        && this._checkTernaryFilter(f.consumable, s?.consumption?.enabled)
      ) { yield document; }
    }
  }
}
