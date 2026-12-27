import { pathSorterFactory } from "../../../../utils/_module.mjs";
import { TernaryField } from "../../../fields/_module.mjs";
import { choiceSetField } from "../../../fields/tools/builders.mjs";
import BasePreviewModel from "../base-preview-model/base-preview-model.mjs";

/**
 * Preview model for ranks that also works for archetypes.
 * @inheritDoc
 * @see {ArchetypeSystem}
 * @see {RankSystem}
 */
export default class RankPreviewModel extends BasePreviewModel {
  /** @inheritDoc */
  static get defaultSortOption() {
    return "default";
  }

  /** @inheritDoc */
  static get sorters() {
    return Object.assign(super.sorters, {
      archetype: { label: "TERIOCK.RANK.FIELDS.archetype.label", sorter: pathSorterFactory("system.archetype") },
      class: { label: "TERIOCK.RANK.FIELDS.class.label", sorter: pathSorterFactory("system.class") },
      default: {
        label: "COMMON.Default",
        sorter: pathSorterFactory(...teriock.data.systems.items.RankSystem.metadata.sortPaths),
      },
      number: { label: "TERIOCK.RANK.FIELDS.number.label", sorter: pathSorterFactory("system.number") },
      specialization: {
        label: "TERIOCK.RANK.FIELDS.specialization.label",
        sorter: pathSorterFactory("system.specialization"),
      },
    });
  }

  /** @inheritDoc */
  static defineFilters() {
    const typeFilter = type =>
      choiceSetField(() => game.teriock.identifiers.getNames(type, { permission: "LIMITED" }), {
        label: `TERIOCK.RANK.FIELDS.${type}.label`,
      });
    return Object.assign(super.defineFilters(), {
      archetype: typeFilter("archetype"),
      class: typeFilter("class"),
      innate: new TernaryField({ label: "TERIOCK.RANK.FIELDS.innate.label" }),
      specialization: typeFilter("specialization"),
    });
  }

  /** @inheritDoc */
  get _formPathsSelect() {
    return [...super._formPathsSelect, "filters.archetype", "filters.class", "filters.specialization"];
  }

  /** @inheritDoc */
  get _formPathsTernary() {
    return [...super._formPathsTernary, "filters.innate"];
  }

  /**
   * @inheritDoc
   * @param {TeriockItem<"rank"|"archetype">[]} documents
   * @returns {Generator<TeriockItem<"rank"|"archetype">, void, void>}
   */
  *filterDocuments(documents) {
    const f = this.filters;
    for (const document of super.filterDocuments(documents)) {
      const system = document?.system;
      let matches;
      if (document?.type === "archetype") {
        matches = this._checkValueFilter(f.archetype, document?.system?.slug)
          && (!f.class.size || !f.class.isDisjointFrom(document.system.classSlugs))
          && (!f.specialization.size || system.ranks.some(r => f.specialization.has(r.system.specialization)));
      } else {
        matches = this._checkValueFilter(f.archetype, system?.archetype)
          && this._checkValueFilter(f.class, system?.class)
          && this._checkValueFilter(f.specialization, system?.specialization);
      }
      // Archetypes are innate when any of their corresponding ranks are.
      matches &&= this._checkTernaryFilter(f.innate, system?.innate ?? system?.ranks?.some(r => r.system.innate));
      if (matches) { yield document; }
    }
  }
}
