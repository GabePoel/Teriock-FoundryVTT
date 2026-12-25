import * as previews from "../../../../../../data/models/preview-models/_module.mjs";

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function PlayableActorSheetTradecraftsPart(Base) {
  /** @mixin */
  class PlayableActorSheetTradecraftsPart extends Base {
    /**
     * Rolls a tradecraft check.
     * @param {PointerEvent} event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     */
    static async #onRollTradecraft(event, target) {
      await this.actor.run("tradecraft", { event, tradecraft: target.dataset.tradecraft });
    }

    /**
     * @this {PlayableActorSheetTradecraftsPart}
     * @returns {Promise<Teriock.Previews.PreviewGroup[]>}
     */
    static async #previewGroupFluency() {
      return [{
        docs: this.document.previewed.getTypeSync("fluency"),
        empty: _loc("TYPES.ActiveEffect.fluencies").toLocaleLowerCase(game.i18n.lang),
      }];
    }

    /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
    static DEFAULT_OPTIONS = { actions: { rollTradecraft: { buttons: [0, 2], handler: this.#onRollTradecraft } } };

    /** @type {Record<string, HandlebarsTemplatePart & Teriock.Sheet._TemplatePart>} */
    static PARTS = {
      ...super.PARTS,
      tradecrafts: {
        scrollable: [""],
        template: "teriock/sheets/actors/tabs/tradecrafts-tab",
        teriock: { previews: ["tradecrafts"] },
      },
    };

    /** @type {Record<string, Teriock.Previews.PreviewConfig>} */
    static PREVIEWS = {
      ...super.PREVIEWS,
      tradecrafts: {
        addButton: {},
        groups: this.#previewGroupFluency,
        model: previews.FluencyPreviewModel,
        types: ["fluency"],
      },
    };

    /** @inheritDoc */
    async _preparePartContext(partId, context, options) {
      context = await super._preparePartContext(partId, context, options);
      if (partId !== "tradecrafts") { return context; }

      const { fields, tradecrafts } = TERIOCK.CONFIG.tradecraft;
      const { system } = this.document;
      const index = game.packs.get("teriock.playerMacros").index;
      const competenceIconClass = level =>
        TERIOCK.CONFIG.competence
          .levels[
            Math.clamp(
              level ?? TERIOCK.CONST.COMPETENCE_LEVELS.NONE,
              TERIOCK.CONST.COMPETENCE_LEVELS.NONE,
              TERIOCK.CONST.COMPETENCE_LEVELS.FLUENT,
            )
          ].simpleIconClass;
      context.tradecraftPanels = TERIOCK.CONFIG.display.tradecraftPanels.map((panel, i) => ({
        direction: i % 2 ? "RIGHT" : "LEFT",
        label: fields[panel.field].label,
        tradecrafts: panel.tradecrafts.map(key => {
          const modifier = system.tradecrafts[key];
          const source = system._source.tradecrafts[key];
          return {
            ...tradecrafts[key],
            competenceIconClass: competenceIconClass(modifier.competence.raw),
            key,
            macro: index.getName(`Make ${key.capitalize()} Check`)?.uuid,
            modifier,
            score: modifier.score,
            scoreLabel: _loc(`TERIOCK.TRADECRAFT.LEVELS.${Math.clamp(modifier.score ?? 0, -3, 4)}`),
            source: { competenceIconClass: competenceIconClass(source?.competence?.raw), score: source?.score },
          };
        }),
      }));
      return context;
    }
  }

  return PlayableActorSheetTradecraftsPart;
}
