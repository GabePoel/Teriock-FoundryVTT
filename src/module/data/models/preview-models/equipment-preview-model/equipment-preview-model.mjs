import { pathSorterFactory } from "../../../../utils/_module.mjs";
import { TernaryField } from "../../../fields/_module.mjs";
import { choiceSetField, suggestionSlugSetField } from "../../../fields/tools/builders.mjs";
import BasePreviewModel from "../base-preview-model/base-preview-model.mjs";

/**
 * @inheritDoc
 * @see {EquipmentSystem}
 */
export default class EquipmentPreviewModel extends BasePreviewModel {
  /** @inheritDoc */
  static get sorters() {
    return Object.assign(super.sorters, {
      av: { label: "TERIOCK.ARMAMENT.FIELDS.av.raw.label", sorter: pathSorterFactory("system.av.value") },
      bv: { label: "TERIOCK.ARMAMENT.FIELDS.bv.raw.label", sorter: pathSorterFactory("system.bv.value") },
      damage: { label: "TERIOCK.ARMAMENT.FIELDS.damage.label", sorter: pathSorterFactory("system.damage.base") },
      equipmentType: {
        label: "TERIOCK.EQUIPMENT.FIELDS.equipmentType.label",
        sorter: pathSorterFactory("system.equipmentType"),
      },
      minStr: { label: "TERIOCK.EQUIPMENT.FIELDS.minStr.label", sorter: pathSorterFactory("system.minStr") },
      tier: { label: "TERIOCK.ATTUNABLE.FIELDS.tier.raw.label", sorter: pathSorterFactory("system.tier.value") },
      weight: { label: "TERIOCK.EQUIPMENT.FIELDS.weight.label", sorter: pathSorterFactory("system.weight.total") },
    });
  }

  /** @inheritDoc */
  static defineFilters() {
    return Object.assign(super.defineFilters(), {
      attuned: new TernaryField({ label: "TERIOCK.ATTUNEMENT.Attuned" }),
      classifications: suggestionSlugSetField("classification", {
        label: "TERIOCK.ARMAMENT.FIELDS.classifications.label",
      }),
      consumable: new TernaryField({ label: "TERIOCK.CONSUMABLE.FIELDS.consumption.enabled.label" }),
      equipped: new TernaryField({ label: "TERIOCK.EQUIPMENT.FIELDS.equipped.label" }),
      identified: new TernaryField({ label: "TERIOCK.EQUIPMENT.FIELDS.identification.identified.label" }),
      properties: choiceSetField(() => game.teriock.identifiers.getNames("property", { permission: "LIMITED" }), {
        label: "TERIOCK.COMPENDIUM.PACKS.properties.label",
      }),
      style: choiceSetField(() => game.teriock.identifiers.getNames("style", { permission: "LIMITED" }), {
        label: "TERIOCK.ARMAMENT.FIELDS.style.label",
      }),
    });
  }

  /** @inheritDoc */
  get _formPathsSelect() {
    return [...super._formPathsSelect, "filters.classifications", "filters.properties", "filters.style"];
  }

  /** @inheritDoc */
  get _formPathsTernary() {
    return [
      ...super._formPathsTernary,
      "filters.equipped",
      "filters.attuned",
      "filters.identified",
      "filters.consumable",
    ];
  }

  /**
   * @inheritDoc
   * @param {TeriockItem<"equipment">[]} documents
   * @returns {Generator<TeriockItem<"equipment">, void, void>}
   */
  *filterDocuments(documents) {
    const f = this.filters;
    for (const document of super.filterDocuments(documents)) {
      const system = document.system;
      if (
        f.properties.values().every(p => document.previewed.identifiers.has(`property:${p}`))
        && this._checkTernaryFilter(f.equipped, system?.equipped)
        && this._checkTernaryFilter(f.attuned, system?.isAttuned)
        && this._checkTernaryFilter(f.identified, system?.identification?.identified)
        && this._checkTernaryFilter(f.consumable, system?.consumption?.enabled)
        && this._checkValueFilter(f.classifications, system?.classifications)
        && this._checkValueFilter(f.style, system?.style)
      ) { yield document; }
    }
  }
}
