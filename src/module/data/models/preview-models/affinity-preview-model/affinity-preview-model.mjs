import { pathSorterFactory } from "../../../../utils/_module.mjs";
import { TernaryField } from "../../../fields/_module.mjs";
import { choiceSetField } from "../../../fields/tools/builders.mjs";
import BasePreviewModel from "../base-preview-model/base-preview-model.mjs";

/**
 * Previews for {@link Affinity}. This has different filters than the normal document ones.
 * @inheritDoc
 */
export default class AffinityPreviewModel extends BasePreviewModel {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.AFFINITIES.Preview"];

  /** @inheritDoc */
  static get sorters() {
    return {
      category: {
        label: "TERIOCK.AFFINITIES.Preview.FIELDS.filters.category.label",
        sorter: pathSorterFactory("categoryLabel"),
      },
      name: { label: "DOCUMENT.FIELDS.name.label", sorter: pathSorterFactory("name") },
      type: { label: "TERIOCK.AFFINITIES.Preview.FIELDS.filters.type.label", sorter: pathSorterFactory("typeLabel") },
    };
  }

  /**
   * Build a group for each kind of affinity.
   * @param {Affinity[]} affinities
   * @returns {Teriock.Previews.PreviewGroup[]}
   */
  static buildGroups(affinities) {
    return Object.values(TERIOCK.CONFIG.affinity.groups).map(({ label, types }) => ({
      docs: affinities.filter(a => types.includes(a.type)),
      empty: _loc(label).toLocaleLowerCase(game.i18n.lang),
      optional: true,
    }));
  }

  /** @inheritDoc */
  static defineFilters() {
    return {
      category: choiceSetField(TERIOCK.CONFIG.category, {
        label: "TERIOCK.AFFINITIES.Preview.FIELDS.filters.category.label",
      }),
      kind: choiceSetField(TERIOCK.CONFIG.kind, { label: "TERIOCK.SYSTEMS.Child.FIELDS.kind.label" }),
      protection: new TernaryField({ label: "TERIOCK.AFFINITIES.Preview.FIELDS.filters.protection.label" }),
      type: choiceSetField(TERIOCK.CONFIG.affinity.types, {
        label: "TERIOCK.AFFINITIES.Preview.FIELDS.filters.type.label",
      }),
      weakness: new TernaryField({ label: "TERIOCK.AFFINITIES.Preview.FIELDS.filters.weakness.label" }),
    };
  }

  /** @inheritDoc */
  get _formPathsSelect() {
    return ["filters.type", "filters.category", "filters.kind"];
  }

  /** @inheritDoc */
  get _formPathsTernary() {
    return ["filters.protection", "filters.weakness"];
  }

  /**
   * @inheritDoc
   * @param {Affinity[]} affinities
   * @returns {Generator<Affinity, void, void>}
   */
  *filterDocuments(affinities) {
    for (const affinity of affinities) {
      if (
        this._checkValueFilter(this.filters.category, affinity.category)
        && this._checkValueFilter(this.filters.type, affinity.type)
        && this._checkValueFilter(this.filters.kind, affinity.kind)
        && this._checkTernaryFilter(this.filters.protection, affinity.protection)
        && this._checkTernaryFilter(this.filters.weakness, affinity.weakness)
      ) {
        yield affinity;
      }
    }
  }
}
