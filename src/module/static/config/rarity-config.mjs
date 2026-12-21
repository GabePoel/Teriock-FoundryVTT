import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons } from "../display/_module.mjs";

export default {
  levels: {
    0: { icon: icons.manifest.rarity.none, label: "TERIOCK.COMMON.None" },
    1: { icon: icons.manifest.rarity.common, label: "TERIOCK.SYSTEMS.Price.FIELDS.rarity.choices.1" },
    2: { icon: icons.manifest.rarity.uncommon, label: "TERIOCK.SYSTEMS.Price.FIELDS.rarity.choices.2" },
    3: { icon: icons.manifest.rarity.rare, label: "TERIOCK.SYSTEMS.Price.FIELDS.rarity.choices.3" },
    4: { icon: icons.manifest.rarity.mythic, label: "TERIOCK.SYSTEMS.Price.FIELDS.rarity.choices.4" },
  },
};

preLocalizeObject("CONFIG.rarity.levels", { keys: ["label"] });
