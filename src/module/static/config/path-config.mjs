import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons } from "../display/_module.mjs";

export default {
  fixed: {
    fieldPath: "system.fixedPaths",
    off: { icon: icons.manifest.path.unfixed, label: "TERIOCK.SHEETS.Common.UPDATE.unfixed" },
    on: { icon: icons.manifest.path.fixed, label: "TERIOCK.SHEETS.Common.UPDATE.fixed" },
  },
  preserved: {
    fieldPath: "system.preservedPaths",
    off: { icon: icons.manifest.path.unpreserved, label: "TERIOCK.SHEETS.Common.UPDATE.unpreserved" },
    on: { icon: icons.manifest.path.preserved, label: "TERIOCK.SHEETS.Common.UPDATE.preserved" },
  },
};

preLocalizeObject("CONFIG.path", { keys: ["off.label", "on.label"] });
