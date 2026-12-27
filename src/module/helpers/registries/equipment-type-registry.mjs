import { objectMap, parseIdentifier } from "../../utils/_module.mjs";

/**
 * @import { CanonicalLookupOptions, IdentifiableDocument } from "./identifiers-registry.mjs";
 */

/**
 * Registry of equipment types.
 * @implements {Teriock.Registries.DependentRegistry<Identifier, UUID<IdentifiableDocument>>}
 * @category Identifiers
 */
export default class EquipmentTypeRegistry {
  /**
   * UUIDs of the equipment that defines its own type.
   * @type {Set<UUID<IdentifiableDocument>>}
   */
  #uuids = new Set();

  /**
   * Get the names of all equipment types.
   * @param {CanonicalLookupOptions} [options]
   * @returns {Record<Slug, string>}
   */
  getNames(options = {}) {
    return objectMap(game.teriock.identifiers.getEntries("equipment", options), e => e.name, {
      filter: e => this.#uuids.has(e.uuid),
    });
  }

  /**
   * Track a Document or its index if it is the canonical equipment for this equipment type.
   * @param {Identifier} identifier
   * @param {UUID<IdentifiableDocument>} uuid
   * @param {IdentifiableDocument|object} document
   */
  track(identifier, uuid, document) {
    const { slug, type } = parseIdentifier(identifier);
    if (type === "equipment" && document.system?.equipmentType === slug) { this.#uuids.add(uuid); }
    else { this.#uuids.delete(uuid); }
  }

  /**
   * Remove a UUID from the registry.
   * @param {Identifier} _identifier
   * @param {UUID<IdentifiableDocument>} uuid
   */
  untrack(_identifier, uuid) {
    this.#uuids.delete(uuid);
  }
}
