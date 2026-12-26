import { preLocalizeObject } from "../../helpers/localization.mjs";
import { objectMap } from "../../utils/_module.mjs";
import affinityConfig from "./affinity-config.mjs";
import commandConfig from "./command-config.mjs";

/** @category Triggers */
const triggerConfig = {
  activity: {
    alwaysAvailable: true,
    choices: {
      executeAbility: "TERIOCK.TRIGGER.TYPES.useAbility",
      executeArmament: "TERIOCK.TRIGGER.TYPES.useArmament",
      executeDeathBag: "TERIOCK.TRIGGER.TYPES.deathBagPull",
      executeElderSorcery: "TERIOCK.TRIGGER.TYPES.createElderSorcery",
      executeFall: "TERIOCK.TRIGGER.TYPES.fall",
      executeFeat: "TERIOCK.TRIGGER.TYPES.rollFeatSave",
      executeSpell: "TERIOCK.TRIGGER.TYPES.castSpell",
      executeTradecraft: "TERIOCK.TRIGGER.TYPES.rollTradecraft",
      movement: "TERIOCK.TRIGGER.TYPES.movement",
    },
    label: "TERIOCK.TRIGGER.GROUPS.activity",
  },
  affinity: {
    alwaysAvailable: true,
    choices: objectMap(affinityConfig.types, c => c.label),
    label: "DOCUMENT.Affinity",
  },
  attunable: {
    choices: { attune: "TERIOCK.TRIGGER.TYPES.attune", deattune: "TERIOCK.TRIGGER.TYPES.deattune" },
    granted: true,
    label: "TERIOCK.TRIGGER.GROUPS.attunable",
    self: true,
  },
  combat: {
    alwaysAvailable: true,
    choices: {
      anyTurnEnd: "TERIOCK.TRIGGER.TYPES.anyTurnEnd",
      anyTurnStart: "TERIOCK.TRIGGER.TYPES.anyTurnStart",
      combatEnd: "TERIOCK.TRIGGER.TYPES.combatEnd",
      combatStart: "TERIOCK.TRIGGER.TYPES.combatStart",
      roundEnd: "TERIOCK.TRIGGER.TYPES.roundEnd",
      roundStart: "TERIOCK.TRIGGER.TYPES.roundStart",
      turnEnd: "TERIOCK.TRIGGER.TYPES.turnEnd",
      turnStart: "TERIOCK.TRIGGER.TYPES.turnStart",
    },
    label: "TERIOCK.TRIGGER.GROUPS.combat",
  },
  command: {
    alwaysAvailable: true,
    choices: objectMap(commandConfig, c => c.numeric?.take, { filter: c => c.numeric }),
    label: "TERIOCK.TRIGGER.GROUPS.command",
  },
  document: {
    alwaysAvailable: true,
    choices: {
      addToParent: "TERIOCK.TRIGGER.TYPES.addToParent",
      removeFromParent: "TERIOCK.TRIGGER.TYPES.removeFromParent",
    },
    label: "TERIOCK.TRIGGER.GROUPS.document",
    self: true,
  },
  equipment: {
    choices: {
      dampen: "TERIOCK.TRIGGER.TYPES.dampen",
      destroy: "TERIOCK.TRIGGER.TYPES.destroy",
      equip: "TERIOCK.TRIGGER.TYPES.equip",
      glue: "TERIOCK.TRIGGER.TYPES.glue",
      identify: "TERIOCK.TRIGGER.TYPES.identify",
      readMagic: "TERIOCK.TRIGGER.TYPES.readMagic",
      reforge: "TERIOCK.TRIGGER.TYPES.reforge",
      repair: "TERIOCK.TRIGGER.TYPES.repair",
      shatter: "TERIOCK.TRIGGER.TYPES.shatter",
      undampen: "TERIOCK.TRIGGER.TYPES.undampen",
      unequip: "TERIOCK.TRIGGER.TYPES.unequip",
      unglue: "TERIOCK.TRIGGER.TYPES.unglue",
    },
    granted: true,
    label: "TYPES.Item.equipment",
    self: true,
  },
  mount: {
    choices: { mount: "TERIOCK.MOUNT.Mount", unmount: "TERIOCK.MOUNT.Unmount" },
    label: "TYPES.Item.mount",
    self: true,
  },
  state: {
    alwaysAvailable: true,
    choices: { qualify: "TERIOCK.TRIGGER.TYPES.qualify" },
    label: "TERIOCK.TRIGGER.GROUPS.state",
  },
  time: {
    alwaysAvailable: true,
    automaticTimeTriggers: ["dawn", "dusk", "timeInterval"],
    choices: {
      dawn: "TERIOCK.TRIGGER.TYPES.dawn",
      dusk: "TERIOCK.TRIGGER.TYPES.dusk",
      longRest: "TERIOCK.ABILITY.EXECUTION_TIME.longRest",
      sessionEnd: "TERIOCK.TRIGGER.TYPES.sessionEnd",
      sessionStart: "TERIOCK.TRIGGER.TYPES.sessionStart",
      shortRest: "TERIOCK.ABILITY.EXECUTION_TIME.shortRest",
      timeInterval: "TERIOCK.TRIGGER.TYPES.timeInterval",
    },
    dayFractions: { dawn: 0.25, dusk: 0.75 },
    label: "TERIOCK.TRIGGER.GROUPS.time",
  },
};

preLocalizeObject("CONFIG.trigger", { keys: ["label"], sort: true });
for (const k of Object.keys(triggerConfig)) {
  preLocalizeObject(`CONFIG.trigger.${k}.choices`, { sort: true });
}

export default triggerConfig;
