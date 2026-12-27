import { objectMap, parseIdentifier } from "../../utils/_module.mjs";

/**
 * @import { CompendiumCollection } from "@client/documents/collections/_module.mjs";
 * @import { DOCUMENT_OWNERSHIP_LEVELS } from "@common/constants.mjs";
 */

/**
 * @typedef {TeriockActiveEffect|TeriockActor|TeriockItem|TeriockJournalEntryPage} IdentifiableDocument
 */

/**
 * @typedef {{ img?: string, name?: string, pack?: string, priority: number }} TrackedUuid
 */

/**
 * @typedef IdentifierEntry
 * @property {UUID<IdentifiableDocument>} uuid
 * @property {string} [img]
 * @property {string} [name]
 */

/**
 * @typedef CanonicalLookupOptions
 * @property {number | keyof typeof DOCUMENT_OWNERSHIP_LEVELS} [permission] - Minimum required ownership level.
 */

/**
 * Results are keyed by identifier instead of slug if `typed` is true.
 * @typedef {CanonicalLookupOptions & { typed?: boolean }} CanonicalListOptions
 */

/**
 * Registry of Document UUIDs based on their identifiers. Many Documents could have the same identifier, but there is
 * only one canonical Document for each identifier. Documents in Compendium packs are preferred over ones in the world
 * for establishing a single source of truth in regard to what identifiers refer to.
 * @implements {Teriock.Registries.SingleRegistry<Identifier, UUID<IdentifiableDocument>>}
 * @category Identifiers
 */
