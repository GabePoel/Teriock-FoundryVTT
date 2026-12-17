import { createElement, makeIconClass, mixClasses, omit } from "../../../utils/_module.mjs";
import { BaseDocumentSheetMixin } from "../../api/_module.mjs";
import { TeriockDragDrop } from "../../ux/_module.mjs";
import {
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
    ...omit(super.PARTS, ["changes", "footer"]),
    header: { template: "teriock/sheets/shared/top" },
    description: { scrollable: [""], template: "teriock/sheets/effects/consequence/description-tab" },
    children: {
      scrollable: [""],
      template: "teriock/sheets/effects/consequence/children-tab",
      teriock: { previews: ["children"] },
    },
    widgets: {
      scrollable: [""],
      template: "teriock/sheets/effects/consequence/widgets-tab",
      templates: ["templates/generic/tab-navigation.hbs"],
    },
  };

  /** @type {Record<string, Partial<ApplicationTabsConfiguration>>} */
  static TABS = {
    ...super.TABS,
    sheet: {
      initial: super.TABS.sheet.initial,
      labelPrefix: super.TABS.sheet.labelPrefix,
      tabs: [
        ...super.TABS.sheet.tabs.filter(t => t.id !== "changes").flatMap(t =>
          t.id === "details"
            ? [{ ...t, icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.details, "solid") }, {
              icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.description, "solid"),
              id: "description",
            }]
            : [t]
        ),
        { icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.document, "solid"), id: "children" },
        { icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.pseudoDocument.widget, "solid"), id: "widgets" },
      ],
    },
  };

  #editorForms;

  /** @inheritDoc */
  _onConfigurePlugins(event) {
    const { keyMaps, menu } = event.plugins;
    super._onConfigurePlugins(event);
    Object.assign(event.plugins, { keyMaps, menu });
  }

  /** @inheritDoc */
  async _onDragOver(event) {
    await super._onDragOver(event);
    if (event.dataTransfer.dropEffect === "none" || this._fieldDropTarget(event)) { return; }
    if (!this._widgetCollectionFor(TeriockDragDrop.payload?.type)) { return; }
    this._revealDragTab("widgets", "sheet");
  }

  /** @inheritDoc */
  async _prepareContext(context = {}) {
    if (this.document.system._formPaths.length) {
      this.#editorForms = await this.document.system._getEditorForms({ rootId: this.id });
    }
    return super._prepareContext(context);
  }

  /** @inheritDoc */
  async _preparePartContext(partId, context, options) {
    context = await super._preparePartContext(partId, context, options);
    if (partId === "description") { context.displayFields = await this._prepareTextFields(); }
    return context;
  }

  /** @inheritDoc */
  _replaceHTML(result, content, options) {
    if (this.#editorForms) { result.details?.append(this.#editorForms); }
    result.details?.querySelector("[name='description']")?.closest(".form-group")?.remove();
    if (!Object.values(CONFIG.Item.dataModels).some(m => m.metadata.childTypes.includes(this.document.type))) {
      result.details?.querySelector("[name='transfer']")?.closest(".form-group")?.remove();
    }
    super._replaceHTML(result, content, options);
    for (const [part, tips] of Object.entries(this.getTips())) {
      if (result[part] && tips.length) {
        const container = createElement("ul", { className: "notification-container" });
        for (const tip of tips) {
          const li = createElement("li", { className: `notification ${tip.level ?? "info"}` });
          li.append(createElement("span", { innerText: _loc(tip.message) }));
          container.append(li);
        }
        result[part].prepend(container);
      }
    }
  }

  /**
   * Tips that will appear on certain tabs.
   * @returns {object[]}
   */
  getTips() {
    const out = { duration: [{ message: "TERIOCK.SHEETS.ApplicableEffect.TIPS.duration" }] };
    if (
      !this.document.actor
      && new Set(this.document.system.metadata.childTypes).intersection(new Set(Item.implementation.TYPES)).size
    ) {
      out.children = [{ level: "warning", message: "TERIOCK.SHEETS.ApplicableEffect.TIPS.noItems" }];
    }
    return out;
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
