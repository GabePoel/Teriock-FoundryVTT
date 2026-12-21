import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons } from "../display/_module.mjs";

export default {
  levels: {
    0: { icon: icons.manifest.piercing.none, identifier: "interaction:attack", label: "TERIOCK.COMMON.None" },
    1: { icon: icons.manifest.piercing.av0, identifier: "keyword:armor-voiding", label: "TERIOCK.PIERCING.av0" },
    2: { icon: icons.manifest.piercing.ub, identifier: "keyword:unblockable", label: "TERIOCK.PIERCING.ub" },
  },
};

preLocalizeObject("CONFIG.piercing.levels", { keys: ["label"] });
