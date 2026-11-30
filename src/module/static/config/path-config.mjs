import { preLocalizeObject } from "../../helpers/localization.mjs";
import { icons } from "../display/_module.mjs";

export default {
  locked: {
    fieldPath: "system.lockedPaths",
    off: { icon: icons.manifest.path.unlocked, label: "TERIOCK.SHEETS.Common.UPDATE.unlocked" },
    on: { icon: icons.manifest.path.locked, label: "TERIOCK.SHEETS.Common.UPDATE.locked" },
  },
  preserved: {
    fieldPath: "system.preservedPaths",
    off: { icon: icons.manifest.path.unpreserved, label: "TERIOCK.SHEETS.Common.UPDATE.unpreserved" },
    on: { icon: icons.manifest.path.preserved, label: "TERIOCK.SHEETS.Common.UPDATE.preserved" },
  },
};

preLocalizeObject("CONFIG.path", { keys: ["off.label", "on.label"] });
