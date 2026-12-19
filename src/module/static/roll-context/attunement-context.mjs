import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";

const attunementContext = {
  ...executableContext,
  "type.attunement": "TYPES.ActiveEffect.attunement",

  target: "TERIOCK.SYSTEMS.Attunement.FIELDS.target.label",
  tier: "TERIOCK.SYSTEMS.Attunement.FIELDS.tier.label",
};

export default attunementContext;

preLocalizeObject("ROLL_CONTEXT.attunement");
