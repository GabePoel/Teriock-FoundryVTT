import { mixClasses } from "../../../utils/_module.mjs";
import { BaseDocumentSheetMixin } from "../../api/_module.mjs";
import {
  DisplaySheetMixin,
  DragDropSheetMixin,
  FieldsSheetMixin,
  ImageEditingSheetMixin,
  LockingSheetMixin,
  SystemSettingsButtonSheetMixin,
  WidgetsSheetMixin,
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
 * @mixes WidgetsSheet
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
    WidgetsSheetMixin,
  )
{
  /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
  static DEFAULT_OPTIONS = {
    form: { closeOnSubmit: false, submitOnChange: true },
    position: { height: 600, width: 560 },
    window: { resizable: true },
  };

  /** @type {Record<string, HandlebarsTemplatePart>} */
  static EDIT_PARTS = { ...this.PARTS };

  /** @type {Record<string, HandlebarsTemplatePart>} */
  static VIEW_PARTS = { content: { template: "teriock/sheets/pages/text-view" } };

  /**
   * @inheritDoc
   * @version 371
   */
  get title() {
    return `${this.document.typeLabel}: ${this.document.name || this.document.id}`;
  }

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
      context.displayFields = context.displayFields.filter(f => f.value);
      // If we don't do this then the description looks weird next to normal text pages.
      const description = context.displayFields.find(f => f.path === this.document.system.metadata.descriptionPath);
      if (description) { description.label = ""; }
    }
    return context;
  }
}
