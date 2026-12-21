import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons, thumbnails } from "../display/_module.mjs";

export default {
  archetypes: {
    everyman: {
      dontStage: true,
      icon: icons.manifest.archetype.everyman,
      img: thumbnails.manifest.archetype.everyman,
      initial: true,
      label: "TERIOCK.CLASS.ARCHETYPES.everyman",
      stats: { hp: 10, mp: 10 },
    },
    mage: {
      icon: icons.manifest.archetype.mage,
      img: thumbnails.manifest.archetype.mage,
      label: "TERIOCK.CLASS.ARCHETYPES.mage",
      stats: { hp: 8, mp: 12 },
    },
    semi: {
      icon: icons.manifest.archetype.semi,
      img: thumbnails.manifest.archetype.semi,
      label: "TERIOCK.CLASS.ARCHETYPES.semi",
      stats: { hp: 10, mp: 10 },
    },
    warrior: {
      icon: icons.manifest.archetype.warrior,
      img: thumbnails.manifest.archetype.warrior,
      label: "TERIOCK.CLASS.ARCHETYPES.warrior",
      stats: { hp: 12, mp: 8 },
    },
  },
  classes: {
    archer: {
      archetype: "semi",
      icon: icons.manifest.class.archer,
      img: thumbnails.manifest.class.archer,
      label: "TERIOCK.CLASS.TYPES.archer",
    },
    assassin: {
      archetype: "semi",
      icon: icons.manifest.class.assassin,
      img: thumbnails.manifest.class.assassin,
      label: "TERIOCK.CLASS.TYPES.assassin",
    },
    berserker: {
      archetype: "warrior",
      icon: icons.manifest.class.berserker,
      img: thumbnails.manifest.class.berserker,
      label: "TERIOCK.CLASS.TYPES.berserker",
    },
    corsair: {
      archetype: "semi",
      icon: icons.manifest.class.corsair,
      img: thumbnails.manifest.class.corsair,
      label: "TERIOCK.CLASS.TYPES.corsair",
    },
    duelist: {
      archetype: "warrior",
      icon: icons.manifest.class.duelist,
      img: thumbnails.manifest.class.duelist,
      label: "TERIOCK.CLASS.TYPES.duelist",
    },
    "flame-mage": {
      archetype: "mage",
      icon: icons.manifest.class.flameMage,
      img: thumbnails.manifest.class.flameMage,
      label: "TERIOCK.CLASS.TYPES.flameMage",
    },
    journeyman: {
      archetype: "everyman",
      icon: icons.manifest.class.journeyman,
      img: thumbnails.manifest.class.journeyman,
      label: "TERIOCK.CLASS.TYPES.journeyman",
    },
    knight: {
      archetype: "warrior",
      icon: icons.manifest.class.knight,
      img: thumbnails.manifest.class.knight,
      label: "TERIOCK.CLASS.TYPES.knight",
    },
    "life-mage": {
      archetype: "mage",
      icon: icons.manifest.class.lifeMage,
      img: thumbnails.manifest.class.lifeMage,
      label: "TERIOCK.CLASS.TYPES.lifeMage",
    },
    "nature-mage": {
      archetype: "mage",
      icon: icons.manifest.class.natureMage,
      img: thumbnails.manifest.class.natureMage,
      label: "TERIOCK.CLASS.TYPES.natureMage",
    },
    necromancer: {
      archetype: "mage",
      icon: icons.manifest.class.necromancer,
      img: thumbnails.manifest.class.necromancer,
      label: "TERIOCK.CLASS.TYPES.necromancer",
    },
    paladin: {
      archetype: "warrior",
      icon: icons.manifest.class.paladin,
      img: thumbnails.manifest.class.paladin,
      label: "TERIOCK.CLASS.TYPES.paladin",
    },
    ranger: {
      archetype: "semi",
      icon: icons.manifest.class.ranger,
      img: thumbnails.manifest.class.ranger,
      label: "TERIOCK.CLASS.TYPES.ranger",
    },
    "storm-mage": {
      archetype: "mage",
      icon: icons.manifest.class.stormMage,
      img: thumbnails.manifest.class.stormMage,
      label: "TERIOCK.CLASS.TYPES.stormMage",
    },
    thief: {
      archetype: "semi",
      icon: icons.manifest.class.thief,
      img: thumbnails.manifest.class.thief,
      label: "TERIOCK.CLASS.TYPES.thief",
    },
    tradesman: {
      archetype: "everyman",
      icon: icons.manifest.class.tradesman,
      img: thumbnails.manifest.class.tradesman,
      label: "TERIOCK.CLASS.TYPES.tradesman",
    },
    veteran: {
      archetype: "warrior",
      icon: icons.manifest.class.veteran,
      img: thumbnails.manifest.class.veteran,
      label: "TERIOCK.CLASS.TYPES.veteran",
    },
  },
  defaults: { maxAv: 2 },
  /** @enum {Teriock.Config.PageSubtypeEntry} */
  subtypes: { spec: { label: "TERIOCK.CLASS.SUBTYPES.spec" } },
};

preLocalizeObject("CONFIG.class.archetypes", { keys: ["label"], sort: true });
preLocalizeObject("CONFIG.class.classes", { keys: ["label"] });
preLocalizeObject("CONFIG.class.subtypes", { keys: ["label"], sort: true });
