import { createElement, makeIconClass } from "../../../utils/_module.mjs";
import { TeriockDragDrop } from "../../ux/_module.mjs";
import { TeriockCompendium } from "../apps/_module.mjs";

const { CompendiumDirectory } = foundry.applications.sidebar.tabs;

/**
 * @import { CompendiumCollection } from "@client/documents/collections/_module.mjs";
 */

/** @inheritDoc */
export default class TeriockCompendiumDirectory extends CompendiumDirectory {
  /**
   * Get the icon associated with some compendium pack.
   * @param {CompendiumCollection} pack
   * @returns {string}
   */
  static getPackIcon(pack) {
    return foundry.utils.getProperty(pack, "metadata.flags.teriock.icon") ?? CONFIG[pack.documentName]?.sidebarIcon
      ?? TERIOCK.DISPLAY.icons.manifest.ui.compendium;
  }

  /** @inheritDoc */
  _matchSearchDocuments(query, documents) {
    super._matchSearchDocuments(query, documents);
    if (game.user.isGM && game.settings.get("teriock", "searchDeveloperPacks")) { return; }
    // Developer packs shouldn't have results show up unless searching them is enabled.
    for (const entry of documents) {
      if (game.packs.get(entry.pack)?.metadata.flags?.teriock?.developer) { documents.delete(entry); }
    }
  }

  /** @inheritDoc */
  async _onCreateEntry(event, target) {
    await super._onCreateEntry(event, target);
    // Force newly created compendiums to have the correct application class.
    for (const pack of game.packs) {
      if (!foundry.utils.isSubclass(pack.applicationClass, TeriockCompendium)) {
        pack.applicationClass = TeriockCompendium;
        // Foundry adds an initial application as part of the pack's creation before we can set the class. So, we need
        // to remove that starting class and add our own.
        pack.apps.length = 0;
        pack.apps.push(new pack.applicationClass({ collection: pack }));
      }
    }
  }

  /** @inheritDoc */
  _onDragDocumentStart(event) {
    super._onDragDocumentStart(event);
    TeriockDragDrop.initializeDragEvent(event);
  }

  /**
   * @inheritDoc
   * @category Hierarchy
   */
  _onMatchSearchDocuments(indexEntries, listEl) {
    super._onMatchSearchDocuments(indexEntries, listEl);
    const makeTooltips = game.settings.get("teriock", "compendiumTooltips");
    listEl.querySelectorAll("li.document-match[data-uuid]").forEach(/** @param {HTMLElement} el */ el => {
      const uuid = el.getAttribute("data-uuid");
      // Remove sub-documents. This requires pre-indexing the compendium packs.
      // The packs are pre-indexed from the "setup" hook.
      if (foundry.utils.getProperty(fromUuidSync(uuid), "system._sup")) { el.remove(); }
      // Enable tooltips for remaining search results
      else if (makeTooltips) { el.dataset.tooltipUuid = uuid; }
    });
  }

  /** @inheritDoc */
  _preparePackContext(pack) {
    // Allow use of custom compendium icons
    return Object.assign(super._preparePackContext(pack), {
      icon: makeIconClass(TeriockCompendiumDirectory.getPackIcon(pack), "solid"),
    });
  }

  /** @inheritDoc */
  _replaceHTML(result, content, options) {
    super._replaceHTML(result, content, options);
    // Insert tooltip info icon to show what's in each compendium pack
    result.directory.querySelectorAll("li[data-pack]").forEach(li => {
      const pack = game.packs.get(li.dataset.pack);
      const tooltip = foundry.utils.getProperty(pack, "metadata.flags.teriock.tooltip");
      if (tooltip) {
        li.querySelector(".status-icons")?.append(
          createElement("i", {
            className: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.infoFoundry, "solid"),
            dataset: { tooltip },
          }),
        );
      }
    });
  }
}
