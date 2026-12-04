import { ExecutedDurationUnitModel } from "../../../../models/unit-models/_module.mjs";

declare module "./harm-page-system.mjs" {
  export default interface HarmPageSystem {
    /** <schema> How long the effect this harm applies lasts */
    duration: ExecutedDurationUnitModel;
  }
}

export {};
