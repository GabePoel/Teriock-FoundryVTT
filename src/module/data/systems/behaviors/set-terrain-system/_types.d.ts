declare module "./set-terrain-system.mjs" {
  export default interface SetTerrainSystem {
    /** <schema> How this region changes less specific terrain types */
    terrainMode: Teriock.Keys.TerrainMode;
    /** <schema> Terrain types changed in this region */
    terrains: Set<Slug>;
  }
}

export {};
