import { CollapsibleManager, CommandManager } from "./interaction/_module.mjs";
import { ClassRegistry, EquipmentTypeRegistry, IdentifiersRegistry } from "./registries/_module.mjs";

/**
 * @import { ApplicationV2 } from "@client/applications/api/_module.mjs";
 */

/**
 * Singleton class that manages Teriock-specific states and functionality since editing `Game` itself is prolly bad.
 */
export default class TeriockManager {
  constructor() {
    const classes = new ClassRegistry();
    const equipmentTypes = new EquipmentTypeRegistry();
    Object.defineProperties(this, {
      classes: { configurable: false, value: classes, writable: false },
      collapsibles: { configurable: false, value: new CollapsibleManager(), writable: false },
      commands: { configurable: false, value: new CommandManager(), writable: false },
      equipmentTypes: { configurable: false, value: equipmentTypes, writable: false },
      identifiers: { configurable: false, value: new IdentifiersRegistry([classes, equipmentTypes]), writable: false },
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
   * The singleton class registry.
   * @type {ClassRegistry}
   */
  classes;

  /**
   * The singleton collapsible manager.
   * @type {CollapsibleManager}
   */
  collapsibles;

  /**
   * The singleton command manager.
   * @type {CommandManager}
   */
  commands;

  /**
   * The singleton equipment type registry.
   * @type {EquipmentTypeRegistry}
   */
  equipmentTypes;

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
   * A queue for dialogs following a write operation.
   * @type {Semaphore}
   */
  writeDialogSemaphore = new foundry.utils.Semaphore(1);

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
      for (const a of this.actorsNeedingBasicAbilities) {
        if (a.items.some(i => i.type === "rank")) { a.reset(); }
        else { a.resetChildMaps(); }
      }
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
