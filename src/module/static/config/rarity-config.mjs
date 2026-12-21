import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons } from "../display/_module.mjs";

export default {
  levels: {
    0: { icon: icons.manifest.rarity.none, label: "COMMON.None" },
    1: { icon: icons.manifest.rarity.common, label: "TERIOCK.RARITY.1" },
    2: { icon: icons.manifest.rarity.uncommon, label: "TERIOCK.RARITY.2" },
    3: { icon: icons.manifest.rarity.rare, label: "TERIOCK.RARITY.3" },
    4: { icon: icons.manifest.rarity.mythic, label: "TERIOCK.RARITY.4" },
  },
};

preLocalizeObject("CONFIG.rarity.levels", { keys: ["label"] });
