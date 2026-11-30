declare global {
  namespace Teriock.Models {
    export interface RefreshSystemData {
      /** <schema> Paths kept when this is refreshed */
      preservedPaths: Set<string>;
    }
  }
}

export {};
