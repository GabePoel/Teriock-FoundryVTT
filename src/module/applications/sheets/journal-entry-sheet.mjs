import { makeIconClass, mixClasses } from "../../utils/_module.mjs";
import { BaseApplicationMixin } from "../api/mixins/_module.mjs";

const { JournalEntrySheet } = foundry.applications.sheets.journal;

/**
 * @extends {JournalEntrySheet}
 * @mixes BaseApplication
 */
export default class TeriockJournalEntrySheet extends mixClasses(JournalEntrySheet, BaseApplicationMixin) {
  /** @inheritDoc */
  static DEFAULT_OPTIONS = { window: { icon: makeIconClass(CONFIG.JournalEntry.sidebarIcon, "title") } };

  /**
   * Get a journal entry page from some list item.
   * @param {HTMLLIElement} li
   * @returns {TeriockJournalEntryPage}
   */
  #getPage(li) {
    return this.entry.pages.get(li.dataset.pageId);
  }

  /** @inheritDoc */
  _getEntryContextOptions() {
    return [...super._getEntryContextOptions(), {
      icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.wiki, "contextMenu"),
      label: _loc("TERIOCK.SYSTEMS.Reference.MENU.view"),
      onClick: (_ev, li) => this.#getPage(li)?.system?.openReference(),
      visible: li => this.#getPage(li)?.system?.referenceUrl,
    }];
  }

  /** @inheritDoc */
  async _renderPageViews(context, options) {
    await super._renderPageViews(context, options);
    this._reapplyScrollPositions();
  }

  /** @inheritDoc */
  isPageVisible(page) {
    return super.isPageVisible(page) && !page.isHidden;
  }
}
