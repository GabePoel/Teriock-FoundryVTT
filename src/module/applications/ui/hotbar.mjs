import { TeriockFolder, TeriockMacro } from "../../documents/_module.mjs";
import { findBestDocument, fromIdentifier, makeIcon, makeIconClass, toId } from "../../utils/_module.mjs";
import { TeriockDialog } from "../api/_module.mjs";
import { TeriockTextEditor } from "../ux/_module.mjs";

/**
 * @import * as hookEvents from "@client/hooks.mjs";
 */

const { Hotbar } = foundry.applications.ui;

/** @inheritDoc */
export default class TeriockHotbar extends Hotbar {
  /**
   * Update the Folders for Hotbar macros to match current User names and colors.
   * @returns {Promise<void>}
   */
  static async syncFolders() {
    if (!game.user.isGM) { return; }
    const folders = game.folders.filter(f => f.type === "Macro" && game.users.has(f.getFlag("teriock", "user")));
    const updates = folders.map(f => {
      const { color, name } = game.users.get(f.getFlag("teriock", "user"));
      return { _id: f.id, color: color.css, name: _loc("TERIOCK.HOTBAR.UserFolder", { name }) };
    });
    if (updates.length) { await TeriockFolder.updateDocuments(updates, { teriock: { syncHotbarFolder: true } }); }
  }

  /**
   * Use the documents matching an identifier.
   * @param {string} identifier
   * @param {object} [options]
   * @param {TeriockActor} [options.actor]
   * @param {PointerEvent} [options.event]
   * @returns {Promise<void>}
   */
  static async useMatches(identifier, options) {
    const { actor, event } = options;
    const actors = actor ? [actor] : game.actors.rollers;
    for (const a of actors) { await a.useDocument(identifier, { event }); }
    if (!actors.length) {
      const doc = await teriock.fromIdentifier(identifier);
      await doc?.use?.({ event });
    }
  }

