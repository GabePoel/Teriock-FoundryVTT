import { getName } from "../../../utils/_module.mjs";
import BaseModifierModel from "./base-modifier-model/base-modifier-model.mjs";

/**
 * A {@link BaseModifierModel} for tradecraft modifiers.
 * @see {TradecraftCheckExecution}
 */
export default class TradecraftModifierModel extends BaseModifierModel {
  /** @inheritDoc */
  static get executionClass() {
    return teriock.executions.activity.TradecraftCheckExecution;
  }

  /** @inheritDoc */
  get executionLabel() {
    return _loc("TERIOCK.ROLLS.Tradecraft.name", { value: this.name });
  }

  /** @inheritDoc */
  get name() {
    return getName(`tradecraft:${this.key}`);
  }

  /** @inheritDoc */
  get term() {
    return `@tradecraft.${this.key}.score`;
  }

  /** @inheritDoc */
  async execute(options = {}) {
    await super.execute(Object.assign(options, { source: this }));
  }
}
