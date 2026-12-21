import { makeIconClass } from "../../../utils/_module.mjs";
import BaseStatManager from "./base-stat-manager.mjs";

const { fields } = foundry.data;

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

export default class RevitalizeManager extends BaseStatManager {
  /** @type {Partial<ApplicationConfiguration>} */
  static DEFAULT_OPTIONS = {
    window: {
      icon: makeIconClass(TERIOCK.CONFIG.command.revitalizing.icon, "title"),
      title: "TERIOCK.STAT.Revitalizing",
    },
  };

  /** @type {Record<string, HandlebarsTemplatePart>} */
  static PARTS = {
    content: { scrollable: [""], template: "teriock/dialogs/revitalize-manager" },
    footer: super.PARTS.footer,
  };

  /**
   * Creates a new revitalization manager instance.
   * @param {TeriockActor} actor
   * @param {Teriock.Dialog.StatDialogOptions} [options]
   * @param {...any} args
   */
  constructor(actor, options, ...args) {
    super(actor, options, ...args);
    this._forHarmField = new fields.BooleanField({
      hint: _loc("TERIOCK.AUTOMATION.TYPES.revitalize.FIELDS.forHarm.hint"),
      initial: false,
      label: _loc("TERIOCK.AUTOMATION.TYPES.revitalize.FIELDS.forHarm.label"),
    });
    this._consumeStatDiceField = new fields.BooleanField({
      hint: _loc("TERIOCK.AUTOMATION.TYPES.revitalize.FIELDS.consumeStatDice.hint"),
      initial: true,
      label: _loc("TERIOCK.AUTOMATION.TYPES.revitalize.FIELDS.consumeStatDice.label"),
    });
  }

  /** @inheritDoc */
  get _harmRoll() {
    return { command: "drain", from: "mp", to: "mana" };
  }

  /** @inheritDoc */
  get _titlePrefix() {
    return "TERIOCK.COMMAND.Revitalize.label";
  }
}
