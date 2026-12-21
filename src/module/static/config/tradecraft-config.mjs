import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons, thumbnails } from "../display/_module.mjs";

export default {
  fields: {
    artisan: {
      icon: icons.manifest.field.artisan,
      img: thumbnails.manifest.field.artisan,
      initial: true,
      label: "TERIOCK.TRADECRAFT.FIELDS_OF_STUDY.artisan",
    },
    mediator: {
      icon: icons.manifest.field.mediator,
      img: thumbnails.manifest.field.mediator,
      label: "TERIOCK.TRADECRAFT.FIELDS_OF_STUDY.mediator",
    },
    prestige: {
      icon: icons.manifest.field.prestige,
      img: thumbnails.manifest.field.prestige,
      label: "TERIOCK.TRADECRAFT.FIELDS_OF_STUDY.prestige",
    },
    scholar: {
      icon: icons.manifest.field.scholar,
      img: thumbnails.manifest.field.scholar,
      label: "TERIOCK.TRADECRAFT.FIELDS_OF_STUDY.scholar",
    },
    survivalist: {
      icon: icons.manifest.field.survivalist,
      img: thumbnails.manifest.field.survivalist,
      label: "TERIOCK.TRADECRAFT.FIELDS_OF_STUDY.survivalist",
    },
  },
  tradecrafts: {
    artist: {
      field: "artisan",
      icon: icons.manifest.tradecraft.artist,
      img: thumbnails.manifest.tradecraft.artist,
      label: "TERIOCK.TRADECRAFT.TYPES.artist",
    },
    blacksmith: {
      field: "artisan",
      icon: icons.manifest.tradecraft.blacksmith,
      img: thumbnails.manifest.tradecraft.blacksmith,
      label: "TERIOCK.TRADECRAFT.TYPES.blacksmith",
    },
    builder: {
      field: "artisan",
      icon: icons.manifest.tradecraft.builder,
      img: thumbnails.manifest.tradecraft.builder,
      label: "TERIOCK.TRADECRAFT.TYPES.builder",
    },
    cartographer: {
      field: "scholar",
      icon: icons.manifest.tradecraft.cartographer,
      img: thumbnails.manifest.tradecraft.cartographer,
      label: "TERIOCK.TRADECRAFT.TYPES.cartographer",
    },
    chef: {
      field: "artisan",
      icon: icons.manifest.tradecraft.chef,
      img: thumbnails.manifest.tradecraft.chef,
      label: "TERIOCK.TRADECRAFT.TYPES.chef",
    },
    courtier: {
      field: "mediator",
      icon: icons.manifest.tradecraft.courtier,
      img: thumbnails.manifest.tradecraft.courtier,
      label: "TERIOCK.TRADECRAFT.TYPES.courtier",
    },
    diplomat: {
      field: "scholar",
      icon: icons.manifest.tradecraft.diplomat,
      img: thumbnails.manifest.tradecraft.diplomat,
      label: "TERIOCK.TRADECRAFT.TYPES.diplomat",
    },
    enforcer: {
      field: "mediator",
      icon: icons.manifest.tradecraft.enforcer,
      img: thumbnails.manifest.tradecraft.enforcer,
      label: "TERIOCK.TRADECRAFT.TYPES.enforcer",
    },
    farmer: {
      field: "survivalist",
      icon: icons.manifest.tradecraft.farmer,
      img: thumbnails.manifest.tradecraft.farmer,
      label: "TERIOCK.TRADECRAFT.TYPES.farmer",
    },
    gambler: {
      field: "mediator",
      icon: icons.manifest.tradecraft.gambler,
      img: thumbnails.manifest.tradecraft.gambler,
      label: "TERIOCK.TRADECRAFT.TYPES.gambler",
    },
    herbalist: {
      field: "survivalist",
      icon: icons.manifest.tradecraft.herbalist,
      img: thumbnails.manifest.tradecraft.herbalist,
      label: "TERIOCK.TRADECRAFT.TYPES.herbalist",
    },
    historian: {
      field: "scholar",
      icon: icons.manifest.tradecraft.historian,
      img: thumbnails.manifest.tradecraft.historian,
      label: "TERIOCK.TRADECRAFT.TYPES.historian",
    },
    hunter: {
      field: "survivalist",
      icon: icons.manifest.tradecraft.hunter,
      img: thumbnails.manifest.tradecraft.hunter,
      label: "TERIOCK.TRADECRAFT.TYPES.hunter",
    },
    innkeeper: {
      field: "mediator",
      icon: icons.manifest.tradecraft.innkeeper,
      img: thumbnails.manifest.tradecraft.innkeeper,
      label: "TERIOCK.TRADECRAFT.TYPES.innkeeper",
    },
    investigator: {
      field: "survivalist",
      icon: icons.manifest.tradecraft.investigator,
      img: thumbnails.manifest.tradecraft.investigator,
      label: "TERIOCK.TRADECRAFT.TYPES.investigator",
    },
    locksmith: {
      field: "artisan",
      icon: icons.manifest.tradecraft.locksmith,
      img: thumbnails.manifest.tradecraft.locksmith,
      label: "TERIOCK.TRADECRAFT.TYPES.locksmith",
    },
    mariner: {
      field: "artisan",
      icon: icons.manifest.tradecraft.mariner,
      img: thumbnails.manifest.tradecraft.mariner,
      label: "TERIOCK.TRADECRAFT.TYPES.mariner",
    },
    messenger: {
      field: "scholar",
      icon: icons.manifest.tradecraft.messenger,
      img: thumbnails.manifest.tradecraft.messenger,
      label: "TERIOCK.TRADECRAFT.TYPES.messenger",
    },
    metaphysicist: {
      field: "prestige",
      icon: icons.manifest.tradecraft.metaphysicist,
      img: thumbnails.manifest.tradecraft.metaphysicist,
      label: "TERIOCK.TRADECRAFT.TYPES.metaphysicist",
    },
    miner: {
      field: "survivalist",
      icon: icons.manifest.tradecraft.miner,
      img: thumbnails.manifest.tradecraft.miner,
      label: "TERIOCK.TRADECRAFT.TYPES.miner",
    },
    peacekeeper: {
      field: "mediator",
      icon: icons.manifest.tradecraft.peacekeeper,
      img: thumbnails.manifest.tradecraft.peacekeeper,
      label: "TERIOCK.TRADECRAFT.TYPES.peacekeeper",
    },
    performer: {
      field: "mediator",
      icon: icons.manifest.tradecraft.performer,
      img: thumbnails.manifest.tradecraft.performer,
      label: "TERIOCK.TRADECRAFT.TYPES.performer",
    },
    priest: {
      field: "scholar",
      icon: icons.manifest.tradecraft.priest,
      img: thumbnails.manifest.tradecraft.priest,
      label: "TERIOCK.TRADECRAFT.TYPES.priest",
    },
    scribe: {
      field: "scholar",
      icon: icons.manifest.tradecraft.scribe,
      img: thumbnails.manifest.tradecraft.scribe,
      label: "TERIOCK.TRADECRAFT.TYPES.scribe",
    },
    tailor: {
      field: "artisan",
      icon: icons.manifest.tradecraft.tailor,
      img: thumbnails.manifest.tradecraft.tailor,
      label: "TERIOCK.TRADECRAFT.TYPES.tailor",
    },
    tamer: {
      field: "survivalist",
      icon: icons.manifest.tradecraft.tamer,
      img: thumbnails.manifest.tradecraft.tamer,
      label: "TERIOCK.TRADECRAFT.TYPES.tamer",
    },
    teacher: {
      field: "scholar",
      icon: icons.manifest.tradecraft.teacher,
      img: thumbnails.manifest.tradecraft.teacher,
      label: "TERIOCK.TRADECRAFT.TYPES.teacher",
    },
    tinkerer: {
      field: "prestige",
      icon: icons.manifest.tradecraft.tinkerer,
      img: thumbnails.manifest.tradecraft.tinkerer,
      label: "TERIOCK.TRADECRAFT.TYPES.tinkerer",
    },
    tracker: {
      field: "survivalist",
      icon: icons.manifest.tradecraft.tracker,
      img: thumbnails.manifest.tradecraft.tracker,
      label: "TERIOCK.TRADECRAFT.TYPES.tracker",
    },
    trader: {
      field: "mediator",
      icon: icons.manifest.tradecraft.trader,
      img: thumbnails.manifest.tradecraft.trader,
      label: "TERIOCK.TRADECRAFT.TYPES.trader",
    },
  },
};

preLocalizeObject("CONFIG.tradecraft.fields", { keys: ["label"], sort: true });
preLocalizeObject("CONFIG.tradecraft.tradecrafts", { keys: ["label"] });
