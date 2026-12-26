import { mixClasses, runExternalAdvancements } from "../../../utils/_module.mjs";
import { DragDropApplicationMixin } from "../../api/mixins/_module.mjs";
import { TeriockDragDrop, TeriockTextEditor } from "../../ux/_module.mjs";

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 */

const CHILD_DOCUMENT_TYPES = ["ActiveEffect", "Actor", "Item"];

/**
 * Mixin adding drag-and-drop handling to sheets.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function DragDropSheetMixin(Base) {
  /**
   * @mixes DragDropApplication
   * @mixin
   * @property {TeriockActiveEffect|TeriockActor|TeriockItem} document
   */
  class DragDropSheet extends mixClasses(Base, DragDropApplicationMixin) {
    /** @type {Partial<ApplicationConfiguration & Teriock.Application._ApplicationConfiguration>} */
    static DEFAULT_OPTIONS = {
      teriock: {
        dragDrop: {
          dropBehavior: { child: true, effect: "copy", inherit: false },
          style: { maximizeOnDragEnter: true, minimizeOnDragStart: true, styleDropTarget: true },
        },
      },
    };

    /**
     * Whether a drop should be performed by moving a sub.
     * @param {TeriockActiveEffect|TeriockActor|TeriockItem} droppedDocument
     * @param {Teriock.Application.DropEffect} dropEffect
     * @returns {boolean}
     * @category Hierarchy
     */
    #isSubMove(droppedDocument, dropEffect) {
      if (dropEffect !== "move" || !droppedDocument.documentMetadata?.hierarchy) { return false; }
      if (this.#subMoveTarget(droppedDocument) === (droppedDocument.system._sup || null)) { return false; }
      if (droppedDocument.documentName === this.document.documentName) {
        return droppedDocument.parent === this.document.parent && droppedDocument.pack === this.document.pack;
      }
      return droppedDocument.parent === this.document;
    }

    /**
     * Moves a sub.
     * @param {TeriockActiveEffect|TeriockActor|TeriockItem} droppedDocument
     * @param {boolean} interactive
     * @returns {Promise<void>}
     * @category Hierarchy
     */
    async #onMoveSub(droppedDocument, interactive) {
      await foundry.documents.modifyBatch([{
        action: "update",
        documentName: droppedDocument.documentName,
        pack: droppedDocument.pack,
        parent: droppedDocument.parent,
        teriock: { interactive, notifyOnFailure: true },
        updates: [{ _id: droppedDocument.id, "system._sup": this.#subMoveTarget(droppedDocument) }],
      }]);
    }

    /**
     * The sup a dropped document would be given by a sub move.
     * @param {TeriockActiveEffect|TeriockActor|TeriockItem} droppedDocument
     * @returns {ID<TeriockActiveEffect|TeriockActor|TeriockItem>|null}
     * @category Hierarchy
     */
    #subMoveTarget(droppedDocument) {
      return droppedDocument.documentName === this.document.documentName ? this.document.id : null;
    }

    /**
     * Document names that may be dropped onto the sheet.
     * @returns {string[]}
     */
    get _droppableDocumentNames() {
      return this.options.teriock.dragDrop.dropBehavior.child ? CHILD_DOCUMENT_TYPES : CONST.ALL_DOCUMENT_TYPES;
    }

    /** @inheritDoc */
    _canSort() {
      return this.isEditable;
    }

    /** @inheritDoc */
    _dropEffect(event) {
      if (TeriockDragDrop.dragStartApplication === this) {
        return this._sortSource ? super._dropEffect(event) : "none";
      }
      const dropEffect = this._payloadDropEffect();
      return this._validateDrop({ dropEffect, notify: false }) ? dropEffect : "none";
    }

    /** @inheritDoc */
    _getDropRejections({ document, dropEffect, notify }) {
      const { child } = this.options.teriock.dragDrop.dropBehavior;
      // no sort
      const rejections = {
        ...super._getDropRejections({ document, dropEffect, notify }),
        notEditable: () => !this.isEditable,
        documentName: () => !this._droppableDocumentNames.includes(document.documentName),
      };
      if (!CHILD_DOCUMENT_TYPES.includes(document.documentName)) { return rejections; }
      // no sort
      const childRejections = {
        self: () => document === this.document,
        childType: () =>
          child
          && !this.document?.constructor?.validateChildType?.(this.document, document, {
            teriock: { notifyOnFailure: notify },
          }),
        viewer: () => !document.isViewer,
        move: () => dropEffect === "move" && !document.isOwner,
        cyclic: () =>
          this.#isSubMove(document, dropEffect) && document.constructor.checkIfCyclic(this.document, document)
          && { sub: document.name, sup: this.document.name },
        existing: () => document.parent === this.document && !this.#isSubMove(document, dropEffect),
      };
      return { ...rejections, ...childRejections };
    }

    /** @inheritDoc */
    _onDragStart(event) {
      if (event.dataTransfer.effectAllowed === "uninitialized") { event.dataTransfer.effectAllowed = "copyMove"; }
      super._onDragStart(event);
    }

    /** @inheritDoc */
    async _onDrop(event) {
      const sorting = Boolean(this._sortSource);
      await super._onDrop(event);
      if (!sorting) { await this._onDropData(event, TeriockTextEditor.getDragEventData(event)); }
    }

    /**
     * Handles dropping of potential children.
     * @param {DragEvent} event
     * @param {Teriock.Application.DropData<TeriockActiveEffect|TeriockActor|TeriockItem>} dropData
     * @returns {Promise<void>}
     */
    async _onDropChild(event, dropData) {
      // Recompute `dropEffect` in case the browser didn't report it properly.
      const dropEffect = this._dropEffect(event);
      const Cls = foundry.utils.getDocumentClass(dropData.type);
      const doc = await Cls?.fromDropData(dropData);
      const interactive = dropData.interactive ?? true;
      if (!this._validateDrop({ document: doc, dropEffect })) { return; }
      if (this.#isSubMove(doc, dropEffect)) { return this.#onMoveSub(doc, interactive); }

      const obj = doc.toObject(true);
      foundry.utils.setProperty(obj, "system._sup", null);
      if (doc.inCompendium && !doc._stats.compendiumSource) { obj["_stats.compendiumSource"] = doc.uuid; }
      if (interactive && (await doc.system.runAdvancementsOnData?.(obj, { parent: this.document })) === false) {
        return;
      }
      const operations = [
        this.document.getCreateChildDocumentsOperation(doc.documentName, [obj], {
          teriock: { interactive, notifyOnFailure: true },
        }),
      ];
      if (dropEffect === "move" && doc.isOwner && !(doc.inCompendium && doc.pack !== this.document.pack)) {
        operations.push({
          action: "delete",
          documentName: doc.documentName,
          ids: [doc.id],
          pack: doc.pack,
          parent: doc.parent,
          teriock: { notifyOnFailure: true },
        });
      }
      const [created] = await foundry.documents.modifyBatch(operations.filter(Boolean));
      if (interactive) { await runExternalAdvancements(created ?? []); }
    }

    /**
     * Data from outside the sheet being dropped into it.
     * @param {DragEvent} event
     * @param {Teriock.Application.DropData<*>} dropData
     * @returns {Promise<void>}
     */
    async _onDropData(event, dropData) {
      if (this.options.teriock.dragDrop.dropBehavior.child && CHILD_DOCUMENT_TYPES.includes(dropData.type)) {
        await this._onDropChild(event, dropData);
      }
    }

    /** @inheritDoc */
    async _onSortDrop({ element, parent: origin }) {
      const container = element.parentElement;
      const elements = Array.from(container.children).filter(el => el.dataset.uuid);
      if (container.hasAttribute("data-sort-descending")) { elements.reverse(); }
      const docs = elements.map(el => this.document.fetchFromUuidSync(el.dataset.uuid));
      const index = elements.indexOf(element);
      const source = docs[index];
      if (!source) { return; }
      const target = docs[index + 1] ?? docs[index - 1] ?? null;
      const moved = container === origin ? {} : { parentId: container.dataset.parentId ?? null };
      const siblings = docs.filter(d => d && d !== source);
      const sorting = foundry.utils.performIntegerSort(source, {
        siblings,
        sortBefore: target === docs[index + 1],
        target,
      });
      const groups = Map.groupBy(
        sorting,
        s => s.target instanceof foundry.abstract.Document ? s.target.parent : s.target.controller,
      );
      for (const [parent, group] of groups) {
        const { constructor: cls, pack } = group[0].target;
        const updates = group.map(s => ({ _id: s.target.id, ...s.update, ...(s.target === source ? moved : {}) }));
        await cls.updateDocuments(updates, { pack, parent });
      }
    }
  }

  return DragDropSheet;
}
