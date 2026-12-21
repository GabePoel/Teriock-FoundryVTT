import { preLocalizeObject } from "../../helpers/localization.mjs";
import { wikiIndexToConfig } from "../../utils/_module.mjs";

export default {
  families: wikiIndexToConfig("family", "TERIOCK.TAXONOMY.FAMILIES"),
  traits: wikiIndexToConfig("trait", "TERIOCK.TAXONOMY.TRAITS"),
  undeadLevels: {
    0: "COMMON.None",
    1: "TERIOCK.TAXONOMY.UNDEAD_LEVELS.partial",
    2: "TERIOCK.TAXONOMY.UNDEAD_LEVELS.minor",
    3: "TERIOCK.TAXONOMY.UNDEAD_LEVELS.full",
    4: "TERIOCK.TAXONOMY.UNDEAD_LEVELS.greater",
  },
};

preLocalizeObject("CONFIG.species.families", { key: "label" });
preLocalizeObject("CONFIG.species.traits", { key: "label" });
preLocalizeObject("CONFIG.species.undeadLevels");
