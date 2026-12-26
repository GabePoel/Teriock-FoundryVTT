import { mergeMetadata } from "../../../../utils/_module.mjs";
import WidgetPseudoDocument from "../../abstract/widget-pseudo-document/widget-pseudo-document.mjs";

const { fields } = foundry.data;

/**
 * @typedef {object} AdvancementContext
 * @property {TeriockActiveEffect|TeriockActor|TeriockItem} [parent] - What the document is being added to.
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
      max: new fields.NumberField({
        initial: null,
        integer: true,
        min: 1,
        nullable: true,
        placeholder: `+ ${TERIOCK.CONST.INF_CODE}`,
      }),
      min: new fields.NumberField({ initial: 1, integer: true, min: 0, nullable: false, required: true }),
      name: new fields.StringField(),
    });
  }

  /** @inheritDoc */
  static validateJoint(data) {
    super.validateJoint(data);
    if (Number.isFinite(data.min) && Number.isFinite(data.max) && data.min > data.max) {
      throw new Error(_loc("TERIOCK.WIDGET.MinAboveMax"));
    }
  }

  /** @inheritDoc */
  get _formPaths() {
    return ["name", "description", "min", "max"];
  }

  /** @inheritDoc */
  get appliesToActor() {
    return false;
  }

  /**
   * Whether this still needs a choice to be made.
   * @returns {boolean}
   */
  get isOpen() {
    return false;
  }

  /** @inheritDoc */
  get subtitle() {
    return this.name;
  }

  /** @inheritDoc */
  get toggles() {
    return {};
  }

  /** @inheritDoc */
  _makeFormGroup(path, groupConfig = {}, inputConfig = {}, config = {}) {
    if (path === "max") { inputConfig.classes = "placeholder-fa-solid"; }
    return super._makeFormGroup(path, groupConfig, inputConfig, config);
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
   * @returns {Promise<void>}
   */
  async runOnDocument() {}
}
