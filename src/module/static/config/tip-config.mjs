import { preLocalizeObject } from "../../helpers/localization.mjs";

const suppression = {
  armor: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.armor",
    message: "TERIOCK.SYSTEMS.Rank.MESSAGES.suppression.armor",
  },
  consumed: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.consumed",
    message: "TERIOCK.SYSTEMS.Consumable.MESSAGES.suppression.consumed",
  },
  dampened: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.dampened",
    message: "TERIOCK.SYSTEMS.BaseEffect.MESSAGES.suppression.dampened",
  },
  deattuned: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.deattuned",
    message: "TERIOCK.SYSTEMS.BaseEffect.MESSAGES.suppression.deattuned",
  },
  dependee: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.dependee",
    message: "TERIOCK.SYSTEMS.BaseItem.MESSAGES.suppression.dependee",
  },
  destroyed: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.destroyed",
    message: "TERIOCK.SYSTEMS.Equipment.MESSAGES.suppression.destroyed",
  },
  disabled: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.disabled",
    message: "TERIOCK.SYSTEMS.Child.MESSAGES.suppression.disabled",
  },
  elderInactive: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.elderInactive",
    message: "TERIOCK.SYSTEMS.Child.MESSAGES.suppression.elderInactive",
  },
  forced: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.forced",
    message: "TERIOCK.SYSTEMS.Child.MESSAGES.suppression.forced",
  },
  inactiveMorph: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.inactiveMorph",
    message: "TERIOCK.SYSTEMS.Species.MESSAGES.suppression.inactiveMorph",
  },
  inactiveRanks: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.inactiveRanks",
    message: "TERIOCK.SYSTEMS.Archetype.MESSAGES.suppression.inactiveRanks",
  },
  notPrimary: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.notPrimary",
    message: "TERIOCK.SYSTEMS.Morph.MESSAGES.suppression.notPrimary",
  },
  parentDestroyed: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.parentDestroyed",
    message: "TERIOCK.SYSTEMS.BaseEffect.MESSAGES.suppression.destroyed",
  },
  parentStashed: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.parentStashed",
    message: "TERIOCK.SYSTEMS.BaseEffect.MESSAGES.suppression.stashed",
  },
  parentUnequipped: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.parentUnequipped",
    message: "TERIOCK.SYSTEMS.BaseEffect.MESSAGES.suppression.unequipped",
  },
  shattered: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.shattered",
    message: "TERIOCK.SYSTEMS.BaseEffect.MESSAGES.suppression.shattered",
  },
  stashed: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.stashed",
    message: "TERIOCK.SYSTEMS.Equipment.MESSAGES.suppression.stashed",
  },
  unequipped: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.unequipped",
    message: "TERIOCK.SYSTEMS.Equipment.MESSAGES.suppression.unequipped",
  },
  unmounted: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.unmounted",
    message: "TERIOCK.SYSTEMS.Mount.MESSAGES.suppression.unmounted",
  },
  unsustained: {
    label: "TERIOCK.SYSTEMS.Child.SUPPRESSIONS.unsustained",
    message: "TERIOCK.SYSTEMS.Executed.MESSAGES.suppression.unsustained",
  },
};

const error = {
  overCarriedCount: {
    label: "TERIOCK.SYSTEMS.Child.ERRORS.overCarriedCount",
    message: "TERIOCK.SYSTEMS.Equipment.MESSAGES.error.overCarriedCount",
  },
  overCarriedWeight: {
    label: "TERIOCK.SYSTEMS.Child.ERRORS.overCarriedWeight",
    message: "TERIOCK.SYSTEMS.Equipment.MESSAGES.error.overCarriedWeight",
  },
};

const drop = {
  cyclic: { message: "TERIOCK.OPERATIONS.cyclic" },
  documentName: { message: "TERIOCK.SHEETS.Common.NOTIFICATIONS.cantDropDocumentName" },
  move: { message: "TERIOCK.SHEETS.Common.NOTIFICATIONS.cantDropMove" },
  notEditable: { message: "TERIOCK.DIALOGS.Common.ERRORS.notEditable" },
  viewer: { message: "TERIOCK.SHEETS.Common.NOTIFICATIONS.cantDropViewer" },
  widget: { message: "TERIOCK.SHEETS.Common.NOTIFICATIONS.cantDropWidget" },
};

const settings = {
  sheets: { error: "showErrorTipsOnSheets", warning: "showSuppressionTipsOnSheets" },
  tooltips: { error: "showErrorTipsOnTooltips", warning: "showSuppressionTipsOnTooltips" },
};

export default { drop, error, settings, suppression };

preLocalizeObject("CONFIG.tip.suppression", { keys: ["label", "message"], sort: true });
preLocalizeObject("CONFIG.tip.error", { keys: ["label", "message"], sort: true });
