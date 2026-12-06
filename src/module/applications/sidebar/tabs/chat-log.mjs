import { makeIcon, mixClasses } from "../../../utils/_module.mjs";
import { ChatMessageConnectionMixin } from "../mixins/_module.mjs";

const { ChatLog } = foundry.applications.sidebar.tabs;

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 */

/**
 * @extends {ChatLog}
 * @mixes ChatMessageConnection
 */
export default class TeriockChatLog extends mixClasses(ChatLog, ChatMessageConnectionMixin) {
  /** @inheritDoc */
  static CHAT_COMMANDS = (() => {
    const registry = { ...super.CHAT_COMMANDS };
    for (const [key, entry] of Object.entries(TERIOCK.CONFIG.command)) {
      for (const id of [key, ...(entry.aliases ?? [])]) {
        registry[id] = {
          rgx: new RegExp(`^(/${id}(?:\\s+|$))([^]*)`, "i"),
          fn(_commandString, match) {
            const payload = match[2] ? match[2].trim() : "";
            const commands = game.teriock.commands;
            commands.run(
              key,
              entry.shared ? game.actors.rollers : game.actors.selected,
              commands.buildOptions(payload, key),
            );
            return false;
          },
        };
      }
    }
    return registry;
  })();

  /** @type {Partial<ApplicationConfiguration & Teriock.Application._ApplicationConfiguration>} */
  static DEFAULT_OPTIONS = { actions: { toggleCollapse: this._onToggleCollapse } };

  /**
   * @inheritDoc
   * @this {TeriockChatLog}
   */
  static async _onToggleCollapse(event, target) {
    await super._onToggleCollapse(event, target);
    const collapsibleId = this._getCollapsibleId(target);
    if (collapsibleId) { this.noAutoCollapse.add(collapsibleId); }
  }

  /** @type {Set<string>} */
  #noAutoCollapse = new Set();

  /**
   * The ids to not auto-collapse.
   * @returns {Set<string>}
   */
  get noAutoCollapse() {
    return this.#noAutoCollapse;
  }

  /** @inheritDoc */
  _getEntryContextOptions() {
    return [...super._getEntryContextOptions(), {
      icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.expand, "contextMenu"),
      label: "TERIOCK.MESSAGE.Menu.expandAll",
      onClick: (_ev, li) => {
        li.querySelectorAll(".collapsible[data-collapsible-id]").forEach(el => {
          this._toggleCollapsed(el.dataset.collapsibleId, false);
        });
      },
      visible: li => Boolean(li.querySelector(".collapsible.collapsed")),
    }, {
      icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.collapse, "contextMenu"),
      label: "TERIOCK.MESSAGE.Menu.collapseAll",
      onClick: (_ev, li) => {
        li.querySelectorAll(".collapsible[data-collapsible-id]").forEach(el => {
          this._toggleCollapsed(el.dataset.collapsibleId, true);
        });
      },
      visible: li => Boolean(li.querySelector(".collapsible:not(.collapsed)")),
    }, {
      icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.openWindow, "contextMenu"),
      label: "TERIOCK.SYSTEMS.Common.MENU.openSource",
      onClick: async (_ev, li) => {
        const message = game.messages.get(li.dataset.messageId);
        const doc = await fromUuid(message?.system?.origin);
        if (!doc) { return; }
        if (doc.documentName === "JournalEntryPage") { await doc.parent.sheet.render({ force: true, pageId: doc.id }); }
        else { await doc.sheet?.render({ force: true, mode: "view" }); }
      },
      visible: li => {
        const message = game.messages.get(li.dataset.messageId);
        if (!message.isContentVisible) { return false; }
        const src = message?.system?.origin;
        if (!src) { return false; }
        let doc;
        if (!src.startsWith("Compendium")) { doc = fromUuidSync(src); }
        else {
          const parsed = foundry.utils.parseUuid(src);
          if (parsed.embedded.length === 0) { doc = fromUuidSync(src); }
          if (parsed.collection.visible) { return true; }
        }
        if (!doc) { return false; }
        return game.user.isGM || game.settings.get("teriock", "openChatDocuments") || doc.isViewer;
      },
    }, {
      icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.pseudoDocument.affinity, "contextMenu"),
      label: "TERIOCK.MESSAGE.Affinities.check",
      onClick: async (_ev, li) => await game.messages.get(li.dataset.messageId)?.system.checkAffinities(),
      visible: li => Boolean(game.messages.get(li.dataset.messageId)?.system.showAffinities),
    }];
  }

  /** @inheritDoc */
  async _onFirstRender(context, options) {
    await super._onFirstRender(context, options);
    const notifications = document.getElementById("chat-notifications");
    if (!this.isPopout && notifications) { this._attachRootListeners(notifications); }
  }

  /** @inheritDoc */
  async postOne(message, options = {}) {
    const result = await super.postOne(message, options);
    this._dragDrop.bind(this.element);
    this._syncSpinnerAnimations();
    return result;
  }

  /** @inheritDoc */
  async renderBatch(size) {
    const result = await super.renderBatch(size);
    this._dragDrop.bind(this.element);
    this._syncSpinnerAnimations();
    return result;
  }

  /** @inheritDoc */
  async updateMessage(message, notify = false) {
    const selector = `.message[data-message-id="${message.id}"]`;
    const oldCard = this.element?.querySelector(selector);
    if (oldCard) { this._captureScrollPositions(oldCard); }
    await super.updateMessage(message, notify);
    const card = this.element?.querySelector(selector);
    if (card) { this._reapplyCollapsibleStates(card); }
    this._dragDrop.bind(this.element);
  }

  /** @inheritDoc */
  updateTimestamps() {
    super.updateTimestamps();
    const messages = new Set();
    for (
      const li of /** @type {NodeListOf<HTMLLIElement>} */ document.querySelectorAll(".chat-message[data-message-id]")
    ) {
      const message = game.messages.get(li.dataset.messageId);
      if (!message) { continue; }
      messages.add(message);
      if (message.system?.collapsedByDefault) {
        li.querySelectorAll("[data-collapsible-id]").forEach(el => {
          if (!this.noAutoCollapse.has(el.dataset.collapsibleId)) {
            this._toggleCollapsed(el.dataset.collapsibleId, true);
          }
        });
      }
    }
    for (const message of messages) { message.system?._onUpdateTimestamp?.(); }
  }
}
