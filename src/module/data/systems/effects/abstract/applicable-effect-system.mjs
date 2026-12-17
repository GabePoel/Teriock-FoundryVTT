import { TeriockActiveEffect } from "../../../../documents/_module.mjs";
import { mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { ThresholdDataMixin } from "../../../mixins/_module.mjs";
import { StatusAutomation } from "../../../pseudo-documents/automations/_module.mjs";
import {
  AffinableSystemMixin,
  ExpirableSystemMixin,
  GmNotesSystemMixin,
  MetaphysicsSystemMixin,
} from "../../mixins/_module.mjs";
import BaseEffectSystem from "./base-effect-system/base-effect-system.mjs";

/**
 * Effect-specific effect data model.
 * @extends {BaseEffectSystem}
 * @mixes AffinableSystem
 * @mixes ExpirableSystem
 * @mixes GmNotesSystem
 * @mixes MetaphysicsSystem
 * @mixes ThresholdData
 * @see {AbilityDurationUnitModel}
 */
export default class ApplicableEffectSystem
  extends mixClasses(
    BaseEffectSystem,
    AffinableSystemMixin,
    ExpirableSystemMixin,
    GmNotesSystemMixin,
    MetaphysicsSystemMixin,
    ThresholdDataMixin,
  )
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Applicable"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    automationTags: { passive: true, triggered: true },
    childTypes: ["ability", "fluency", "property", "resource"],
    tags: { applicable: true, executable: true },
  });

  /** @inheritDoc */
  static get executionClass() {
    return teriock.executions.child.ExpirationExecution;
  }

  /** @inheritDoc */
  get _displayInputs() {
    const appearance = [{ path: "tint", placeholder: "#ffffff" }, {
      choices: Object.fromEntries(Object.values(CONFIG.statusEffects).map(s => [s.id, _loc(s.name)])),
      path: "statuses",
    }, {
      choices: Object.fromEntries(
        Object.entries(CONST.ACTIVE_EFFECT_SHOW_ICON).map(([k, v]) => [v, _loc(`EFFECT.SHOW_ICON.${k.toLowerCase()}`)]),
      ),
      path: "showIcon",
    }];
    const transfer = [];
    if (this.parent.parent?.documentName === "Actor") { transfer.push({ disabled: true, path: "origin" }); }
    else if (Object.values(CONFIG.Item.dataModels).some(m => m.metadata.childTypes.includes(this.parent.type))) {
      transfer.push({ path: "transfer" });
    }
    return [
      ...super._displayInputs,
      ...appearance.map(f => ({ fieldset: "appearance", group: "effect", ...f })),
      ...transfer.map(f => ({ fieldset: "transfer", group: "effect", ...f })),
    ];
  }

  /**
   * A message bar with duration information.
   * @returns {Teriock.Panels.PanelBar}
   */
  get _durationBar() {
    return {
      icon: TERIOCK.DISPLAY.icons.manifest.ability.duration,
      info: "core:duration",
      label: _loc("TERIOCK.SYSTEMS.Applicable.PANELS.duration"),
      wrappers: [this.parent.remainingString],
    };
  }

  /** @inheritDoc */
  get _panelBars() {
    return [this._durationBar, ...this._metaphysicsBars, this._statusBar];
  }

  /**
   * A message bar with status information.
   * @returns {Teriock.Panels.PanelBar}
   */
  get _statusBar() {
    return {
      icon: teriock.data.systems.effects.ConditionSystem.metadata.icon,
      label: _loc("TERIOCK.SYSTEMS.Applicable.PANELS.conditions"),
      wrappers: Array.from(this.parent.statuses, status => CONFIG.statusEffects[status]?.name ?? status),
    };
  }

  /** @inheritDoc */
  get embedParts() {
    return Object.assign(super.embedParts, { subtitle: this.parent.remainingString });
  }

  /** @inheritDoc */
  get executionLabel() {
    return _loc("TERIOCK.SYSTEMS.Condition.USAGE.use", { value: this.parent.name });
  }

  /** @inheritDoc */
  get isPassive() {
    return true;
  }

  /** @inheritDoc */
  get makesChatData() {
    return false;
  }

  /** @inheritDoc */
  async _execute(data = {}, options = {}) {
    return super._execute(
      data,
      Object.assign(options, {
        actor: this.actor,
        expiration: this.expirations.active.find((e) => e.method === "roll"),
        source: this.parent,
      }),
    );
  }

  /** @inheritDoc */
  _onCreate(data, options, userId) {
    super._onCreate(data, options, userId);
    if (this.parent.checkEditor(userId) && this.actor) { this.parent.fireTrigger("applyEffect"); }
  }

  /** @inheritDoc */
  async _preCreate(data, options, user) {
    const yes = await super._preCreate(data, options, user);
    if (yes === false) { return false; }

    // Ensure duration is always set properly.
    if (this.parent.parent) {
      const start = TeriockActiveEffect.getEffectStart();
      for (const key of Object.keys(start)) { if (data.start?.[key] !== undefined) { delete start[key]; } }
      this.parent.updateSource({ start });
    }
  }

  /** @inheritDoc */
  async _preUpdate(changes, options, user) {
    const yes = await super._preUpdate(changes, options, user);
    if (yes === false) { return false; }

    if (
      CONFIG.ActiveEffect.expiryAction === "update" && foundry.utils.getProperty(changes, "duration.expired") === true
    ) { await this.parent.fireTrigger("expireEffect"); }
  }

  /**
   * Data for the children this gets when added to an actor for the first time.
   * @returns {Promise<{ ActiveEffect: object[], Item: object[] }>}
   */
  async getChildrenData() {
    const children = { ActiveEffect: [], Item: [] };
    const automations = this.automations.getTypeSync("addDocuments", { active: true }).filter(a =>
      a.addsChildrenOnCreation
    );
    for (const a of automations) {
      for (const n of (await a.getNodes({ actor: this.actor })) || []) {
        const record = await n.getDocumentRecord({ actor: this.actor });
        children.ActiveEffect.push(...record.ActiveEffect);
        children.Item.push(...record.Item);
      }
    }
    for (const s of children.Item.filter(d => d.type === "species")) {
      const effectTypes = new Set(s.system.effectTypes);
      for (const t of ["illusion", "transformation"]) {
        s.system[`${t}Level`] = this[`${t}Level`] || s.system[`${t}Level`];
        if (s.system[`${t}Level`]) { effectTypes.add(t); }
      }
      s.system.effectTypes = Array.from(effectTypes);
    }
    return children;
  }

  /** @inheritDoc */
  async getCreateOperations(data = []) {
    const automations = this.automations.getTypeSync("addDocuments").filter(a => a.addsChildrenOnCreation);
    const children = await this.getChildrenData();
    const operations = await super.getCreateOperations([...data, ...children.Item]);
    if (children.ActiveEffect.length) {
      operations.push(this.parent.getCreateSubDocumentsOperation(children.ActiveEffect, { keepCompetence: true }));
    }
    if (automations.length) {
      operations.push(
        this.parent.parent.getUpdateChildDocumentsOperation("ActiveEffect", [{
          _id: this.parent.id,
          ...Object.fromEntries(automations.map(a => [`system.automations.${a.id}`, _del])),
        }]),
      );
    }
    return operations;
  }

  /** @inheritDoc */
  prepareBaseData() {
    super.prepareBaseData();
    for (const a of this.automations.getTypeSync(StatusAutomation.metadata.type, { active: true })) {
      if (a.relation === "include") { this.parent.statuses.add(a.status); }
    }
  }

  /** @inheritDoc */
  prepareDerivedData() {
    super.prepareDerivedData();
    // We can't override the `isTemporary` getter since that messes with Foundry's ActiveEffectRegistry.
    if (this.parent._source.showIcon === CONST.ACTIVE_EFFECT_SHOW_ICON.CONDITIONAL && this.expirations.size) {
      this.parent.showIcon = CONST.ACTIVE_EFFECT_SHOW_ICON.ALWAYS;
    }
  }
}
