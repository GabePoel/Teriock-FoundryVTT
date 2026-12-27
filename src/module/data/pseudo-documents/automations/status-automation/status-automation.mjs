import { localizeChoices } from "../../../../helpers/localization.mjs";
import { mergeMetadata, mixClasses, objectMap, omit } from "../../../../utils/_module.mjs";
import { SlugField } from "../../../fields/_module.mjs";
import commandActivations from "../../activations/command-activations.mjs";
import { BaseAutomation } from "../abstract/_module.mjs";
import { TriggerAutomationMixin } from "../mixins/_module.mjs";

const { fields } = foundry.data;

/** Every relationship a condition can have. */
const RELATION_CHOICES = {
  apply: "TERIOCK.AUTOMATION.TYPES.status.FIELDS.relation.choices.apply",
  include: "TERIOCK.AUTOMATION.TYPES.status.FIELDS.relation.choices.include",
  remove: "TERIOCK.AUTOMATION.TYPES.status.FIELDS.relation.choices.remove",
  toggle: "TERIOCK.AUTOMATION.TYPES.status.FIELDS.relation.choices.toggle",
};

/**
 * @extends {BaseAutomation}
 * @mixes TriggerAutomation
 */
export default class StatusAutomation extends mixClasses(BaseAutomation, TriggerAutomationMixin) {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.AUTOMATION.TYPES.status"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { type: "status" });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      executor: new fields.BooleanField(),
      multi: new fields.BooleanField(),
      relation: new fields.StringField({
        choices: localizeChoices(RELATION_CHOICES),
        initial: "include",
        label: "TERIOCK.AUTOMATION.FIELDS.relation.label",
        nullable: false,
        required: true,
      }),
      status: new SlugField({
        initial: Object.keys(TERIOCK.STATUSES.conditions)[0],
        label: "TYPES.ActiveEffect.condition",
        required: true,
        types: ["condition"],
        choices: () => objectMap(TERIOCK.STATUSES.conditions, c => c.name, { localize: true }),
      }),
      target: new fields.BooleanField(),
    });
  }

  /** @type {UUID<TeriockTokenDocument|TeriockActor>[]} */
  #trackedUuids = [];

  /**
   * Add the association between this status and the documents it is tracked with respect to.
   * @param {object} data
   * @returns {Promise<void>}
   */
  async #addAssociation(data) {
    const associations = foundry.utils.getProperty(data, "system.associations") ?? [];
    const association = await this.#getAssociation();
    const existing = associations.find(a => a.title === association.title);
    if (existing) {
      const uuids = new Set(existing.cards.map(c => c.documentUuid));
      existing.cards.push(...association.cards.filter(c => !uuids.has(c.documentUuid)));
    } else { associations.push(association); }
    foundry.utils.setProperty(data, "system.associations", associations);
  }

  /**
   * Add the changes that track which documents this status is applied with respect to.
   * @param {object} data
   */
  #addTrackers(data) {
    const changes = foundry.utils.getProperty(data, "changes") ?? [];
    const key = `system.conditionInformation.${this.status}.trackers`;
    const tracked = new Set(changes.filter(c => c.key === key).map(c => c.value));
    changes.push(
      ...this.#trackedUuids.filter(uuid => !tracked.has(uuid)).map(uuid => ({
        key,
        phase: "initial",
        priority: 10,
        type: "add",
        value: uuid,
      })),
    );
    foundry.utils.setProperty(data, "changes", changes);
  }

  /**
   * The association between this status and the documents it is tracked with respect to.
   * @returns {Promise<Teriock.Panels.PanelAssociation>}
   */
  async #getAssociation() {
    return {
      cards: await Promise.all(this.#trackedUuids.map(async uuid => {
        const doc = await fromUuid(uuid);
        return { documentUuid: uuid, img: doc?.img, name: doc?.name };
      })),
      icon: teriock.data.systems.actors.CreatureSystem.metadata.icon,
      title: _loc("TERIOCK.ABILITY.StatusWithRespectTo", { status: CONFIG.statusEffects[this.status]?.name }),
    };
  }

  /** @inheritDoc */
  get _formPaths() {
    const paths = ["status", "relation"];
    if (this.relation !== "include") { paths.push(...super._formPaths); }
    else if (!this.isPassive) {
      paths.push(...["hr", "executor", "target"]);
      if (this.target) { paths.push("multi"); }
    }
    return paths;
  }

  /**
   * The relations that are available given what this belongs to.
   * @returns {Record<string, string>}
   */
  get _relationChoices() {
    return localizeChoices(
      this.getNearestDocument()?.system?.makesEffectData ? RELATION_CHOICES : omit(RELATION_CHOICES, ["include"]),
    );
  }

  /** @inheritDoc */
  get makesEffectData() {
    return this.relation === "include" || super.makesEffectData;
  }

  /** @inheritDoc */
  get subtitle() {
    return _loc(TERIOCK.STATUSES.conditions[this.status]?.name ?? "");
  }

  /** @inheritDoc */
  async _getActivations() {
    if (this.relation === "apply") { return [new commandActivations.apply({ options: { status: this.status } })]; }
    else if (this.relation === "remove") { return [
        new commandActivations.remove({ options: { status: this.status } }),
      ]; } else if (this.relation === "toggle") {
      return [new commandActivations.toggle({ options: { status: this.status } })];
    }
    return [];
  }

  /** @inheritDoc */
  _makeFormGroup(path, groupConfig = {}, inputConfig = {}, config = {}) {
    if (path === "relation") { inputConfig.choices = this._relationChoices; }
    return super._makeFormGroup(path, groupConfig, inputConfig, config);
  }

  /** @inheritDoc */
  async interactOnExecutionEffectData(execution) {
    this.#trackedUuids = [];
    if (this.target) {
      const tokens = await this.selectVisibleTokens();
      if (tokens === false) { return false; }
      this.#trackedUuids.push(...(tokens || []).map(t => t.uuid));
    }
    if (this.executor) {
      const uuid = execution.actor?.defaultToken?.document?.uuid || execution.actor?.uuid;
      if (uuid) { this.#trackedUuids.push(uuid); }
    }
  }

  /** @inheritDoc */
  async modifyExecutionEffectData(execution, data) {
    await super.modifyExecutionEffectData(execution, data);
    if (this.relation === "include") {
      const statuses = foundry.utils.getProperty(data, "statuses") ?? [];
      if (!statuses.includes(this.status)) { statuses.push(this.status); }
      foundry.utils.setProperty(data, "statuses", statuses);
    }
    if (!this.#trackedUuids.length) { return; }
    await this.#addAssociation(data);
    this.#addTrackers(data);
  }

  /**
   * Select visible tokens to associate this status with.
   * @param {Teriock.Select.SelectDocumentsDialogOptions} options
   * @returns {Promise<TeriockTokenDocument[]|null|false>}
   */
  async selectVisibleTokens(options = {}) {
    return game.canvas.tokens.selectVisible({
      hint: _loc("TERIOCK.AUTOMATION.TYPES.status.SelectTokensHint", {
        effect: this.getNearestDocument()?.name || _loc("TERIOCK.AUTOMATION.TYPES.status.ThisEffect"),
        status: CONFIG.statusEffects[this.status]?.name,
      }),
      multi: this.multi,
      nullable: !this.multi,
      ...options,
    });
  }
}
