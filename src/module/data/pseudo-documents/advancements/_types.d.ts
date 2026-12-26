import { ChildrenAdvancement } from "./_module.mjs";
import { BaseAdvancement } from "./abstract/_module.mjs";

declare global {
  export interface AdvancementTypeMap {
    children: ChildrenAdvancement;
  }

  export type AdvancementType = TypeMapKey<AdvancementTypeMap>;
  export type Advancement<T extends AdvancementType = AdvancementType> = AdvancementTypeMap[T] & BaseAdvancement;
}

export {};
