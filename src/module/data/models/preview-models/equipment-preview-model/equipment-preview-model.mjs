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
      av: { label: "TERIOCK.SYSTEMS.Armament.FIELDS.av.raw.label", sorter: pathSorterFactory("system.av.value") },
      bv: { label: "TERIOCK.SYSTEMS.Armament.FIELDS.bv.raw.label", sorter: pathSorterFactory("system.bv.value") },
      damage: {
        label: "TERIOCK.SYSTEMS.Armament.FIELDS.damage.label",
        sorter: pathSorterFactory("system.damage.base"),
      },
      equipmentType: {
        label: "TERIOCK.SYSTEMS.Equipment.FIELDS.equipmentType.label",
        sorter: pathSorterFactory("system.equipmentType"),
      },
      minStr: { label: "TERIOCK.SYSTEMS.Equipment.FIELDS.minStr.label", sorter: pathSorterFactory("system.minStr") },
      tier: {
        label: "TERIOCK.SYSTEMS.Attunable.FIELDS.tier.raw.label",
        sorter: pathSorterFactory("system.tier.value"),
      },
      weight: {
        label: "TERIOCK.SYSTEMS.Equipment.FIELDS.weight.label",
        sorter: pathSorterFactory("system.weight.total"),
      },
    });
  }

  /** @inheritDoc */
  static defineFilters() {
    return Object.assign(super.defineFilters(), {
      attuned: new TernaryField({ label: "TERIOCK.SYSTEMS.Attunement.USAGE.attuned" }),
      classifications: suggestionSlugSetField(TERIOCK.CONFIG.equipment.classifications, {
        label: "TERIOCK.SYSTEMS.Armament.FIELDS.classifications.label",
      }),
      consumable: new TernaryField({ label: "TERIOCK.SYSTEMS.Consumable.FIELDS.consumption.enabled.label" }),
      equipped: new TernaryField({ label: "TERIOCK.SYSTEMS.Equipment.FIELDS.equipped.label" }),
      identified: new TernaryField({ label: "TERIOCK.SYSTEMS.Equipment.FIELDS.identification.identified.label" }),
      kind: choiceSetField(TERIOCK.CONFIG.equipment.kind, { label: "TERIOCK.SYSTEMS.Child.FIELDS.kind.label" }),
      properties: choiceSetField(() => game.teriock.identifiers.getNames("property", { permission: "LIMITED" }), {
        label: "TERIOCK.PACKS.properties.label",
      }),
      style: choiceSetField(() => game.teriock.identifiers.getNames("style", { permission: "LIMITED" }), {
        label: "TERIOCK.SYSTEMS.Armament.FIELDS.style.label",
      }),
    });
  }

  /** @inheritDoc */
  get _formPathsSelect() {
    return [
      ...super._formPathsSelect,
      "filters.classifications",
      "filters.properties",
      "filters.style",
      "filters.kind",
    ];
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
        && this._checkValueFilter(f.kind, system?.kind)
        && this._checkValueFilter(f.classifications, system?.classifications)
        && this._checkValueFilter(f.style, system?.style)
      ) { yield document; }
    }
  }
}
