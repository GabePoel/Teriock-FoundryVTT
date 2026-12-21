import { makeIcon, mergeMetadata, mixClasses, objectMap } from "../../../utils/_module.mjs";
import { MorphSystemMixin } from "../mixins/_module.mjs";
import { ApplicableEffectSystem } from "./abstract/_module.mjs";

/**
 * @import { ContextMenuEntry } from "@client/applications/ux/context-menu.mjs";
 */

/**
 * Condition-specific effect data model.
 *
 * Relevant wiki pages:
 * - [Conditions](https://wiki.teriock.com/index.php/Category:Conditions)
 *
 * @extends {ApplicableEffectSystem}
 * @mixes MorphSystem
 */
export default class ConditionSystem extends mixClasses(ApplicableEffectSystem, MorphSystemMixin) {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    childTypes: ["species"],
    icon: TERIOCK.DISPLAY.icons.manifest.document.condition,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.condition,
    initialKind: "negative",
    labelPlural: "TYPES.ActiveEffect.conditions",
    tags: { developer: true },
    type: "condition",
  });

  /** @inheritDoc */
  get _displayInputs() {
    return super._displayInputs.filter(f => f.path !== "disabled");
  }

  /** @inheritDoc */
  get _embedIcons() {
    return [{
      action: "removeConditionDoc",
      icon: "mdi-dice-d4",
      tooltip: _loc("TERIOCK.CONDITION.RollToRemove"),
      visible: true,
      onClick: async () => this.parent.use(),
    }];
  }

  /**
   * A key corresponding to this condition.
   * @returns {string|null}
   */
  get conditionKey() {
    return foundry.utils.invertObject(objectMap(TERIOCK.STATUSES.conditions, (c) => c._id))[this.parent.id] ?? null;
  }

  /** @inheritDoc */
  get embedParts() {
    return Object.assign(super.embedParts, { subtitle: "" });
  }

  /** @inheritDoc */
  async _preCreate(data, options, user) {
    const yes = await super._preCreate(data, options, user);
    if (yes === false) { return false; }

    // If this is a known condition, have it use the static ID.
    if (data?.system?.slug && Object.hasOwn(TERIOCK.STATUSES.conditions, data.system.slug)) {
      const _id = TERIOCK.STATUSES.conditions[data.system.slug]._id;
      if (this.parent.collection?.has(_id)) { return false; }
      this.parent.updateSource({ _id });
      options.keepId = true;
    }

    if (!checkData(data)) { return false; }
  }

  /** @inheritDoc */
  async _preUpdate(changes, options, user) {
    const yes = await super._preUpdate(changes, options, user);
    if (yes === false) { return false; }

    if (!checkData(changes)) { return false; }
  }

  /** @inheritDoc */
  async expire(options = {}) {
    const actor = this.actor;
    const key = this.conditionKey;
    const expired = await super.expire(options);
    if (expired) { await actor?.toggleStatusEffect(key, { active: false }); }
    return expired;
  }

  /** @inheritDoc */
  getEmbedContextMenuEntries(_doc) {
    return /** @type {ContextMenuEntry[]} */ ([{
      group: "usage",
      icon: makeIcon(this.executionIcon, "contextMenu"),
      label: this.executionLabel,
      onClick: this.execute.bind(this),
      visible: this.parent.isOwner,
    }]);
  }

  /** @inheritDoc */
  prepareBaseData() {
    super.prepareBaseData();
    this.parent.disabled = false;
  }
}

/**
 * Check if some condition data is valid. Conditions cannot be disabled or have durations.
 * @param {object} data
 * @returns {boolean}
 */
function checkData(data) {
  if (data.disabled) { return false; }
  if (typeof foundry.utils.getProperty(data, "duration.value") === "number") { return false; }
  return !foundry.utils.getProperty(data, "duration.expiry");
}
