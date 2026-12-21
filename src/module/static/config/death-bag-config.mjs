import { preLocalizeObject } from "../../helpers/localization.mjs";

export default {
  stones: {
    black: { initial: true, label: "TERIOCK.DEATH_BAG.COLORS.black", number: 3 },
    blue: { label: "TERIOCK.DEATH_BAG.COLORS.blue", number: 0 },
    green: { label: "TERIOCK.DEATH_BAG.COLORS.green", number: 0 },
    red: { initial: true, label: "TERIOCK.DEATH_BAG.COLORS.red", number: 10 },
    white: { initial: true, label: "TERIOCK.DEATH_BAG.COLORS.white", number: 20 },
  },
};

preLocalizeObject("CONFIG.deathBag.stones", { key: "label" });
