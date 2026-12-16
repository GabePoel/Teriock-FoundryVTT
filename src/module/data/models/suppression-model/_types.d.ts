declare module "./suppression-model.mjs" {
  export default interface SuppressionModel {
    /** <schema> Identifiers of children to suppress */
    identifiers: Set<Identifier>;
    /** <schema> Qualifier formula for other children to suppress */
    qualifier: Teriock.System.FormulaString;
  }
}

export {};
