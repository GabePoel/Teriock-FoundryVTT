import { asInf, checkEditable, createElement, getName } from "../../../../../../utils/_module.mjs";

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function PlayableActorSheetDetailsPart(Base) {
  /** @mixin */
  class PlayableActorSheetDetailsPart extends Base {
    /**
     * Set the movement action of this actor's tokens.
     * @param {PointerEvent} _event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     */
    static async #onSetMovementAction(_event, target) {
      if (!checkEditable(this)) { return; }
      const tokens = this.document.token ? [this.document.token] : this.document.getActiveTokens(true, true);
      const action = target.dataset.movementAction;
      const movementAction = tokens[0]?._source.movementAction === action ? null : action;
      const updates = tokens.map(t => ({ _id: t.id, movementAction }));
      await tokens[0]?.parent.updateEmbeddedDocuments("Token", updates);
    }

    /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
    static DEFAULT_OPTIONS = { actions: { setMovementAction: this.#onSetMovementAction } };

    /** @type {Record<string, HandlebarsTemplatePart & Teriock.Sheet._TemplatePart>} */
    static PARTS = {
      ...super.PARTS,
      details: { scrollable: [""], template: "teriock/sheets/actors/tabs/details-tab" },
    };

    /** @inheritDoc */
    async _preparePartContext(partId, context, options) {
      context = await super._preparePartContext(partId, context, options);
      if (partId !== "details") { return context; }
      context.senses = {};
      for (const [key, sense] of Object.entries(this.document.system.senses)) {
        context.senses[key] = { source: sense.clone().tag, value: sense.tag };
      }
      context.sizeDetails = {
        reach: toRangeHTML(this.document.system.size.reach),
        space: _loc("TERIOCK.ACTOR.SpaceFormat", {
          length: this.document.system.size.length * game.system.grid.distance,
          unit: _loc("TERIOCK.LENGTH.ft.abbr"),
        }),
      };
      const unit = _loc("TERIOCK.ACTOR.MovementRate");
      context.movementSpeed = {
        data: _loc("TERIOCK.UNIT.Format", { number: this.document.system.movementSpeed, unit }),
        source: this.document.system._source.movementSpeed === null
          ? null
          : _loc("TERIOCK.UNIT.Format", { number: this.document.system._source.movementSpeed, unit }),
      };
      const activeSpeedAdjustments = this.document.system.activeSpeedAdjustments;
      const token = this.document.defaultToken?.document;
      const hasToken = Boolean(token);
      const inferredAction = hasToken && !token._source.movementAction ? token.movementAction : null;
      context.speedAdjustments = Object.fromEntries(
        Object.entries(TERIOCK.CONFIG.actor.movement).map(([k, v]) => {
          const inferred = v.movementAction === inferredAction;
          return [k, {
            active: hasToken && activeSpeedAdjustments.has(k),
            canSet: hasToken && Boolean(v.movementAction),
            icon: v.icon,
            inferred,
            label: v.label,
            movementAction: v.movementAction,
            tooltip: _loc(`TERIOCK.ACTOR.MovementAction${inferred ? "Default" : ""}Hint`, {
              name: _loc(CONFIG.Token.movement.actions[v.movementAction]?.label ?? "COMMON.No"),
            }),
          }];
        }),
      );
      context.terrains = Array.from(
        this.document.system.terrains,
        t => TERIOCK.CONFIG.terrain.terrains[t]?.label ?? getName(`terrain:${t}`),
      );
      context.factions = this.document.system._affiliationTags.map(t => ({ ...t, tooltip: _loc(t.tooltip) }));
      const socialStatuses = TERIOCK.CONFIG.socialStatus.levels;
      context.socialStatus = {
        data: socialStatuses[this.document.system.socialStatus]?.label ?? _loc("COMMON.None"),
        source: socialStatuses[this.document.system._source.socialStatus]?.label ?? null,
      };
      context.taxonomy = this.document.system._taxonomyTags.map(t => ({ ...t, tooltip: _loc(t.tooltip) }));
      const sourceWeight = this.document.system.weight.self.clone();
      context.weight = {
        data: this.document.system.weight.self.tag,
        source: sourceWeight.isDefault ? null : sourceWeight.tag,
      };
      return context;
    }
  }

  return PlayableActorSheetDetailsPart;
}

/**
 * @param {number|null} range
 * @returns {string}
 */
function toRangeHTML(range) {
  if ([Infinity, null].includes(range)) { return asInf(range); }
  return createElement("span", {
    innerText: _loc("TERIOCK.UNIT.Format", { number: range, unit: _loc("TERIOCK.LENGTH.ft.abbr") }),
  }).outerHTML;
}
