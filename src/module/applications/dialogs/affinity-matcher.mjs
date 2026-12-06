import * as previews from "../../data/models/preview-models/_module.mjs";
import { makeIconClass, mixClasses } from "../../utils/_module.mjs";
import { DocumentDialog } from "../api/_module.mjs";
import { PreviewSheetMixin } from "../sheets/mixins/_module.mjs";

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

/** @type {{ label: string, types: AffinityType[] }[]} */
const AFFINITY_GROUPS = Object.values(TERIOCK.CONFIG.affinity.groups);

/**
 * A dialog that lists an actor's affinities that match a chat message.
 * @extends {DocumentDialog}
 * @mixes PreviewSheet
 */
export default class AffinityMatcher extends mixClasses(DocumentDialog, PreviewSheetMixin) {
  /**
   * Close the dialog.
   * @param {PointerEvent} event
   * @returns {Promise<void>}
   */
  static async #onDone(event) {
    event.preventDefault();
    await this.close();
  }

  /**
   * A group for each kind of affinity, limited to those that match the message.
   * @this {AffinityMatcher}
   * @returns {Promise<Teriock.Previews.PreviewGroup[]>}
   */
  static async #previewGroupAffinity() {
    const rollData = await this.options.message.system.rebuildExecutionRollData();
    const groups = AFFINITY_GROUPS.map(group => ({
      docs: group.types.flatMap(t => this.document.system.affinities.getTypeSync(t, { active: true, isPassive: true }))
        .filter(a => a.matches(rollData)),
      empty: _loc(group.label).toLocaleLowerCase(game.i18n.lang),
      optional: true,
    }));
    if (groups.some(g => g.docs.length)) { return groups; }
    return [{ docs: [], empty: _loc("TERIOCK.DIALOGS.AffinityMatcher.empty") }];
  }

  /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
  static DEFAULT_OPTIONS = {
    actions: { ok: this.#onDone },
    classes: ["affinity-matcher", "dialog"],
    position: { height: 500, width: 500 },
    window: {
      contentClasses: ["standard-form"],
      icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.pseudoDocument.affinity, "title"),
      resizable: true,
    },
  };

  /** @type {Record<string, HandlebarsTemplatePart & Teriock.Sheet._TemplatePart>} */
  static PARTS = {
    affinities: {
      scrollable: [""],
      template: "teriock/dialogs/affinity-matcher",
      teriock: { previews: ["affinities"] },
    },
    footer: { template: "templates/generic/form-footer.hbs" },
  };

  /** @type {Record<string, Teriock.Previews.PreviewConfig>} */
  static PREVIEWS = {
    ...super.PREVIEWS,
    affinities: {
      data: { display: { gapless: false, size: "medium" } },
      groups: this.#previewGroupAffinity,
      model: previews.AffinityPreviewModel,
    },
  };

  /** @inheritDoc */
  get _titlePrefix() {
    return "TERIOCK.DIALOGS.AffinityMatcher.title";
  }

  /** @inheritDoc */
  _initializeApplicationOptions(options) {
    options = super._initializeApplicationOptions(options);
    options.uniqueId = `${options.uniqueId}-${options.message.id}`;
    return options;
  }

  /** @inheritDoc */
  async _prepareContext(options = {}) {
    return Object.assign(
      await super._prepareContext(options, {
        buttons: [{
          icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.done),
          label: "TERIOCK.COMMON.Done",
          type: "submit",
        }],
      }),
    );
  }
}
