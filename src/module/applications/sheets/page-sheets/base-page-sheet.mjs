import { checkEditable, makeIconClass, mixClasses } from "../../../utils/_module.mjs";
import { BaseDocumentSheetMixin } from "../../api/_module.mjs";
import { RulebookUpdater } from "../../dialogs/_module.mjs";
import {
  DisplaySheetMixin,
  DragDropSheetMixin,
  FieldsSheetMixin,
  ImageEditingSheetMixin,
  LockingSheetMixin,
  MechanicsSheetMixin,
  MechanicsTabsSheetMixin,
  SystemSettingsButtonSheetMixin,
} from "../mixins/_module.mjs";

const { JournalEntryPageProseMirrorSheet } = foundry.applications.sheets.journal;

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

/**
 * @extends {JournalEntryPageProseMirrorSheet}
 * @mixes BaseDocumentSheet
 * @mixes DisplaySheet
 * @mixes SystemSettingsButtonSheet
 * @mixes DragDropSheet
 * @mixes FieldsSheet
 * @mixes ImageEditingSheet
 * @mixes LockingSheet
 * @mixes MechanicsSheet
 * @mixes MechanicsTabsSheet
 * @property {TeriockJournalEntryPage} document
 */
export default class BasePageSheet
  extends mixClasses(
    JournalEntryPageProseMirrorSheet,
    BaseDocumentSheetMixin,
    DisplaySheetMixin,
    SystemSettingsButtonSheetMixin,
    DragDropSheetMixin,
    FieldsSheetMixin,
    ImageEditingSheetMixin,
    LockingSheetMixin,
    MechanicsSheetMixin,
    MechanicsTabsSheetMixin,
  )
{
  /**
   * Update rulebook flags.
   * @returns {Promise<void>}
   * @this {BasePageSheet}
   */
  static async #onUpdateRulebook() {
    if (!checkEditable(this)) { return; }
    await RulebookUpdater.create({
      document: this.document,
      paths: ["flags.teriock.ruleType", "flags.teriock.ruleIcon", "flags.teriock.hiddenSubpage"],
      window: {
        icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.document.core, "title"),
        title: "TERIOCK.SHEETS.Journal.rulebook.title",
      },
    });
  }

  /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
  static DEFAULT_OPTIONS = {
    actions: { updateRulebook: this.#onUpdateRulebook },
    form: { closeOnSubmit: false, submitOnChange: true },
    position: { height: 600, width: 560 },
    window: {
      controls: [{
        action: "updateRulebook",
        icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.document.core, "contextMenu"),
        label: "TERIOCK.SHEETS.Journal.rulebook.title",
        ownership: "OWNER",
        visible() {
          return this.isEditable && this.document.type === "rule" && game.settings.get("teriock", "developerMode");
        },
      }],
      resizable: true,
    },
  };

  /** @type {Record<string, HandlebarsTemplatePart>} */
  static EDIT_PARTS = { ...this.DISPLAY_PARTS };

  /** @type {Record<string, HandlebarsTemplatePart>} */
  static VIEW_PARTS = { content: { template: "teriock/sheets/pages/text-view" } };

  /** @inheritDoc */
  _canRender(_options) {
    return true;
  }

  /** @inheritDoc */
  _initializeApplicationOptions(options) {
    const applicationOptions = super._initializeApplicationOptions(options);
    if (applicationOptions.mode === "view") {
      foundry.utils.setProperty(applicationOptions, "teriock.startLocked", false);
    }
    return applicationOptions;
  }

  /** @inheritDoc */
  async _prepareContext(options) {
    const context = Object.assign(await super._prepareContext(options), { imgPath: "system.img" });
    if (this.isView) {
      // If we don't do this then the description looks weird next to normal text pages.
      const description = context.displayFields.find(f => f.path === this.document.system.metadata.descriptionPath);
      if (description) { description.label = ""; }
    } else {
      const category = this.document.parent?.categories.get(this.document.category);
      context.displayTags.unshift({
        label: category?.name ?? _loc("JOURNAL.Uncategorized"),
        tooltip: _loc("DOCUMENT.JournalEntryCategory"),
      });
    }
    return context;
  }
}
