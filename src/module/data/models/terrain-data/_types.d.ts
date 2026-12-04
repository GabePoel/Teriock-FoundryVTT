declare module "./terrain-data.mjs" {
  export default interface TeriockTerrainData {
    difficultTerrain: boolean;
    terrains: Set<Slug>;
  }
}

export {};
