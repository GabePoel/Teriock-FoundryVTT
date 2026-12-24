import { TeriockContextMenu, TeriockTextEditor } from "../../applications/ux/_module.mjs";
import { checkEditable, makeIcon } from "../../utils/_module.mjs";

/**
 * @import { ApplicationHeaderControlsEntry } from "@client/applications/_types.mjs";
 * @import { DocumentSheetV2 } from "@client/applications/api/_module.mjs";
 * @import { ContextMenuEntry } from "@client/applications/ux/context-menu.mjs";
 * @import { DocumentHTMLEmbedConfig } from "@client/applications/ux/text-editor.mjs";
 */

/**
 * Mixin that provides support for embedding as a card.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function EmbeddableDataMixin(Base) {
  /**
   * @implements {Teriock.Embeds.Embeddable}
   * @mixin
   */
  class EmbeddableData extends Base {
    /** @inheritDoc */
    get _embedActions() {
      const actions = { openDoc: { readonly: true, primary: async () => this.display() } };
      for (const embedIcon of this._embedIcons) {
        if (embedIcon.action && embedIcon.onClick) {
          actions[embedIcon.action] = { primary: embedIcon.onClick, readonly: embedIcon.readonly };
        }
      }
      return actions;
    }

    /** @inheritDoc */
    get _embedIcons() {
      return [];
    }

    /** @inheritDoc */
    get embedParts() {
      return {
        img: this.img,
        makeTooltip: false,
        openable: true,
        subtitle: this.type ? _loc(`TYPES.${this.documentName}.${this.type}`) : _loc(`DOCUMENT.${this.documentName}`),
        text: this.collectionName,
        title: this.name,
        uuid: this.uuid,
      };
    }

    /** @inheritDoc */
    async _buildEmbedHTML(config, options = {}) {
      if (config.type === "block") {
        const out = await this._embedBlock(config);
        if (out) { return out; }
      }
      return super._buildEmbedHTML(config, options);
    }

    /**
     * Whether this can be edited from the application it's shown on.
     * @param {Teriock.Embeds.EmbedOptions} options
     * @returns {boolean}
     */
    _checkEmbedEditable({ application, relativeTo }) {
      return Boolean(
        application?.isEditable
          && this.isEditable
          && (this.checkAncestor(relativeTo) || this.master?.uuid === relativeTo?.uuid),
      );
    }

    /**
     * Embed this as a block.
     * @param {DocumentHTMLEmbedConfig} config
     * @returns {Promise<HTMLElement|HTMLCollection|null>}
     */
    async _embedBlock(config) {
      const embedContext = foundry.utils.mergeObject(this.embedParts, { ...config, executable: false });
      const html = await TeriockTextEditor.renderTemplate("teriock/ui/block", embedContext);
      return foundry.utils.parseHTML(html);
    }

    /** @inheritDoc */
    attachEmbedListeners(element, options) {
      for (const [type, callback] of Object.entries({ click: "primary", contextmenu: "secondary" })) {
        element.addEventListener(type, async ev => {
          const target = /** @type {HTMLElement} */ ev.target;
          // The action may belong to the sheet rather than to this document, in which case leave it alone.
          const action = this._embedActions[target.closest("[data-action]")?.dataset.action];
          if (!action?.[callback]) { return; }
          ev.stopImmediatePropagation();
          ev.preventDefault();
          if (!action.readonly && !checkEditable(options.application)) { return; }
          await action[callback](ev, options);
        });
      }
      new TeriockContextMenu(element, ".teriock-block", this.getEmbedContextMenuEntries(options), {
        eventName: "contextmenu",
        fixed: true,
        jQuery: false,
      });
    }

    /** @inheritDoc */
    getEmbedContextMenuEntries(options = {}) {
      /** @type {ContextMenuEntry[]} */
      const entries = [];
      if (typeof this.system?.getEmbedContextMenuEntries === "function") {
        entries.push(...this.system.getEmbedContextMenuEntries(options));
      }
      entries.push(...[{
        group: "open",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.openWindow, "contextMenu"),
        label: _loc("TERIOCK.DOCUMENT.OpenSource"),
        onClick: async () => {
          const resolved = await this.getMaster?.();
          if (resolved) { await resolved.display(); }
        },
        visible: () => this.master?.isViewer && options.relativeTo?.uuid !== this.master?.uuid,
      }, {
        group: "document",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.delete, "contextMenu"),
        label: _loc("COMMON.Delete"),
        visible: this._checkEmbedEditable(options),
        onClick: async () => await this.deleteDialog({ modal: true }, { teriock: { interactive: true } }),
      }]);
      return entries;
    }

    /** @inheritDoc */
    onEmbed(element) {
      element.querySelector(`.teriock-block[data-uuid="${this.uuid}"]`)?.addEventListener(
        "click",
        () => this.display(),
      );
      super.onEmbed?.(element);
    }
  }

  return EmbeddableData;
}

/**
 * Add the entries from {@link EmbeddableData.getEmbedContextMenuEntries} to sheet header.
 * @param {DocumentSheetV2 & { document: TeriockDocument }} application
 * @param {ApplicationHeaderControlsEntry[]} controls
 * @see {getHeaderControlsApplicationV2}
 */
function addEmbedContextMenuEntriesToHeader(application, controls) {
  if (!application.window.header) { return; }
  const document = application.document;
  if (
    typeof document.getEmbedContextMenuEntries !== "function"
    || !foundry.utils.getProperty(application, "options.teriock.embedEntries")
  ) { return; }
  const entries = document.getEmbedContextMenuEntries({ application, relativeTo: document });
  const { PanelSheet } = teriock.applications.sheets.utility;
  controls.push(
    ...entries.filter(e =>
      e.group !== "control" && e.action !== "duplicateDoc"
      && (e.action !== "openPanelDoc" || !(application instanceof PanelSheet))
    ),
  );
}
Hooks.on("getHeaderControlsDocumentSheetV2", addEmbedContextMenuEntriesToHeader);
