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
Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.attunement.kind).forEach(([k, v]) => {
    attunementContext[`kind.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Attunement.kind", { name: v.label });
  });
});
