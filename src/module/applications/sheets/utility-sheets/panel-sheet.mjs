import { makeIconClass, mixClasses } from "../../../utils/_module.mjs";
import { DragDropApplicationMixin, TeriockDocumentSheet } from "../../api/_module.mjs";

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

/**
 * A simple sheet for displaying a document as a simple panel.
 * @extends {TeriockDocumentSheet}
 * @mixes DragDropApplication
 * @remarks This sheet is useful but maybe not needed for the main system functionality. It might be worth
 * spinning off as its own little module instead of including in the main codebase?
 */
export default class PanelSheet extends mixClasses(TeriockDocumentSheet, DragDropApplicationMixin) {
  /**
   * Open this document's main sheet.
   * @returns {Promise<void>}
   */
  static async #onOpenSheet() {
    await this.document.sheet.render(true);
  }

  /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
  static DEFAULT_OPTIONS = {
    actions: { openSheet: this.#onOpenSheet },
    classes: ["panel-application"],
    position: { width: 300 },
    teriock: { autoIcon: false, dragDrop: { style: { minimizeOnDragStart: true } } },
    window: {
      controls: [{
        action: "openSheet",
        icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.sheet),
        label: "CONTROLS.CommonOpenSheet",
        ownership: "VIEWER",
      }],
      icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.panel, "title"),
      resizable: false,
    },
  };

  /** @type {Record<string, HandlebarsTemplatePart>} */
  static PARTS = { panel: { scrollable: [""], template: "teriock/ui/panel" } };

  /** @inheritDoc */
  get isEditable() {
    return true;
  }

  /** @inheritDoc */
  async _onRender(context, options) {
    await super._onRender(context, options);
    this.element.querySelectorAll(".teriock-panel-header[data-action='toggleCollapse']").forEach(el =>
      delete el.dataset.action
    );
  }

  /** @inheritDoc */
  async _prepareContext(options) {
    return Object.assign(
      await super._prepareContext(options),
      await (await this.document.toPanel()).prepareContext({
        keepId: false,
        relativeTo: this.document,
        secrets: this.document.isOwner,
      }),
    );
  }
}
