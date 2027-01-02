import { preLocalizeObject } from "../../helpers/localization.mjs";

const suppression = {
  armor: { label: "TERIOCK.SUPPRESSION.armor.label", message: "TERIOCK.SUPPRESSION.armor.message" },
  consumed: { label: "TERIOCK.SUPPRESSION.consumed.label", message: "TERIOCK.SUPPRESSION.consumed.message" },
  dampened: { label: "TERIOCK.SUPPRESSION.dampened.label", message: "TERIOCK.SUPPRESSION.dampened.message" },
  deattuned: { label: "TERIOCK.SUPPRESSION.deattuned.label", message: "TERIOCK.SUPPRESSION.deattuned.message" },
  dependee: { label: "TERIOCK.SUPPRESSION.dependee.label", message: "TERIOCK.SUPPRESSION.dependee.message" },
  destroyed: { label: "TERIOCK.SUPPRESSION.destroyed.label", message: "TERIOCK.SUPPRESSION.destroyed.message" },
  disabled: { label: "TERIOCK.SUPPRESSION.disabled.label", message: "TERIOCK.SUPPRESSION.disabled.message" },
  elderInactive: {
    label: "TERIOCK.SUPPRESSION.elderInactive.label",
    message: "TERIOCK.SUPPRESSION.elderInactive.message",
  },
  forced: { label: "TERIOCK.SUPPRESSION.forced.label", message: "TERIOCK.SUPPRESSION.forced.message" },
  inactiveMorph: {
    label: "TERIOCK.SUPPRESSION.inactiveMorph.label",
    message: "TERIOCK.SUPPRESSION.inactiveMorph.message",
  },
  inactiveRanks: {
    label: "TERIOCK.SUPPRESSION.inactiveRanks.label",
    message: "TERIOCK.SUPPRESSION.inactiveRanks.message",
  },
  notPrimary: { label: "TERIOCK.SUPPRESSION.notPrimary.label", message: "TERIOCK.SUPPRESSION.notPrimary.message" },
  parentDestroyed: {
    label: "TERIOCK.SUPPRESSION.parentDestroyed.label",
    message: "TERIOCK.SUPPRESSION.parentDestroyed.message",
  },
  parentStashed: {
    label: "TERIOCK.SUPPRESSION.parentStashed.label",
    message: "TERIOCK.SUPPRESSION.parentStashed.message",
  },
  parentUnequipped: {
    label: "TERIOCK.SUPPRESSION.parentUnequipped.label",
    message: "TERIOCK.SUPPRESSION.parentUnequipped.message",
  },
  shattered: { label: "TERIOCK.SUPPRESSION.shattered.label", message: "TERIOCK.SUPPRESSION.shattered.message" },
  stashed: { label: "TERIOCK.SUPPRESSION.stashed.label", message: "TERIOCK.SUPPRESSION.stashed.message" },
  unequipped: { label: "TERIOCK.SUPPRESSION.unequipped.label", message: "TERIOCK.SUPPRESSION.unequipped.message" },
  unmounted: { label: "TERIOCK.SUPPRESSION.unmounted.label", message: "TERIOCK.SUPPRESSION.unmounted.message" },
  unsustained: { label: "TERIOCK.SUPPRESSION.unsustained.label", message: "TERIOCK.SUPPRESSION.unsustained.message" },
};

const error = {
  effectsPastDuration: {
    label: "TERIOCK.ERROR.effectsPastDuration.label",
    message: "TERIOCK.ERROR.effectsPastDuration.message",
    tab: "effects",
  },
  missingRanks: {
    label: "TERIOCK.ERROR.missingRanks.label",
    message: "TERIOCK.ERROR.missingRanks.message",
    tab: "classes",
  },
  missingSpecies: {
    label: "TERIOCK.ERROR.missingSpecies.label",
    message: "TERIOCK.ERROR.missingSpecies.message",
    tab: "powers",
  },
  missingTradecrafts: {
    label: "TERIOCK.ERROR.missingTradecrafts.label",
    message: "TERIOCK.ERROR.missingTradecrafts.message",
    tab: "tradecrafts",
  },
  openAdvancement: { label: "TERIOCK.ERROR.openAdvancement.label", message: "TERIOCK.ERROR.openAdvancement.message" },
  overCarriedCount: {
    label: "TERIOCK.ERROR.overCarriedCount.label",
    message: "TERIOCK.ERROR.overCarriedCount.message",
  },
  overCarriedWeight: {
    label: "TERIOCK.ERROR.overCarriedWeight.label",
    message: "TERIOCK.ERROR.overCarriedWeight.message",
  },
  pastDuration: { label: "TERIOCK.ERROR.pastDuration.label", message: "TERIOCK.ERROR.pastDuration.message" },
};

const drop = {
  cyclic: { message: "TERIOCK.WARNING.Cyclic" },
  documentName: { message: "TERIOCK.WARNING.CantDropDocumentName" },
  move: { message: "TERIOCK.WARNING.CantDropMove" },
  notEditable: { message: "TERIOCK.WARNING.NotEditable" },
  viewer: { message: "TERIOCK.WARNING.CantDropViewer" },
  widget: { message: "TERIOCK.WARNING.CantDropWidget" },
};

const settings = {
  sheets: { error: "showErrorTipsOnSheets", warning: "showSuppressionTipsOnSheets" },
  tooltips: { error: "showErrorTipsOnTooltips", warning: "showSuppressionTipsOnTooltips" },
};

export default { drop, error, settings, suppression };

preLocalizeObject("CONFIG.tip.suppression", { keys: ["label", "message"], sort: true });
preLocalizeObject("CONFIG.tip.error", { keys: ["label", "message"], sort: true });
