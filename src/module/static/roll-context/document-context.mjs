import childContext, { effectContext, itemContext } from "./child-context.mjs";
import executionContext, { namespaceContext } from "./execution-context.mjs";

/**
 * Document formulas may run in an execution or against the document and its ancestors.
 * @returns {Record<string, string>}
 */
export default function documentContext() {
  const context = {
    ...executionContext(),
    ...namespaceContext("this.effect", effectContext()),
    ...namespaceContext("this.item", itemContext()),
    ...namespaceContext("this.doc", childContext()),
  };
  Hooks.callAll("teriock.buildDocumentRollContext", context);
  return context;
}
