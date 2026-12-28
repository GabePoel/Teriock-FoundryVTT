import { BaseAdvancement } from "../../data/pseudo-documents/advancements/abstract/_module.mjs";
import { mergeMetadata, mixClasses } from "../../utils/_module.mjs";
import { ChangeableDocumentMixin, HierarchyDocumentMixin } from "./_module.mjs";

const { hasProperty } = foundry.utils;

/**
 * Mixin for common functions used across document classes embedded in actorsUuids.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function ChildDocumentMixin(Base) {
  /**
   * @mixes HierarchyDocument
   * @mixes ChangeableDocument
   * @mixin
   * @implements {Teriock.Functionality.Usable}
   */
  class ChildDocument extends mixClasses(Base, HierarchyDocumentMixin, ChangeableDocumentMixin) {
    /** @inheritDoc */
    static documentMetadata = mergeMetadata(super.documentMetadata, { child: true });

    /** @inheritDoc */
    static async _onCreateOperation(documents, operation, user) {
      await super._onCreateOperation(documents, operation, user);
      if (operation.teriock?.interactive && user.id === game.user.id) { BaseAdvancement.runExternal(documents); }
    }

    /** @inheritDoc */
    static async _onDeleteOperation(documents, operation, user) {
      await super._onDeleteOperation(documents, operation, user);
      if (operation.teriock?.interactive && user.id === game.user.id) { BaseAdvancement.undoExternal(documents); }
    }

    /** @inheritDoc */
    static async _preDeleteOperation(documents, operation, user) {
      const yes = await super._preDeleteOperation(documents, operation, user);
      if (yes === false) { return false; }

      const collection = documents[0]?.collection;
      const removed = operation.ids.map(id => collection?.get(id)).filter(d => d?.elder);
      await Promise.all(removed.map(d => d.fireTrigger("removeFromParent")));
    }

    /** @inheritDoc */
    static async _preUpdateOperation(documents, operation, user) {
      const yes = await super._preUpdateOperation(documents, operation, user);
      if (yes === false) { return false; }

      const updates = new Map(operation.updates.map(u => [u._id, u]));
      const moved = documents.filter(d => d.elder && hasProperty(updates.get(d._id) ?? {}, "system._sup"));
      await Promise.all(moved.map(d => d.fireTrigger("removeFromParent")));
    }

    /** @inheritDoc */
    static async validateRelationship(sup, sub, operation) {
      if (!this.validateChildType(sup, sub, operation)) { return false; }
      return super.validateRelationship(sup, sub, operation);
    }

    /**
     * Checks if the document is suppressed.
     * @returns {boolean}
     */
    get isSuppressed() {
      return this.system.isSuppressed || super.isSuppressed;
    }

    /** @inheritDoc */
    _onCreate(data, options, userId) {
      super._onCreate(data, options, userId);
      this.actor?.system.postUpdate(userId);
      if (this.checkEditor(userId) && this.elder) { this.fireTrigger("addToParent"); }
    }

    /** @inheritDoc */
    _onDelete(options, userId) {
      super._onDelete(options, userId);
      this.actor?.system.postUpdate(userId);
    }

    /** @inheritDoc */
    _onUpdate(changed, options, userId) {
      super._onUpdate(changed, options, userId);
      const { childTypes } = this.system;
      if (!this.checkEditor(userId)) { return; }
      if (this.elder && hasProperty(changed, "system._sup")) { this.fireTrigger("addToParent"); }
      if (!childTypes) { return; }
      const invalid = this.subs.filter(s => !childTypes.includes(s.type));
      if (invalid.length) { this.deleteChildDocuments(this.documentName, invalid.map(s => s._id)); }
    }

    /** @inheritDoc */
    async toTooltip(data = {}, options = {}) {
      data.tips ??= this.system.getVisibleTips("tooltips");
      return super.toTooltip(data, options);
    }

    /** @inheritDoc */
    async use(options = {}) {
      await this.system.execute(options);
    }
  }

  return ChildDocument;
}
