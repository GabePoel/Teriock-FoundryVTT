/** @returns {Record<string, string>} */
export default function consumableContext() {
  const context = {
    consumption: _loc("TERIOCK.CONSUMABLE.FIELDS.consumption.enabled.label"),
    "consumption.amount": _loc("TERIOCK.CONSUMABLE.FIELDS.consumption.amount.label"),
    quantity: _loc("TERIOCK.ROLL_CONTEXT.CONSUMABLE.quantity"),
    "quantity.max": _loc("TERIOCK.CONSUMABLE.FIELDS.quantity.maxFormula.label"),
  };
  Hooks.callAll("teriock.buildConsumableRollContext", context);
  return context;
}
