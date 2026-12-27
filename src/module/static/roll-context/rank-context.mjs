import { preLocalizeObject } from "../../helpers/localization.mjs";
import affiliationContext from "./affiliation-context.mjs";
import executableContext from "./executable-context.mjs";
import stattedContext from "./statted-context.mjs";

const rankContext = {
  ...executableContext,
  "type.rank": "TYPES.Item.rank",

  "av.max": "TERIOCK.ITEM.FIELDS.maxAv.label",
  number: "TERIOCK.RANK.FIELDS.number.label",

  ...stattedContext,
};

export default rankContext;

preLocalizeObject("ROLL_CONTEXT.rank");
Hooks.once("teriock.identifiersInit", () => {
  for (const type of ["archetype", "class", "specialization"]) {
    Object.entries(game.teriock.identifiers.getNames(type, { permission: "LIMITED" })).forEach(([k, name]) => {
      rankContext[`${type}.${k}`] = _loc(`TERIOCK.ROLL_CONTEXT.RANK.${type}`, { name });
    });
  }
});
Hooks.once("teriock.affiliationContextInit", () => {
  Object.assign(rankContext, affiliationContext);
});
