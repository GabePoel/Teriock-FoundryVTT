import { preLocalizeObject } from "../../helpers/localization.mjs";
import executableContext from "./executable-context.mjs";
import metaphysicsContext from "./metaphysics-context.mjs";
import stattedContext from "./statted-context.mjs";

const simpleContext = { ...executableContext, ...stattedContext };

export default simpleContext;

preLocalizeObject("ROLL_CONTEXT.simple");
Hooks.once("teriock.metaphysicsContextInit", () => {
  Object.assign(simpleContext, metaphysicsContext);
});
