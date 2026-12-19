import { pathSorterFactory } from "../../../../utils/_module.mjs";
import { TernaryField } from "../../../fields/_module.mjs";
import { choiceSetField, classesField } from "../../../fields/tools/builders.mjs";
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
      archetype: {
        label: "TERIOCK.SYSTEMS.Rank.FIELDS.archetype.label",
        sorter: pathSorterFactory("system.archetype"),
      },
      class: { label: "TERIOCK.SYSTEMS.Rank.FIELDS.class.label", sorter: pathSorterFactory("system.class") },
      default: {
        label: "COMMON.Default",
        sorter: pathSorterFactory(...teriock.data.systems.items.RankSystem.metadata.sortPaths),
      },
      number: { label: "TERIOCK.SYSTEMS.Rank.FIELDS.number.label", sorter: pathSorterFactory("system.number") },
    });
  }

  /** @inheritDoc */
  static defineFilters() {
    return Object.assign(super.defineFilters(), {
      archetype: choiceSetField(TERIOCK.CONFIG.class.archetypes, {
        label: "TERIOCK.SYSTEMS.Rank.FIELDS.archetype.label",
      }),
      class: classesField({ label: "TERIOCK.SYSTEMS.Rank.FIELDS.class.label" }),
      innate: new TernaryField({ label: "TERIOCK.SYSTEMS.Rank.FIELDS.innate.label" }),
    });
  }

  /** @inheritDoc */
  get _formPathsSelect() {
    return [...super._formPathsSelect, "filters.archetype", "filters.class"];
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
          && (!f.class.size || !f.class.isDisjointFrom(document.system.classSlugs));
      } else {
        matches = this._checkValueFilter(f.archetype, system?.archetype)
          && this._checkValueFilter(f.class, system?.class);
      }
      // Archetypes are innate when any of their corresponding ranks are.
      matches &&= this._checkTernaryFilter(f.innate, system?.innate ?? system?.ranks?.some(r => r.system.innate));
      if (matches) { yield document; }
    }
  }
}
