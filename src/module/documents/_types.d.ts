import RegionBehavior from "@client/documents/region-behavior.mjs";
import { ALL_DOCUMENT_TYPES } from "@common/constants.mjs";

declare global {
  /** The subtype-specific part of a document. */
  type Subtype<Systems, T extends keyof Systems> = { system: Systems[T], type: T };

  namespace Teriock.Documents {
    /** Child documents grouped by subtype. */
    export type ChildrenByType =
      & { [K in ActiveEffectType]: TeriockActiveEffect<K>[]; }
      & { [K in ItemType]: TeriockItem<K>[]; };

    export type ChildType = ActiveEffectType | ItemType;
    export type CommonType = ActorType | Teriock.Documents.ChildType;

    export type DocumentName = (typeof ALL_DOCUMENT_TYPES)[number];

    /**
     * Store of lazily-computed values cached on a document.
     */
    export type DocumentCache = {
      /** If the document is active. */
      active?: boolean;
      /** Previously-tracked dependency id. This is retained so it can be untracked when it changes. */
      dep?: string;
      /** Previously-tracked identifier. This is retained so it can be untracked when it changes. */
      identifier?: Identifier;
      /** Whether this document is a reference and not "real". */
      isReference?: boolean;
      /** Whether this document is a status effect. */
      isStatus?: boolean;
      /** Previously-tracked sup id, retained so a moved sub can reset its old sup. */
      supId?: ID<TeriockActiveEffect | TeriockActor | TeriockItem> | null;
    };

    /**
     * Store of lazily-computed values cached on an actor.
     */
    export type ActorCache = DocumentCache & {
      /** Whether a reset from checking surroundings is ongoing. */
      checkingSurroundings?: boolean;
      /** Detection the actor's tokens were last refreshed with. */
      detection?: Teriock.Models.ActorSensesPartData["detection"];
      /** Whether the actor's token was last in difficult terrain. */
      difficultTerrain?: boolean;
      /** Lowest passive illusion and transformation levels the actor's tokens were last refreshed with. */
      lowestLevels?: { illusionLevel: number, transformationLevel: number };
      /** Previously-prepared roll data. This is retained so qualifier expirations can find what changed. */
      previousRollData?: object;
      /** Roll data from the last completed data prep. */
      rollData?: object;
      /** Previously-prepared statuses. This is retained so status expirations can find what changed. */
      statuses?: Set<Teriock.Keys.Condition>;
      /** Previously-prepared token suppress behaviors. This is retained so suppress regions can find what changed. */
      suppressBehaviors?: Set<RegionBehavior>;
      /** Previously-prepared token terrains. This is retained so terrain regions can find what changed. */
      terrains?: Set<Teriock.Keys.Terrain>;
    };
  }
}

export {};
