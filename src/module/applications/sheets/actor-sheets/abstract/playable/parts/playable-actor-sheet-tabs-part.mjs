/**
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function PlayableActorSheetTabsPart(Base) {
  /** @mixin */
  class PlayableActorSheetTabsPart extends Base {
    /** @type {Record<string, HandlebarsTemplatePart & Teriock.Sheet._TemplatePart>} */
    static PARTS = { ...super.PARTS, tabs: { template: "teriock/ui/vertical-tabs" } };

    constructor(...args) {
      super(...args);
      const initial = game.settings.get("teriock", "defaultActorTab");
      if (this.constructor.TABS.primary.tabs.some(tab => tab.id === initial)) { this.tabGroups.primary = initial; }
    }
  }

  return PlayableActorSheetTabsPart;
}
