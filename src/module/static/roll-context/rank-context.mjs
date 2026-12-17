import { preLocalizeObject } from "../../helpers/localization.mjs";
import affiliationContext from "./affiliation-context.mjs";
import executableContext from "./executable-context.mjs";
import stattedContext from "./statted-context.mjs";

const rankContext = {
  ...executableContext,
  "type.rank": "TYPES.Item.rank",

  "av.max": "TERIOCK.SYSTEMS.BaseItem.FIELDS.maxAv.label",
  number: "TERIOCK.SYSTEMS.Rank.FIELDS.number.label",

  ...stattedContext,
};

export default rankContext;

preLocalizeObject("ROLL_CONTEXT.rank");
Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.class.classes).forEach(([k, v]) => {
    rankContext[`class.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Rank.class", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.class.archetypes).forEach(([k, v]) => {
    rankContext[`archetype.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Rank.archetype", { name: v.label });
  });
  Object.entries(TERIOCK.CONFIG.class.kind).forEach(([k, v]) => {
    rankContext[`kind.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Common.kind", { name: v.label });
  });
});
Hooks.once("teriock.affiliationContextInit", () => {
  Object.assign(rankContext, affiliationContext);
});
