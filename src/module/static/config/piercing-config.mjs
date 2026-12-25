import { preLocalizeObject } from "../../helpers/localization.mjs";
import { PIERCING_LEVELS } from "../constants.mjs";
import { icons } from "../display/_module.mjs";

export default {
  // no sort
  levels: {
    [PIERCING_LEVELS.NONE]: {
      icon: icons.manifest.piercing.none,
      identifier: "interaction:attack",
      label: "COMMON.None",
    },
    [PIERCING_LEVELS.AV0]: {
      icon: icons.manifest.piercing.av0,
      identifier: "keyword:armor-voiding",
      label: "TERIOCK.PIERCING.av0",
    },
    [PIERCING_LEVELS.UB]: {
      icon: icons.manifest.piercing.ub,
      identifier: "keyword:unblockable",
      label: "TERIOCK.PIERCING.ub",
    },
  },
};

preLocalizeObject("CONFIG.piercing.levels", { keys: ["label"] });