  /**
   * Ensure that the current User has a Folder for their Hotbar Macros.
   * @returns {Promise<TeriockFolder|undefined>}
   */
  async #ensureFolder() {
    if (!game.settings.get("teriock", "sortHotbarDropMacros")) { return; }
    const { color, id, name } = game.user;
    const existing = game.folders.find(f => f.type === "Macro" && f.getFlag("teriock", "user") === id);
    if (existing || !game.users.activeGM) { return existing; }
    const folder = toId("Hotbar Macros Folder", { hash: true });
    const folders = await TeriockFolder.createDocuments(
      [{ _id: folder, name: _loc("TERIOCK.HOTBAR.Folder"), type: "Macro" }, {
        color: color.css,
        flags: { teriock: { user: id } },
        folder,
        name: _loc("TERIOCK.HOTBAR.UserFolder", { name }),
        type: "Macro",
      }].filter(f => !game.folders.has(f._id)),
      { keepId: true, teriock: { asGM: true } },
    );
    return folders.at(-1);
  }

  /**
   * A helper method used to retrieve a Macro document from a hotbar slot element.
   * @param {HTMLLIElement} element
   * @returns {TeriockMacro|null}
   */
  #getMacroForSlot(element) {
    const slot = element.dataset.slot;
    const macroId = game.user.hotbar[slot];
    if (!macroId) { return null; }
    return game.macros.get(macroId) ?? null;
  }

  /**
   * Get the macro the current user already has for some flags or create it if there isn't one.
   * @param {object} flags
   * @param {object} data
   * @returns {Promise<TeriockMacro>}
   */
  async #getOrCreateMacro(flags, data) {
    const macroHash = toId(JSON.stringify([game.user.id, ...Object.entries(flags).sort()]), { hash: true });
    const existing = game.macros.find(m => m.getFlag("teriock", "macroHash") === macroHash);
    if (existing) { return existing; }
    return TeriockMacro.create(
      foundry.utils.mergeObject({ type: "script", ...data }, {
        flags: { teriock: { ...flags, macroHash } },
        folder: (await this.#ensureFolder())?.id,
      }),
    );
  }

  /**
   * @inheritDoc
   * @version 371
   */
  async _createDocumentSheetToggle(doc) {
    const name = doc.name || `${_loc(doc.constructor.metadata.label)} ${doc.id}`;
    return this.#getOrCreateMacro({ macroAction: "toggleSheet", macroDocumentUuid: doc.uuid }, {
      command: `await foundry.applications.ui.Hotbar.toggleDocumentSheet("${doc.uuid}");`,
      img: "icons/svg/book.svg",
      name: _loc("HOTBAR.ToggleSheet", { document: name }),
    });
  }

  /**
   * Create a macro that uses a child document.
   * @param {TeriockActiveEffect|TeriockItem} document
   * @returns {Promise<TeriockMacro>}
   */
  async _createDocumentUse(document) {
    return this.#getOrCreateMacro({ macroAction: "useDocument", macroDocumentUuid: document.uuid }, {
      command: `const doc = await fromUuid("${document.uuid}");\nawait doc?.use({ actor: doc.actor, event });`,
      img: document.img,
      name: _loc("TERIOCK.CHILD.Use", { value: document.name }),
    });
  }

  /**
   * Create a world copy of a macro that isn't in the world.
   * @param {TeriockMacro} macro
   * @returns {Promise<TeriockMacro>}
   * @see {@link Hotbar.#onDragDrop}
   */
  async _createMacroImport(macro) {
    return this.#getOrCreateMacro(
      { macroAction: "importMacro", macroSource: macro.uuid ?? macro.command },
      game.macros.fromCompendium(macro, { clearFolder: true }),
    );
  }

  /**
   * Create a macro that uses the documents matching a child document's identifier.
   * @param {TeriockActiveEffect|TeriockItem} document
   * @returns {Promise<TeriockMacro>}
   */
  async _createMatchesUse(document) {
    const docToUse = (await fromIdentifier(document.identifier)) ?? document;
    return this.#getOrCreateMacro({ macroAction: "useMatches", macroMatchesIdentifier: document.identifier }, {
      command: `await CONFIG.ui.hotbar.useMatches("${document.identifier}", { actor, event });`,
      img: docToUse.img,
      name: _loc("TERIOCK.HOTBAR.UseMatchesName", { value: docToUse.name }),
    });
  }

  /**
   * @inheritDoc
   * @version 371
   */
  async _createRollTableRollMacro(table) {
    return this.#getOrCreateMacro({ macroAction: "rollTable", macroDocumentUuid: table.uuid }, {
      command: `const table = await fromUuid("${table.uuid}");\nawait table.draw();`,
      img: table.img,
      name: `${_loc("TABLE.ACTIONS.DrawResult")} ${table.name}`,
    });
  }

  /** @inheritDoc */
  _getContextMenuOptions() {
    const options = super._getContextMenuOptions();
    options.push({
      icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.openWindow, "contextMenu"),
      label: _loc("HOTBAR.ToggleSheet", { document: _loc("DOCUMENT.Document") }),
      onClick: async (_ev, li) => {
        const macro = this.#getMacroForSlot(li);
        const uuid = macro.getFlag("teriock", "macroAction") === "useMatches"
          ? (await findBestDocument(macro.getFlag("teriock", "macroMatchesIdentifier"), game.actors.default))?.uuid
          : macro.getFlag("teriock", "macroDocumentUuid");
        if (uuid) { await this.constructor.toggleDocumentSheet(uuid); }
      },
      visible: li => {
        const macro = this.#getMacroForSlot(li);
        if (!macro) { return false; }
        return (macro.getFlag("teriock", "macroDocumentUuid") || macro.getFlag("teriock", "macroMatchesIdentifier"))
          && macro.getFlag("teriock", "macroAction") !== "toggleSheet";
      },
    });
    return options;
  }
}

/**
 * Create a macro when a child document is dropped on the hotbar.
 * @param {TeriockHotbar} hotbar
 * @param {object} data
 * @param {string} slot
 * @returns {false|void}
 * @see {@link hookEvents.hotbarDrop}
 */
