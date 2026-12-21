import ShortRestExecution from "../short-rest-execution/short-rest-execution.mjs";

const { fields } = foundry.data;

export default class LongRestExecution extends ShortRestExecution {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.EXECUTION.TYPES.longRest"];

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      restoreHp: new fields.BooleanField({ initial: true }),
      restoreHpDice: new fields.BooleanField({ initial: true }),
      restoreMp: new fields.BooleanField({ initial: true }),
      restoreMpDice: new fields.BooleanField({ initial: true }),
    });
  }

  /** @inheritDoc */
  get _formPaths() {
    return ["restoreHp", "restoreMp", "restoreHpDice", "restoreMpDice", ...super._formPaths];
  }

  /** @inheritDoc */
  get executionTime() {
    return "longRest";
  }

  /** @inheritDoc */
  async _buildTags() {
    const restored = [
      this.restoreHp && TERIOCK.CONFIG.stat.hp.abbreviation,
      this.restoreMp && TERIOCK.CONFIG.stat.mp.abbreviation,
      this.restoreHpDice && _loc("TERIOCK.STAT.FIELDS.statDice.hp.label"),
      this.restoreMpDice && _loc("TERIOCK.STAT.FIELDS.statDice.mp.label"),
    ].filter(Boolean);
    this.tags.push(...restored.map(name => _loc("TERIOCK.REST.Restored", { name })));
  }

  /** @inheritDoc */
  async _performUpdates() {
    const yes = await super._performUpdates();
    if (yes === false) { return false; }

    await this.actor.run("reset", {
      hp: this.restoreHp,
      hpDice: this.restoreHpDice,
      mp: this.restoreMp,
      mpDice: this.restoreMpDice,
    });
  }
}
