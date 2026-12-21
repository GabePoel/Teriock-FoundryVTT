import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";

const attunementContext = {
  ...executableContext,
  "type.attunement": "TYPES.ActiveEffect.attunement",

  target: "TERIOCK.ATTUNEMENT.FIELDS.target.label",
  tier: "TERIOCK.ATTUNEMENT.FIELDS.tier.label",
};

export default attunementContext;

preLocalizeObject("ROLL_CONTEXT.attunement");
