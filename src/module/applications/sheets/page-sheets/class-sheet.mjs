import { fromIdentifier, getName, mixClasses, pathSorterFactory } from "../../../utils/_module.mjs";
import { DragDropApplicationMixin } from "../../api/_module.mjs";
import RuleSheet from "./rule-sheet.mjs";

/**
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

/**
 * @extends {RuleSheet}
 * @mixes DragDropApplication
 * @property {TeriockJournalEntryPage<"class"|"specialization">} document
 */
export default class ClassSheet extends mixClasses(RuleSheet, DragDropApplicationMixin) {
  /** @type {Record<string, HandlebarsTemplatePart>} */
  static VIEW_PARTS = { content: { root: true, template: "teriock/sheets/pages/class-view" } };

  /** @inheritDoc */
  async _prepareContext(options = {}) {
    const context = await super._prepareContext(options);
    if (!this.isView) {
      const { system } = this.document;
      const inherited = game.teriock.classes.getInherited(system);
      context.classInputs = ["archetype", "class"].filter(key => system.schema.has(key)).map(key => ({
        field: system.schema.get(key),
        icon: TERIOCK.DISPLAY.icons.manifest.document[key],
        placeholder: inherited[key] ? getName(`${key}:${inherited[key]}`) : _loc("COMMON.None"),
        value: system._source[key],
      }));
      return context;
    }
    const panel = await this.document.toPanel();
    context.chips = (await panel.prepareContext({ associations: false, blocks: false })).chips;
    const archetype = await fromIdentifier(`archetype:${this.document.system.archetype}`);
    if (archetype) {
      const archetypePanel = await archetype.toPanel();
      context.archetypePanel = await archetypePanel.prepareContext({
        chips: false,
        keepId: false,
        relativeTo: this.document,
        secrets: this.document.isOwner ?? game.user.isGM,
      });
      context.archetype = getName(`archetype:${this.document.system.archetype}`).toLocaleLowerCase(game.i18n.lang);
    }
    const ranks = (await this.document.system.getRanks()).sort(pathSorterFactory("system.number"));
    context.rankPanels = await Promise.all(ranks.map(async r => {
      const rankPanel = await r.toPanel();
      return rankPanel.prepareContext({
        blocks: false,
        keepId: false,
        relativeTo: this.document,
        secrets: this.document.isOwner ?? game.user.isGM,
      });
    }));
    return context;
  }
}
