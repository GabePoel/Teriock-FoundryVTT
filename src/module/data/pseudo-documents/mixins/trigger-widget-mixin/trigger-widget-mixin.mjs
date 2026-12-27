import { BaseRoll } from "../../../../dice/rolls/_module.mjs";
import {
  formatDynamicSelectOptions,
  getTriggerGroup,
  migrateCommand,
  nextDawnDusk,
} from "../../../../utils/_module.mjs";
import { UnitField } from "../../../fields/_module.mjs";
import { qualifierField } from "../../../fields/tools/builders.mjs";
import { TimeUnitModel } from "../../../models/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { FormSelectOption } from "@client/applications/forms/fields.mjs";
 * @import * as hookEvents from "@client/hooks.mjs";
 * @import { DatabaseWriteOperation } from "@common/abstract/_types.mjs";
 * @import { WidgetPseudoDocument } from "../../abstract/_module.mjs";
 */

/**
 * Adds the trigger events a {@link WidgetPseudoDocument} responds to.
 * @template {MixinBase} T
 * @param {T} Base
 * @category Triggers
 */
export default function TriggerWidgetMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.PseudoDocuments.TriggerWidgetData}
   */
  class TriggerWidget extends /** @type {InitializedDataModel<T, Teriock.PseudoDocuments.TriggerWidgetData>} */ (Base) {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.WIDGET.TRIGGER"];

    /**
     * Format the trigger groups a widget can choose from into options for a select.
     * @param {boolean} granted - Whether groups reserved for granted documents are included.
     * @returns {Record<string, FormSelectOption>}
     */
    static _getTriggerChoices(granted) {
      return formatDynamicSelectOptions(
        Object.fromEntries(
          Object.entries(TERIOCK.CONFIG.trigger).filter(([_k, g]) => g.alwaysAvailable || (granted && g.granted)),
        ),
      );
    }

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        triggerQualifier: qualifierField({ initial: "1" }),
        triggers: new fields.SetField(new fields.StringField({ choices: this._getTriggerChoices(true) })),
        triggerTimeInterval: new UnitField(TimeUnitModel, { initial: { raw: 1, unit: "hour" } }),
      });
    }

    /** @inheritDoc */
    static migrateData(source, options) {
      if (Array.isArray(source.triggers)) { source.triggers = source.triggers.map(migrateCommand); }
      return super.migrateData(source, options);
    }

    /**
     * The current trigger choices.
     * @returns {Record<string, FormSelectOption>}
     */
    get _triggerChoices() {
      return this.constructor._getTriggerChoices(Boolean(this.getNearestDocument()?.metadata?.tags?.granted));
    }

    /**
     * Paths for the triggers and the qualifier that gates them.
     * @returns {string[]}
     */
    get _triggerPaths() {
      if (!this.canHaveTriggers) { return []; }
      const paths = ["triggers"];
      if (this.activeTriggers.has("timeInterval")) { paths.push("triggerTimeInterval"); }
      if (this.activeTriggers.size) { paths.push("triggerQualifier"); }
      return paths;
    }

    /**
     * The triggers this currently responds to.
     * @returns {Set<Teriock.System.Trigger>}
     */
    get activeTriggers() {
      if (!this.canHaveTriggers) { return new Set(); }
      const choices = this._triggerChoices;
      return this.triggers.filter(t => t in choices);
    }

    /**
     * Whether this can have triggers.
     * @returns {boolean}
     */
    get canHaveTriggers() {
      return Boolean(this.getNearestDocument()?.metadata?.tags?.triggerable);
    }

    /**
     * Whether the document this belongs to permits its triggers to fire.
     * @returns {boolean}
     */
    get documentAllowsTrigger() {
      return this.getNearestDocument().active;
    }

    /** @inheritDoc */
    _makeFormGroup(path, groupConfig = {}, inputConfig = {}, config = {}) {
      if (path === "triggers") { inputConfig.choices = this._triggerChoices; }
      return super._makeFormGroup(path, groupConfig, inputConfig, config);
    }

    /**
     * What happens when a fired trigger is validated for this.
     * @param {Teriock.System.TriggerScope} _scope
     * @returns {Promise<void>}
     */
    async _onFire(_scope) {}

    /**
     * Validate whether a fired trigger event should trigger this.
     * @param {Teriock.System.Trigger} trigger
     * @param {Partial<Teriock.System.TriggerScope>} [scope]
     * @returns {boolean}
     */
    validateTrigger(trigger, scope = {}) {
      if (!this.triggers.has(trigger) || !this.activeTriggers.has(trigger)) { return false; }
      if (!this.active || !this.isPassive || !this.documentAllowsTrigger) { return false; }
      if (getTriggerGroup(trigger)?.self && !this.isOwnDocument(scope.source)) { return false; }
      if (trigger === "qualify") { return Boolean(scope.qualified?.has(this.uuid)); }
      if (trigger === "timeInterval") {
        const interval = this.triggerTimeInterval.value;
        const elapsed = game.time.worldTime - (this.getNearestDocument("ActiveEffect")?.start?.time ?? 0);
        scope.amount = Math.floor(elapsed / interval) - Math.floor((elapsed - scope.deltaTime) / interval);
        if (!(scope.amount > 0)) { return false; }
      }
      return BaseRoll.qualify(this.triggerQualifier, () => this._getFireRollData(scope));
    }
  }

  return TriggerWidget;
}

/**
 * Fire automatic time triggers when world time moves forwards.
 * @param {number} worldTime
 * @param {number} deltaTime
 * @param {Partial<DatabaseWriteOperation & Teriock.Database._DatabaseWriteOperation>} options
 * @see {@link hookEvents.updateWorldTime}
 */
async function fireAutomaticTimeTriggers(worldTime, deltaTime, options) {
  if (!game.user.isActiveGM || deltaTime <= 0) { return; }
  const automatic = new Set(
    options.teriock?.automaticTimeTriggers ?? game.settings.get("teriock", "automaticTimeTriggers"),
  );
  const actors = game.actors.relevant;
  const passed = nextDawnDusk(worldTime - deltaTime).filter(p => p.time <= worldTime && automatic.has(p.trigger));
  for (const { trigger } of passed) { await Promise.all(actors.map(a => a.fireTrigger(trigger))); }
  if (automatic.has("timeInterval")) {
    await Promise.all(actors.map(a => a.fireTrigger("timeInterval", { deltaTime })));
  }
}
Hooks.on("updateWorldTime", fireAutomaticTimeTriggers);
