/** Filled in with execution data and the harms and statuses of a message once identifiers are initialized. */
const messageContext = {};

export default messageContext;

Hooks.once("teriock.identifiersInit", () => {
  Object.entries(game.teriock.identifiers.getNames("damage", { permission: "LIMITED" })).forEach(([k, name]) => {
    messageContext[`damage.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Message.damage", { name });
  });
  Object.entries(game.teriock.identifiers.getNames("drain", { permission: "LIMITED" })).forEach(([k, name]) => {
    messageContext[`drain.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Message.drain", { name });
  });
  for (const type of ["condition", "property"]) {
    Object.entries(game.teriock.identifiers.getNames(type, { permission: "LIMITED" })).forEach(([k, name]) => {
      messageContext[`apply.${type}.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Message.apply", { name });
    });
  }
});
