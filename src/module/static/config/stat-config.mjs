import { preLocalizeObject } from "../../helpers/localization.mjs";
import { INF } from "../constants.mjs";
import { colors, icons, thumbnails } from "../display/_module.mjs";
import currencyConfig from "./currency-config.mjs";

export default {
  hp: {
    abbreviation: "TERIOCK.STAT.hp.abbreviation",
    bar: { class: "hit", initial: 1, lockInputs: true, temp: true },
    color: colors.hp,
    command: "damage",
    costIdentifier: "core:hp-costs",
    die: "hit",
    hacks: true,
    icon: icons.manifest.stat.hp,
    identifier: "core:hit-points-and-mana-points",
    label: "TERIOCK.STAT.hp.label",
    morganti: true,
    morphReset: { "system.hp.value": INF },
    multiplier: -1,
    pool: {
      enabled: true,
      icons: { disabled: icons.manifest.stat.hpOff, enabled: icons.manifest.stat.hpOn },
      img: thumbnails.manifest.misc.hitDie,
      panel: { name: "TERIOCK.STAT.hp.die", text: "TERIOCK.STAT.hp.dieText" },
    },
    style: { colorset: "red" },
    tempIcon: icons.manifest.command.tempHp,
  },

  mp: {
    abbreviation: "TERIOCK.STAT.mp.abbreviation",
    bar: { class: "mana", initial: 1, temp: true },
    color: colors.mp,
    command: "drain",
    costIdentifier: "core:mp-costs",
    die: "mana",
    icon: icons.manifest.stat.mp,
    identifier: "core:hit-points-and-mana-points",
    label: "TERIOCK.STAT.mp.label",
    morganti: true,
    morphReset: { "system.mp.value": INF },
    multiplier: -1,
    pool: {
      enabled: true,
      icons: { disabled: icons.manifest.stat.mpOff, enabled: icons.manifest.stat.mpOn },
      img: thumbnails.manifest.misc.manaDie,
      panel: { name: "TERIOCK.STAT.mp.die", text: "TERIOCK.STAT.mp.dieText" },
    },
    style: { colorset: "blue" },
    tempIcon: icons.manifest.command.tempMp,
  },

  lp: {
    abbreviation: "TERIOCK.STAT.lp.abbreviation",
    bar: { class: "lifespan", initial: 20, max: 100 },
    color: colors.lp,
    command: "wither",
    costIdentifier: "core:costs",
    icon: icons.manifest.stat.lp,
    identifier: "core:aging",
    label: "TERIOCK.STAT.lp.label",
    morphReset: { "system.lp.value": 20 },
    multiplier: +1,
  },

  gp: {
    abbreviation: "TERIOCK.STAT.gp.abbreviation",
    command: "pay",
    costIdentifier: "core:costs",
    icon: icons.manifest.stat.gp,
    label: "TERIOCK.STAT.gp.label",
    morphReset: Object.fromEntries(Object.keys(currencyConfig).map(k => [`system.money.${k}`, 0])),
    multiplier: -1,
  },
};

preLocalizeObject("CONFIG.stat", { keys: ["abbreviation", "label"] });
