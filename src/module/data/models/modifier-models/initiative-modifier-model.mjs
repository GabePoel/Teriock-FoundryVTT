import { mergeMetadata, omit } from "../../../utils/_module.mjs";
import { BaseModifierModel } from "./_module.mjs";

export default class InitiativeModifierModel extends BaseModifierModel {
  /**
   * @inheritDoc
   * @type {Teriock.Metadata.ModifierMetadata}
   */
  static metadata = mergeMetadata(super.metadata, {
    initialBase: TERIOCK.CONFIG.actor.defaults.initiative.base,
    initialCompetence: TERIOCK.CONFIG.actor.defaults.initiative.competence,
  });

  /** @inheritDoc */
  static get executionClass() {
    return teriock.executions.activity.InitiativeExecution;
  }

  /** @inheritDoc */
  static defineSchema() {
    return omit(super.defineSchema(), ["score"]);
  }

  /** @inheritDoc */
  async execute(options = {}) {
    const roller = this.actor.defaultCombatant;
    if (!roller) { return; }
    await super.execute(Object.assign(options, { roller, source: roller.group ?? roller }));
  }

  /** @inheritDoc */
  getLocalRollData() {
    return omit(super.getLocalRollData(), ["score"]);
  }
}
