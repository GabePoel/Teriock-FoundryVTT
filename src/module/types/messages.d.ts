import { BaseRoll } from "../dice/rolls/_module.mjs";
import { TeriockTokenDocument } from "../documents/_module.mjs";

declare global {
  namespace Teriock.Messages {
    /** A target of a chat message and the rolls it corresponds to. */
    export type ChatTarget = {
      actorUuid: UUID<TeriockActor> | null;
      img: Teriock.System.ImageString;
      name: string;
      rollIds: Set<ID<BaseRoll>>;
      tokenUuid: UUID<TeriockTokenDocument> | null;
    };

    export type Mode = "blind" | "gm" | "ic" | "public" | "self";
  }
}

export {};
