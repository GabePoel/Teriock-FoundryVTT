import { EquipmentPreviewModel } from "../../../data/models/preview-models/_module.mjs";
import { BaseActorSheet } from "./abstract/_module.mjs";

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

/**
 * Inventory sheet.
 * @property {TeriockActor<"inventory">} actor
 * @property {TeriockActor<"inventory">} document
 */
export default class InventorySheet extends BaseActorSheet {
  /**
   * @this {InventorySheet}
   * @returns {Promise<Teriock.Previews.PreviewGroup[]>}
   */
  static async #previewGroupEquipment() {
    return [{
      docs: this.document.previewed.getTypeSync("equipment").filter(e => !e?.sup || e.sup.type !== "equipment"),
      empty: _loc("TERIOCK.DOCUMENTS.Item.equipment.plural").toLocaleLowerCase(game.i18n.lang),
    }];
  }

  /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
  static DEFAULT_OPTIONS = { classes: ["inventory-sheet"], position: { height: 600, width: 525 } };

  /** @type {Record<string, HandlebarsTemplatePart & Teriock.Sheet._TemplatePart>} */
  static PARTS = {
    header: { template: "teriock/sheets/shared/header" },
    inventory: { template: "teriock/sheets/actors/parts/inventory", teriock: { previews: ["inventory"] } },
    description: { template: "teriock/sheets/actors/parts/description" },
  };

  /** @type {Record<string, Teriock.Previews.PreviewConfig>} */
  static PREVIEWS = {
    inventory: {
      addButton: {},
      data: { display: { size: "small" } },
      groups: this.#previewGroupEquipment,
      model: EquipmentPreviewModel,
      types: ["equipment"],
    },
  };
}
