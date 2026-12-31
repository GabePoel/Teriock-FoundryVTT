import { BaseRoll } from "../../../../dice/rolls/_module.mjs";
import { mergeMetadata, mixClasses, prefixObject, toId } from "../../../../utils/_module.mjs";
import { ChangeValueField, FormulaField } from "../../../fields/_module.mjs";
import { qualifierField } from "../../../fields/tools/builders.mjs";
import { PropagationDataMixin } from "../../../mixins/_module.mjs";
import BasePseudoDocument from "../base-pseudo-document/base-pseudo-document.mjs";

const { fields } = foundry.data;

/**
 * Scope keys whose string values become `@trigger.<prefix>.<value>` flags in fire roll data.
 * @todo Move this into `fireTrigger` maybe?
 */
const SCOPE_FLAG_PREFIXES = { attribute: "feat", mode: "mode", part: "hack", tradecraft: "tradecraft" };

/** Scope keys whose documents are compared against this widget's own as `@this.<relation>` flags. */
const SCOPE_RELATIONS = {
  ability: "ability",
  actor: "actor",
  armament: "armament",
  effect: "effect",
  item: "item",
  source: "exec",
};

/**
 * @extends {BasePseudoDocument}
 * @mixes PropagationData
 */
export default class WidgetPseudoDocument extends mixClasses(BasePseudoDocument, PropagationDataMixin) {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.WIDGET"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { tags: { widget: true } });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      activeQualifier: qualifierField({ initial: "1" }),
      disabled: new fields.BooleanField(),
      disabledToggles: new fields.SetField(new fields.StringField()),
      sort: new fields.IntegerSortField(),
    });
  }

  /** @inheritDoc */
  get _inputContextKey() {
    return "trigger";
  }

  /**
   * Whether this is active and should be included in the overall effect.
   * @returns {boolean}
   */
  get active() {
    if (this.disabled) { return false; }
    const heightened = this.getNearestDocument()?.system?.heightened;
    const toggle = typeof heightened === "number" && heightened ? "heightened" : "unheightened";
    return this.competent && !this.disabledToggles.has(toggle) && this.checkIfQualified();
  }

  /**
   * Whether this applies to its actor rather than to something the actor has.
   * @returns {boolean}
   */
  get appliesToActor() {
    return true;
  }

  /**
   * Whether this can depend on heightening.
   * @returns {boolean}
   */
  get canToggleHeightening() {
    return true;
  }

  /**
   * Whether the competence requirements for this to be active are met.
   * @returns {boolean}
   */
  get competent() {
    if (!this.parent?.competence) { return true; }
    return !this.disabledToggles.has(TERIOCK.CONFIG.competence.levels[this.parent.competence.raw].toggle);
  }

  /**
   * Notification-style tips that appear in the editor form.
   * @returns {Teriock.UI.Tip[]}
   */
  get formTips() {
    return [];
  }

  /**
   * Whether this has an active qualifier set.
   * @returns {boolean}
   */
  get hasActiveQualifierSet() {
    return this.activeQualifier !== "1";
  }

  /**
   * Whether this was derived.
   * @returns {boolean}
   */
  get isDerived() {
    return !foundry.utils.hasProperty(this.getNearestDocument()._source, this.localPath);
  }

  /**
   * Whether this applies passively rather than only when its document is used.
   * @returns {boolean}
   */
  get isPassive() {
    return this.getNearestDocument()?.system?.isPassive ?? true;
  }

  /** @inheritDoc */
  get label() {
    const subtitle = this.subtitle;
    return subtitle ? _loc("TERIOCK.FORMAT.Subtitle", { subtitle, title: super.label }) : super.label;
  }

  /**
   * Whether this contributes to chat data if its document makes any.
   * @returns {boolean}
   */
  get makesChatData() {
    return false;
  }

  /**
   * Whether this contributes to effect data if its document makes any.
   * @returns {boolean}
   */
  get makesEffectData() {
    return true;
  }

  /**
   * Whether this modifies the chat data its document makes.
   * @returns {boolean}
   */
  get modifiesChatData() {
    return (this.getNearestDocument() ? Boolean(this.getNearestDocument().system?.makesChatData) : true)
      && this.makesChatData;
  }

  /**
   * Whether this modifies the effect data its document makes.
   * @returns {boolean}
   */
  get modifiesEffectData() {
    return Boolean(this.getNearestDocument()?.system?.makesEffectData) && this.makesEffectData;
  }

  /**
   * A fun little bonus string that's shown after the label to further distinguish this.
   * @returns {string}
   */
  get subtitle() {
    return "";
  }

  /**
   * Grouped toggles that will be displayed on this.
   * @returns {Record<string, Teriock.Widgets.WidgetToggleState[]>}
   */
  get toggles() {
    const doc = this.getNearestDocument();
    if (!doc) { return {}; }
    /** @type {Teriock.Widgets.WidgetToggleEntry[]} */
    const entries = doc.system?.widgetToggles ?? [];
    return Object.groupBy(
      entries.filter(t => t.visible?.(this, doc) ?? true).map(t => ({ ...t, active: !this.disabledToggles.has(t.id) })),
      t => t.group,
    );
  }

  /**
   * The roll data used to evaluate a fired trigger. The event is under `@exec` and this widget is under `@this`.
   * @param {Partial<Teriock.System.TriggerScope>} [scope]
   * @returns {object}
   */
  _getFireRollData(scope = {}) {
    const rollData = { ...(scope.execution?.getRollData() ?? (scope.actor ?? this.actor)?.getRollData() ?? {}) };
    if (!scope.execution && scope.source?.system?.getLocalRollData) {
      Object.assign(rollData, prefixObject(scope.source.system.getLocalRollData(), "exec"));
    }
    rollData["trigger.amount"] = scope.amount ?? 0;
    for (const [key, prefix] of Object.entries(SCOPE_FLAG_PREFIXES)) {
      if (scope[key]) { rollData[`trigger.${prefix}.${scope[key]}`] = 1; }
    }
    Object.assign(rollData, this._getOwnRollData());
    for (const [key, relation] of Object.entries(SCOPE_RELATIONS)) {
      rollData[`this.${relation}`] = Number(this.isOwnDocument(scope[key]));
    }
    return rollData;
  }

  /**
   * The roll data of this widget's own nearest effect and item under `this.effect` and `this.item`.
   * @returns {object}
   */
  _getOwnRollData() {
    const doc = this.getNearestDocument();
    return doc && doc.documentName !== "Actor" ? doc.system.getSystemRollData() : {};
  }

  /** @inheritDoc */
  _makeFormGroup(path, groupConfig = {}, inputConfig = {}, config = {}) {
    return super._makeFormGroup(path, groupConfig, { disabled: this.isDerived, ...inputConfig }, config);
  }

  /**
   * Whether this is qualified.
   * @param {object|(() => object)} [rollData]
   * @returns {boolean}
   */
  checkIfQualified(rollData) {
    if (!this.hasActiveQualifierSet) { return true; }
    if (!rollData) { return BaseRoll.qualify(this.activeQualifier, () => this.getRollData()); }
    return BaseRoll.qualify(
      this.activeQualifier,
      () => ({ ...(typeof rollData === "function" ? rollData() : rollData), ...this._getOwnRollData() }),
    );
  }

  /**
   * The competence this uses, falling back to the competence of its document.
   * @param {Partial<Teriock.System.TriggerScope>} _scope
   * @returns {Teriock.System.CompetenceLevel|undefined}
   */
  getCompetence(_scope) {
    return this.getNearestDocument()?.system?.competence?.raw ?? TERIOCK.CONST.COMPETENCE_LEVELS.NONE;
  }

  /**
   * Data for the copy of this attached to effects generated by an execution.
   * @param {BaseExecution} execution
   * @returns {object}
   */
  getEffectData(execution) {
    const data = this.toObject();
    this.schema.apply(function(value) {
      if (!(this instanceof fields.SchemaField) || !value || typeof value !== "object") { return; }
      for (const [key, field] of this.entries()) {
        if ((field instanceof FormulaField || field instanceof ChangeValueField) && typeof value[key] === "string") {
          value[key] = execution._resolveString(value[key]);
        }
      }
    }, data);
    return data;
  }

  /**
   * Whether a document is the nearest document of its kind to this.
   * @param {unknown} doc
   * @returns {boolean}
   */
  isOwnDocument(doc) {
    if (!(doc instanceof foundry.abstract.Document) || !doc.uuid) { return false; }
    return this.getNearestDocument(doc.documentName)?.uuid === doc.uuid;
  }

  /** @inheritDoc */
  prepareData() {
    super.prepareData();
    const uuid = this.uuid;
    if (uuid && this.appliesToActor && this.getNearestDocument()?.documentName !== "Actor") {
      this.actor?.getEmbeddedCollection(this.documentName)?.set(toId(uuid, { hash: true }), this);
    }
  }
}
