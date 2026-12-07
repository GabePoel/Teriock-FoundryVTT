declare global {
  namespace Teriock.Models {
    export interface AffiliationSystemData {
      /** <schema> Factions */
      factions: Set<Slug>;
    }
  }
}

export {};
