declare global {
  namespace Teriock.Models {
    export interface AbilityFlagsPartData {
      /** <schema> Provisions this ability has */
      provisions: Set<Teriock.Keys.Provision>;
      /** <schema> If this ability is automatically warded */
      warded: boolean;
    }
  }
}

export {};
