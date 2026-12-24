import { Panel } from "../../../pseudo-documents/_module.mjs";
import { PseudoCollection } from "../../../pseudo-documents/collections/_module.mjs";

declare module "./interactive-system.mjs" {
  export default interface InteractiveSystem {
    activations: PseudoCollection<Activation>;
    ammunition: UUID<TeriockItem<"equipment">> | null;
    armament: UUID<TeriockItem<"body" | "equipment">> | null;
    chips: Teriock.Display.DisplayChip[];
    img: Teriock.System.ImageString;
    origin: UUID<TeriockDocument> | null;
    panels: PseudoCollection<Panel>;
    restrictVisibility: boolean;
    rollData: object;
    targets: Teriock.Messages.ChatTarget[];
  }
}

export {};
