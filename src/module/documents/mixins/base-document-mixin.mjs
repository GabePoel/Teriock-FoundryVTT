import { default as thumbnailMigrations } from "../../../json/thumbnail-migrations.json" with { type: "json" };
import { TeriockTextEditor } from "../../applications/ux/_module.mjs";
import { AbstractDataMixin, PseudoControllerDataMixin } from "../../data/mixins/_module.mjs";
import { checkFieldVisibility, createElement, makeIconClass, mixClasses, systemPath } from "../../utils/_module.mjs";

const { FormDataExtended } = foundry.applications.ux;

/**
 * @import { ApplicationRenderOptions } from "@client/applications/_types.mjs";
 * @import { DialogV2RenderCallback } from "@client/applications/api/dialog.mjs";
 * @import { Document } from "@common/abstract/_module.mjs";
 * @import { DatabaseCreateOperation, DatabaseDeleteOperation, DatabaseUpdateOperation, DatabaseWriteOperation } from "@common/abstract/_types.mjs";
 * @import { TeriockActiveEffect, TeriockActor, TeriockItem } from "../_module.mjs";
 * @import { DocumentHTMLEmbedConfig, EnrichmentOptions } from "@client/applications/ux/text-editor.mjs";
 */

/**
 * Base mixin.
 * @template {MixinBase<typeof Document>} T
 * @param {T} Base
 */
