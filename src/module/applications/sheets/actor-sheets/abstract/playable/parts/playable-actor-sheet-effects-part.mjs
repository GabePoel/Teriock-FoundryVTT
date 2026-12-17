import { checkEditable, toId } from "../../../../../../utils/_module.mjs";

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 * @import * as hookEvents from "@client/hooks.mjs";
 */

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function PlayableActorSheetEffectsPart(Base) {
  /** @mixin */
  class PlayableActorSheetEffectsPart extends Base {
    /**
     * Toggles a condition.
     * @param {PointerEvent} event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     */
    static async #onToggleCondition(event, target) {
      if (event.button === 2) {
        const document = await teriock.fromIdentifier(`condition:${target.dataset.condition}`);
        await document?.sheet.render(true);
      }
      if (event.button === 0) {
        if (!checkEditable(this)) { return; }
        await this.document.toggleStatusEffect(target.dataset.condition);
      }
    }

    /**
     * @this {PlayableActorSheetEffectsPart}
     * @returns {Promise<Teriock.Previews.PreviewGroup[]>}
     */
    static async #previewGroupConsequence() {
      return [{
        docs: this.document.previewed.getTypeSync("consequence"),
        empty: _loc("TERIOCK.DOCUMENTS.ActiveEffect.consequence.plural").toLocaleLowerCase(game.i18n.lang),
      }, {
        docs: this.document.previewed.getTypeSync("imbuement"),
        empty: _loc("TERIOCK.DOCUMENTS.ActiveEffect.imbuement.plural").toLocaleLowerCase(game.i18n.lang),
        optional: true,
      }, {
        docs: this.document.previewed.getTypeSync("holiday"),
        empty: _loc("TERIOCK.DOCUMENTS.ActiveEffect.holiday.plural").toLocaleLowerCase(game.i18n.lang),
        optional: true,
      }, {
        docs: this.document.previewed.getTypeSync("insanity"),
        empty: _loc("TERIOCK.DOCUMENTS.ActiveEffect.insanity.plural").toLocaleLowerCase(game.i18n.lang),
        optional: true,
      }, {
        docs: this.document.previewed.getTypeSync("attunement"),
        empty: _loc("TERIOCK.DOCUMENTS.ActiveEffect.attunement.plural").toLocaleLowerCase(game.i18n.lang),
        optional: !this.document.metadata.childTypes.includes("attunement"),
      }, {
        docs: this.document.effects.filter(e => ["base", "condition", "cover", "hack"].includes(e.type) && !e.isStatus),
        empty: _loc("TERIOCK.DOCUMENTS.ActiveEffect.effect.plural").toLocaleLowerCase(game.i18n.lang),
        optional: true,
      }, {
        docs: this.document.system.trackedConditions.contents,
        empty: _loc("TERIOCK.DOCUMENTS.ActiveEffect.condition.plural").toLocaleLowerCase(game.i18n.lang),
      }];
    }

    /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
    static DEFAULT_OPTIONS = { actions: { toggleCondition: { buttons: [0, 2], handler: this.#onToggleCondition } } };

    /** @type {Record<string, HandlebarsTemplatePart & Teriock.Sheet._TemplatePart>} */
    static PARTS = {
      ...super.PARTS,
      effects: {
        scrollable: [""],
        template: "teriock/sheets/actors/tabs/effects-tab",
        teriock: { previews: ["effects"] },
      },
    };

    /** @type {Record<string, Teriock.Previews.PreviewConfig>} */
    static PREVIEWS = {
      ...super.PREVIEWS,
      effects: {
        addButton: { type: "consequence", types: ["consequence", "holiday", "insanity", "attunement"] },
        data: { display: { gapless: true, size: "small" } },
        groups: this.#previewGroupConsequence,
        types: ["attunement", "condition", "consequence", "cover", "hack", "holiday", "insanity"],
      },
    };

    /** @inheritDoc */
    async _preparePartContext(partId, context, options) {
      context = await super._preparePartContext(partId, context, options);
      if (partId !== "effects") { return context; }
      context.conditions = {};
      for (const [key, condition] of Object.entries(TERIOCK.STATUSES.conditions)) {
        context.conditions[key] = {
          active: Boolean(this.document.effects.get(toId(key))?.isStatus),
          condition,
          hidden: !context.previews.effects.matchesSearch(condition),
        };
      }
      return context;
    }
  }

  return PlayableActorSheetEffectsPart;
}

/**
 * Re-render sheets to show updated effect durations.
 * @see {@link hookEvents.updateWorldTime}
 */
async function refreshEffectDurations() {
  await teriock.utils.renderApplications(
    foundry.applications.sheets.ActorSheetV2,
    { parts: ["effects"] },
    (a) => a.document.previewedTags.applicable.some(e => e.isTemporary),
  );
}
Hooks.on("updateWorldTime", refreshEffectDurations);
