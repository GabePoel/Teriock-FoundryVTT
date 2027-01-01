import { BaseExpiration } from "../../expirations/abstract/_module.mjs";

declare module "./expiration-activation.mjs" {
  export default interface ExpirationActivation {
    effect: UUID<TeriockActiveEffect> | null;
    expiration: UUID<BaseExpiration> | null;
  }
}

export {};
