import { FormulaField } from "../../../data/fields/_module.mjs";
import { HarmRoll } from "../../../dice/rolls/_module.mjs";
import { objectMap } from "../../../utils/_module.mjs";

/**
 * @import BaseExecution from "../../abstract/base-execution/base-execution.mjs";
 */

const { fields } = foundry.data;

/**
 * Mixin for executions that deal a command and can be modified with boosts, deboosts, and critical hits.
 * @template {MixinBase<typeof BaseExecution>} T
 * @param {T} Base
 */
export default function CommandsExecutionMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Execution.CommandsExecutionData}
   */
  class CommandsExecution
    extends /** @type {InitializedDataModel<T, Teriock.Execution.CommandsExecutionData>} */ (Base)
  {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.EXECUTION.TYPES.boost"];

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        boosts: new fields.NumberField({ initial: 0, integer: true, min: 0, nullable: false }),
        commands: new fields.SetField(
          new fields.StringField({
            choices: objectMap(TERIOCK.CONFIG.command, i => i.numeric?.deal, { filter: c => c.numeric }),
          }),
          { initial: () => ["damage"] },
        ),
        crit: new fields.BooleanField(),
        deboosts: new fields.NumberField({ initial: 0, integer: true, min: 0, nullable: false }),
      });
    }

    /** @inheritDoc */
    get _dialogButtons() {
      return [{
        action: "confirm",
        default: !this.crit,
        icon: TERIOCK.DISPLAY.icons.manifest.results.base,
        label: "TERIOCK.COMMON.Normal",
        name: "ok",
        callback: () => this.updateSource({ crit: false }),
      }, {
        action: "confirm",
        default: this.crit,
        icon: TERIOCK.DISPLAY.icons.manifest.results.baseCrit,
        label: "TERIOCK.EXECUTED.FIELDS.critical.label",
        name: "crit",
        type: "button",
        callback: () => this.updateSource({ crit: true }),
      }];
    }

    /** @inheritDoc */
    get _formPaths() {
      const paths = [];
      if (this.hasFormula) { paths.push("commands", "formula", "boosts", "deboosts"); }
      return [...paths, ...super._formPaths];
    }

    /**
     * Whether this has a formula to roll.
     * @returns {boolean}
     */
    get hasFormula() {
      return true;
    }

    /** @inheritDoc */
    get icon() {
      return super.icon ?? TERIOCK.DISPLAY.icons.manifest.ui.dice;
    }

    /** @inheritDoc */
    get rollClass() {
      return HarmRoll;
    }

    /** @inheritDoc */
    get rollOptions() {
      return Object.assign(super.rollOptions, { commands: this.commands.toObject() });
    }

    /**
     * Apply boosts, deboosts, and critical modifiers to the formula.
     * @category Boosting
     */
    _applyCommandModifiers() {
      if (!FormulaField.exists(this.formula)) { return; }
      if (this.crit) {
        const roll = new this.rollClass(this.formula, this.getRollData());
        roll.alter(2, 0, { multiplyNumeric: false });
        this.updateSource({ formula: roll.formula });
      }
      const setBoostNumber = (this.boosts - this.deboosts) * (this.crit ? 2 : 1);
      if (setBoostNumber !== 0) { this.updateSource({ formula: `sb(${this.formula}, ${setBoostNumber})` }); }
    }

    /**
     * @inheritDoc
     * @returns {Promise<false|void>}
     */
    async _buildActivations() {
      this.automations.addDocuments((await Promise.all(this.rolls.map(r => r.getAutomations()))).flat());
      this._dropCritMismatches();
      return super._buildActivations();
    }

    /**
     * @inheritDoc
     * @returns {Promise<false|void>}
     */
    async _buildChips() {
      await super._buildChips();
      if (this.crit) {
        this.chips.push({
          icon: TERIOCK.DISPLAY.icons.manifest.results.baseCrit,
          label: "TERIOCK.EXECUTED.FIELDS.critical.label",
          tooltip: "TERIOCK.EXECUTION.Execution",
        });
      }
    }

    /**
     * @inheritDoc
     * @returns {Promise<false|void>}
     */
    async _buildPanels() {
      await super._buildPanels();
      for (const roll of this.rolls) { this.panels.push(...(await roll.getPanels())); }
    }

    /**
     * Drop automations that don't apply to the chosen crit state.
     */
    _dropCritMismatches() {
      this.automations.resetDocuments(
        this.automations.filter(a => !a.disabledToggles.has(this.crit ? "resultsBaseCrit" : "resultsBase")),
      );
    }

    /** @inheritDoc */
    async _postInput() {
      this._dropCritMismatches();
      const boosts = Math.max(0, this.boosts - this.deboosts);
      for (const command of this.commands) { this._boostsResolved[command] = boosts; }
      return super._postInput();
    }

    /**
     * @inheritDoc
     * @returns {Promise<false|void>}
     */
    async _prepareFormula() {
      await super._prepareFormula();
      this._applyCommandModifiers();
    }
  }

  return CommandsExecution;
}
