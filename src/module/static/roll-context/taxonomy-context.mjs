import { categorySuggestions } from "../../data/fields/tools/suggestions.mjs";
const taxonomyContext = {};
export default taxonomyContext;

Hooks.once("teriock.identifiersInit", () => {
  Object.entries(categorySuggestions("family")).forEach(([k, name]) => {
    taxonomyContext[`family.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Actor.family", { name });
  });
  Object.entries(categorySuggestions("trait")).forEach(([k, name]) => {
    taxonomyContext[`trait.${k}`] = _loc("TERIOCK.ROLL_CONTEXT.Actor.trait", { name });
  });
  taxonomyContext.undead = _loc("TERIOCK.SYSTEMS.Taxonomy.FIELDS.undeadLevel.label");
  Hooks.call("teriock.taxonomyContextInit");
});
