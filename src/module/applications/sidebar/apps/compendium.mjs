import { createElement, makeIconClass, mixClasses } from "../../../utils/_module.mjs";
import { DocumentDirectoryMixin } from "../mixins/_module.mjs";
import { TeriockCompendiumDirectory } from "../tabs/_module.mjs";

const { Compendium } = foundry.applications.sidebar.apps;

/**
 * @import { DocumentSheetV2 } from "@client/applications/api/_module.mjs";
 */

/**
 * @extends {Compendium}
 * @mixes TeriockDocumentDirectory
 */
export default class TeriockCompendium extends mixClasses(Compendium, DocumentDirectoryMixin) {
  static _entryPartial = "teriock/sidebar/index-partial";

  /**
   * Remove entries with sups from the context tree.
   * @param {object} node
   * @category Hierarchy
   */
  #purgeContextTree(node) {
    if (!node?.entries?.length && !node?.children?.length) { return; }
    node.entries = node.entries.filter(e => !foundry.utils.getProperty(e, "system._sup"));
    for (const c of node.children ?? []) { this.#purgeContextTree(c); }
  }

  /** @inheritDoc */
  get _tooltipSettingsKey() {
    return "compendiumTooltips";
  }

  /** @inheritDoc */
  _getEntryContextOptions() {
    return [...super._getEntryContextOptions(), {
      icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.duplicate, "contextMenu"),
      label: "TERIOCK.COMPENDIUM.DuplicateEntry",
      onClick: async (_ev, li) => {
        const document = await this.collection?.getDocument(li.dataset.entryId);
        await document?.duplicate();
      },
      visible: () => game.user.isGM && !this.collection?.locked,
    }];
  }

  /** @inheritDoc */
  async _getEntryFromLi(li) {
    return this.collection?.getDocument(li.dataset.entryId);
  }

  /**
   * @inheritDoc
   * @category Hierarchy
   */
  async _prepareDirectoryContext(context, options) {
    if (this.collection?.index) {
      this.collection._reindexing ||= this.collection.getIndex();
      await this.collection._reindexing;
    }
    await super._prepareDirectoryContext(context, options);
    this.#purgeContextTree(context?.tree);
  }

  /** @inheritDoc */
  async _prepareHeaderContext(context, options) {
    await super._prepareHeaderContext(context, options);
    // Allow use of custom compendium icons. This has the added quirk of changing the journal entry icons and not just
    // the header. But maybe that's not a bad thing?
    context.sidebarIcon = makeIconClass(TeriockCompendiumDirectory.getPackIcon(this.collection), "solid");
  }

  /** @inheritDoc */
  async _renderFrame(options) {
    const frame = await super._renderFrame(options);
    // Insert tooltip info icon to what's in this compendium pack
    const tooltip = foundry.utils.getProperty(this.collection, "metadata.flags.teriock.tooltip");
    if (tooltip) {
      this.window.icon.after(
        createElement("i", {
          className: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.infoFoundry, "title"),
          dataset: { tooltip },
          style: { cursor: "default", width: "1.5rem" },
        }),
      );
    }
    return frame;
  }

  /** @inheritDoc */
  _validateOpenPanelEntryContextOption() {
    return game.settings.get("teriock", "openPanelContextMenuEntry")
      && ["ActiveEffect", "Actor", "Item"].includes(this.documentName);
  }
}

/**
 * Change the color of headers for documents in compendiums.
 * @param {DocumentSheetV2} application
 */
function recolorCompendiumDocumentHeader(application) {
  if (!application.window.header) { return; }
  if (application.document?.inCompendium) {
    application.window.header.style.backgroundColor = "var(--compendium-sheet-header-background-color)";
  }
}
Hooks.on("getHeaderControlsDocumentSheetV2", recolorCompendiumDocumentHeader);
