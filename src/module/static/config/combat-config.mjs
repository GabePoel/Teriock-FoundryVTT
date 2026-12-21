import { preLocalizeObject } from "../../helpers/localization.mjs";

const combatConfig = {
  event: {
    action: "TERIOCK.COMBAT.EVENTS.action",
    combat: "TERIOCK.COMBAT.EVENTS.combat",
    round: "TERIOCK.COMBAT.EVENTS.round",
    turn: "TERIOCK.COMBAT.EVENTS.turn",
  },
  maxActions: 3,
  maxReactions: 1,
  relation: {
    everyone: "TERIOCK.COMBAT.RELATIONS.everyone",
    executor: "TERIOCK.COMBAT.RELATIONS.executor",
    target: "TERIOCK.COMBAT.RELATIONS.target",
  },
  targetThresholdDeltas: { limb: 2, vitals: 3 },
  // no sort
  timing: { start: "TERIOCK.COMBAT.TIMINGS.start", end: "TERIOCK.COMBAT.TIMINGS.end" },
};

preLocalizeObject("CONFIG.combat.event", { sort: true });
preLocalizeObject("CONFIG.combat.relation", { sort: true });
preLocalizeObject("CONFIG.combat.timing");

export default combatConfig;
