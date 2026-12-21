import { preLocalizeObject } from "../../helpers/localization.mjs";
import simpleContext from "./simple-context.mjs";

const contractContext = {
  attuned: "TERIOCK.ATTUNEMENT.Attuned",
  "av.max": "TERIOCK.ITEM.FIELDS.maxAv.label",
  tier: "TERIOCK.ATTUNABLE.FIELDS.tier.raw.label",
};

export default contractContext;

preLocalizeObject("ROLL_CONTEXT.contract");
Hooks.once("teriock.identifiersInit", () => {
  Object.assign(contractContext, simpleContext);
});
