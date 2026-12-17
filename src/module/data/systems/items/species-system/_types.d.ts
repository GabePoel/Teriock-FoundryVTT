declare module "./species-system.mjs" {
  export default interface SpeciesSystem extends Teriock.Models.SpeciesMorphPartData {
    /** <schema> Battle rating */
    br: number;
    /** <schema> Lifespan constraints */
    lifespan: {
      /** <schema> Age of maturity */
      adulthood: number;
      /** <schema> Enabled */
      enabled: boolean;
      /** <schema> Maximum lifespan */
      max: number;
    };
    /** <schema> Size constraints */
    size: Teriock.Fields.BarField & {
      /** <schema> Enabled */
      enabled: boolean;
    };
  }
}

export {};
