import { ExecutedDurationUnitModel } from "../../../models/unit-models/_module.mjs";

declare module "./harm-system.mjs" {
  export default interface HarmSystem {
    /** <schema> How long the effect this harm applies lasts */
    duration: ExecutedDurationUnitModel;
  }
}

export {};
