import { ExecutionEditor } from "../../../applications/dialogs/_module.mjs";
import { BaseDataModel } from "../../../data/abstract/_module.mjs";
import { FormulaField } from "../../../data/fields/_module.mjs";
import { rollableFormulaField } from "../../../data/fields/tools/builders.mjs";
import { CompetenceModel } from "../../../data/models/_module.mjs";
import { AddDocumentsActivation } from "../../../data/pseudo-documents/activations/_module.mjs";
import { BaseAutomation } from "../../../data/pseudo-documents/automations/abstract/_module.mjs";
import { ExecutionPseudoCollection } from "../../../data/pseudo-documents/collections/_module.mjs";
import { BaseRoll, HarmRoll } from "../../../dice/rolls/_module.mjs";
import { TeriockChatMessage } from "../../../documents/_module.mjs";
import { prefixObject } from "../../../utils/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { DatabaseWriteOperation } from "@common/abstract/_types.mjs";
 */

/**
 * Executions are ephemeral classes that resolve some sort of roll, activity, document usage, etc. They show an
 * {@link ExecutionEditor} dialog for the user to interact with and configure.
 */
export default class BaseExecution extends BaseDataModel {
  /**
   * Create an execution and immediately execute it.
   * @param {object} [data] - Initial schema data.
   * @param {Partial<Teriock.Execution.ExecutionOptions>} [options] - Construction context and execution options.
   * @returns {Promise<InstanceType<this>>}
   */
  static async create(data = {}, options = {}) {
    const execution = new this(data, options);
    await execution.execute();
    return execution;
  }

  /** @inheritDoc */
  static defineSchema() {
    return {
      competence: new fields.EmbeddedDataField(CompetenceModel),
      formula: rollableFormulaField(),
      makeEffect: new fields.BooleanField(),
      targetsActor: new fields.BooleanField(),
      targetsArmament: new fields.BooleanField(),
    };
  }

  /** @type {TeriockJournalEntryPage} */
  #journalEntryPage;

  /**
   * @type {Record<Teriock.Keys.Command, number>}
   * @category Boosting
   */
  _boostsResolved = {};

  /** @type {Activation[]} */
  activations = [];

  /** @type {object} */
  actorUpdates = {};

  /** @type {Teriock.Display.DisplayChip[]} */
  chips = [];

  /** @type {Record<string, string>} */
  choices = {};

  /** @type {TeriockJournalEntryPage<"harm">[]} */
  harms = [];

  /** @type {TeriockChatMessage|undefined} */
  message;

  /** @type {DatabaseWriteOperation[]} */
  operations = [];

  /** @type {Teriock.Panels.PanelParts[]} */
  panels = [];

  /** @type {BaseRoll[]} */
  rolls = [];

  /**
   * Targeted tokens and the IDs of corresponding rolls.
   * @type {Map<TeriockToken, Set<ID<BaseRoll>>>}
   */
  targets = new Map();

  /**
   * Buttons displayed in this execution's input dialog.
   * @returns {Teriock.Execution.ExecutionDialogButtonEntry[]}
   */
  get _dialogButtons() {
    return [{
      action: "confirm",
      default: true,
      icon: TERIOCK.DISPLAY.icons.manifest.ui.enable,
      label: "COMMON.Confirm",
      name: "ok",
    }];
  }

  /**
   * Documents displayed alongside this execution's input dialog.
   * @returns {Teriock.Execution.ExecutionDialogDocumentEntry[]}
   */
  get _dialogDocuments() {
    const docs = [];
    if (this.journalEntryPage) {
      docs.push({
        document: this.journalEntryPage,
        label: _loc(`TYPES.JournalEntryPage.${this.journalEntryPage.type}`),
      });
    }
    return docs;
  }

  /**
   * Documents that generate effects in this execution.
   * @returns {Teriock.Execution.EffectSource[]}
   */
  get _effectSources() {
    const sources = [];
    const targets = [this.targetsActor && "actor", this.targetsArmament && "armament"].filter(Boolean);
    if (this.makeEffect && targets.length && this.source) {
      sources.push({
        source: this.source,
        targets,
        toggles: (this.source.system?.widgetToggles ?? []).filter(t => t.variant),
      });
    }
    const toggleId = this.crit ? "resultsBaseCrit" : "resultsBase";
    for (const harm of this.harms.filter(h => h.system.makesEffectData)) {
      sources.push({
        source: harm,
        targets: ["actor"],
        toggles: harm.system.widgetToggles.filter(t => t.id === toggleId),
      });
    }
    return sources;
  }

  /** @inheritDoc */
  get _inputContextKey() {
    return "execution";
  }

