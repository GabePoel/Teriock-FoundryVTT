import { choiceSetField, metaphysicsSchema } from "../../../fields/tools/builders.mjs";
import BasePreviewModel from "../base-preview-model/base-preview-model.mjs";

/**
 * @inheritDoc
 * @see {MetaphysicsSystemMixin}
 */
export default class MetaphysicsPreviewModel extends BasePreviewModel {
  /** @inheritDoc */
  static defineFilters() {
    return Object.assign(super.defineFilters(), metaphysicsSchema(), {
      kind: choiceSetField(TERIOCK.CONFIG.effect.kind, { label: "TERIOCK.SYSTEMS.Child.FIELDS.kind.label" }),
    });
  }

  /** @inheritDoc */
  get _formPathsSelect() {
    return [
      ...super._formPathsSelect,
      "filters.domains",
      "filters.effectTypes",
      "filters.elements",
      "filters.kind",
      "filters.powerSources",
    ];
  }

  /** @inheritDoc */
  *filterDocuments(documents) {
    for (const document of super.filterDocuments(documents)) {
      if (
        ["domains", "effectTypes", "elements", "kind", "powerSources"].every(k =>
          this._checkValueFilter(this.filters[k], document?.system?.[k])
        )
      ) { yield document; }
    }
  }
}