export default class IdentifiersRegistry {
  /**
   * @param {Teriock.Registries.DependentRegistry<Identifier, UUID<IdentifiableDocument>>[]} [registries]
   */
  constructor(registries = []) {
    this.#registries = registries;
    this.#initializing = new Promise(resolve => {
      this.#resolveInitialization = resolve;
    });
  }

  /**
   * Registration of Document UUIDs keyed by type, then by slug. Values are Maps of UUIDs to their
   * priority score and name.
   * @type {Map<Teriock.Documents.CommonType|null, Map<Slug, Map<UUID<IdentifiableDocument>, TrackedUuid>>>}
   */
  #identifiers = new Map();

  /**
   * Whether this registry's initialization is complete.
   * @type {boolean}
   */
  #initialized = false;

  /** @type {Promise<void>} */
  #initializing;

  /**
   * Other registries that things get forwarded to.
   * @type {Teriock.Registries.DependentRegistry<Identifier, UUID<IdentifiableDocument>>[]}
   */
  #registries;

  /** @type {(value?: PromiseLike<void> | void) => void} */
  #resolveInitialization;

  /**
   * Check if a parsed UUID is trackable.
   * @param {object} parsed
   * @returns {boolean}
   */
  #checkIfTrackable(parsed) {
    const metadata = foundry.utils.getDocumentClass(parsed?.type)?.documentMetadata?.identifier;
    return metadata?.track && (parsed.embedded.length === metadata?.depth);
  }

  /**
   * Pick the highest-priority tracked UUID from a group.
   * @param {Map<UUID<IdentifiableDocument>, TrackedUuid>} group
   * @param {{ packLevels: Map<string, number>, permission: number|undefined }} [options]
   * @returns {{ uuid: UUID<IdentifiableDocument>, entry: TrackedUuid }|undefined}
   */
  #getCanonical(group, options = {}) {
    const { packLevels, permission } = options;
    let highestPriority = -Infinity;
    /** @type {{ uuid: UUID<IdentifiableDocument>, entry: TrackedUuid }|undefined} */
    let canonical = undefined;
    for (const [uuid, entry] of group.entries()) {
      if (entry.priority <= highestPriority) { continue; }
      if (permission !== undefined && this.#getLevel(uuid, entry, packLevels) < permission) { continue; }
      highestPriority = entry.priority;
      canonical = { entry, uuid };
    }
    return canonical;
  }

  /**
   * Get the ownership level the current user has over a tracked UUID.
   * @param {UUID<IdentifiableDocument>} uuid
   * @param {TrackedUuid} entry
   * @param {Map<string, number>} packLevels
   * @returns {number}
   */
  #getLevel(uuid, entry, packLevels) {
    // Documents in a compendium take their ownership from that pack rather than from themselves
    if (!entry.pack) {
      return foundry.utils.fromUuidSync(uuid)?.getUserLevel?.(game.user) ?? CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE;
    }
    if (!packLevels.has(entry.pack)) {
      packLevels.set(entry.pack, game.packs.get(entry.pack)?.getUserLevel() ?? CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE);
    }
    return packLevels.get(entry.pack);
  }

  /**
   * Get a priority for a given parsed UUID. Higher priority UUIDs are preferred over lower priority ones. If this
   * returns null then the provided UUID cannot be tracked.
   * @param {object} parsed
   * @returns {number}
   */
  #getUuidPriority(parsed) {
    // Compendium collections are prioritized
    let level = 0;
    if (parsed.collection?.collection) {
      const collection = parsed.collection.collection;
      const configuredPackPriorities = game.settings.get("teriock", "identifierSourcePriority") ?? {};
      const configuredLevel = Number(configuredPackPriorities[collection]);
      if (Number.isFinite(configuredLevel)) { level = configuredLevel; }
    }
    // IDs are used as tiebreakers within a level
    const tieBreaker = this.#hashStringToInt(parsed.id);
    return level * 10_000_000_000 + tieBreaker;
  }

  /**
   * Deterministically convert a Document's `_id` into an unsigned integer.
   * @param {string} str
   * @returns {number}
   */
  #hashStringToInt(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0;
    }
    return hash >>> 0;
  }

  /**
   * Prepare shared state for a series of canonical lookups.
   * @param {CanonicalLookupOptions} [options]
   * @returns {{ packLevels: Map<string, number>, permission: number|undefined }}
   */
  #resolveLookupOptions({ permission } = {}) {
    if (typeof permission === "string") {
      permission = CONST.DOCUMENT_OWNERSHIP_LEVELS[permission] ?? CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER;
    }
    return { packLevels: new Map(), permission };
  }

  /**
   * Internally associate an identifier with a Document UUID.
   * @param {Identifier} identifier
   * @param {UUID<IdentifiableDocument>} uuid
   * @param {IdentifiableDocument|object} [document] - The Document or its index.
   */
  #track(identifier, uuid, document = {}) {
    const parsed = foundry.utils.parseUuid(uuid);
    if (!this.#checkIfTrackable(parsed)) { return; }
    const { slug: id, type } = parseIdentifier(identifier);
    if (!this.#identifiers.has(type)) { this.#identifiers.set(type, new Map()); }
    const typeMap = this.#identifiers.get(type);
    if (!typeMap.has(id)) { typeMap.set(id, new Map()); }
    const group = typeMap.get(id);
    const existing = group.get(uuid);
    group.set(uuid, {
      img: document.img ?? existing?.img,
      name: document.name ?? existing?.name,
      // World UUIDs parse to a collection so the prefix is what distinguishes a pack
      pack: uuid.startsWith("Compendium") ? parsed.collection?.collection : undefined,
      priority: this.#getUuidPriority(parsed),
    });
    for (const registry of this.#registries) { registry.track(identifier, uuid, document); }
  }

  /**
   * Whether this registry's initialization is complete.
   */
  get initialized() {
    return this.#initialized;
  }

  /**
   * A promise that resolves when the registry is first initialized and ready.
   * @returns {Promise<void>}
   */
  get initializing() {
    return this.#initializing;
  }

  /**
   * Populate the registry for the first time.
   */
  _initialize() {
    this.trackCompendiums().then(() => {
      if (!game._documentsReady || this.#initialized) { return; }
      this.#resolveInitialization();
      this.#initialized = true;
    });
  }

  /**
   * Get the UUID for the canonical Document associated with an identifier.
   * @param {Identifier} identifier
   * @param {CanonicalLookupOptions} [options]
   * @returns {UUID<IdentifiableDocument>|undefined}
   */
  get(identifier, options = {}) {
    if (!this.initialized) { return undefined; }
    const { slug: id, type } = parseIdentifier(identifier);
    const group = this.#identifiers.get(type)?.get(id);
    if (!group || group.size === 0) { return undefined; }
    return this.#getCanonical(group, this.#resolveLookupOptions(options))?.uuid;
  }

  /**
   * Get the entries of all identifiers of a given type. This is useful for displaying options in menus.
   * @param {string} type
   * @param {CanonicalListOptions} [options]
   * @returns {Record<Slug|Identifier, IdentifierEntry>}
   */
  getEntries(type, options = {}) {
    if (!this.initialized) { return {}; }
    const typeMap = this.#identifiers.get(type);
    if (!typeMap) { return {}; }
    const canonicalOptions = this.#resolveLookupOptions(options);
    const entries = {};
    for (const [id, group] of typeMap.entries()) {
      const canonical = this.#getCanonical(group, canonicalOptions);
      if (!canonical?.entry.name) { continue; }
      entries[options.typed ? `${type}:${id}` : id] = {
        img: canonical.entry.img,
        name: canonical.entry.name,
        uuid: canonical.uuid,
      };
    }
    return entries;
  }

  /**
   * Get the image of the canonical Document associated with an identifier.
   * @param {Identifier} identifier
   * @param {CanonicalLookupOptions} [options]
   * @returns {string|undefined}
   */
  getImg(identifier, options = {}) {
    if (!this.initialized) { return undefined; }
    const { slug: id, type } = parseIdentifier(identifier);
    const group = this.#identifiers.get(type)?.get(id);
    if (!group || group.size === 0) { return undefined; }
    return this.#getCanonical(group, this.#resolveLookupOptions(options))?.entry.img;
  }

  /**
   * Get the name of the canonical Document associated with an identifier.
   * @param {Identifier} identifier
   * @param {CanonicalLookupOptions} [options]
   * @param {boolean} [options.forced] - Force a string to be provided. This will be either the provided identifier or
   * a blank string if the identifier is formatted incorrectly.
   * @returns {string|undefined}
   */
  getName(identifier, options = {}) {
    if (!this.initialized) { return undefined; }
    let out;
    const parsed = parseIdentifier(identifier);
    const { slug: id, type } = parsed;
    const group = this.#identifiers.get(type)?.get(id);
    if (group?.size) { out = this.#getCanonical(group, this.#resolveLookupOptions(options))?.entry.name; }
    return options.forced ? (out || parsed.slug || "") : out;
  }

  /**
   * Get the names of all identifiers of a given type. This is useful for displaying options in menus.
   * @param {string} type
   * @param {CanonicalListOptions} [options]
   * @returns {Record<Slug|Identifier, string>}
   */
  getNames(type, options = {}) {
    // TODO: Consider maybe doing a more performant implementation?
    return objectMap(this.getEntries(type, options), e => e.name);
  }

  /**
   * Associate an identifier with a Document UUID.
   * @param {Identifier} identifier
   * @param {UUID<IdentifiableDocument>} uuid
   * @param {IdentifiableDocument|object} [document] - The Document or its index.
   */
  track(identifier, uuid, document = {}) {
    this.#track(identifier, uuid, document);
  }

  /**
   * Track a compendium pack.
   * @param {CompendiumCollection} pack
   * @returns {Promise<void>}
   */
  async trackCompendium(pack) {
    const metadata = pack.documentClass?.documentMetadata?.identifier;
    if (metadata?.trackEmbeds) {
      await pack.getDocuments();
    } else if (metadata?.track) {
      const index = await pack.getIndex({ fields: ["name", "system.slug", "system._sup"] });
      for (const d of index) {
        const identifier = pack.documentClass.getIdentifier(d);
        if (!identifier || !d.uuid || d.system?._sup) { continue; }
        this.#track(identifier, d.uuid, d);
      }
    }
  }

  /**
   * Track all the compendiums.
   * @returns {Promise<void>}
   */
  async trackCompendiums() {
    await teriock.utils.progressBar(
      game.packs.contents,
      _loc("TERIOCK.IDENTIFIER.LoadingRegistry"),
      p => this.trackCompendium(p).catch(err => console.error(`Failed to track identifiers in ${p.collection}.`, err)),
      { batch: game.packs.size },
    );
  }

  /**
   * Track a Document.
   * @param {IdentifiableDocument} document
   */
  trackDocument(document) {
    if (!document.documentMetadata.identifier.track) { return; }
    const uuid = document.uuid;
    const identifier = document.identifier;
    if (!uuid || !identifier || document.sup || !document.trackable) { return; }
    this.track(identifier, uuid, document);
  }

  /**
   * Remove a UUID from the registry.
   * @param {Identifier} identifier
   * @param {UUID<IdentifiableDocument>} uuid
   */
  untrack(identifier, uuid) {
    const { slug: id, type } = parseIdentifier(identifier);
    const typeMap = this.#identifiers.get(type);
    if (!typeMap) { return; }
    const group = typeMap.get(id);
    if (!group) { return; }
    group.delete(uuid);
    if (group.size === 0) {
      typeMap.delete(id);
      if (typeMap.size === 0) { this.#identifiers.delete(type); }
    }
    for (const registry of this.#registries) { registry.untrack(identifier, uuid); }
  }

  /**
   * Remove every UUID from a compendium pack.
   * @param {CompendiumCollection} pack
   */
  untrackCompendium(pack) {
    for (const [type, typeMap] of this.#identifiers) {
      for (const [id, group] of typeMap) {
        for (const [uuid, entry] of group) {
          if (entry.pack === pack.collection) { this.untrack(`${type}:${id}`, uuid); }
        }
      }
    }
  }

  /**
   * Untrack a Document.
   * @param {IdentifiableDocument} document
   */
  untrackDocument(document) {
    if (!document.documentMetadata.identifier.track) { return; }
    const uuid = document.uuid;
    const identifier = document.identifier;
    if (!uuid || !identifier) { return; }
    this.untrack(identifier, uuid);
  }
}