  /**
   * Active automations in priority order.
   * @returns {Automation[]}
   */
  get _orderedAutomations() {
    return this.automations.active.sort((a, b) => a._executionPriority - b._executionPriority);
  }

  /** @returns {TeriockActor} */
  get actor() {
    if (this._actor) { return this._actor; }
    return game.actors.default;
  }

  /** @param {TeriockActor|null} actor */
  set actor(actor) {
    this._actor = actor;
  }

  /**
   * Whether this has content to populate an input dialog.
   * @returns {boolean}
   */
  get canShowDialog() {
    return Boolean(this._formPaths.length || this._dialogDocuments.length);
  }

  /**
   * Data for the chat message this execution creates.
   * @returns {Partial<Teriock.Data.ChatMessageData>}
   */
  get chatData() {
    return {
      rolls: this.rolls,
      speaker: TeriockChatMessage.getSpeaker({ actor: this.actor }),
      system: {
        activations: this.activations,
        chips: this.chips,
        origin: this.journalEntryPage?.uuid,
        panels: this.panels.filter(Boolean).map(p => new teriock.data.pseudoDocuments.Panel(p)),
        rollData: this.getLocalRollData(),
        targets: Array.from(
          this.targets,
          ([{ actor, document }, rollIds]) => ({
            actorUuid: actor?.uuid,
            img: document.img,
            name: document.name,
            rollIds: Array.from(rollIds),
            tokenUuid: document.uuid,
          }),
        ),
      },
      type: "interactive",
    };
  }

  /**
   * The combatant for this execution's actor.
   * @returns {TeriockCombatant|null}
   */
  get combatant() {
    return this.actor?.defaultCombatant ?? null;
  }

  /**
   * The combatants this execution updates.
   * @returns {TeriockCombatant[]}
   */
  get combatants() {
    return [this.combatant].filter(Boolean);
  }

  /** @returns {string[]} */
  get executionNames() {
    return [];
  }

  /**
   * Flavor text to display on each die roll.
   * @returns {string}
   */
  get flavor() {
    return "";
  }

  /**
   * The total of this execution's evaluated harm roll.
   * @returns {number|undefined}
   */
  get harmAmount() {
    return this.rolls.find(r => r instanceof HarmRoll && r._evaluated)?.total;
  }

  /**
   * An icon for this execution to show in its input dialog.
   * @returns {string}
   */
  get icon() {
    return TERIOCK.DISPLAY.icons.manifest.ability.execution;
  }

  /**
   * A set journal entry page.
   * @returns {TeriockJournalEntryPage|null}
   */
  get journalEntryPage() {
    return this.#journalEntryPage;
  }

  /**
   * An identifier for a journal entry page to display.
   * @returns {Identifier|null}
   */
  get journalEntryPageIdentifier() {
    return null;
  }

  /**
   * A name for this execution to show in its input dialog.
   * @returns {string}
   */
  get name() {
    return "";
  }

  /**
   * A class to use for roll construction.
   * @returns {typeof BaseRoll}
   */
  get rollClass() {
    return BaseRoll;
  }

  /**
   * Roll options used by this execution.
   * @returns {object}
   */
  get rollOptions() {
    return { flavor: this.flavor };
  }

  /**
   * Whether to show an input dialog before this execution resolves.
   * @returns {boolean}
   */
  get showDialog() {
    return this._showDialog && this.canShowDialog;
  }

  /**
   * Source of this execution.
   * @returns {TeriockActiveEffect|TeriockItem|BaseModifierModel}
   */
  get source() {
    return this._sourceDocument;
  }

  /**
   * Build activations to attach to this execution's chat message.
   * @returns {Promise<false|void>}
   */
  async _buildActivations() {
    const harms = (await Promise.all(this.rolls.map(r => r.getHarmArray?.() ?? []))).flat();
    this.harms = Array.from(new Map(harms.map(h => [h.uuid, h])).values());
    for (const a of this._orderedAutomations.filter(a => this.harms.includes(a.getNearestDocument()))) {
      if ((await a.interactOnExecutionInput(this)) === false) { return false; }
    }
    if ((await this._buildEffectActivations()) === false) { return false; }
    const rollData = this.getRollData();
    const fetched = await Promise.all(
      this.automations.active.map(a => a.getActivations({ execution: this, rollData })),
    );
    this.activations.push(...fetched.flat());
    for (const a of this.activations) {
      const boosts = this._boostsResolved[a?.command];
      if (a?.type === "roll" && boosts) {
        a.updateSource({ boosts });
      }
    }
  }

