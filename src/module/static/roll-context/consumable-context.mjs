import { preLocalizeObject } from "../../helpers/localization.mjs";

const consumableContext = {
  consumption: "TERIOCK.CONSUMABLE.FIELDS.consumption.enabled.label",
  "consumption.amount": "TERIOCK.CONSUMABLE.FIELDS.consumption.amount.label",
  quantity: "TERIOCK.ROLL_CONTEXT.CONSUMABLE.quantity",
  "quantity.max": "TERIOCK.CONSUMABLE.FIELDS.quantity.maxFormula.label",
};

export default consumableContext;

preLocalizeObject("ROLL_CONTEXT.consumable");
