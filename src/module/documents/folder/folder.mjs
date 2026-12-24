import { mixClasses, resolveDocuments } from "../../utils/_module.mjs";
import { BaseDocumentMixin } from "../mixins/_module.mjs";

const { Folder } = foundry.documents;

/**
 * @import { FolderChildNode } from "@client/documents/_types.mjs";
 */

/**
 * The Teriock Folder implementation.
 * @extends {Folder}
 * @mixes BaseDocument
 */
export default class TeriockFolder extends mixClasses(Folder, BaseDocumentMixin) {
  /**
   * Get all the entries recursively from a child node.
   * @param {FolderChildNode} node
   * @returns {Array}
   */
  static getAllEntries(node) {
    const entries = node.entries.filter(e => !e.system?._sup);
    for (const child of node.children) { entries.push(...this.getAllEntries(child)); }
    return entries;
  }

  /**
   * Get the contents of a folder from its UUID.
   * @param {UUID<TeriockFolder>|TeriockFolder} folder
   * @param {object} [options]
   * @param {Teriock.Documents.CommonType[]} [options.types] - Subset of types to filter for.
   * @param {boolean} [options.uuids] - Get the UUIDs instead of the documents.
   * @returns {Promise<UUID<TeriockDocument>[]|TeriockDocument[]>}
   */
  static async getContents(folder, options = {}) {
    const { types, uuids = true } = options;
    if (typeof folder === "string") { folder = await fromUuid(folder); }
    let out = [];
    if (folder) {
      out = folder.allContents;
      if (types) { out = out.filter(d => types.includes(d.type)); }
      if (uuids) { out = out.map(d => d.uuid); }
      else if (folder.inCompendium) { out = Promise.all(out.map(d => fromUuid(d.uuid))); }
    }
    return out;
  }

  /**
   * Update the Folders for Hotbar macros to match current User names and colors.
   * @returns {Promise<void>}
   */
  static async syncHotbarFolders() {
    if (!game.user.isGM) { return; }
    const folders = game.folders.filter(f => f.type === "Macro" && game.users.has(f.getFlag("teriock", "user")));
    const updates = folders.map(f => {
      const { color, name } = game.users.get(f.getFlag("teriock", "user"));
      return { _id: f.id, color: color.css, name: _loc("TERIOCK.HOTBAR.UserFolder", { name }) };
    });
    if (updates.length) { await this.updateDocuments(updates, { teriock: { syncHotbarFolder: true } }); }
  }

  /**
   * All contents of this folder and its descendants.
   * @returns {TeriockDocument[]}
   */
  get allContents() {
    const contents = [...this.contents];
    for (const child of this.children) { contents.push(...this.constructor.getAllEntries(child)); }
    return contents;
  }

  /**
   * @inheritDoc
   * @category Hierarchy
   */
  get contents() {
    return super.contents.filter(d => !d.system?._sup);
  }

  /** @inheritDoc */
  async _preUpdate(changes, options, user) {
    const yes = await super._preUpdate(changes, options, user);
    if (yes === false) { return false; }

    if (options.teriock?.syncHotbarFolder || !changes.name || changes.name === this._source.name) { return; }
    if (this.getFlag("teriock", "user")) { foundry.utils.setProperty(changes, "flags.teriock.user", _del); }
  }

  /**
   * The contents of this folder and its descendants.
   * @returns {Promise<TeriockDocument[]>}
   */
  async getAllContents() {
    return resolveDocuments(this.allContents);
  }

  /**
   * The contents of this folder.
   * @returns {Promise<TeriockDocument[]>}
   */
  async getContents() {
    return resolveDocuments(this.contents);
  }
}
