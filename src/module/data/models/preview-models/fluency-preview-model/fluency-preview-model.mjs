import { choiceSetField, tradecraftsField } from "../../../fields/tools/builders.mjs";
import BasePreviewModel from "../base-preview-model/base-preview-model.mjs";

/**
 * @inheritDoc
 * @see {FluencySystem}
 */
export default class FluencyPreviewModel extends BasePreviewModel {
  /** @inheritDoc */
  static defineFilters() {
    return Object.assign(super.defineFilters(), {
      field: choiceSetField(TERIOCK.CONFIG.tradecraft.fields, { label: "TERIOCK.TRADECRAFT.Field" }),
      tradecraft: tradecraftsField({ label: "TERIOCK.TRADECRAFT.Tradecraft" }),
    });
  }

  /** @inheritDoc */
  get _formPathsSelect() {
    return [...super._formPathsSelect, "filters.field", "filters.tradecraft"];
  }

  /**
   * @inheritDoc
   * @param {TeriockActiveEffect<"fluency">[]} documents
   * @returns {Generator<TeriockActiveEffect<"fluency">, void, void>}
   */
  *filterDocuments(documents) {
    for (const document of super.filterDocuments(documents)) {
      if (
        this._checkValueFilter(this.filters.field, document?.system?.field)
        && this._checkValueFilter(this.filters.tradecraft, document?.system?.tradecraft)
      ) { yield document; }
    }
  }
}
