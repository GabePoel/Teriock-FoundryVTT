import { preLocalizeObject } from "../../helpers/localization.mjs";
import affiliationContext from "./affiliation-context.mjs";
import contractContext from "./contract-context.mjs";

const pactContext = { "type.pact": "TYPES.Item.pact" };

export default pactContext;

preLocalizeObject("ROLL_CONTEXT.pact");
Hooks.once("teriock.identifiersInit", () => {
  Object.assign(pactContext, contractContext);
});
Hooks.once("teriock.affiliationContextInit", () => {
  Object.assign(pactContext, affiliationContext);
});
