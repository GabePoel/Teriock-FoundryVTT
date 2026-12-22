import { makeIcon } from "../../../utils/_module.mjs";

/**
 * @import { DocumentDirectory } from "@client/applications/sidebar/_module.mjs";
 */

/**
 * @template {MixinBase<typeof DocumentDirectory>} T
 * @param {T} Base
 */
export default function DocumentDirectoryMixin(Base) {
  /** @mixin */
  class TeriockDocumentDirectory extends Base {
    /**
     * The settings key for whether this should have tooltips.
     * @returns {string}
     */
    get _tooltipSettingsKey() {
      return "sidebarTooltips";
    }

    /**
     * @inheritDoc
     * @category Hierarchy
     */
    _createDroppedEntry(entry, updates = {}) {
      if (!foundry.utils.getProperty(entry, "system._sup")) { return super._createDroppedEntry(entry, updates); }
      entry = entry.clone({ ...updates, "system._sup": null }, { keepId: true });
      return this.collection.importDocument(entry, { dialog: true, keepId: false });
    }

    /**
     * @inheritDoc
     * @category Hierarchy
     */
    _entryAlreadyExists(entry) {
      return super._entryAlreadyExists(entry) && !foundry.utils.getProperty(entry, "system._sup");
    }

    /** @inheritDoc */
    _getEntryContextOptions() {
      return [{
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.panel),
        label: _loc("TERIOCK.PANEL.Open"),
        visible: this._validateOpenPanelEntryContextOption.bind(this),
        onClick: async (_ev, li) => (await this._getEntryFromLi(li))?.openPanelSheet(),
      }, ...super._getEntryContextOptions()];
    }

    /**
     * Get the document that corresponds to a certain list item.
     * @param {HTMLElement} li
     * @returns {TeriockActiveEffect|TeriockActor|TeriockItem}
     */
    _getEntryFromLi(li) {
      return this.collection.get(li.closest("[data-entry-id]")?.dataset.entryId);
    }

    /** @inheritDoc */
    _replaceHTML(result, content, options) {
      if (result.directory && game.settings.get("teriock", this._tooltipSettingsKey)) {
        for (const li of result.directory.querySelectorAll(".directory-item.entry[data-entry-id]")) {
          const id = li.dataset.entryId;
          li.dataset.tooltipUuid = this.collection.getUuid?.(id) ?? this.collection.get(id)?.uuid;
          li.dataset.tooltipDirection = "RIGHT";
        }
      }
      super._replaceHTML(result, content, options);
    }

    /**
     * Validate whether the open panel context menu entry option should be visible.
     * @param {HTMLElement} li
     * @returns {boolean}
     */
    _validateOpenPanelEntryContextOption(li) {
      const document = this._getEntryFromLi(li);
      return game.settings.get("teriock", "openPanelContextMenuEntry")
        && typeof document?.system?._getPanelCardContextMenuEntry === "function" && document.isViewer;
    }
  }

  return TeriockDocumentDirectory;
}
