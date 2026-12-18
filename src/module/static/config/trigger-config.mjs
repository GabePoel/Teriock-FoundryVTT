import { preLocalizeObject } from "../../helpers/localization.mjs";
import { objectMap } from "../../utils/_module.mjs";
import affinityConfig from "./affinity-config.mjs";
import commandConfig from "./command-config.mjs";

/** @category Triggers */
const triggerConfig = {
  activity: {
    alwaysAvailable: true,
    choices: {
      executeAbility: "TERIOCK.TRIGGERS.Activity.choices.useAbility",
      executeArmament: "TERIOCK.TRIGGERS.Activity.choices.useArmament",
      executeDeathBag: "TERIOCK.TRIGGERS.Activity.choices.deathBagPull",
      executeElderSorcery: "TERIOCK.TRIGGERS.Activity.choices.createElderSorcery",
      executeFall: "TERIOCK.TRIGGERS.Activity.choices.fall",
      executeFeat: "TERIOCK.TRIGGERS.Activity.choices.rollFeatSave",
      executeSpell: "TERIOCK.TRIGGERS.Activity.choices.castSpell",
      executeTradecraft: "TERIOCK.TRIGGERS.Activity.choices.rollTradecraft",
      movement: "TERIOCK.TRIGGERS.Activity.choices.movement",
    },
    label: "TERIOCK.TRIGGERS.Activity.label",
  },
  affinity: {
    alwaysAvailable: true,
    choices: objectMap(affinityConfig.types, c => c.label),
    label: "DOCUMENT.Affinity",
  },
  attunable: {
    choices: {
      attune: "TERIOCK.TRIGGERS.Attunable.choices.attune",
      deattune: "TERIOCK.TRIGGERS.Attunable.choices.deattune",
    },
    granted: true,
    label: "TERIOCK.TRIGGERS.Attunable.label",
    self: true,
  },
  combat: {
    alwaysAvailable: true,
    choices: {
      anyTurnEnd: "TERIOCK.TRIGGERS.Combat.choices.anyTurnEnd",
      anyTurnStart: "TERIOCK.TRIGGERS.Combat.choices.anyTurnStart",
      combatEnd: "TERIOCK.TRIGGERS.Combat.choices.combatEnd",
      combatStart: "TERIOCK.TRIGGERS.Combat.choices.combatStart",
      roundEnd: "TERIOCK.TRIGGERS.Combat.choices.roundEnd",
      roundStart: "TERIOCK.TRIGGERS.Combat.choices.roundStart",
      turnEnd: "TERIOCK.TRIGGERS.Combat.choices.turnEnd",
      turnStart: "TERIOCK.TRIGGERS.Combat.choices.turnStart",
    },
    label: "TERIOCK.TRIGGERS.Combat.label",
  },
  command: {
    alwaysAvailable: true,
    choices: objectMap(commandConfig, c => c.numeric?.take, { filter: c => c.numeric }),
    label: "TERIOCK.TRIGGERS.Command.label",
  },
  consequence: {
    alwaysAvailable: true,
    choices: {
      applyEffect: "TERIOCK.TRIGGERS.Consequence.choices.applyEffect",
      expireEffect: "TERIOCK.TRIGGERS.Consequence.choices.expireEffect",
    },
    label: "TYPES.ActiveEffect.consequence",
    self: true,
  },
  equipment: {
    choices: {
      dampen: "TERIOCK.TRIGGERS.Equipment.choices.dampen",
      destroy: "TERIOCK.TRIGGERS.Equipment.choices.destroy",
      equip: "TERIOCK.TRIGGERS.Equipment.choices.equip",
      glue: "TERIOCK.TRIGGERS.Equipment.choices.glue",
      identify: "TERIOCK.TRIGGERS.Equipment.choices.identify",
      readMagic: "TERIOCK.TRIGGERS.Equipment.choices.readMagic",
      reforge: "TERIOCK.TRIGGERS.Equipment.choices.reforge",
      repair: "TERIOCK.TRIGGERS.Equipment.choices.repair",
      shatter: "TERIOCK.TRIGGERS.Equipment.choices.shatter",
      undampen: "TERIOCK.TRIGGERS.Equipment.choices.undampen",
      unequip: "TERIOCK.TRIGGERS.Equipment.choices.unequip",
      unglue: "TERIOCK.TRIGGERS.Equipment.choices.unglue",
    },
    granted: true,
    label: "TYPES.Item.equipment",
    self: true,
  },
  mount: {
    choices: { mount: "TERIOCK.SYSTEMS.Mount.MENU.mount", unmount: "TERIOCK.SYSTEMS.Mount.MENU.unmount" },
    label: "TYPES.Item.mount",
    self: true,
  },
  time: {
    alwaysAvailable: true,
    automaticTimeTriggers: ["dawn", "dusk", "timeInterval"],
    choices: {
      dawn: "TERIOCK.TRIGGERS.Time.choices.dawn",
      dusk: "TERIOCK.TRIGGERS.Time.choices.dusk",
      longRest: "TERIOCK.TRIGGERS.Time.choices.longRest",
      sessionEnd: "TERIOCK.TRIGGERS.Time.choices.sessionEnd",
      sessionStart: "TERIOCK.TRIGGERS.Time.choices.sessionStart",
      shortRest: "TERIOCK.TRIGGERS.Time.choices.shortRest",
      timeInterval: "TERIOCK.TRIGGERS.Time.choices.timeInterval",
    },
    dayFractions: { dawn: 0.25, dusk: 0.75 },
    label: "TERIOCK.TRIGGERS.Time.label",
  },
};

preLocalizeObject("CONFIG.trigger", { keys: ["label"], sort: true });
for (const k of Object.keys(triggerConfig)) {
  preLocalizeObject(`CONFIG.trigger.${k}.choices`, { sort: true });
}

export default triggerConfig;