  /**
   * Build chips displayed in this execution's chat message.
   * @returns {Promise<false|void>}
   */
  async _buildChips() {
    if (this.competence.proficient) {
      this.chips.push({
        icon: this.competence.icon,
        label: this.competence.label,
        tooltip: "TERIOCK.COMPETENCE.Competence",
      });
    }
    for (const [k, v] of Object.entries(this._boostsResolved)) {
      if (this._hasBoostForCommand(k)) {
        this.chips.push({
          icon: TERIOCK.DISPLAY.icons.manifest.roll.boost,
          label: _loc(`TERIOCK.DICE.BOOSTS.${game.i18n.pluralRules.select(v)}`, { command: k, formula: v }),
          tooltip: "TERIOCK.DICE.Boost",
        });
      }
    }
  }

  /**
   * Build the effect activations to attach to this execution's chat message.
   * @returns {Promise<void>}
   */
  async _buildEffectActivations() {
    for (const { source, targets, toggles } of this._effectSources) {
      const automations = this._orderedAutomations.filter(a => a.getNearestDocument() === source);
      for (const a of automations) { if ((await a.interactOnExecutionEffectData(this)) === false) { return false; } }
      const variants = [];
      for (const toggle of toggles) {
        const data = foundry.utils.mergeObject(await source.system.getEffectData(this, toggle), {
          system: {
            competence: { raw: this.competence.raw },
            critical: ["resultsAltCrit", "resultsBaseCrit"].includes(toggle.id),
            executor: this.actor?.uuid ?? null,
          },
        });
        variants.push({ data, name: data.name, toggle });
      }
      if (!variants.length) { continue; }
      for (const v of variants) {
        for (const a of automations.filter(a => !a.disabledToggles?.has(v.toggle.id))) {
          await a.modifyExecutionEffectData(this, v.data);
        }
      }
      const name = variants.length === 1 ? variants[0].name : null;
      for (const target of targets) {
        const type = TERIOCK.CONFIG.effect.applicationTargets[target].effectType;
        const showIcon = type === "consequence"
          ? CONST.ACTIVE_EFFECT_SHOW_ICON.CONDITIONAL
          : CONST.ACTIVE_EFFECT_SHOW_ICON.NEVER;
        const [namedLabel, label] = target === "actor"
          ? ["TERIOCK.COMMON.ApplyNamed", "TYPES.Activation.addDocuments"]
          : ["TERIOCK.COMMAND.ApplyEffect.ApplyArmamentNamed", "TERIOCK.COMMAND.ApplyEffect.Armament"];
        const activation = new AddDocumentsActivation({
          all: false,
          auto: true,
          constructionNodes: variants.map(v => {
            const data = foundry.utils.mergeObject(v.data, { showIcon, type }, { inplace: false });
            return {
              _id: foundry.utils.randomID(),
              competence: {
                raw: foundry.utils.getProperty(data, "system.competence.raw") ?? TERIOCK.CONST.COMPETENCE_LEVELS.NONE,
              },
              data,
              name: v.name,
              overrideData: true,
              parentId: null,
              setCompetence: "override",
            };
          }),
          display: { label: name ? _loc(namedLabel, { name }) : _loc(label) },
          multi: false,
          target,
        });
        for (const a of automations) { await a.modifyExecutionEffectActivation(this, activation); }
        this.activations.push(activation);
      }
    }
  }

  /**
   * A panel for this execution's journal entry page.
   * @param {Partial<Teriock.Panels.PanelParts>} [data]
   * @returns {Promise<Teriock.Panels.PanelParts|null>}
   */
  async _buildJournalPanel({ collapsed = true, ...data } = {}) {
    const panel = await this.journalEntryPage?.getPanelParts();
    return panel ? Object.assign(panel, { collapsed, ...data }) : null;
  }

  /**
   * Build panels displayed in this execution's chat message.
   * @returns {Promise<false|void>}
   */
  async _buildPanels() {}

  /**
   * Build rolls used in this execution.
   * @returns {Promise<false|void>}
   */
  async _buildRolls() {
    if (FormulaField.exists(this.formula)) {
      const roll = new this.rollClass(this.formula, this.getRollData(), this.rollOptions);
      for (const rollIds of this.targets.values()) { rollIds.add(roll.id); }
      this.rolls.push(roll);
    }
  }

  /**
   * Call a function on all the automations.
   * @param {(Automation) => Promise<false|void>} fn
   * @returns {Promise<false|void>}
   */
  async _callAutomations(fn) {
    for (const automation of this._orderedAutomations) { if ((await fn(automation)) === false) { return false; } }
  }

