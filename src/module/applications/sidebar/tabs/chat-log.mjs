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
  /**
   * Toggle a collapsible element and stop it from being auto-collapsed.
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   * @this {TeriockChatLog}
   */
  static #onToggleCollapse(event, target) {
    game.teriock.collapsibles.onToggle(this, event, target);
    const collapsibleId = game.teriock.collapsibles.getId(target);
    if (collapsibleId) { this.noAutoCollapse.add(collapsibleId); }
  }

  /** @inheritDoc */
  static CHAT_COMMANDS = (() => {
    const registry = { ...super.CHAT_COMMANDS };
    for (const [key, entry] of Object.entries(TERIOCK.CONFIG.command)) {
      for (const id of [key, ...(entry.aliases ?? [])]) {
        registry[id] = {
          rgx: new RegExp(`^(/${id}(?:\\s+|$))([^]*)`, "i"),
          fn(_commandString, match) {
            const actor = game.actors.default;
            const payload = match[2] ? match[2].trim() : "";
            const commands = game.teriock.commands;
            commands.run(key, actor ? [actor] : [], commands.buildOptions(payload, key));
            return false;
          },
        };
      }
    }
    return registry;
  })();

  /** @type {Partial<ApplicationConfiguration & Teriock.Application._ApplicationConfiguration>} */
  static DEFAULT_OPTIONS = { actions: { toggleCollapse: this.#onToggleCollapse } };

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
      label: "TERIOCK.CHAT.ExpandAll",
      onClick: (_ev, li) => {
        li.querySelectorAll(".collapsible[data-collapsible-id]").forEach(el => {
          game.teriock.collapsibles.toggle(this, el.dataset.collapsibleId, { collapsed: false });
        });
      },
      visible: li => Boolean(li.querySelector(".collapsible.collapsed")),
    }, {
      icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.collapse, "contextMenu"),
      label: "TERIOCK.CHAT.CollapseAll",
      onClick: (_ev, li) => {
        li.querySelectorAll(".collapsible[data-collapsible-id]").forEach(el => {
          game.teriock.collapsibles.toggle(this, el.dataset.collapsibleId, { collapsed: true });
        });
      },
      visible: li => Boolean(li.querySelector(".collapsible:not(.collapsed)")),
    }, {
      icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.openWindow, "contextMenu"),
      label: "TERIOCK.DOCUMENT.OpenSource",
      onClick: async (_ev, li) => {
        const message = game.messages.get(li.dataset.messageId);
        const doc = await fromUuid(message?.system?.origin);
        await doc?.display();
      },
      visible: li => {
        const message = game.messages.get(li.dataset.messageId);
        const src = message?.system?.origin;
        if (!src || !message.isContentVisible) { return false; }
        let doc;
        if (!src.startsWith("Compendium")) { doc = fromUuidSync(src); }
        else {
          const parsed = foundry.utils.parseUuid(src);
          if (parsed?.embedded.length === 0) { doc = fromUuidSync(src); }
          if (parsed?.collection?.visible) { return true; }
        }
        if (!doc) { return false; }
        return game.user.isGM || game.settings.get("teriock", "openChatDocuments") || doc.isViewer;
      },
    }, {
      icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.pseudoDocument.affinity, "contextMenu"),
      label: "TERIOCK.AFFINITY.Check",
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
  async updateMessage(message, options = {}) {
    const selector = `.message[data-message-id="${message.id}"]`;
    const oldCard = this.element?.querySelector(selector);
    if (oldCard) { this._captureScrollPositions(oldCard); }
    await super.updateMessage(message, options);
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
            game.teriock.collapsibles.toggle(this, el.dataset.collapsibleId, { collapsed: true });
          }
        });
      }
    }
    for (const message of messages) { message.system?._onUpdateTimestamp?.(); }
  }
}
