declare global {
  namespace Teriock.Models {
    export interface AbilityEquipmentPartData {
      /** <schema> Consumes the item that grants it. */
      consumeSource: boolean;
      /** <schema> Can only be used with the item that grants it. */
      grantOnly: boolean;
      /** <schema> Can this only be used when its parent is used */
      grantUse: boolean;
    }
  }
}

export {};