export default function BaseDocumentMixin(Base) {
  /**
   * @mixes AbstractData
   * @mixes PseudoControllerData
   * @mixin
   */
  class BaseDocument extends mixClasses(Base, AbstractDataMixin, PseudoControllerDataMixin) {
    /**
     * Metadata that Teriock uses but Foundry doesn't.
     * @type {Teriock.Metadata.DocumentMetadata}
     */
    static documentMetadata = Object.freeze({
      child: false,
      hierarchy: false,
      identifier: { depth: 0, track: false, trackEmbeds: false },
      tooltip: false,
    });

    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.DOCUMENT"];

    /**
     * Mutate an operation that's being conducted as the GM.
     * @param {DatabaseWriteOperation & Teriock.System._Operation} operation
     * @category Delegation
     */
    static _cleanGMOperation(operation) {
      delete operation.asGM;
      if (operation.parent) {
        operation.parentUuid = operation.parent.uuid;
        delete operation.parent;
      }
    }

    /**
     * @inheritDoc
     * @param {TeriockItem[]} documents
     * @param {DatabaseCreateOperation & Teriock.System._CreateOperation} operation
     * @param {TeriockUser} user
     * @returns {Promise<void>}
     */
    static async _onCreateOperation(documents, operation, user) {
      await this._onWriteOperation(documents, operation, user);
      return super._onCreateOperation(documents, operation, user);
    }

    /**
     * @inheritDoc
     * @param {TeriockItem[]} documents
     * @param {DatabaseDeleteOperation & Teriock.System._Operation} operation
     * @param {TeriockUser} user
     * @returns {Promise<void>}
     */
    static async _onDeleteOperation(documents, operation, user) {
      await this._onWriteOperation(documents, operation, user);
      // Delete macros created by hotbar drops for this document
      if (game.user.isActiveGM) {
        const uuids = new Set();
        for (const doc of documents) {
          uuids.add(doc.uuid);
          for (const c of Object.values(doc.collections)) {
            for (const d of c) { uuids.add(d.uuid); }
          }
        }
        const ids = game.macros.filter(m => uuids.has(m.getFlag("teriock", "macroDocumentUuid"))).map(m => m.id);
        if (ids.length) { await foundry.utils.getDocumentClass("Macro").deleteDocuments(ids); }
      }
      return super._onDeleteOperation(documents, operation, user);
    }

    /**
     * @inheritDoc
     * @param {TeriockItem[]} documents
     * @param {DatabaseUpdateOperation & Teriock.System._Operation} operation
     * @param {TeriockUser} user
     * @returns {Promise<void>}
     */
    static async _onUpdateOperation(documents, operation, user) {
      await this._onWriteOperation(documents, operation, user);
      return super._onUpdateOperation(documents, operation, user);
    }

    /**
     * Post-process any write operation, reacting to database changes which have occurred. Post-operation events
     * occur for all connected clients. This is up to individual document classes to implement.
     * @param {TeriockDocument[]} _documents
     * @param {DatabaseWriteOperation & Teriock.System._Operation} _operation
     * @param {TeriockUser} _user
     * @returns {Promise<void>}
     */
    static async _onWriteOperation(_documents, _operation, _user) {}

    /**
     * @inheritDoc
     * @param {object} [data]
     * @param {DatabaseCreateOperation} [createOptions]
     * @param {object} [options={}]
     * @param {{id: string; name: string}[]} [options.folders]
     * @param {string[]} [options.types]
     * @param {string} [options.template]
     * @param {object} [options.context]
     * @param {object} [options.nameContext={}] - Additional context for the default name.
     * @param {DialogV2RenderCallback} [options.render]
     * @param {ApplicationRenderOptions} [renderOptions]
     * @returns {Promise<Document|null>}
     * @version 371
     */
    static async createDialog(
      data = {},
      createOptions = {},
      { nameContext = {}, render, types, ...options } = {},
      renderOptions = {},
    ) {
      const { pack, parent } = createOptions;
      if (!game.settings.get("teriock", "developerMode")) {
        types ??= this.TYPES;
        types = types?.filter(t => !CONFIG[this.documentName]?.dataModels?.[t]?.metadata?.tags?.developer);
      }
      const typeConfig = type => CONFIG[(type ? this.getTypeClass(type) : this).documentName];
      const defaultName = (type, system) =>
        this.getTypeClass(type).defaultName({ ...system, ...nameContext, pack, parent, type });
      const typeIcon = type => typeConfig(type).typeIcons?.[type] ?? typeConfig(type).sidebarIcon;
      return super.createDialog(data, createOptions, {
        // Replace the default change type listener so that we can have custom default names and icons and also have the
        // selected type's system update the dialog.
        render: (event, dialog) => {
          render?.(event, dialog);
          const form = dialog.element.querySelector("form");
          const typeGroup = form.elements.type?.closest(".form-group");
          const typeHint = typeGroup?.querySelector(".hint") ?? createElement("p", { className: "hint" });
          typeGroup?.after(typeHint);
          let previousType;
          const onChange = () => {
            const type = form.elements.type?.value || data.type || typeConfig().defaultType;
            if (type !== previousType) {
              previousType = type;
              for (const element of form.querySelectorAll("[data-system-field]")) { element.remove(); }
              typeHint.textContent = _loc(typeConfig(type).typeHints?.[type]);
              dialog.window.icon.className = `window-icon ${typeIcon(type)}`;
            }
            if (form.elements.name) {
              const { system } = foundry.utils.expandObject(new FormDataExtended(form).object);
              form.elements.name.placeholder = defaultName(type, system);
            }
            typeConfig(type).dataModels?.[type]?._onChangeCreateDialog?.(dialog);
          };
          onChange();
          form.addEventListener("input", onChange);
          const { ok } = dialog.options.buttons;
          const { callback } = ok;
          ok.callback = (event, button, d) => {
            const { name } = form.elements;
            if (name && !name.value.trim()) { name.value = name.placeholder; }
            return callback(event, button, d);
          };
        },
        ...options,
        types,
        window: { icon: typeIcon(data.type || typeConfig().defaultType), ...options.window },
      }, renderOptions);
    }

    /**
     * @param {object[]} data
     * @param {Partial<Omit<DatabaseCreateOperation, "data"> & Teriock.System._CreateOperation>} operation
     * @inheritDoc
     * @category Delegation
     */
    static async createDocuments(data = [], operation = {}) {
      if (operation.asGM && !game.user.isGM && !operation.dryRun) {
        this._cleanGMOperation(operation);
        const [uuids] =
          await game.users.queryGM("teriock.modifyBatch", {
            operations: [{ ...operation, action: "create", data, documentName: this.documentName }],
          }, { timeout: TERIOCK.CONST.WRITE_OPERATION_TIMEOUT }) ?? [];
        if (!uuids) { return data.map(_d => null); }
        return Promise.all(uuids.map(u => fromUuid(u)));
      }
      return super.createDocuments(data, operation);
    }

    /**
     * @inheritDoc
     * @param {object} [context]
     * @param {string} [context.type]
     * @param {Document|null} [context.parent]
     * @param {string|null} [context.pack]
     * @param {Set<string>} [context.takenNames]
     */
    static defaultName({ takenNames, ...context } = {}) {
      const { pack, parent, type } = context;
      let baseName = CONFIG[this.documentName].dataModels?.[type]?.defaultName?.(context);
      if (!baseName && !takenNames) { return super.defaultName(context); }
      baseName ||= _loc(CONFIG[this.documentName].typeLabels?.[type] ?? this.metadata.label);
      takenNames ??= new Set(
        (parent
          ? parent.getEmbeddedCollection(this.documentName)
          : pack
          ? game.packs.get(pack).index
          : game.collections.get(this.documentName))?.map(d => d.name),
      );
      let name = baseName;
      let index = 1;
      while (takenNames.has(name)) { name = `${baseName} (${++index})`; }
      return name;
    }

    /**
     * @param {string[]} ids
     * @param {Partial<Omit<DatabaseDeleteOperation, "ids"> & Teriock.System._Operation>} operation
     * @inheritDoc
     * @category Delegation
     */
    static async deleteDocuments(ids = [], operation = {}) {
      if (operation.asGM && !game.user.isGM && !operation.dryRun) {
        this._cleanGMOperation(operation);
        await game.users.queryGM("teriock.modifyBatch", {
          operations: [{ ...operation, action: "delete", documentName: this.documentName, ids }],
        }, { timeout: TERIOCK.CONST.WRITE_OPERATION_TIMEOUT });
        return ids.map(_d => null);
      }
      return super.deleteDocuments(ids, operation);
    }

    /**
     * The document class that creates documents of the given type.
     * @param {string} _type
     * @returns {typeof BaseDocument}
     */
    static getTypeClass(_type) {
      return this;
    }

    /** @inheritDoc */
    static migrateData(source, options) {
      const path = CONFIG[this.documentName]?.dataModels?.[source.type]?.metadata?.descriptionPath;
      if (path && typeof source.system?.instructions === "string" && !options?.partial) {
        const description = foundry.utils.getProperty(source, path) ?? "";
        if (source.system.instructions && !description.includes("notification instructions")) {
          const note = `<aside class="notification instructions">${source.system.instructions}</aside>`;
          foundry.utils.setProperty(source, path, note + description);
        }
        delete source.system.instructions;
      }
      const thumbnails = systemPath("assets/thumbnails/");
      const imgPaths = [
        "img",
        "prototypeToken.ring.subject.texture",
        "prototypeToken.texture.src",
        "ring.subject.texture",
        "system.img",
        "system.morph.img",
        "system.morph.ringImg",
        "texture.src",
        ...Object.keys(source.system?.affinities ?? {}).map(id => `system.affinities.${id}.img`),
      ];
      for (const imgPath of imgPaths) {
        const img = foundry.utils.getProperty(source, imgPath);
        const migrated = typeof img === "string" && img.startsWith(thumbnails)
          && thumbnailMigrations[img.slice(thumbnails.length)];
        if (migrated) { foundry.utils.setProperty(source, imgPath, thumbnails + migrated); }
      }
      return super.migrateData(source, options);
    }

    /**
     * @param {object[]} updates
     * @param {Partial<Omit<DatabaseUpdateOperation, "updates"> & Teriock.System._Operation>} operation
     * @inheritDoc
     * @category Delegation
     */
    static async updateDocuments(updates = [], operation = {}) {
      if (operation.asGM && !game.user.isGM && !operation.dryRun) {
        this._cleanGMOperation(operation);
        const [uuids] =
          await game.users.queryGM("teriock.modifyBatch", {
            operations: [{ ...operation, action: "update", documentName: this.documentName, updates }],
          }, { timeout: TERIOCK.CONST.WRITE_OPERATION_TIMEOUT }) ?? [];
        if (!uuids) { return updates.map(_d => null); }
        return Promise.all(uuids.map(u => fromUuid(u)));
      }
      return super.updateDocuments(updates, operation);
    }

    /**
     * Lazy store of lazy values cached on this document.
     * @returns {Teriock.Documents.DocumentCache}
     */
    get _cache() {
      return (this.__cache ??= {});
    }

    /**
     * We define a number of new ways that documents can be embedded but also want to allow for Foundry's default
     * handling in some cases. If this evaluates to a string it will try and build the embed of that type.
     * @returns {Teriock.Keys.EmbedType|null}
     */
    get _defaultEmbedType() {
      return this.system?._defaultEmbedType ?? null;
    }

    /**
     * Metadata that Teriock uses but Foundry doesn't.
     * @returns {Teriock.Metadata.DocumentMetadata}
     */
    get documentMetadata() {
      return this.constructor.documentMetadata;
    }

    /**
     * A modified version of this document's name that displays additional text if needed.
     * @returns {string}
     */
    get fullName() {
      return this.system?.fullName || this.name;
    }

    /**
     * Whether this is editable by the current user in its current state.
     * @returns {boolean}
     */
    get isEditable() {
      return this.isOwner && !this.compendium?.locked;
    }

    /**
     * Whether this document shouldn't have basic source information visible.
     * @returns {boolean}
     */
    get isSecret() {
      return game.user.isGM ? false : (this.system?.hasSecrets ?? false);
    }

    /**
     * If this is the top of an embedded document hierarchy.
     * @returns {boolean}
     */
    get isTop() {
      return !this.isEmbedded;
    }

    /**
     * Can this be viewed?
     * @returns {boolean}
     */
    get isViewer() {
      return this.testUserPermission(game.user, "LIMITED");
    }

    /**
     * That document that has the most control over this one.
     * @returns {Teriock.Hierarchy.SyncDoc<TeriockActiveEffect|TeriockActor|TeriockItem>}
     */
    get master() {
      return this.parent;
    }

    /**
     * The document type's metadata.
     * @returns {Teriock.Metadata.SystemMetadata|undefined}
     */
    get metadata() {
      return this.system?.constructor.metadata;
    }

    /**
     * The top document of this chain.
     * @returns {TeriockDocument}
     */
    get top() {
      if (this.isTop) { return this; }
      return this.parent.top;
    }

    /**
     * Whether this is the actual document persisted to the database and not a sneaky clone.
     * @returns {boolean}
     */
    get trackable() {
      return this.collection?.get(this.id) === this;
    }

    /**
     * An icon for this document type.
     * @returns {string|null}
     */
    get typeIcon() {
      const config = CONFIG[this.documentName];
      return this.system?.metadata?.icon ?? config?.typeIcons?.[this.type] ?? config?.sidebarIcon ?? null;
    }

    /**
     * A label for this document type.
     * @returns {string}
     */
    get typeLabel() {
      return _loc(CONFIG[this.documentName]?.typeLabels?.[this.type] ?? `DOCUMENT.${this.documentName}`);
    }

    /** @inheritDoc */
    async _buildEmbedHTML(config, options = {}) {
      if (config.type === "description") {
        const out = await this._embedDescription(config, options);
        if (out) { return out; }
      }
      if (config.type === "path") {
        const out = await this._embedPath(config, options);
        if (out) { return out; }
      }
      return super._buildEmbedHTML(config, options);
    }

    /**
     * Check whether it's valid for this document to be edited from another one. This is mainly intended for use
     * in {@link EmbeddableData.getEmbedContextMenuEntries}. If this document appears as an embedded card (via
     * `@EMBED`) or otherwise has its context menu entries shown in a sheet for some document, only some of them
     * should be visible.
     * @param {TeriockDocument} doc
     * @param {object} [options]
     * @param {boolean} [options.editable] - Require the document's sheet to be editable.
     * @param {boolean} [options.self] - Whether the document must or must not be this one.
     * @returns {boolean}
     */
    _checkValidEditorDocument(doc, options = {}) {
      const { editable = true, self = undefined } = options;
      if (self === false && doc === this) { return false; }
      if (self === true && doc !== this) { return false; }
      return (this.isOwner
        && (this.checkAncestor(doc) || this.master === doc || this === doc)
        && (doc?.sheet?.isEditable || !editable || this.metadata?.tags.applicable));
    }

    /**
     * Embed the description of this document.
     * @param {DocumentHTMLEmbedConfig & EnrichmentOptions} config
     * @param {EnrichmentOptions} [options]
     * @returns {Promise<HTMLElement|HTMLCollection|null>}
     */
    async _embedDescription(config, options = {}) {
      return this._embedPath({ ...config, path: this.system?._displayFieldDescription?.path }, options);
    }

    /**
     * Embed a specific HTML field of this document.
     * @param {DocumentHTMLEmbedConfig & EnrichmentOptions} config
     * @param {EnrichmentOptions} [options]
     * @returns {Promise<HTMLElement|HTMLCollection|null>}
     */
    async _embedPath(config, options = {}) {
      if (typeof config.path !== "string") { return null; }
      const field = this.getFieldForProperty(config.path);
      if (!(field instanceof foundry.data.fields.HTMLField)) { return null; }
      if (!checkFieldVisibility(field, this)) { return new foundry.applications.elements.HTMLDocumentEmbedElement(); }
      let raw = foundry.utils.getProperty(this, config.path);
      if (typeof raw !== "string") { return null; }
      if (config.type === "description") {
        const html = document.createElement("div");
        html.innerHTML = raw;
        const notes = Array.from(html.querySelectorAll(":scope > aside.notification"));
        const sections = Array.from(html.querySelectorAll(":scope > section[data-section]"));
        if (typeof config.note === "string") {
          html.innerHTML = notes.find(n => n.classList.contains(config.note))?.innerHTML ?? "";
        } else if (typeof config.section === "string" && config.section !== "description") {
          html.innerHTML = sections.find(s => s.dataset.section === config.section)?.innerHTML ?? "";
        } else {
          notes.filter(n => n.classList.contains("instructions")).forEach(n => n.remove());
          if (config.section === "description") { sections.forEach(s => s.remove()); }
        }
        raw = html.innerHTML;
      }
      options = { ...options, relativeTo: this };
      const {
        documents = options.documents,
        embeds = options.embeds,
        links = options.links,
        rolls = options.rolls,
        secrets = options.secrets ?? this.isOwner,
      } = config;
      foundry.utils.mergeObject(options, { documents, embeds, links, rolls, secrets });
      return foundry.utils.parseHTML(await TeriockTextEditor.enrichHTML(raw, options));
    }

    /**
     * Check whether the provided document or its index is an ancestor of this one.
     * @param {TeriockDocument|Teriock.Hierarchy.Index<TeriockDocument>} doc
     * @returns {boolean}
     */
    checkAncestor(doc) {
      if (doc?.uuid === this.uuid) { return true; }
      return this.parent?.checkAncestor(doc) || false;
    }

    /**
     * Check if the editing {@link TeriockUser} is the current one and owns this.
     * @param  {TeriockUser | ID<TeriockUser>} editor
     * @returns {boolean}
     */
    checkEditor(editor) {
      return game.user.id === (editor.id || editor._id || editor) && this.isOwner;
    }

    /**
     * Open an application to view this.
     * @returns {Promise<void>}
     */
    async display() {
      await this.sheet?.render(true);
    }

    /**
     * Duplicates the document within its parent.
     * @param {object} [data]
     * @returns {Promise<ChildDocument>}
     */
    async duplicate(data = {}) {
      return this.constructor.create(
        foundry.utils.mergeObject(this.toObject(true), {
          _stats: { duplicateSource: this.uuid },
          name: _loc("DOCUMENT.CopyOf", { name: this._source.name }),
          ...data,
        }),
        { keepCompetence: true, pack: this.pack, parent: this.parent },
      );
    }

    /**
     * Fetch a document from its UUID without rebuilding actor deltas if it's part of the same hierarchy as this one.
     * @param {UUID<TeriockDocument>} uuid
     * @param {object} [options]
     * @param {boolean} [options.invalid]
     * @returns {Promise<TeriockDocument|null>}
     */
    async fetchFromUuid(uuid, { invalid = false } = {}) {
      if (!uuid) { return null; }
      return this.fetchFromUuidSync(uuid, { invalid }) ?? fromUuid(uuid, { invalid });
    }

    /**
     * Synchronously fetch a document from its UUID without rebuilding actor deltas if it's part of the same hierarchy
     * as this one. Compendium documents outside this hierarchy are not fetched.
     * @param {UUID<TeriockDocument>} uuid
     * @param {object} [options]
     * @param {boolean} [options.invalid]
     * @returns {TeriockDocument|null}
     */
    fetchFromUuidSync(uuid, { invalid = false } = {}) {
      // Check if this.
      if (uuid === this.uuid) { return this; }
      // Check up the hierarchy.
      if (!uuid.startsWith(`${this.uuid}.`)) {
        if (this.parent?.fetchFromUuidSync) { return this.parent.fetchFromUuidSync(uuid, { invalid }); }
        return uuid.startsWith("Compendium") ? null : fromUuidSync(uuid);
      }
      // Check down the hierarchy.
      const parts = uuid.substring(this.uuid.length + 1).split(".");
      /** @type {TeriockDocument|null} */
      let doc = this.getEmbeddedDocument(parts.shift(), parts.shift(), { invalid });
      while (doc && (parts.length > 1)) { doc = doc.getEmbeddedDocument(parts.shift(), parts.shift(), { invalid }); }
      // Fall back to `fromUuidSync` if possible.
      return doc ?? (uuid.startsWith("Compendium") ? null : fromUuidSync(uuid));
    }

    /**
     * Get the document that has the most control over this one.
     * @returns {Promise<TeriockDocument>}
     */
    async getMaster() {
      return this.fetchFromUuid(this.master?.uuid);
    }

    /** @inheritDoc */
    toAnchor(options = {}) {
      const icon = this.typeIcon;
      return super.toAnchor(Object.assign({ icon: icon ? makeIconClass(icon, "solid") : undefined }, options));
    }

    /** @inheritDoc */
    toDragData() {
      return Object.assign(super.toDragData(), { systemType: this.type });
    }

    /** @inheritDoc */
    async toEmbed(config, options = {}) {
      config.type ??=
        TERIOCK.CONST.EMBED_TYPES.find(t =>
          config.values.includes(t) || (t === "path" && typeof config.path === "string")
          || (t === "description" && (typeof config.section === "string" || typeof config.note === "string"))
        ) ?? this._defaultEmbedType;
      const embed = await super.toEmbed(config, options);
      if (embed && config.tables === false) {
        for (const table of embed.querySelectorAll("table")) {
          (table.closest(".teriock-panel-table") ?? table).remove();
        }
      }
      return embed;
    }
  }

  return BaseDocument;
}
