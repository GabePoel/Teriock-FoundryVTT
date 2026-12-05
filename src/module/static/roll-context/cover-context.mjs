import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";

const coverContext = { ...executableContext, "type.cover": "TYPES.ActiveEffect.cover" };

export default coverContext;

preLocalizeObject("ROLL_CONTEXT.cover");
Hooks.once("teriock.identifiersInit", () => {
  Object.entries(TERIOCK.CONFIG.kind.default).forEach(([k, v]) => {
    coverContext[`kind.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Common.kind", { name: v.label });
  });
});
