import { preLocalizeObject } from "../../helpers/localization.mjs";

export default {
  // no sort
  groups: {
    general: "TERIOCK.COMMON.General",
    provisions: "TERIOCK.COMMON.Provisions",
    costs: "TERIOCK.COMMON.Costs",
    combat: "TERIOCK.COMMON.Combat",
    metaphysics: "TERIOCK.COMMON.Metaphysics",
    taxonomy: "TERIOCK.COMMON.Taxonomy",
    attributes: "TERIOCK.COMMON.Attributes",
    morph: "TERIOCK.COMMON.Morph",
  },
  // no sort
  sizes: {
    tiny: "TERIOCK.SHEETS.Common.CARD.Sizes.tiny",
    small: "TERIOCK.SHEETS.Common.CARD.Sizes.small",
    medium: "TERIOCK.SHEETS.Common.CARD.Sizes.medium",
    large: "TERIOCK.SHEETS.Common.CARD.Sizes.large",
  },
  subgroups: {
    activation: "TERIOCK.COMMON.Activation",
    defense: "TERIOCK.COMMON.Defense",
    formulas: "TERIOCK.COMMON.Formulas",
    offense: "TERIOCK.COMMON.Offense",
    overview: "TERIOCK.COMMON.Overview",
    tweaks: "TERIOCK.COMMON.Tweaks",
  },
};

preLocalizeObject("CONFIG.display.groups");
preLocalizeObject("CONFIG.display.subgroups");
preLocalizeObject("CONFIG.display.sizes");
