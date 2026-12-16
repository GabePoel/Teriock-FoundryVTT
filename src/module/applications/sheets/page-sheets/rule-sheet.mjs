import { checkEditable, makeIconClass, mixClasses } from "../../../utils/_module.mjs";
import { BaseDocumentSheetMixin } from "../../api/_module.mjs";
import { RulebookUpdater } from "../../dialogs/_module.mjs";
import { ImageEditingSheetMixin, SystemSettingsButtonSheetMixin } from "../mixins/_module.mjs";

const { JournalEntryPageProseMirrorSheet } = foundry.applications.sheets.journal;

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

/**
 * @extends {JournalEntryPageProseMirrorSheet}
 * @mixes BaseDocumentSheet
 * @mixes ImageEditingSheet
 * @mixes SystemSettingsButtonSheet
 * @property {TeriockJournalEntryPage<"rule">} document
 */
export default class RuleSheet
  extends mixClasses(
    JournalEntryPageProseMirrorSheet,
    BaseDocumentSheetMixin,
    ImageEditingSheetMixin,
    SystemSettingsButtonSheetMixin,
  )
{
  /**
   * Update rulebook flags.
   * @returns {Promise<void>}
   * @this {RuleSheet}
   */
  static async #onUpdateRulebook() {
    if (!checkEditable(this)) { return; }
    await RulebookUpdater.create({
      document: this.document,
      paths: ["flags.teriock.ruleIcon", "flags.teriock.hiddenSubpage"],
      window: {
        icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.document.rule, "title"),
        title: "TERIOCK.SHEETS.Journal.rulebook.title",
      },
    });
  }

  /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
  static DEFAULT_OPTIONS = {
    actions: { updateRulebook: this.#onUpdateRulebook },
    window: {
      controls: [{
        action: "updateRulebook",
        icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.document.rule, "contextMenu"),
        label: "TERIOCK.SHEETS.Journal.rulebook.title",
        ownership: "OWNER",
        visible() {
          return this.isEditable && game.settings.get("teriock", "developerMode");
        },
      }],
    },
  };

  /** @type {Record<string, HandlebarsTemplatePart>} */
  static EDIT_PARTS = { ...super.EDIT_PARTS, header: { template: "teriock/sheets/pages/rule-header" } };

  /** @type {Record<string, HandlebarsTemplatePart>} */
  static VIEW_PARTS = { content: { root: true, template: "teriock/sheets/pages/text-view" } };

  /** @inheritDoc */
  async _prepareContext(options) {
    return Object.assign(await super._prepareContext(options), { imgPath: "system.img" });
  }

  /** @inheritDoc */
  async _prepareHeaderContext(context, options) {
    await super._prepareHeaderContext(context, options);
    context.subtypes = this.document.system.constructor.subtypeChoices(this.document._source.system.subtype);
  }
}