  /**
   * @inheritDoc
   * @param {Teriock.Execution.ConstructionOptions<Teriock.Execution.ExecutionOptions>} [options]
   */
  _configure(options = {}) {
    super._configure(options);
    this.options = options;
    this._sourceDocument = options.source;
    this._showDialog = options.showDialog ?? game.settings.get("teriock", "showRollDialogs");
    this._actor = this._resolveActor(options);
    this.executor = (game.canvas?.tokens?.controlled ?? []).find(t => t.actor?.uuid === this.actor?.uuid)
      ?? this.actor?.defaultToken ?? null;
    this._boosts = options.boosts ?? {};
    this._rollData = options.rollData ?? {};
    this._messageMode = options.messageMode ?? game.settings.get("core", "messageMode");
    this.automations = new ExecutionPseudoCollection(this, [], { documentClass: BaseAutomation });
  }

  /**
   * Create a chat message from this execution.
   * @param {object} [options]
   * @param {Teriock.Messages.Mode} [options.mode]
   * @returns {Promise<false|void>}
   */
  async _createChatMessage(options = {}) {
    const { mode = this._messageMode } = options;
    const chatData = this.chatData;
    TeriockChatMessage.applyMode(chatData, mode);
    this.message = await TeriockChatMessage.create(chatData, { chatBubble: false });
  }

  /**
   * Determine this execution's competence.
   * @param {Partial<Teriock.Execution.ExecutionOptions>} options
   * @returns {Teriock.System.CompetenceLevel}
   */
  _determineCompetence(options) {
    let competence = TERIOCK.CONST.COMPETENCE_LEVELS.NONE;
    if (foundry.utils.hasProperty(options.source, "system.competence.raw")) {
      competence = foundry.utils.getProperty(options.source, "system.competence.raw");
    }
    if (foundry.utils.hasProperty(options.source, "competence.raw")) {
      competence = foundry.utils.getProperty(options.source, "competence.raw");
    }
    if (typeof options.competence === "number") { competence = options.competence; }
    return competence;
  }

  /**
   * Evaluate boosts.
   * @returns {Promise<false|void>}
   * @category Boosting
   */
  async _evaluateBoosts() {
    const boostPromises = Object.entries(this._boosts).map(async (
      [k, v],
    ) => [k, await BaseRoll.getValue(v || "0", this.getRollData())]);
    this._boostsResolved = Object.fromEntries(await Promise.all(boostPromises));
  }

  /**
   * Evaluate all rolls.
   * @returns {Promise<false|void>}
   */
  async _evaluateRolls() {
    const rollPromises = [];
    for (const roll of this.rolls) { rollPromises.push(roll.evaluate()); }
    await Promise.all(rollPromises);
  }

  /**
   * Fetch any data that needs to be got asynchronously before other steps.
   * @returns {Promise<false|void>}
   */
  async _fetchData() {
    this.#journalEntryPage = await teriock.fromIdentifier(this.journalEntryPageIdentifier);
  }

  /**
   * Updates to apply to one of this execution's combatants.
   * @param {TeriockCombatant} _combatant
   * @returns {object}
   */
  _getCombatantUpdates(_combatant) {
    return {};
  }

  /**
   * Get any user input that is relevant for staging this execution.
   * @returns {Promise<false|void>}
   */
  async _getInput() {
    if (this.showDialog && (await this._showInputDialog()) === false) { return false; }
  }

  /**
   * Determine targets.
   * @returns {Promise<void>}
   */
  async _getTargets() {}

  /**
   * Whether this has boosts for a given command.
   * @param {Teriock.Keys.Command} command
   * @returns {boolean}
   * @category Boosting
   */
  _hasBoostForCommand(command) {
    return this._boostsResolved[command] && this.activations.some(a => a.type === "roll" && a.command === command);
  }

  /**
   * @inheritDoc
   * @param {Record<string, any>} data
   * @param {Teriock.Execution.ConstructionOptions<Teriock.Execution.ExecutionOptions>} [options]
   * @returns {Record<string, any>}
   */
  _initializeSource(data, options = {}) {
    const source = /** @type {Record<string, any>} */ (super._initializeSource(data, options));
    source.competence.raw = this._determineCompetence(options);
    return source;
  }

  /**
   * Perform all staged update operations.
   * @returns {Promise<false|void>}
   */
  async _performUpdates() {
    if (this.operations.length) { await foundry.documents.modifyBatch(this.operations); }
  }

  /**
   * The end of the execution.
   * @returns {Promise<false|void>}
   */
  async _postExecute() {
    if (await this._callAutomations(a => a.interactOnExecutionCompletion(this)) === false) { return false; }

    this.executionNames.map(n => this.fireTrigger(`execute${n}`));
  }

