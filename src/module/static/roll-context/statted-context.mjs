/** @returns {Record<string, string>} */
export default function stattedContext() {
  const context = {
    hp: _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.hpProvided"),
    "hp.dice": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.hpRemaining"),
    "hp.dice.largest": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.hpLargest"),
    "hp.dice.max": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.hpMax"),
    "hp.dice.smallest": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.hpSmallest"),
    "hp.disabled": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.hpDisabled"),
    "hp.formula": _loc("TERIOCK.STAT.FIELDS.statDice.hp.label"),
    mp: _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.mpProvided"),
    "mp.dice": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.mpRemaining"),
    "mp.dice.largest": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.mpLargest"),
    "mp.dice.max": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.mpMax"),
    "mp.dice.smallest": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.mpSmallest"),
    "mp.disabled": _loc("TERIOCK.ROLL_CONTEXT.STAT_DICE.mpDisabled"),
    "mp.formula": _loc("TERIOCK.STAT.FIELDS.statDice.mp.label"),
  };
  Hooks.callAll("teriock.buildStattedRollContext", context);
  return context;
}
