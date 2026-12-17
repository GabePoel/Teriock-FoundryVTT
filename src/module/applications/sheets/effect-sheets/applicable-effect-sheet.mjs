import { createElement, mixClasses, omit } from "../../../utils/_module.mjs";
import { BaseDocumentSheetMixin } from "../../api/_module.mjs";
import {
  DisplaySheetMixin,
  DocumentCreationSheetMixin,
  DragDropSheetMixin,
  FieldsSheetMixin,
  LockingSheetMixin,
  PreviewSheetMixin,
  SystemSettingsButtonSheetMixin,
  WidgetsSheetMixin,
} from "../mixins/_module.mjs";

const { ActiveEffectConfig } = foundry.applications.sheets;

/**
 * @import { ApplicationConfiguration, ApplicationTabsConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 * @import * as hookEvents from "@client/hooks.mjs";
 */

/**
 * Imbuement and consequence sheet.
 * @extends {ActiveEffectConfig}
 * @mixes BaseDocumentSheet
 * @mixes DisplaySheet
 * @mixes SystemSettingsButtonSheet
 * @mixes DocumentCreationSheet
 * @mixes DragDropSheet
 * @mixes FieldsSheet
 * @mixes LockingSheet
 * @mixes WidgetsSheet
 * @mixes PreviewSheet
 * @property {TeriockActiveEffect<"consequence">} document
 */
export default class ApplicableEffectSheet
  extends mixClasses(
    ActiveEffectConfig,
    BaseDocumentSheetMixin,
    DisplaySheetMixin,
    SystemSettingsButtonSheetMixin,
    DocumentCreationSheetMixin,
    DragDropSheetMixin,
    FieldsSheetMixin,
    LockingSheetMixin,
    WidgetsSheetMixin,
    PreviewSheetMixin,
  )
{
  /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
  static DEFAULT_OPTIONS = {
    form: { closeOnSubmit: false, submitOnChange: true },
    teriock: { startLocked: false },
    window: { resizable: true },
  };

  /** @type {Record<string, HandlebarsTemplatePart & Teriock.Sheet._TemplatePart>} */
  static PARTS = {
    ...omit(super.PARTS, ["widgets"]),
    duration: { ...ActiveEffectConfig.PARTS.duration, classes: ["scrollable", "teriock-sheet-tab"], scrollable: [""] },
    widgets: super.PARTS.widgets,
  };

  /** @type {Record<string, Partial<ApplicationTabsConfiguration>>} */
  static TABS = {
    ...super.TABS,
    sheet: {
      ...super.TABS.sheet,
      tabs: super.TABS.sheet.tabs.toSpliced(2, 0, ActiveEffectConfig.TABS.sheet.tabs.find(t => t.id === "duration")),
    },
  };

  /** @inheritDoc */
  _onConfigurePlugins(event) {
    const { keyMaps, menu } = event.plugins;
    super._onConfigurePlugins(event);
    Object.assign(event.plugins, { keyMaps, menu });
  }

  /** @inheritDoc */
  async _prepareContext(options = {}) {
    const context = await super._prepareContext(options);
    if (
      !this.document.actor
      && new Set(this.document.system.metadata.childTypes).intersection(new Set(Item.implementation.TYPES)).size
    ) {
      context.childrenTips = [{ level: "warning", text: "TERIOCK.SHEETS.ApplicableEffect.TIPS.noItems" }];
    }
    return context;
  }

  /** @inheritDoc */
  _replaceHTML(result, content, options) {
    super._replaceHTML(result, content, options);
    if (!result.duration) { return; }
    const container = createElement("ul", { className: "notification-container" });
    const li = createElement("li", { className: "notification info" });
    li.append(createElement("span", { innerText: _loc("TERIOCK.SHEETS.ApplicableEffect.TIPS.duration") }));
    container.append(li);
    result.duration.prepend(container);
  }
}

/**
 * Re-render sheets to show updated durations.
 * @see {@link hookEvents.updateWorldTime}
 */
async function refreshEffectDurations() {
  await teriock.utils.renderApplications(ApplicableEffectSheet, { parts: ["duration"] }, (a) => a.document.isTemporary);
}
Hooks.on("updateWorldTime", refreshEffectDurations);
