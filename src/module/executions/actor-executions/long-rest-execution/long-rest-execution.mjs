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
  async _buildChips() {
    const icons = TERIOCK.DISPLAY.icons.manifest.stat;
    const restored = [
      this.restoreHp && { icon: icons.hp, name: TERIOCK.CONFIG.stat.hp.abbreviation },
      this.restoreMp && { icon: icons.mp, name: TERIOCK.CONFIG.stat.mp.abbreviation },
      this.restoreHpDice && { icon: icons.hpOn, name: _loc("TERIOCK.STAT.FIELDS.statDice.hp.label") },
      this.restoreMpDice && { icon: icons.mpOn, name: _loc("TERIOCK.STAT.FIELDS.statDice.mp.label") },
    ].filter(Boolean);
    this.chips.push(
      ...restored.map(({ icon, name }) => ({
        icon,
        label: _loc("TERIOCK.REST.Restored", { name }),
        tooltip: "TERIOCK.ABILITY.EXECUTION_TIME.longRest",
      })),
    );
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
