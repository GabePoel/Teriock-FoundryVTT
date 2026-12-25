import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons } from "../display/_module.mjs";

export default {
  fixed: {
    fieldPath: "system.fixedPaths",
    off: { icon: icons.manifest.path.unfixed, label: "TERIOCK.SHEETS.UPDATE.unfix" },
    on: { icon: icons.manifest.path.fixed, label: "TERIOCK.SHEETS.UPDATE.fix" },
  },
  preserved: {
    fieldPath: "system.preservedPaths",
    off: { icon: icons.manifest.path.unpreserved, label: "TERIOCK.SHEETS.UPDATE.unpreserve" },
    on: { icon: icons.manifest.path.preserved, label: "TERIOCK.SHEETS.UPDATE.preserve" },
  },
};

preLocalizeObject("CONFIG.path", { keys: ["off.label", "on.label"] });
