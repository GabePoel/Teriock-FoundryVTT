import { BaseRoll } from "../../../../dice/rolls/_module.mjs";
import { mergeMetadata } from "../../../../utils/_module.mjs";
import { FormulaField } from "../../../fields/_module.mjs";
import WidgetPseudoDocument from "../../abstract/widget-pseudo-document/widget-pseudo-document.mjs";

const { fields } = foundry.data;

/**
 * @typedef {object} AdvancementContext
 * @property {TeriockActiveEffect|TeriockActor|TeriockItem} [parent] - What the document is being added to.
 * @property {object} [rollData] - Roll data for formulas. Defaults to that of the parent.
 * @property {object[]} [siblings] - Creation data of documents being added alongside this one.
 */

/**
 * A choice made while adding a document to something. It can be made again later.
 */
export default class BaseAdvancement extends WidgetPseudoDocument {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.ADVANCEMENT"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    documentName: "Advancement",
    icon: TERIOCK.DISPLAY.icons.manifest.pseudoDocument.advancement,
    typed: true,
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      description: new fields.HTMLField(),
      max: new FormulaField({ deterministic: true, initial: "", placeholder: _loc("COMMON.None") }),
      min: new FormulaField({ deterministic: true, initial: "1", placeholder: "0" }),
      name: new fields.StringField(),
      target: new fields.StringField({
        blank: false,
        choices: TERIOCK.CONFIG.advancement.targets,
        initial: "self",
        required: true,
      }),
    });
  }

  /** @inheritDoc */
  static validateJoint(data) {
    super.validateJoint(data);
    if (data.max && Number(data.min) > Number(data.max)) { throw new Error(_loc("TERIOCK.WIDGET.MinAboveMax")); }
  }

  /** @inheritDoc */
  get _formPaths() {
    return ["name", "description", "target", "min", "max"];
  }

  /** @inheritDoc */
  get appliesToActor() {
    return false;
  }

  /**
   * The name of this combined with that of the document it belongs to.
   * @returns {string}
   */
  get fullName() {
    const title = this.getNearestDocument().fullName;
    return this.name ? _loc("TERIOCK.FORMAT.Subtitle", { subtitle: this.name, title }) : title;
  }

  /**
   * The image of the document this belongs to.
   * @returns {string}
   */
  get img() {
    return this.getNearestDocument().img;
  }

  /**
   * Whether options go on something other than the document this belongs to.
   * @returns {boolean}
   */
  get isExternal() {
    return this.targetDocument !== this.getNearestDocument();
  }

  /**
   * Whether this still needs a choice to be made.
   * @returns {boolean}
   */
  get isOpen() {
    return false;
  }

  /** @inheritDoc */
  get isViewer() {
    const document = this.getNearestDocument();
    return super.isViewer && !document.isSecret && (document.system.revealed !== false || game.user.isGM);
  }

  /** @inheritDoc */
  get subtitle() {
    return this.name;
  }

  /**
   * The document that options go on.
   * @returns {TeriockActiveEffect|TeriockActor|TeriockItem|null}
   */
  get targetDocument() {
    return this.getNearestDocument(TERIOCK.CONFIG.advancement.targets[this.target].documentName);
  }

  /** @inheritDoc */
  get toggles() {
    const { competence } = super.toggles;
    return competence ? { competence } : {};
  }

  /**
   * Whether a child is one of the options of this choice.
   * @param {TeriockActiveEffect|TeriockItem} _child
   * @returns {boolean}
   */
  checkIfOption(_child) {
    return false;
  }

  /**
   * The most and fewest options that can be picked.
   * @param {AdvancementContext} [context]
   * @returns {{ max: number, min: number }}
   */
  getLimits({ parent, rollData = parent?.getRollData() ?? this.getRollData() } = {}) {
    const data = { ...rollData, ...this._getOwnRollData() };
    const evaluate = formula => Math.max(0, Math.floor(BaseRoll.minValue(formula || "0", data)));
    const max = this.max ? evaluate(this.max) : Infinity;
    return { max, min: Math.min(evaluate(this.min), max) };
  }

  /**
   * Make this choice if it needs to be made and write the result into data for a copy of this document.
   * @param {object} _data
   * @param {AdvancementContext} [_context]
   * @returns {Promise<boolean>} Whether the copy should still be created.
   */
  async runOnData(_data, _context = {}) {
    return true;
  }

  /**
   * Make this choice again on a document that already exists.
   * @param {object} [_options]
   * @param {boolean} [_options.auto] - Skip asking if there's nothing to decide.
   * @returns {Promise<void>}
   */
  async runOnDocument(_options = {}) {}
}
