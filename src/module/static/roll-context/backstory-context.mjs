import { preLocalizeObject } from "../../helpers/localization.mjs";
import affiliationContext from "./affiliation-context.mjs";
import simpleContext from "./simple-context.mjs";

const backstoryContext = {
  "av.max": "TERIOCK.SYSTEMS.BaseItem.FIELDS.maxAv.label",
  "type.backstory": "TYPES.Item.backstory",
};

export default backstoryContext;

preLocalizeObject("ROLL_CONTEXT.backstory");
Hooks.once("teriock.identifiersInit", () => {
  Object.assign(backstoryContext, simpleContext);
});
Hooks.once("teriock.affiliationContextInit", () => {
  Object.assign(backstoryContext, affiliationContext);
});
