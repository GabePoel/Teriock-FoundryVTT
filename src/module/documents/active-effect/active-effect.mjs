import { TeriockTextEditor } from "../../applications/ux/_module.mjs";
import { BaseRoll } from "../../dice/rolls/_module.mjs";
import { consolidateWriteOperations, mixClasses } from "../../utils/_module.mjs";
import { TypeCollection } from "../collections/_module.mjs";
import { BaseDocumentMixin, ChildDocumentMixin, CommonDocumentMixin } from "../mixins/_module.mjs";

const { ActiveEffect } = foundry.documents;

/**
 * @import { MultiChangeField } from "../../data/fields/_module.mjs";
 */

/**
 * The Teriock ActiveEffect implementation.
 * @extends {ActiveEffect}
 * @mixes BaseDocument
 * @mixes CommonDocument
 * @mixes ChildDocument
 */
export default class TeriockActiveEffect
  extends mixClasses(ActiveEffect, BaseDocumentMixin, CommonDocumentMixin, ChildDocumentMixin)
{
  /**
   * Apply a change which a {@link MultiChangeField} splits up. These are changes which apply to a bunch of different
   * paths that the field` designates. This is for things that change every tradecraft, every sense, both one and
   * two-handed damage, and other stuff like that. A change that's going to hit a bunch of things is denoted with a
   * wildcard.
   * @param {TeriockActor|TeriockItem|TeriockActiveEffect} targetDoc
   * @param {ActiveEffectChangeData} change
   * @param {Record<string, unknown>} changes
   * @param {object} [options]
   * @example Path to apply a bonus to all tradecrafts.
   * ```
   * system.tradecrafts.*.bonus
   * ```
   */
  static _applyChangeMulti(targetDoc, change, changes, options = {}) {
    const parts = change.key.split(".");
    const i = parts.indexOf("*");
    const field = targetDoc.system?.getFieldForProperty(parts.slice(1, i).join("."));
    if (!(field instanceof teriock.data.fields.MultiChangeField)) { return; }
    for (const path of field.changePaths) {
      const key = [...parts.slice(0, i), path, ...parts.slice(i + 1)].join(".");
      Object.assign(changes, this.applyChange(targetDoc, { ...change, key }, options));
    }
  }

  /** @inheritDoc */
  static _applyChangeUnguided(targetDoc, change, changes, options = {}) {
    // Apply changes that need to propagate to other fields without targeting an actual path.
    if (change.key.includes(".*")) { return this._applyChangeMulti(targetDoc, change, changes, options); }
    // Restrict changes to just structured data fields, flags, and token properties. Yoinked from Ryuutama.
    if (!change.key || !(change.key.startsWith?.("flags.") || (targetDoc.documentName === "Token"))) { return; }
    return super._applyChangeUnguided(targetDoc, change, changes, options);
  }

  /**
   * @inheritDoc
   * @category Dependents
   */
  static async _onCreateOperation(documents, operation, user) {
    await super._onCreateOperation(documents, operation, user);
    const editable = documents.filter(d => d.actor && d.checkEditor(user));
    const operations =
      (await Promise.all(
        editable.map(d =>
          d.system.getCreateOperations(operation.teriock?.dependents?.[d.id], {
            teriock: { interactive: operation.teriock?.interactive },
          })
        ),
      )).flat();
    if (operations.length) { foundry.documents.modifyBatch(consolidateWriteOperations(operations)); }
  }

  /**
   * @inheritDoc
   * @category Dependents
   */
  static async _onDeleteOperation(documents, operation, user) {
    await super._onDeleteOperation(documents, operation, user);
    const editable = documents.filter(d => d.actor && d.checkEditor(user));
    editable.sort((a, b) => b._stats.createdTime - a._stats.createdTime);
    const operations = editable.flatMap(
      d => [
        ...(d.system.isMorph ? d.system.getMorphOperations(false) : []),
        d.dependents.size
          ? d.getDeleteDependentDocumentsOperation("Item", d.dependents.map(i => i.id), {
            teriock: { interactive: operation.teriock?.interactive },
          })
          : null,
      ]
    );
    if (operations.length) { foundry.documents.modifyBatch(consolidateWriteOperations(operations)); }
  }

  /** @inheritDoc */
  static async _onUpdateOperation(documents, operation, user) {
    await super._onUpdateOperation(documents, operation, user);
    const toggled = documents.filter(d =>
      d.actor && d.checkEditor(user) && d.system.isMorph
      && foundry.utils.hasProperty(operation.updates.find(u => u._id === d.id) ?? {}, "disabled")
    );
    toggled.sort((a, b) => b._stats.createdTime - a._stats.createdTime);
    const operations = toggled.flatMap(d => d.system.getMorphOperations(!d.disabled));
    if (operations.length) { foundry.documents.modifyBatch(consolidateWriteOperations(operations)); }
  }

  /** @inheritDoc */
  static applyChange(targetDoc, change, options = {}) {
    const fixedPaths = foundry.utils.getProperty(targetDoc, TERIOCK.CONFIG.path.fixed.fieldPath);
    if (fixedPaths?.some(p => change.key === p || change.key.startsWith(`${p}.`))) { return {}; }
    const changed = super.applyChange(targetDoc, change, options);
    if (changed[change.key] === undefined) { delete changed[change.key]; }
    return changed;
  }

  /** @inheritDoc */
  static migrateData(source, options) {
    if (source.type === "ability" && source.system && !options?.partial) {
      const sections = Object.entries(TERIOCK.CONFIG.section).filter(([, { migrationPath }]) => migrationPath);
      const texts = Object.fromEntries(
        sections.map(([key, { migrationPath }]) => [key, foundry.utils.getProperty(source, migrationPath)]),
      );
      const base = source.system.overview?.base;
      if (base !== undefined || Object.values(texts).some(t => t !== undefined)) {
        const current = source.description ?? "";
        const body = base && !current.includes(base) ? current + base : current;
        source.description = sections.reduce((description, [key]) => {
          if (!texts[key] || body.includes(`data-section="${key}"`)) { return description; }
          return TeriockTextEditor.addSection(description, key, texts[key]);
        }, body);
        for (const [, { migrationPath }] of sections) { foundry.utils.deleteProperty(source, migrationPath); }
        delete source.system.overview;
        delete source.system.results;
      }
    }
    return super.migrateData(source, options);
  }

  /** @inheritDoc */
  get _childrenSource() {
    return [...super._childrenSource, ...this.dependents.contents];
  }

  /** @inheritDoc */
  get isExpiryTrackable() {
    if (this.metadata.tags.untrackable) { return false; }
    return super.isExpiryTrackable;
  }

  /**
   * Whether this effect is past its duration.
   * @returns {boolean}
   */
  get isPastDuration() {
    const { expired, remaining } = this.duration;
    return expired && (remaining <= 0 || remaining === Infinity);
  }

  /**
   * Whether this effect is a reference and not "real". Lazily recomputed.
   * @returns {boolean}
   */
  get isReference() {
    return this._cache.isReference ??= Boolean(this.system.isReference);
  }

  /**
   * Whether this is a status effect. Lazily computed. Doesn't need to be recomputed since ID doesn't change.
   * @returns {boolean}
   */
  get isStatus() {
    if (this._cache.isStatus === undefined) {
      this._cache.isStatus = Object.values(CONFIG.statusEffects).some(s => s?._id === this.id);
    }
    return this._cache.isStatus;
  }

  /** @inheritDoc */
  get isTemporary() {
    if (this.metadata.tags.untrackable) { return false; }
    return super.isTemporary;
  }

  /**
   * The time remaining before this effect expires, as a string.
   * @returns {string|null}
   */
  get remainingString() {
    return this.duration.remaining < Infinity ? this.duration.label : _loc("TERIOCK.EFFECT.NoTimeLimit");
  }

  /**
   * @inheritDoc
   * @category Dependents
   */
  _configure(options = {}) {
    Object.defineProperties(this, {
      /**
       * Collection of the Items that depend on this even though they are embedded in a parallel Collection.
       * @type {TypeCollection<TeriockItem>}
       */
      dependents: { value: new TypeCollection(this, [], { documentClass: Item.implementation }), writable: false },
    });
    super._configure(options);
  }

  /**
   * @inheritDoc
   * @category Dependents
   */
  async _preCreate(data, options, user) {
    const yes = await super._preCreate(data, options, user);
    if (yes === false) { return false; }

    const dependents = foundry.utils.getProperty(this, "flags._teriock.dependents") ?? [];
    foundry.utils.setProperty(options, `teriock.dependents.${this._id}`, dependents);
  }

  /** @inheritDoc */
  async _preUpdate(changes, options, user) {
    const yes = await super._preUpdate(changes, options, user);
    if (yes === false) { return false; }

    // Intercept automatic duration expiration and show a chat message instead.
    if (!this.actor || !changes.duration?.expired || this.duration.expired) { return; }
    const chatData = this.actor.prepareTriggeredChatData(_loc("EFFECT.DURATION.Label"), this, "expiration");
    chatData.system.activations.push(
      new teriock.data.pseudoDocuments.activations.ExpirationActivation({ effect: this.uuid }),
    );
    await this.actor.createTriggeredMessages({ chatDataBySource: { [this.uuid]: chatData } });
  }

  /** @inheritDoc */
  *allApplicableEffects() {
    yield this;
  }

  /**
   * Create multiple dependent Document instances in this document's actor using provided input data. All
   * created documents will be dependent on this one. The operation fails silently if this does not have an actor.
   * @param {"Item"} embeddedName
   * @param {object[]} data
   * @param {Partial<DatabaseCreateOperation & Teriock.Database._DatabaseWriteOperation>} operation
   * @returns {Promise<(TeriockActiveEffect|TeriockItem)[]>}
   */
  async createDependentDocuments(embeddedName, data = [], operation = {}) {
    const op = this.getCreateDependentDocumentsOperation(embeddedName, data, operation);
    if (!op) { return []; }
    const out = await foundry.documents.modifyBatch([op]);
    return out[0];
  }

  /** @inheritDoc */
  getChangesFromEffect(effect) {
    return effect.system.selfChanges;
  }

  /**
   * @inheritDoc
   * @category Dependents
   */
  getCreateChildDocumentsOperation(embeddedName, data = [], operation = {}) {
    if (embeddedName === "Item") { return this.getCreateDependentDocumentsOperation(embeddedName, data, operation); }
    return super.getCreateChildDocumentsOperation(embeddedName, data, operation);
  }

  /**
   * Get the operation to create dependent Documents in this document's actor. Returns null if this does not have
   * an actor, so that the operation fails silently.
   * @param {"Item"} embeddedName
   * @param {object[]} data
   * @param {Partial<DatabaseCreateOperation & Teriock.Database._DatabaseWriteOperation>} operation
   * @returns {Partial<DatabaseCreateOperation & Teriock.Database._DatabaseWriteOperation>|null}
   * @category Dependents
   */
  getCreateDependentDocumentsOperation(embeddedName, data = [], operation = {}) {
    if (!this.actor) { return null; }
    data = foundry.utils.deepClone(data);
    for (const d of data) { foundry.utils.setProperty(d, "system._dep", this.id); }
    return {
      ...operation,
      action: "create",
      data,
      documentName: embeddedName,
      pack: this.actor.pack,
      parent: this.actor,
    };
  }

  /** @inheritDoc */
  getDeleteChildDocumentsOperation(embeddedName, ids = [], operation = {}) {
    if (embeddedName === "Item") { return this.getDeleteDependentDocumentsOperation(embeddedName, ids, operation); }
    return super.getDeleteChildDocumentsOperation(embeddedName, ids, operation);
  }

  /**
   * Get the operation to delete dependent Documents from this document's actor. Returns null if this does not have
   * an actor, so that the operation fails silently.
   * @param {"Item"} embeddedName
   * @param {ID<TeriockActiveEffect|TeriockItem>[]} ids
   * @param {Partial<DatabaseDeleteOperation & Teriock.Database._DatabaseWriteOperation>} operation
   * @returns {Partial<DatabaseDeleteOperation & Teriock.Database._DatabaseWriteOperation>|null}
   */
  getDeleteDependentDocumentsOperation(embeddedName, ids = [], operation = {}) {
    if (!this.actor) { return null; }
    return {
      ...operation,
      action: "delete",
      documentName: embeddedName,
      ids,
      pack: this.actor.pack,
      parent: this.actor,
    };
  }

  /** @inheritDoc */
  getUpdateChildDocumentsOperation(embeddedName, updates = [], operation = {}) {
    if (embeddedName === "Item") { return this.getUpdateDependentDocumentsOperation(embeddedName, updates, operation); }
    return super.getUpdateChildDocumentsOperation(embeddedName, updates, operation);
  }

  /**
   * Get the operation to update dependent Documents in this document's actor. Returns null if this does not have
   * an actor, so that the operation fails silently.
   * @param {"Item"} embeddedName
   * @param {object[]} updates
   * @param {Partial<DatabaseUpdateOperation & Teriock.Database._DatabaseWriteOperation>} operation
   * @returns {Partial<DatabaseUpdateOperation & Teriock.Database._DatabaseWriteOperation>|null}
   */
  getUpdateDependentDocumentsOperation(embeddedName, updates = [], operation = {}) {
    if (!this.actor) { return null; }
    return {
      ...operation,
      action: "update",
      documentName: embeddedName,
      pack: this.actor.pack,
      parent: this.actor,
      updates,
    };
  }

  /** @inheritDoc */
  isExpiryEvent(event, context) {
    if (this.system.expirations?.active.some(e => e.afterDuration)) { return false; }
    return super.isExpiryEvent(event, context);
  }

  /** @inheritDoc */
  resetChildMaps() {
    super.resetChildMaps();
    delete this._cache.isReference;
  }

  /** @inheritDoc */
  selectInheritedChanges(inherited) {
    return this.type === "ability" ? (inherited.ability ?? []) : [];
  }

  /** @inheritDoc */
  shouldApplyChange(change, options) {
    if (!super.shouldApplyChange(change, options)) { return false; }
    if (
      change.automationId
      && (this.system.isPassive === false || !this.system.automations.get(change.automationId)?.active)
    ) {
      return false;
    }
    return BaseRoll.qualify(change.qualifier ?? "1", options?.replacementData);
  }

  /**
   * @inheritDoc
   * @category Dependents
   */
  toObject(source = true) {
    return Object.assign(super.toObject(source), { dependents: this.dependents.map(d => d.toObject(source)) });
  }
}
