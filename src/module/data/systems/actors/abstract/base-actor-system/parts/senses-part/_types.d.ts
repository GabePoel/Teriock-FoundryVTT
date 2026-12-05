import { UnlimitedLengthUnitModel } from "../../../../../../models/_module.mjs";

declare global {
  namespace Teriock.Models {
    export interface ActorSensesPartData {
      /** <schema> Detection parameters */
      detection: {
        /** <schema> Hiding based on sneak */
        hiding: number | null;
        /** <schema> Highest illusion level seen through */
        illusionLevel: number;
        /** <schema> Perceiving based on perception */
        perceiving: number | null;
        /** <schema> Highest transformation level seen through */
        transformationLevel: number;
      };
      /** <schema> Senses */
      senses: {
        /** <schema> Blind fighting */
        blind: UnlimitedLengthUnitModel;
        /** <schema> Dark vision */
        dark: UnlimitedLengthUnitModel;
        /** <schema> Ethereal vision */
        ethereal: UnlimitedLengthUnitModel;
        /** <schema> Advanced hearing */
        hearing: UnlimitedLengthUnitModel;
        /** <schema> See illusion */
        illusion: UnlimitedLengthUnitModel;
        /** <schema> See invisible */
        invisible: UnlimitedLengthUnitModel;
        /** <schema> Night vision */
        night: UnlimitedLengthUnitModel;
        /** <schema> Advanced sight */
        sight: UnlimitedLengthUnitModel;
        /** <schema> Advanced smell */
        smell: UnlimitedLengthUnitModel;
        /** <schema> Spectral (ethereal lighting) */
        spectral: UnlimitedLengthUnitModel;
        /** <schema> See transformation */
        transformation: UnlimitedLengthUnitModel;
        /** <schema> True sight */
        truth: UnlimitedLengthUnitModel;
      };
    }
  }
}

export {};
