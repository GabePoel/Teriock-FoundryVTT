import IdentifiersRegistry from "./identifiers-registry.mjs";
import { CommandManager } from "./interaction/_module.mjs";

/**
 * @import { ApplicationV2 } from "@client/applications/api/_module.mjs";
 */

/**
 * Singleton class that manages Teriock-specific states and functionality since editing `Game` itself is prolly bad.
 */
export default class TeriockManager {
  constructor() {
    Object.defineProperties(this, {
      commands: { configurable: false, value: new CommandManager(), writable: false },
      identifiers: { configurable: false, value: new IdentifiersRegistry(), writable: false },
    });
  }

  /** @type {TeriockActiveEffect<"ability">[]} */
  #basicAbilities = [];

  /** @type {ApplicationV2[]} */
  #minimizedApplications = [];

  /**
   * Actors that need basic abilities added to them once ready.
   * @type {Set<TeriockActor>}
   */
  actorsNeedingBasicAbilities = new Set();

  /**
   * The singleton command manager.
   * @type {CommandManager}
   */
  commands;

  /**
   * Whether i18n localization is ready.
   * @type {boolean}
   */
  i18nReady = false;

  /**
   * The singleton identifiers registry.
   * @type {IdentifiersRegistry}
   */
  identifiers;

  /**
   * Resolves when all Handlebars template aliases from `templates.json` are registered.
   * @type {Promise<Handlebars.TemplateDelegate[]>}
   */
  templatesReady = Promise.resolve([]);

  /**
   * All the basic abilities.
   * @returns {TeriockActiveEffect<"ability">[]}
   */
  get basicAbilities() {
    return this.#basicAbilities;
  }

  /**
   * Initialize the identifiers registry.
   * @category Identifiers
   */
  initializeIdentifiers() {
    this.identifiers._initialize();
    this.identifiers.initializing.then(async () => {
      this.#basicAbilities = (await teriock.fromIdentifier("power:basic-abilities"))?.children.documentsByType.ability
        ?? [];
      for (const a of this.actorsNeedingBasicAbilities) { a.resetChildMaps(); }
      this.actorsNeedingBasicAbilities.clear();
      Hooks.call("teriock.identifiersInit");
    });
  }

  /**
   * Remove undo {@link minimizeStart}.
   * @returns {Promise<void>}
   */
  async minimizeEnd() {
    if (!this.#minimizedApplications.length) { return; }
    await Promise.all(this.#minimizedApplications.map(s => s?.maximize()));
    this.#minimizedApplications = [];
  }

  /**
   * Minimize all applications.
   * @returns {Promise<void>}
   */
  async minimizeStart() {
    this.#minimizedApplications = Array.from(foundry.applications.instances.values()).filter(a =>
      a.hasFrame && !a.minimized
    );
    await Promise.all(this.#minimizedApplications.map(s => s?.minimize()));
  }
}
