import { mixClasses } from "../../utils/_module.mjs";
import { BaseExecution } from "../abstract/_module.mjs";
import { TradecraftExecutionMixin } from "../mixins/_module.mjs";

/**
 * @extends {BaseExecution}
 * @mixes TradecraftExecution
 * @property {Teriock.Execution.ThresholdExecutionOptions} options
 */
export default class TradecraftCheckExecution extends mixClasses(BaseExecution, TradecraftExecutionMixin) {
  /** @inheritDoc */
  get name() {
    return this.source.executionLabel;
  }

  /** @inheritDoc */
  get tradecraft() {
    return this.source.key;
  }

  /** @inheritDoc */
  async _buildPanels() {
    this.panels.push(await this._buildJournalPanel());
  }

  /** @inheritDoc */
  async _getTargets() {
    for (const target of game.user.targets) { this.targets.set(target, new Set()); }
  }
}
