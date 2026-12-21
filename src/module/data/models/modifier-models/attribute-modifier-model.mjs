import { mergeMetadata } from "../../../utils/construction.mjs";
import BaseModifierModel from "./base-modifier-model/base-modifier-model.mjs";

/**
 * A {@link BaseModifierModel} for attribute modifiers.
 * @see {FeatExecution}
 */
export default class AttributeModifierModel extends BaseModifierModel {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { initialMultiplier: 2, initialScore: -3 });

  /** @inheritDoc */
  static get executionClass() {
    return teriock.executions.activity.FeatExecution;
  }

  /** @inheritDoc */
  get executionLabel() {
    return _loc("TERIOCK.DICE.NamedFeatSave", { value: this.name });
  }

  /** @inheritDoc */
  get name() {
    return TERIOCK.CONFIG.attribute[this.key].label;
  }

  /**
   * Passive attribute value.
   * @returns {number}
   */
  get passive() {
    return 10 + this.score * 2;
  }

  /** @inheritDoc */
  get term() {
    return `@${this.key}.score`;
  }

  /** @inheritDoc */
  async execute(options = {}) {
    await super.execute(Object.assign(options, { source: this }));
  }

  /** @inheritDoc */
  getLocalRollData() {
    return Object.assign(super.getLocalRollData(), { passive: this.passive });
  }
}
