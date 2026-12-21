import { preLocalizeObject } from "../../helpers/localization.mjs";

/** @enum {Teriock.Config.UnitEntry} */
// no sort
const weightConfig = {
  oz: {
    conversion: 1 / 16,
    label: "TERIOCK.WEIGHT.oz.one",
    plural: "TERIOCK.WEIGHT.oz.other",
    scale: 0,
    symbol: "TERIOCK.WEIGHT.oz.abbr",
    system: "imperial",
  },
  lb: {
    conversion: 1,
    label: "TERIOCK.WEIGHT.lb.one",
    plural: "TERIOCK.WEIGHT.lb.other",
    scale: 1,
    symbol: "TERIOCK.WEIGHT.lb.abbr",
    system: "imperial",
  },
  ton: {
    conversion: 2000,
    label: "TERIOCK.WEIGHT.ton.one",
    plural: "TERIOCK.WEIGHT.ton.other",
    scale: 2,
    symbol: "TERIOCK.WEIGHT.ton.abbr",
    system: "imperial",
  },
};

export default weightConfig;

preLocalizeObject("CONFIG.weight", { keys: ["label", "plural", "symbol"] });
