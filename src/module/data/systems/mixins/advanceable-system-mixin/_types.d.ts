import { PseudoCollection } from "../../../pseudo-documents/collections/_module.mjs";

declare global {
  namespace Teriock.Models {
    export interface AdvanceableSystemData {
      /** <schema> Advancements */
      advancements: PseudoCollection<Advancement>;
    }
  }
}

export {};
