import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";

const archetypeContext = {
  ...executableContext,
  "av.max": "TERIOCK.SYSTEMS.BaseItem.FIELDS.maxAv.label",
  "type.archetype": "TYPES.Item.archetype",
};

export default archetypeContext;

preLocalizeObject("ROLL_CONTEXT.archetype");
