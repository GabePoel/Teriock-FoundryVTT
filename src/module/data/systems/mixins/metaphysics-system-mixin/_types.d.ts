declare global {
  namespace Teriock.Models {
    export interface MetaphysicsSystemData {
      /** <schema> Domains of this */
      domains: Set<Teriock.Keys.Domain>;
      /**
       * <schema> Tags that describe what type of effect this is
       * ("effect" in the Teriock rules sense, not in the Foundry VTT sense)
       */
      effectTypes: Set<Teriock.Keys.Effect>;
      /** <schema> Elements of this */
      elements: Set<Teriock.Keys.Element>;
      /** <schema> Level of illusion this causes */
      illusionLevel: Teriock.Keys.MetaphysicsLevel;
      /** <schema> Level of insanity this causes */
      insanityLevel: Teriock.Keys.MetaphysicsLevel;
      /** <schema> Power sources that must be available in order for this to work */
      powerSources: Set<Teriock.Keys.Source>;
      /** <schema> Level of transformation this causes */
      transformationLevel: Teriock.Keys.MetaphysicsLevel;
      /** <schema> Level of vision this causes */
      visionLevel: Teriock.Keys.MetaphysicsLevel;
    }
  }
}

export {};