  /**
   * Handle cleanup after conducting all user input.
   * @returns {Promise<false|void>}
   */
  async _postInput() {
    if (await this._callAutomations(a => a.interactOnExecutionInput(this)) === false) { return false; }
    await this._callAutomations(a => a.modifyExecution(this));
    await this._getTargets();
  }

  /**
   * Prepare the primary formula used in this execution.
   * @returns {Promise<false|void>}
   */
  async _prepareFormula() {}

  /**
   * Prepare updates that will be applied.
   * @returns {Promise<false|void>}
   */
  async _prepareUpdates() {
    if (this.actor && !foundry.utils.isEmpty(this.actorUpdates) && this.actor.isOwner && !this.actor.inCompendium) {
      this.operations.push({
        action: "update",
        documentName: "Actor",
        pack: this.actor?.pack,
        parent: this.actor?.parent,
        updates: [{ _id: this.actor.id, ...this.actorUpdates }],
      });
    }
    const combatantUpdates = this.combatants.filter(c => c.isOwner).map(c => ({
      _id: c.id,
      ...this._getCombatantUpdates(c),
    })).filter(u => Object.keys(u).length > 1);
    if (combatantUpdates.length) {
      this.operations.push({
        action: "update",
        documentName: "Combatant",
        parent: this.combatant.parent,
        updates: combatantUpdates,
      });
    }
  }

  /**
   * The actor this execution is for.
   * @param {Partial<Teriock.Execution.ExecutionOptions>} options
   * @returns {TeriockActor|null}
   */
  _resolveActor(options) {
    return options.actor ?? game.actors.default;
  }

  /**
   * Replace `@a` and `@choice.*` with this execution's values in a string.
   * @param {string} formula
   * @returns {string}
   */
  _resolveString(formula) {
    return BaseRoll.replaceFormulaData(formula, { a: this.harmAmount, choice: this.choices });
  }

  /**
   * Show an input dialog to configure this execution before it resolves.
   * @returns {Promise<false|void>}
   */
  async _showInputDialog() {
    const result = await ExecutionEditor.prompt(this);
    if (result === null) { return false; }
  }

  /**
   * Asynchronous handling of this execution.
   * @returns {Promise<false|void>}
   */
  async execute() {
    try {
      if ((await this._fetchData()) === false) { return false; }
      if ((await this._evaluateBoosts()) === false) { return false; }
      if ((await this._getInput()) === false) { return false; }
      if ((await this._postInput()) === false) { return false; }
      if ((await this._prepareFormula()) === false) { return false; }
      if ((await this._buildRolls()) === false) { return false; }
      if ((await this._evaluateRolls()) === false) { return false; }
      if ((await this._buildPanels()) === false) { return false; }
      if ((await this._buildActivations()) === false) { return false; }
      if ((await this._buildChips()) === false) { return false; }
      if ((await this._createChatMessage()) === false) { return false; }
      if ((await this._prepareUpdates()) === false) { return false; }
      if ((await this._performUpdates()) === false) { return false; }
      if ((await this._postExecute()) === false) { return false; }
    } finally {
      await this._callAutomations(a => a.cleanupExecution(this));
    }
  }

  /**
   * Fire a trigger on this execution's actor with this execution's scope.
   * @param {Teriock.System.Trigger} trigger
   * @param {Partial<Teriock.System.TriggerScope>} [scope]
   * @returns {Promise<boolean|undefined>}
   * @category Triggers
   */
  async fireTrigger(trigger, scope = {}) {
    return this.actor?.fireTrigger(trigger, this.getScope(scope));
  }

  /**
   * Roll data that only exists on this execution. This is saved on its chat message.
   * @returns {object}
   */
  getLocalRollData() {
    return Object.assign({ a: this.harmAmount, c: this.competence.value }, prefixObject(this.choices, "choice"));
  }

  /**
   * Roll data used by this execution.
   * @returns {object}
   */
  getRollData() {
    return Object.assign(
      this.actor?.getRollData() || {},
      foundry.utils.deepClone(this._rollData),
      this.getLocalRollData(),
    );
  }

  /**
   * A scope for this execution. Explicit keys win over this execution which wins over its source.
   * @param {Partial<Teriock.System.TriggerScope>} [scope]
   * @returns {Teriock.System.TriggerScope}
   */
  getScope(scope = {}) {
    return {
      ...(this.source?.getScope?.() ?? {}),
      actor: this.actor,
      execution: this,
      source: this.source ?? this.actor,
      ...scope,
    };
  }
}
