declare module "./suppression-model.mjs" {
  export default interface SuppressionModel {
    /** <schema> Domains to suppress */
    domains: Set<Teriock.Keys.Domain>;
    /** <schema> Effect types to suppress */
    effectTypes: Set<Teriock.Keys.Effect>;
    /** <schema> Elements to suppress */
    elements: Set<Teriock.Keys.Element>;
    /** <schema> Factions to suppress */
    factions: Set<Slug>;
    /** <schema> Species families to suppress */
    families: Set<Teriock.Keys.Family>;
    /** <schema> Identifiers of children to suppress */
    identifiers: Set<Identifier>;
    /** <schema> Illusion levels to suppress */
    illusionLevels: Set<Teriock.Keys.IllusionLevel>;
    /** <schema> Insanity levels to suppress */
    insanityLevels: Set<Teriock.Keys.InsanityLevel>;
    /** <schema> Kinds to suppress */
    kinds: Set<string>;
    /** <schema> Power sources to suppress */
    powerSources: Set<Teriock.Keys.Source>;
    /** <schema> Qualifier formula for other children to suppress */
    qualifier: Teriock.System.FormulaString;
    /** <schema> Fighting styles to suppress */
    styles: Set<Teriock.Keys.Style>;
    /** <schema> Transformation levels to suppress */
    transformationLevels: Set<Teriock.Keys.TransformationLevel>;
    /** <schema> Species traits to suppress */
    traits: Set<Teriock.Keys.Trait>;
    /** <schema> Undead levels to suppress */
    undeadLevels: Set<Teriock.Keys.UndeadLevel>;
    /** <schema> Vision levels to suppress */
    visionLevels: Set<Teriock.Keys.VisionLevel>;
  }
}

export {};
