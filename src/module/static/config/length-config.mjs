import { preLocalizeObject } from "../../helpers/localization.mjs";

/** @enum {Teriock.Config.UnitEntry} */
// no sort
const lengthConfig = {
  in: {
    conversion: 1 / 12,
    label: "TERIOCK.LENGTH.in.one",
    plural: "TERIOCK.LENGTH.in.other",
    scale: 0,
    symbol: "TERIOCK.LENGTH.in.abbr",
    system: "imperial",
  },
  ft: {
    conversion: 1,
    label: "TERIOCK.LENGTH.ft.one",
    plural: "TERIOCK.LENGTH.ft.other",
    scale: 1,
    symbol: "TERIOCK.LENGTH.ft.abbr",
    system: "imperial",
  },
  mile: {
    conversion: 5280,
    label: "TERIOCK.LENGTH.mile.one",
    plural: "TERIOCK.LENGTH.mile.other",
    scale: 2,
    symbol: "TERIOCK.LENGTH.mile.abbr",
    system: "imperial",
  },
};

export default lengthConfig;

preLocalizeObject("CONFIG.length", { keys: ["label", "plural", "symbol"] });
