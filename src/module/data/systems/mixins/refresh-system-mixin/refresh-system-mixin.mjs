import { consolidateWriteOperations, deleteProperties, fromIdentifier } from "../../../../utils/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { TypeDataModel } from "@common/abstract/_module.mjs";
 * @import { DatabaseWriteOperation } from "@common/abstract/_types.mjs";
 */

/**
 * @typedef RefreshSourceNode
 * @property {TeriockActiveEffect|TeriockActor|TeriockItem|null} document
 * @property {string} label
 */

/** @type {string[]} */
const DEFAULT_PRESERVE_ON_REFRESH = [
  "_id",
  "_stats",
  "flags",
  "folder",
  "origin",
  "ownership",
  "sort",
  "system._dep",
  "system._sup",
  "type",
];

/**
 * Mixin for refreshing documents from the source documents they were created from.
 * @template {MixinBase<typeof TypeDataModel>} T
 * @param {T} Base
 */
export default function RefreshSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.RefreshSystemData}
   */
  class RefreshSystem extends /** @type {InitializedDataModel<T, Teriock.Models.RefreshSystemData>} */ (Base) {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.REFRESH"];

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), { preservedPaths: new fields.SetField(new fields.StringField()) });
    }

    /**
     * The children considered when computing refresh deltas. With `fullOverride`, embedded children are replaced
     * by the refresh update itself, so only same-collection subs are considered.
     * @param {TeriockActiveEffect|TeriockActor|TeriockItem} document
     * @param {boolean} fullOverride
     * @returns {Promise<(TeriockActiveEffect|TeriockItem)[]>}
     */
    async #refreshChildren(document, fullOverride) {
      const children = await document.children.getContents();
      return fullOverride ? children.filter(c => c.sup?.uuid === document.uuid) : children;
    }

    /**
     * An array of unresolved promises that resolve to documents this could refresh from.
     * @returns {Promise<RefreshSourceNode>[]}
     */
    get _refreshPromises() {
      const promises = [];
      if (this.parent.isSecret) { return promises; }
      if (this.parent._stats.compendiumSource) {
        promises.push(
          this._formatRefreshPromise(
            fromUuid(this.parent._stats.compendiumSource),
            "TERIOCK.DOCUMENT.FIELDS._stats.compendiumSource.label",
          ),
        );
      }
      if (this.parent._stats.duplicateSource) {
        promises.push(
          this._formatRefreshPromise(
            fromUuid(this.parent._stats.duplicateSource),
            "TERIOCK.DOCUMENT.FIELDS._stats.duplicateSource.label",
          ),
        );
      }
      promises.push(this._formatRefreshPromise(fromIdentifier(this.parent.identifier), "TERIOCK.COMMON.Identifier"));
      return promises;
    }

    /**
     * Whether this refreshes as a child of a recursive refresh.
     * @returns {boolean}
     */
    get _refreshRecursively() {
      return true;
    }

    /**
     * Format a refresh promise properly.
     * @param {Promise<TeriockActiveEffect|TeriockActor|TeriockItem|null>} document
     * @param {string} label
     * @returns {Promise<RefreshSourceNode>}
     */
    async _formatRefreshPromise(document, label) {
      return { document: await document, label: _loc(label) };
    }

    /**
     * Children that a refresh neither creates nor deletes.
     * @param {TeriockActiveEffect|TeriockActor|TeriockItem} _document - The document being refreshed from.
     * @param {(TeriockActiveEffect|TeriockItem)[]} _srcChildren - Children of the document being refreshed from.
     * @param {(TeriockActiveEffect|TeriockItem)[]} _dstChildren - Children of this document.
     * @returns {Set<TeriockActiveEffect|TeriockItem>}
     */
    _getRefreshExemptChildren(_document, _srcChildren, _dstChildren) {
      return new Set();
    }

    /**
     * Recursively gather the database operations needed to refresh this document from a source document.
     * @param {TeriockActiveEffect|TeriockActor|TeriockItem|null} document
     * @param {Partial<Teriock.System.RefreshOptions>} [options]
     * @returns {Promise<DatabaseWriteOperation[]>}
     */
    async _refreshOperations(document, options = {}) {
      const {
        createChildren = true,
        deleteChildren = true,
        fullOverride = false,
        recursive = true,
        updateChildren = true,
        updateDocument = true,
      } = options;
      const operations = [];
      const deletedIds = new Set();
      if (document && updateDocument) {
        const updateObject = this.toRefreshObject(document, options);
        updateObject._id = this.parent.id;
        delete updateObject.flags;
        for (const path of Object.values(this.metadata.pseudos)) {
          foundry.utils.setProperty(updateObject, path, _replace(foundry.utils.getProperty(updateObject, path)));
        }
        if (fullOverride) {
          updateObject.effects = _replace(updateObject.effects);
          updateObject.items = _replace(updateObject.items);
        }
        operations.push({
          action: "update",
          documentName: this.parent.documentName,
          pack: this.parent.pack ?? null,
          parent: this.parent.parent ?? null,
          updates: [updateObject],
        });
      }
      if (document && (createChildren || deleteChildren)) {
        const srcChildren = await this.#refreshChildren(document, fullOverride);
        const dstChildren = await this.#refreshChildren(this.parent, fullOverride);
        const srcKeys = new Set(srcChildren.map(c => c.identifier));
        const dstKeys = new Set(dstChildren.map(c => c.identifier));
        const exempt = this._getRefreshExemptChildren(document, srcChildren, dstChildren);
        if (createChildren) {
          const toCreate = srcChildren.filter(c => !dstKeys.has(c.identifier) && !exempt.has(c));
          const createMap = Object.groupBy(toCreate, c => c.documentName);
          for (const [documentName, docs] of Object.entries(createMap)) {
            operations.push(
              this.parent.getCreateChildDocumentsOperation(documentName, docs.map(d => d.toObject(true))),
            );
          }
        }
        if (deleteChildren) {
          const toDelete = dstChildren.filter(c => !srcKeys.has(c.identifier) && !exempt.has(c));
          for (const doc of toDelete) { deletedIds.add(doc.id); }
          const deleteMap = Object.groupBy(toDelete, c => c.documentName);
          for (const [documentName, docs] of Object.entries(deleteMap)) {
            operations.push(this.parent.getDeleteChildDocumentsOperation(documentName, docs.map(d => d.id)));
          }
        }
      }
      if (recursive || updateChildren) {
        // Children queued for creation are skipped.
        const children = await this.#refreshChildren(this.parent, fullOverride && this.metadata.tags.hierarchy);
        for (const child of children) {
          if (deletedIds.has(child.id) || !child.system._refreshRecursively) { continue; }
          const childSource = await fromUuid(child._stats.compendiumSource) ?? await fromIdentifier(child.identifier);
          operations.push(
            ...await child.system._refreshOperations(childSource, {
              createChildren: recursive && createChildren,
              deleteChildren: recursive && deleteChildren,
              recursive,
              updateChildren: recursive && updateChildren,
              updateDocument: updateChildren,
            }),
          );
        }
      }
      return operations.filter(Boolean);
    }

    /**
     * Get an array of documents which can be used to refresh this from.
     * @returns {Promise<RefreshSourceNode[]>}
     */
    async getRefreshSources() {
      const resolvedNodes = await Promise.all(this._refreshPromises);
      return resolvedNodes.filter(n => n.document?.isViewer && n.document.uuid !== this.parent.uuid);
    }

    /**
     * Refresh this document (and optionally its children) from a source document. All the required database
     * operations are gathered recursively and submitted as one batched request.
     * @param {TeriockActiveEffect|TeriockActor|TeriockItem} document
     * @param {Partial<Teriock.System.RefreshOptions>} [options]
     * @returns {Promise<void>}
     */
    async refreshFromSource(document, options = {}) {
      const operations = await this._refreshOperations(document, options);
      if (operations.length) { await foundry.documents.modifyBatch(consolidateWriteOperations(operations)); }
    }

    /**
     * Get a refresh object from a document with the same type as this one.
     * @param {TeriockActiveEffect|TeriockActor|TeriockItem} document
     * @param {Partial<Teriock.System.RefreshOptions>} [options]
     * @returns {object}
     */
    toRefreshObject(document, options = {}) {
      const obj = document?.toObject(true) ?? {};
      deleteProperties(obj, ...DEFAULT_PRESERVE_ON_REFRESH);
      if (options.fullOverride) { return obj; }
      deleteProperties(obj, "effects", "items", "system.preservedPaths");
      const { preservedPaths = [] } = options;
      for (const path of [...this.metadata.preserveOnRefresh, ...this._source.preservedPaths, ...preservedPaths]) {
        const value = foundry.utils.getProperty(this.parent._source, path);
        const parentPath = path.split(".").slice(0, -1).join(".");
        if (value === undefined || (parentPath && !foundry.utils.hasProperty(obj, parentPath))) {
          foundry.utils.deleteProperty(obj, path);
        } else { foundry.utils.setProperty(obj, path, foundry.utils.deepClone(value)); }
      }
      return obj;
    }
  }

  return RefreshSystem;
}
