import * as previews from "../../../data/models/preview-models/_module.mjs";
import { mixClasses } from "../../../utils/_module.mjs";
import { TeriockDocumentSheet } from "../../api/_module.mjs";
import { CommonSheetMixin, DisplaySheetMixin, StatDiceSheetMixin, WidgetsSheetMixin } from "../mixins/_module.mjs";

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 * @import * as hookEvents from "@client/hooks.mjs";
 */

/**
 * A simple sheet for child documents.
 * @extends {TeriockDocumentSheet}
 * @mixes DisplaySheet
 * @mixes CommonSheet
 * @mixes WidgetsSheet
 * @mixes StatDiceSheet
 */
export default class ChildSheet
  extends mixClasses(TeriockDocumentSheet, DisplaySheetMixin, CommonSheetMixin, WidgetsSheetMixin, StatDiceSheetMixin)
{
  /**
   * Open this document's elder if it exists.
   * @returns {Promise<void>}
   */
  static async #onOpenSource() {
    await this.document.master?.sheet.render(true);
  }

  /**
   * A group for each kind of affinity this document has itself.
   * @this {ChildSheet}
   * @returns {Promise<Teriock.Previews.PreviewGroup[]>}
   */
  static async #previewGroupAffinity() {
    return previews.AffinityPreviewModel.buildGroups(this.document.system.receivedAffinities ?? []);
  }

  /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
  static DEFAULT_OPTIONS = { actions: { openSource: this.#onOpenSource } };

  /** @type {Record<string, HandlebarsTemplatePart & Teriock.Sheet._TemplatePart>} */
  static PARTS = {
    ...super.PARTS,
    overview: { ...super.PARTS.overview, teriock: { previews: ["children", "affinities"] } },
  };

  /** @type {Record<string, Teriock.Previews.PreviewConfig>} */
  static PREVIEWS = {
    ...super.PREVIEWS,
    affinities: {
      data: { display: { gapless: true, size: "small" } },
      groups: this.#previewGroupAffinity,
      model: previews.AffinityPreviewModel,
    },
  };

  /** @inheritDoc */
  _initializeApplicationOptions(options) {
    const applicationOptions = super._initializeApplicationOptions(options);
    applicationOptions.classes.push(`${applicationOptions.document.type}-sheet`);
    return applicationOptions;
  }
}

/**
 * Re-render sheets to show updated imbuement durations.
 * @see {@link hookEvents.updateWorldTime}
 */
async function refreshImbuementDurations() {
  await teriock.utils.renderApplications(
    ChildSheet,
    { parts: ["overview"] },
    (a) => a.document.previewedTypes?.imbuement?.some(i => i.isTemporary),
  );
}
Hooks.on("updateWorldTime", refreshImbuementDurations);
