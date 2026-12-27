import executionContext from "./execution-context.mjs";

/**
 * Message qualifiers recreate roll data for execution that created the message and also stuff for certain activations..
 * @returns {Record<string, string>}
 */
export default function messageContext() {
  const context = {};
  Object.entries(game.teriock.identifiers.getNames("damage", { permission: "LIMITED" })).forEach(([k, name]) => {
    context[`damage.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.MESSAGE.damage", { name });
  });
  Object.entries(game.teriock.identifiers.getNames("drain", { permission: "LIMITED" })).forEach(([k, name]) => {
    context[`drain.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.MESSAGE.drain", { name });
  });
  for (const type of ["condition", "property"]) {
    Object.entries(game.teriock.identifiers.getNames(type, { permission: "LIMITED" })).forEach(([k, name]) => {
      context[`apply.${type}.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.MESSAGE.apply", { name });
    });
  }
  Object.assign(context, executionContext());
  Hooks.callAll("teriock.buildMessageRollContext", context);
  return context;
}