function createChildHotbarDropMacro(hotbar, data, slot) {
  const cls = foundry.utils.getDocumentClass(data.type);
  if (!cls?.documentMetadata?.child) { return; }
  cls.fromDropData(data).then(async doc => {
    if (!doc) { return; }
    const create = game.settings.get("teriock", "showHotbarDropDialog")
      ? await TeriockDialog.prompt({
        buttons: [{
          action: "useMatches",
          icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.search),
          label: _loc("TERIOCK.HOTBAR.UseMatches"),
          callback: () => hotbar._createMatchesUse,
        }, {
          action: "toggleSheet",
          icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.openWindow),
          label: _loc("HOTBAR.ToggleSheet", { document: _loc("DOCUMENT.Document") }),
          callback: () => hotbar._createDocumentSheetToggle,
        }],
        content: await TeriockTextEditor.enrichHTML(
          await TeriockTextEditor.renderTemplate("teriock/dialogs/hotbar-drop", {
            child: `@UUID[${doc.uuid}]`,
            identifier: `[[code ${doc.identifier}]]`,
            label: doc.typeLabel.toLocaleLowerCase(game.i18n.lang),
          }),
        ),
        modal: true,
        ok: {
          action: "useDocument",
          default: true,
          icon: makeIconClass(doc.typeIcon ?? TERIOCK.DISPLAY.icons.manifest.ui.linked),
          label: _loc("TERIOCK.COMMAND.UseDocument.label"),
          callback: () => hotbar._createDocumentUse,
        },
        position: { width: 550 },
        window: {
          icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.document.macro, "title"),
          title: _loc("TERIOCK.HOTBAR.SelectAction"),
        },
      })
      : hotbar._createDocumentUse;
    const macro = await create?.call(hotbar, doc);
    if (macro) { await game.user.assignHotbarMacro(macro, slot, { fromSlot: data.slot }); }
  });
  return false;
}
Hooks.on("hotbarDrop", createChildHotbarDropMacro);

/**
 * Assign a Macro dropped on the Hotbar. This replaces some of the default behavior in {@link Hotbar.#onDragDrop}.
 * @param {TeriockHotbar} hotbar
 * @param {object} data
 * @param {string} slot
 * @returns {false|void}
 * @see {@link hookEvents.hotbarDrop}
 */
function assignHotbarDropMacro(hotbar, data, slot) {
  if (data.type !== "Macro") { return; }
  TeriockMacro.fromDropData(data).then(async doc => {
    if (!doc) { return; }
    const macro = game.macros.get(doc.id) === doc ? doc : await hotbar._createMacroImport(doc);
    if (macro) { await game.user.assignHotbarMacro(macro, slot, { fromSlot: data.slot }); }
  });
  return false;
}
Hooks.on("hotbarDrop", assignHotbarDropMacro);

/**
 * Unlink a Folder for Hotbar macros from its User when it's manually renamed.
 * @param {TeriockFolder} folder
 * @param {object} changes
 * @param {DatabaseUpdateOperation & Teriock.Database._DatabaseWriteOperation} options
 * @see {@link hookEvents.preUpdateDocument}
 */
function unlinkRenamedFolder(folder, changes, options) {
  if (options.teriock?.syncHotbarFolder || !changes.name || changes.name === folder._source.name) { return; }
  if (folder.getFlag("teriock", "user")) { foundry.utils.setProperty(changes, "flags.teriock.user", _del); }
}
Hooks.on("preUpdateFolder", unlinkRenamedFolder);

/**
 * Keep the Folders for Hotbar macros matching their Users.
 * @param {TeriockUser} _user
 * @param {object} changed
 * @see {@link hookEvents.updateDocument}
 */
function syncChangedUserFolders(_user, changed) {
  if (game.user.isActiveGM && ("color" in changed || "name" in changed)) { TeriockHotbar.syncFolders(); }
}
Hooks.on("updateUser", syncChangedUserFolders);
