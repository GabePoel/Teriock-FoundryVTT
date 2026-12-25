import { FormulaField } from "../../../data/fields/_module.mjs";
import { elderSorceryCreationSchema } from "../../../data/fields/tools/builders.mjs";
import { BaseRoll, ThresholdRoll } from "../../../dice/rolls/_module.mjs";
import { DocumentExecution } from "../../abstract/_module.mjs";

const { fields } = foundry.data;

/**
 * Make the spell creation rolls for a new Elder Sorcery spell.
 *
 * Relevant wiki pages:
 * - [Elder Sorcery](https://wiki.teriock.com/index.php?title=Core:Elder_Sorcery)
 */
export default class ElderSorceryExecution extends DocumentExecution {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.EXECUTION.TYPES.elderSorcery"];

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      level: new fields.NumberField({ initial: 0, integer: true, min: 0, nullable: false }),
      ...elderSorceryCreationSchema(),
    });
  }

  /**
   * The net modifier applied to every spell creation roll.
   * @type {number}
   */
  modifier = 0;

  /**
   * Evaluated bonus and penalty values.
   * @type {{ bonuses: Record<string, number>, penalties: Record<string, number> }}
   */
  values = { bonuses: {}, penalties: {} };

  /** @inheritDoc */
  get _dialogButtons() {
    return [{
      action: "confirm",
      default: true,
      icon: TERIOCK.DISPLAY.icons.manifest.ui.dice,
      label: "TERIOCK.ELDER_SORCERY.RollCreation",
      name: "rollSpellCreation",
    }];
  }

  /** @inheritDoc */
  get _formPaths() {
    return ["level", "ratings", "bonuses", "penalties"];
  }

  /** @inheritDoc */
  get executionNames() {
    return [...super.executionNames, "ElderSorcery"];
  }

  /** @inheritDoc */
  get icon() {
    return TERIOCK.DISPLAY.icons.manifest.execution.elderSorcery;
  }

  /** @returns {Identifier} */
  get journalEntryPageIdentifier() {
    return "core:elder-sorcery";
  }

  /** @inheritDoc */
  get name() {
    return _loc("TERIOCK.ELDER_SORCERY.ElderSorcery");
  }

  /** @inheritDoc */
  async _buildChips() {
    await super._buildChips();
    const icons = TERIOCK.DISPLAY.icons.manifest;
    if (this.level) {
      this.chips.push({
        icon: icons.ui.level,
        label: _loc("TERIOCK.ELDER_SORCERY.Level", { value: this.level }),
        tooltip: "TERIOCK.ELDER_SORCERY.ElderSorcery",
      });
    }
    for (const [group, values] of Object.entries(this.values)) {
      for (const [key, value] of Object.entries(values)) {
        if (value) {
          this.chips.push({
            icon: group === "bonuses" ? icons.roll.boost : icons.roll.deboost,
            label: _loc("TERIOCK.FORMAT.ValuedName", {
              name: _loc(this.schema.getField(`${group}.${key}`).label),
              value: value.signedString(),
            }),
            tooltip: this.schema.getField(group).label,
          });
        }
      }
    }
  }

  /** @inheritDoc */
  async _buildPanels() {
    this.panels = [await this._buildJournalPanel({ classes: ["elder-sorcery", "es-multi"], icon: this.icon })];
  }

  /** @inheritDoc */
  async _buildRolls() {
    const rollData = this.getRollData();
    for (const [category, rating] of Object.entries(this.ratings)) {
      const dc = 25 + 10 * (10 - rating) - this.level;
      const roll = new ThresholdRoll(this.formula, rollData, {
        flavor: _loc("TERIOCK.ELDER_SORCERY.Flavor", {
          category: _loc(this.schema.getField(`ratings.${category}`).label),
          dc,
          rating,
        }),
        thresholds: this._getThresholds(dc),
      });
      this.rolls.push(roll);
    }
  }

  /**
   * Thresholds for a spell creation roll against a given DC.
   * @param {number} dc
   * @returns {Partial<Teriock.Dice.ThresholdData>[]}
   */
  _getThresholds(dc) {
    const labels = "TERIOCK.ELDER_SORCERY.OUTCOMES";
    const minorTarget = Math.max(dc, this.modifier + 3);
    const majorTarget = Math.max(dc - 25, this.modifier + 2);
    return [{
      comparison: "lt",
      label: `${labels}.major`,
      level: TERIOCK.CONST.THRESHOLD_LEVELS.CRIT_FAILURE,
      target: majorTarget,
      type: "roll",
    }, {
      comparison: "lt",
      label: `${labels}.minor`,
      level: TERIOCK.CONST.THRESHOLD_LEVELS.FAILURE,
      target: minorTarget,
      type: "roll",
    }, { comparison: "gte", level: TERIOCK.CONST.THRESHOLD_LEVELS.SUCCESS, target: minorTarget, type: "roll" }];
  }

  /**
   * @inheritDoc
   * @param {Record<string, any>} data
   * @param {Teriock.Execution.ConstructionOptions<Teriock.Execution.ExecutionOptions>} [options]
   * @returns {Record<string, any>}
   */
  _initializeSource(data, options = {}) {
    const actor = this._resolveActor(options);
    data = foundry.utils.mergeObject(actor?.system.elderSorceryCreation ?? {}, data, { inplace: false });
    data.level ??= actor?.system.scaling.scale ?? 0;
    return super._initializeSource(data, options);
  }

  /** @inheritDoc */
  async _prepareFormula() {
    const rollData = this.getRollData();
    let formula = "1d100";
    this.modifier = 0;
    for (const group of ["bonuses", "penalties"]) {
      this.values[group] = {};
      for (const [key, raw] of Object.entries(this[group])) {
        let value = await BaseRoll.getValue(raw || "0", rollData);
        if (["assistance", "effort"].includes(key)) { value = Math.min(value, 25); }
        this.values[group][key] = value;
        this.modifier += value;
        if (value) { formula = FormulaField.add(formula, `${value}`); }
      }
    }
    this.updateSource({ formula });
    await super._prepareFormula();
  }
}
