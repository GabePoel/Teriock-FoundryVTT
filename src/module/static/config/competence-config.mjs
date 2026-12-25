import { preLocalizeObject } from "../../helpers/localization.mjs";
import { makeIconClass } from "../../utils/_module.mjs";
import { COMPETENCE_LEVELS } from "../constants.mjs";
import { icons } from "../display/_module.mjs";

export default {
  // no sort
  levels: {
    [COMPETENCE_LEVELS.NONE]: {
      icon: icons.manifest.competence.none,
      identifier: "core:competency-bonus",
      label: "COMMON.None",
      simpleIconClass: makeIconClass(icons.manifest.ui.filled0, "light"),
      toggle: "competenceNone",
    },
    [COMPETENCE_LEVELS.PROFICIENT]: {
      icon: icons.manifest.competence.proficient,
      identifier: "core:proficiency-bonus",
      label: "TERIOCK.COMPETENCE.Proficient",
      simpleIconClass: makeIconClass(icons.manifest.ui.filled1, "light"),
      toggle: "competenceProficient",
    },
    [COMPETENCE_LEVELS.FLUENT]: {
      icon: icons.manifest.competence.fluent,
      identifier: "core:fluency-bonus",
      label: "TERIOCK.COMPETENCE.Fluent",
      simpleIconClass: makeIconClass(icons.manifest.ui.filled2, "solid"),
      toggle: "competenceFluent",
    },
  },
};

preLocalizeObject("CONFIG.competence.levels", { keys: ["label"], sort: false });
