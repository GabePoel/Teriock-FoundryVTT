import { metaphysicsSchema } from "../../../fields/tools/builders.mjs";
import BasePreviewModel from "../base-preview-model/base-preview-model.mjs";

/**
 * @inheritDoc
 * @see {MetaphysicsSystemMixin}
 */
export default class MetaphysicsPreviewModel extends BasePreviewModel {
  /** @inheritDoc */
  static defineFilters() {
    return Object.assign(super.defineFilters(), metaphysicsSchema());
  }

  /** @inheritDoc */
  get _formPathsSelect() {
    return [
      ...super._formPathsSelect,
      "filters.domains",
      "filters.effectTypes",
      "filters.elements",
      "filters.powerSources",
    ];
  }

  /** @inheritDoc */
  *filterDocuments(documents) {
    for (const document of super.filterDocuments(documents)) {
      if (
        ["domains", "effectTypes", "elements", "powerSources"].every(k =>
          this._checkValueFilter(this.filters[k], document?.system?.[k])
        )
      ) { yield document; }
    }
  }
}
