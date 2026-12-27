import { parseIdentifier } from "../../utils/_module.mjs";

/**
 * @import { CanonicalLookupOptions, IdentifiableDocument } from "./identifiers-registry.mjs";
 */

/**
 * Registry of the rank, specialization, class, and archetype relationships.
 * @implements {Teriock.Registries.DependentRegistry<Identifier, UUID<IdentifiableDocument>>}
 * @category Identifiers
 */
export default class ClassRegistry {
  /**
   * What Documents point to what.
   * @type {Map<UUID<IdentifiableDocument>, { archetype?: Slug, class?: Slug, identifier: Identifier, parent: Identifier }>}
   */
  #pointers = new Map();

  /**
   * Get what the Document associated with an identifier points to.
   * @param {Identifier} identifier
   */
  #getPointer(identifier) {
    return this.#pointers.get(game.teriock.identifiers.get(identifier));
  }

  /**
   * Get the UUIDs of Documents that point to something.
   * @param {Identifier} parent
   * @param {string} type
   * @param {CanonicalLookupOptions} [options]
   * @returns {UUID<IdentifiableDocument>[]}
   */
  getChildren(parent, type, options = {}) {
    return Array.from(this.#pointers.entries()).filter(([uuid, p]) =>
      p.parent === parent && parseIdentifier(p.identifier).type === type
      && game.teriock.identifiers.get(p.identifier, options) === uuid
    ).map(([uuid]) => uuid);
  }

  /**
   * Get the default archetype and classes for something.
   * @param {{ class?: Slug|null, specialization?: Slug|null }} system
   * @returns {{ archetype: Slug|null, class: Slug|null }}
   */
  getInherited(system) {
    const specialization = this.#getPointer(`specialization:${system.specialization}`);
    const inheritedClass = specialization?.class ?? null;
    const archetype = specialization?.archetype
      ?? this.#getPointer(`class:${system.class ?? inheritedClass}`)?.archetype ?? null;
    return { archetype, class: inheritedClass };
  }

  /**
   * Track a Document or its index if it points to something.
   * @param {Identifier} identifier
   * @param {UUID<IdentifiableDocument>} uuid
   * @param {IdentifiableDocument|object} document
   */
  track(identifier, uuid, document) {
    const { system } = document._source ?? document;
    const type = ["specialization", "class", "archetype"].find(t => system?.[t]);
    if (type) {
      const parent = `${type}:${system[type]}`;
      this.#pointers.set(uuid, { archetype: system.archetype, class: system.class, identifier, parent });
    } else {
      this.#pointers.delete(uuid);
    }
  }

  /**
   * Remove a UUID from the registry.
   * @param {Identifier} _identifier
   * @param {UUID<IdentifiableDocument>} uuid
   */
  untrack(_identifier, uuid) {
    this.#pointers.delete(uuid);
  }
}
