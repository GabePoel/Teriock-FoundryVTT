import { FormulaField } from "../../../../../../data/fields/_module.mjs";
import * as previews from "../../../../../../data/models/preview-models/_module.mjs";

/**
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function PlayableActorSheetSorceryPart(Base) {
  /** @mixin */
  class PlayableActorSheetSorceryPart extends Base {
    /**
     * @this {PlayableActorSheetSorceryPart}
     * @returns {Promise<Teriock.Previews.PreviewGroup[]>}
     * @category Sorcery
     */
    static async #previewGroupSorcery() {
      const rotators = this.document.system.rotatorDocuments;
      return [{
        docs: rotators,
        empty: _loc("TERIOCK.ACTOR.FIELDS.rotators.label").toLocaleLowerCase(game.i18n.lang),
        optional: true,
      }, {
        docs: this.document.previewed.getTypeSync("ability").filter(a =>
          a.system.provisions.has("spell") && a.system.provisions.has("elderSorcery") && !rotators.includes(a)
        ),
        empty: _loc("TERIOCK.ELDER_SORCERY.Spells").toLocaleLowerCase(game.i18n.lang),
        optional: true,
      }, {
        docs: this.document.previewed.getTypeSync("sorcery"),
        empty: _loc("TYPES.Item.sorceries").toLocaleLowerCase(game.i18n.lang),
      }];
    }

    /** @type {Record<string, HandlebarsTemplatePart & Teriock.Sheet._TemplatePart>} */
    static PARTS = {
      ...super.PARTS,
      sorcery: {
        scrollable: [""],
        template: "teriock/sheets/actors/tabs/sorcery-tab",
        teriock: { previews: ["sorcery"] },
      },
    };

    /** @type {Record<string, Teriock.Previews.PreviewConfig>} */
    static PREVIEWS = {
      ...super.PREVIEWS,
      sorcery: {
        addButton: {},
        data: { display: { gapless: true, size: "small" } },
        groups: this.#previewGroupSorcery,
        model: previews.MetaphysicsPreviewModel,
        types: ["sorcery"],
      },
    };

    /** @inheritDoc */
    async _preparePartContext(partId, context, options) {
      context = await super._preparePartContext(partId, context, options);
      if (partId !== "sorcery") { return context; }
      context.allWords = (await this.document.system.getAllWords()).renderHTML({ searchKey: this.id });
      const { _source, elderSorceryCreation, schema } = this.document.system;
      context.elderSorceryModifiers = ["bonuses", "penalties"].map(group => {
        const path = `system.elderSorceryCreation.${group}`;
        return {
          data: FormulaField.sum(...Object.values(elderSorceryCreation[group])) || "0",
          label: schema.getField(`elderSorceryCreation.${group}`).label,
          path,
          paths: Object.keys(elderSorceryCreation[group]).map(key => `${path}.${key}`).join(" "),
          source: FormulaField.sum(...Object.values(_source.elderSorceryCreation[group])) || "0",
        };
      });
      return context;
    }
  }

  return PlayableActorSheetSorceryPart;
}
