import { preLocalizeObject } from "../../helpers/localization.mjs";

const stattedContext = {
  hp: "TERIOCK.ROLL_CONTEXT.STAT_DICE.hpProvided",
  "hp.dice": "TERIOCK.ROLL_CONTEXT.STAT_DICE.hpRemaining",
  "hp.dice.largest": "TERIOCK.ROLL_CONTEXT.STAT_DICE.hpLargest",
  "hp.dice.max": "TERIOCK.ROLL_CONTEXT.STAT_DICE.hpMax",
  "hp.dice.smallest": "TERIOCK.ROLL_CONTEXT.STAT_DICE.hpSmallest",
  "hp.disabled": "TERIOCK.ROLL_CONTEXT.STAT_DICE.hpDisabled",
  "hp.formula": "TERIOCK.STAT.FIELDS.statDice.hp.label",
  mp: "TERIOCK.ROLL_CONTEXT.STAT_DICE.mpProvided",
  "mp.dice": "TERIOCK.ROLL_CONTEXT.STAT_DICE.mpRemaining",
  "mp.dice.largest": "TERIOCK.ROLL_CONTEXT.STAT_DICE.mpLargest",
  "mp.dice.max": "TERIOCK.ROLL_CONTEXT.STAT_DICE.mpMax",
  "mp.dice.smallest": "TERIOCK.ROLL_CONTEXT.STAT_DICE.mpSmallest",
  "mp.disabled": "TERIOCK.ROLL_CONTEXT.STAT_DICE.mpDisabled",
  "mp.formula": "TERIOCK.STAT.FIELDS.statDice.mp.label",
};

export default stattedContext;

preLocalizeObject("ROLL_CONTEXT.statted");
