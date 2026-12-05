import { TeriockDragDrop } from "../../ux/_module.mjs";

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 */

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function WidgetsTabsSheetMixin(Base) {
  /**
   * @mixin
   * @property {TeriockActiveEffect|TeriockActor|TeriockItem} document
   */
  class WidgetsTabsSheet extends Base {
    /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
    static DEFAULT_OPTIONS = { actions: { toggleWidgets: this._onToggleWidgets } };

    /**
     * Toggles between the overview and widgets tabs.
     * @param {PointerEvent} _event
     * @param {HTMLBaseElement} target
     * @returns {Promise<void>}
     * @this {WidgetsTabsSheet}
     */
    static async _onToggleWidgets(_event, target) {
      await this._safeToggleWidgets();
      if (target.classList.contains("teriock-sheet-menu-widgets-container")) {
        this.element.querySelector(".teriock-sheet-widgets-close")?.focus();
      }
      if (target.classList.contains("teriock-sheet-widgets-close")) {
        this.element.querySelector(".teriock-sheet-menu-widgets-container")?.focus();
      }
    }

    constructor(...args) {
      super(...args);
      this._tab = "overview";
      this.#canHaveWidgets = !foundry.utils.isEmpty(this._widgetCollections);
    }

    /** @type {boolean} */
    #canHaveWidgets;

    /** @type {string|null} */
    #tabBeforeDrag = null;

    /** @inheritDoc */
    _dropEffect(event) {
      const dropEffect = super._dropEffect(event);
      if (dropEffect === "none" || this._tab !== "widgets" || TeriockDragDrop.dragStartApplication === this) {
        return dropEffect;
      }
      // While the widgets tab is shown, only widgets can be dropped on the sheet itself.
      return this._widgetCollectionFor(TeriockDragDrop.payload?.type) ? dropEffect : "none";
    }

    /** @inheritDoc */
    async _onDragLeaveApplication(event) {
      await super._onDragLeaveApplication(event);
      if (!this.#tabBeforeDrag) { return; }
      const tab = this.#tabBeforeDrag;
      this.#tabBeforeDrag = null;
      await this._safeToggleWidgets(tab);
    }

    /** @inheritDoc */
    async _onDragOver(event) {
      await super._onDragOver(event);
      if (this._tab === "widgets" || event.dataTransfer.dropEffect === "none") { return; }
      if (this._fieldDropTarget(event) || !this._widgetCollectionFor(TeriockDragDrop.payload?.type)) { return; }
      this.#tabBeforeDrag = this._tab;
      await this._safeToggleWidgets("widgets");
    }

    /** @inheritDoc */
    async _onDrop(event) {
      this.#tabBeforeDrag = null;
      await super._onDrop(event);
    }

    /** @inheritDoc */
    async _onRender(context, options) {
      await super._onRender(context, options);
      this.element.querySelectorAll("[data-action='toggleWidgets']").forEach(
        /** @param {HTMLButtonElement} el */ el => {
          el.disabled = false;
        },
      );
    }

    /** @inheritDoc */
    async _prepareContext(options = {}) {
      return Object.assign(await super._prepareContext(options), {
        canHaveWidgets: this.#canHaveWidgets,
        tab: this._tab,
      });
    }

    /**
     * Safely switch between the overview and widgets tabs.
     * @param {string} [tab] - The tab to show. Defaults to whichever isn't currently shown.
     * @returns {Promise<void>}
     */
    async _safeToggleWidgets(tab) {
      this._tab = tab ?? (this._tab === "widgets" ? "overview" : "widgets");
      await this.render();
      this._toggleCollapsed("menu", true);
    }
  }

  return WidgetsTabsSheet;
}
