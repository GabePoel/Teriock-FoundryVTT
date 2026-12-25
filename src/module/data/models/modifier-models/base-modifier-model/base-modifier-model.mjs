import { CompetenceModel } from "../../_module.mjs";
import { BaseRoll } from "../../../../dice/rolls/_module.mjs";
import { mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { BaseDataModel } from "../../../abstract/_module.mjs";
import { FormulaField } from "../../../fields/_module.mjs";
import { rollableFormulaField } from "../../../fields/tools/builders.mjs";
import { ExecutableDataMixin, ThresholdDataMixin } from "../../../mixins/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { DataModel } from "@common/abstract/data.mjs";
 */

/**
 * A data model for some rollable modifier that has a score associated with it.
 * @extends {BaseDataModel}
 * @mixes ExecutableData
 * @mixes ThresholdData
 */
export default class BaseModifierModel extends mixClasses(BaseDataModel, ExecutableDataMixin, ThresholdDataMixin) {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.MODIFIER"];

  /**
   * @inheritDoc
   * @type {Teriock.Metadata.ModifierMetadata}
   */
  static metadata = mergeMetadata(super.metadata, {
    initialBase: "0",
    initialDie: "d20",
    initialMultiplier: 1,
    initialScore: 0,
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      base: rollableFormulaField({
        blank: false,
        deterministic: true,
        initial: this.metadata.initialBase,
        placeholder: this.metadata.initialBase.toString(),
        required: true,
      }),
      bonus: rollableFormulaField(),
      score: new fields.NumberField({
        initial: this.metadata.initialScore,
        integer: true,
        nullable: false,
        placeholder: this.metadata.initialScore.toString(),
        required: true,
      }),
    });
  }

  /**
   * Get a formula representing some part of a modifier roll.
   * @param {Partial<Teriock.Modifier.ModifierComponents>} [components]
   * @param {Teriock.Modifier.ModifierFormulaType} [type]
   * @param {Teriock.Modifier.ModifierFormulaFormat} [format]
   * @param {object} [rollData]
   * @returns {Teriock.System.FormulaString}
   */
  static getFormula(components = {}, type = "rollable", format = "terms", rollData = {}) {
    const {
      base = this.metadata.initialBase,
      bonus = "",
      circumstance = "",
      competence = new CompetenceModel({ raw: this.metadata.initialCompetence }),
      die = this.metadata.initialDie,
      edge = TERIOCK.CONST.EDGE_LEVELS.NONE,
      multiplier = this.metadata.initialMultiplier,
      score = this.metadata.initialScore,
      term = "",
    } = components;
    const scoreFormula = (!multiplier || !term) ? "" : FormulaField.multiply(term, multiplier.toString());
    const mod = format === "numbers"
      ? String(BaseRoll.minValue(base || "0", rollData) + multiplier * score + competence.value)
      : FormulaField.sum(FormulaField.exists(base) ? base : "", scoreFormula, competence.formula);
    if (type === "mod") { return mod; }
    const formula = FormulaField.sum(mod, bonus, circumstance);
    if (type === "formula" || !die) { return formula; }
    if (!Number.isInteger(edge)) { edge = TERIOCK.CONST.EDGE_LEVELS.NONE; }
    const suffix = edge > 0 ? "kh1" : edge < 0 ? "kl1" : "";
    const number = Math.abs(edge) + 1;
    const dieFormula = `${number}${die}${suffix}`;
    return FormulaField.add(dieFormula, formula);
  }

  /**
   * The full formula other than any dice stuff.
   * @returns {Teriock.System.FormulaString}
   */
  get formula() {
    return this.constructor.getFormula(this, "formula", "terms");
  }

  /**
   * Some key that distinguishes this.
   * @returns {string}
   */
  get key() {
    return this.schema.name || "";
  }

  /**
   * The mod formula.
   * @returns {Teriock.System.FormulaString}
   */
  get mod() {
    return this.constructor.getFormula(this, "mod", "terms");
  }

  /**
   * The localized name of this.
   * @returns {string}
   */
  get name() {
    return this.key;
  }

  /**
   * A full rollable formula. This can be used quickly but doesn't account for any boons or banes, etc.
   * @returns {Teriock.System.FormulaString}
   */
  get rollable() {
    return this.constructor.getFormula(this, "rollable", "terms");
  }

  /**
   * A tag that succinctly summarizes the mod value and if there's a bonus.
   * @returns {string}
   */
  get tag() {
    return `${this.value.signedString()}${this.bonus ? "*" : ""}`;
  }

  /**
   * A term that represents the score in roll formulas.
   * @returns {Teriock.System.FormulaString}
   */
  get term() {
    return "";
  }

  /**
   * Evaluated mod number.
   * @returns {number}
   * @remarks This is evaluated with respect to roll data and therefore isn't safe to use in other roll data.
   */
  get value() {
    return BaseRoll.minValue(this.constructor.getFormula(this, "mod", "numbers", this.getRollData()));
  }

  /** @inheritDoc */
  getLocalRollData() {
    return foundry.utils.mergeObject(super.getLocalRollData(), { score: this.score });
  }
}
