import { EquipmentPreviewModel } from "../../../data/models/preview-models/_module.mjs";
import { makeIconClass } from "../../../utils/_module.mjs";
import { BaseActorSheet } from "./abstract/_module.mjs";

/**
 * @import { ApplicationConfiguration, ApplicationTabsConfiguration } from "@client/applications/_types.mjs";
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
  static DEFAULT_OPTIONS = {
    classes: ["inventory-sheet"],
    position: { height: 600, width: 525 },
    teriock: { tabHeaders: false },
  };

  /** @type {Record<string, HandlebarsTemplatePart & Teriock.Sheet._TemplatePart>} */
  static PARTS = {
    header: { template: "teriock/sheets/shared/top", templates: ["templates/generic/tab-navigation.hbs"] },
    inventory: {
      scrollable: [""],
      template: "teriock/sheets/actors/tabs/inventory-tab",
      teriock: { previews: ["inventory"] },
    },
    details: { scrollable: [""], template: "teriock/sheets/actors/tabs/inventory-details-tab" },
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

  /** @type {Record<string, Partial<ApplicationTabsConfiguration>>} */
  static TABS = {
    primary: {
      initial: "inventory",
      labelPrefix: "TERIOCK.SHEETS.Actor.TABS",
      tabs: [{ icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.document.inventory, "solid"), id: "inventory" }, {
        icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.details, "solid"),
        id: "details",
      }],
    },
  };
}
