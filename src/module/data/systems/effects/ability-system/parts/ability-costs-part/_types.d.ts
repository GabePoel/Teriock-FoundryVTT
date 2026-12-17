declare global {
  namespace Teriock.Models {
    export interface AbilityCostsPartData {
      costs: {
        /** <schema> Component costs */
        components: Set<Teriock.Keys.Component>;
        /** <schema> Primary costs */
        primary: Record<Teriock.Keys.Stat, Teriock.System.FormulaString>;
        /** <schema> Cost tweaks */
        tweaks: Record<Teriock.Keys.CostTweak, number>;
      };
    }
  }
}

export {};
