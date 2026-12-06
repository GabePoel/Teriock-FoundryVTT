import { DocumentSelector } from "../../../applications/dialogs/_module.mjs";
import { FormulaField } from "../../../data/fields/_module.mjs";
import { mixClasses, prefixObject } from "../../../utils/_module.mjs";
import { DocumentExecution } from "../../abstract/_module.mjs";
import { CommandsExecutionMixin } from "../../mixins/_module.mjs";

const { fields } = foundry.data;

/**
 * @extends {DocumentExecution}
 * @mixes CommandsExecution
 * @param {HarmRoll[]} rolls
 */
export default class ArmamentExecution extends mixClasses(DocumentExecution, CommandsExecutionMixin) {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.EXECUTIONS.Armament"];

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      dealCommands: new fields.BooleanField(),
      secret: new fields.BooleanField({
        hint: "TERIOCK.SETTINGS.armament.rollSecretly.hint",
        label: "TERIOCK.SETTINGS.armament.rollSecretly.name",
      }),
      twoHanded: new fields.BooleanField({
        hint: "TERIOCK.SETTINGS.armament.rollTwoHanded.hint",
        label: "TERIOCK.SETTINGS.armament.rollTwoHanded.name",
      }),
      useAbilities: new fields.BooleanField({ initial: true }),
    });
  }

  /** @inheritDoc */
  get _formPaths() {
    const paths = [...super._formPaths, "secret"];
    if (this.hasFormula && this.source.system.hasTwoHandedAttack) { paths.push("twoHanded"); }
    paths.push("dealCommands");
    if (this.source.system.onUseAbilities.length > 0) { paths.push("useAbilities"); }
    return paths;
  }

  /** @inheritDoc */
  get chatData() {
    return foundry.utils.mergeObject(super.chatData, { system: { armament: this.source.uuid } });
  }

  /** @inheritDoc */
  get executionNames() {
    return [...super.executionNames, "Armament"];
  }

  /** @inheritDoc */
  get hasFormula() {
    return this.dealCommands;
  }

  /** @inheritDoc */
  async _buildSourcePanel() {
    if (this.secret) {
      return {
        blocks: [],
        icon: this.source.system.metadata.icon,
        img: this.source.img,
        name: _loc("TERIOCK.SYSTEMS.Armament.PANELS.unknown", { type: _loc(`TYPES.Item.${this.source.type}`) }),
      };
    }
    return this.source.getPanelParts();
  }

  /**
   * @inheritDoc
   * @param {Teriock.Execution.ConstructionOptions<Teriock.Execution.ArmamentExecutionOptions>} [options]
   */
  _configure(options = {}) {
    super._configure(options);
    for (const p of this.source.previewedTypes.property.filter(p => p.active)) {
      this.automations.addDocuments(p.system.automations.contents);
    }
  }

  /** @inheritDoc */
  async _getInput() {
    if (this.showDialog) {
      let boosts = this.boosts;
      for (const command of this.commands) {
        if (this._hasBoostForCommand(command)) { boosts = Math.max(boosts, this._boostsResolved[command]); }
      }
      if (boosts !== this.boosts) { this.updateSource({ boosts }); }
    }
    return super._getInput();
  }

  /**
   * @inheritDoc
   * @category Boosting
   */
  _hasBoostForCommand(command) {
    return (super._hasBoostForCommand(command)
      || (this._boostsResolved[command] && this.commands.has(command) && FormulaField.exists(this.formula)));
  }

  /**
   * @inheritDoc
   * @param {Record<string, any>} data
   * @param {Teriock.Execution.ConstructionOptions<Teriock.Execution.ArmamentExecutionOptions>} [options]
   * @returns {Record<string, any>}
   */
  _initializeSource(data, options = {}) {
    const sys = options.source.system;
    data.secret ??= sys.settings.getSetting("rollSecretly");
    data.twoHanded = sys.hasTwoHandedAttack && (data.twoHanded ?? sys.settings.getSetting("rollTwoHanded"));
    data.formula ??= data.twoHanded ? sys.damage.twoHanded : sys.damage.base;
    data.dealCommands ??= FormulaField.exists(data.formula);
    data.commands ??= Array.from(sys.commands ?? ["damage"]);
    return super._initializeSource(data, options);
  }

  /** @inheritDoc */
  async _postExecute() {
    const onUseAbilities = this.source.system.onUseAbilities;
    if (this.useAbilities && onUseAbilities.length > 0) {
      const usedAbilities = await DocumentSelector.selectMulti(onUseAbilities, {
        hint: _loc("TERIOCK.SYSTEMS.Equipment.DIALOG.onUse.hint", { name: this.source.name }),
        title: _loc("TERIOCK.SYSTEMS.Equipment.DIALOG.onUse.title"),
      });
      for (const ability of usedAbilities || []) { await ability.use({ ...this.options, armament: this.source }); }
    }
    await super._postExecute();
  }

  /** @inheritDoc */
  async _prepareFormula() {
    if (!this.dealCommands) { this.updateSource({ formula: "" }); }
    await super._prepareFormula();
  }

  /**
   * Ready an updated formula.
   * @returns {Teriock.System.FormulaString}
   */
  _readyUpdatedFormula() {
    return this.twoHanded ? this.source.system.damage.twoHanded : this.source.system.damage.base;
  }

  /** @inheritDoc */
  getRollData() {
    return Object.assign(super.getRollData(), prefixObject(this.source.system.getLocalRollData(), "armament"));
  }

  /** @inheritDoc*/
  getScope(scope = {}) {
    return { ...super.getScope(), armament: this.source, ...scope };
  }

  /** @inheritDoc */
  updateSource(changes = {}, options = {}) {
    const diff = super.updateSource(changes, options);
    if (("twoHanded" in diff)) {
      const formula = this._readyUpdatedFormula();
      Object.assign(diff, super.updateSource({ dealCommands: FormulaField.exists(formula), formula }, options));
    }
    return diff;
  }
}
