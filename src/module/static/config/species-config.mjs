import { preLocalizeObject } from "../../helpers/localization.mjs";
import { wikiIndexToConfig } from "../../utils/_module.mjs";
import { UNDEAD_LEVELS } from "../constants.mjs";

export default {
  families: wikiIndexToConfig("family", "TERIOCK.TAXONOMY.FAMILIES"),
  traits: wikiIndexToConfig("trait", "TERIOCK.TAXONOMY.TRAITS"),
  // no sort
  undeadLevels: {
    [UNDEAD_LEVELS.NONE]: "COMMON.None",
    [UNDEAD_LEVELS.PARTIAL]: "TERIOCK.TAXONOMY.UNDEAD_LEVELS.partial",
    [UNDEAD_LEVELS.MINOR]: "TERIOCK.TAXONOMY.UNDEAD_LEVELS.minor",
    [UNDEAD_LEVELS.FULL]: "TERIOCK.TAXONOMY.UNDEAD_LEVELS.full",
    [UNDEAD_LEVELS.GREATER]: "TERIOCK.TAXONOMY.UNDEAD_LEVELS.greater",
  },
};

preLocalizeObject("CONFIG.species.families", { key: "label" });
preLocalizeObject("CONFIG.species.traits", { key: "label" });
preLocalizeObject("CONFIG.species.undeadLevels");
