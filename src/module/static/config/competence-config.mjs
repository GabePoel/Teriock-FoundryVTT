import { preLocalizeObject } from "../../helpers/localization.mjs";
import { makeIconClass } from "../../utils/_module.mjs";
import { icons } from "../display/_module.mjs";

export default {
  levels: {
    0: {
      icon: icons.manifest.competence.none,
      identifier: "core:competency-bonus",
      label: "COMMON.None",
      simpleIconClass: makeIconClass(icons.manifest.ui.filled0, "light"),
      toggle: "competenceNone",
    },
    1: {
      icon: icons.manifest.competence.proficient,
      identifier: "core:proficiency-bonus",
      label: "TERIOCK.COMPETENCE.Proficient",
      simpleIconClass: makeIconClass(icons.manifest.ui.filled1, "light"),
      toggle: "competenceProficient",
    },
    2: {
      icon: icons.manifest.competence.fluent,
      identifier: "core:fluency-bonus",
      label: "TERIOCK.COMPETENCE.Fluent",
      simpleIconClass: makeIconClass(icons.manifest.ui.filled2, "solid"),
      toggle: "competenceFluent",
    },
  },
};

preLocalizeObject("CONFIG.competence.levels", { keys: ["label"], sort: false });
