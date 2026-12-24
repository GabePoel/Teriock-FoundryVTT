import { BaseAutomation } from "../data/pseudo-documents/automations/abstract/_module.mjs";
import BaseExecution from "../executions/abstract/base-execution/base-execution.mjs";
import { AbilityExecution, ArmamentExecution } from "../executions/child-executions/_module.mjs";
import triggerConfig from "../static/config/trigger-config.mjs";

declare global {
  export namespace Teriock.System {
    export type _Operation = {
      /**
       * (`ActiveEffect`, `Item`) Allows subs that would be created by other documents to also be created as their own
       * documents in the same database call. May cause odd results.
       */
      allowDuplicateSubs?: boolean;
      /** Forward this as a query to the GM. They handle the operation instead of the local client. */
      asGM?: boolean;
      /**
       * (`ActiveEffect`, `Item`) Since {@link HierarchyDocument._preCreateOperation} manipulates the default `keepId`
       * value, subsequent operations using the same options object can get messed up. This allows us to reset it in
       * {@link HierarchyDocument.createDocuments}.
       */
      cachedKeepId?: boolean;
      /** (`ChatMessage`) Apply the current user's message mode. */
      defaultMode?: boolean;
      /** (`ActiveEffect`) Data for the dependent Items to create for each Active Effect. */
      dependents?: Record<ID<TeriockActiveEffect>, object[]>;
      /** (`Actor`) Don't animate stat changes on tokens. */
      dontDisplayStatChange?: boolean;
      /** (`ActiveEffect`, `Item`) Skip rendering of sheets for documents with these IDs. */
      dontRenderSheets?: ID<TeriockDocument>[];
      /**
       * (`ActiveEffect`, `Item`) Drop subs that aren't created through their sup. This is for when they're created in
       * batches.
       */
      dropSubs?: boolean;
      /** (`Combatant`) The operation already updates their groups. */
      groupsUpdated?: boolean;
      /** (`Item`) The operation can prompt the user with interactive dialogs. */
      interactive?: boolean;
      /** (`ActiveEffect`) Keep competence instead of inheriting from elder. */
      keepCompetence?: boolean;
      /**
       * (`ActiveEffect`, `Actor`, `Item`) Whether subs keep their `_id`. Defaults to `keepId` and only applies when it
       * is set.
       */
      keepSubIds?: boolean;
      /** (`ActiveEffect`, `Item`) UUIDs of known subs to filter out. */
      knownSubs?: Set<UUID>;
      /** (`RollTable`) Give results the identifiers of their documents. */
      makeResultIdentifiers?: boolean;
      /** (`ActiveEffect`, `Item`) Notify the user if the operation failed. */
      notifyOnFailure?: boolean;
      /** (`Actor`) How much each stat changed by actor ID. */
      statChanges?: Record<ID<TeriockActor>, Record<string, number>>;
      /** (`Combatant`) The operation already groups them with their summoners. */
      summonsGrouped?: boolean;
      /** (`Folder`) Update Hotbar Folders to match their Users without unlinking them. */
      syncHotbarFolder?: boolean;
      /** (`ChatMessage`) Apply the message mode for triggers. */
      triggeredMode?: boolean;
    };

    export type ActivityTrigger = keyof typeof triggerConfig.activity.choices;
    export type AttunableTrigger = keyof typeof triggerConfig.attunable.choices;
    export type CombatTrigger = keyof typeof triggerConfig.combat.choices;
    export type ConsequenceTrigger = keyof typeof triggerConfig.consequence.choices;
    export type EquipmentTrigger = keyof typeof triggerConfig.equipment.choices;
    export type CommandTrigger = keyof typeof triggerConfig.command.choices;
    export type MountTrigger = keyof typeof triggerConfig.mount.choices;
    export type AffinityTrigger = keyof typeof triggerConfig.affinity.choices;
    export type TimeTrigger = keyof typeof triggerConfig.time.choices;
    export type Trigger =
      | ActivityTrigger
      | AffinityTrigger
      | AttunableTrigger
      | CombatTrigger
      | CommandTrigger
      | ConsequenceTrigger
      | EquipmentTrigger
      | MountTrigger
      | TimeTrigger;

    export type TriggerScope = Teriock.Command.MoneyExchangeOptions & {
      /** Set by ability executions. */
      ability?: TeriockActiveEffect<"ability">;
      /** The execution's actor or the source's actor. */
      actor?: TeriockActor;
      /** The amount of a command or hack or payment. */
      amount?: number;
      /** Set by attack and armament executions. */
      armament?: TeriockItem<"body" | "equipment">;
      /** The attribute of a feat save. */
      attribute?: Teriock.Keys.Attribute;
      /** The automation a macro is executed from. */
      automation?: BaseAutomation;
      /** Triggered message data collected during dispatch keyed by source. */
      chatDataBySource?: Record<string, Partial<Teriock.Data.ChatMessageData>>;
      /** The world time that passed for a time interval. */
      deltaTime?: number;
      /** The source or its nearest ancestor effect. */
      effect?: TeriockActiveEffect;
      /** The execution that fired the trigger. */
      execution?: AbilityExecution | ArmamentExecution | BaseExecution;
      /** The source or its nearest ancestor item. */
      item?: TeriockItem;
      /** The body part of a hack or unhack. */
      part?: Teriock.Keys.HackableBodyPart;
      /** The document the trigger originated from. */
      source?: TeriockActiveEffect | TeriockActor | TeriockItem;
      /** The tradecraft of a tradecraft roll. */
      tradecraft?: Teriock.Keys.Tradecraft;
      /** The trigger that was fired. */
      trigger?: string;
    };

    export type AttachmentData<T> = { data?: Partial<T>, uuid?: UUID<T> };

    export type Attachment<T> = AttachmentData<T> | UUID<T>;

    /**
     * Something's competency level specifies if it's proficient or fluent.
     * - `0`: Neither proficient nor fluent
     * - `1`: Proficient
     * - `2`: Fluent
     */
    export type CompetenceLevel = 0 | 1 | 2;

    /**
     * Something's piercing level specifies if it's AV0 or UB.
     * - `0`: Neither AV0 nor UB
     * - `1`: AV0
     * - `2`: UB
     */
    export type PiercingLevel = 0 | 1 | 2;

    /**
     * Something's edge level specifies if it has a boon or bane.
     * - `-1`: Bane
     * - `0`: Neither boon nor bane
     * - `1`: Boon
     */
    export type EdgeLevel = -1 | 0 | 1;

    /**
     * A string that can be used in a roll formula.
     */
    export type FormulaString = string;

    /**
     * A string that represents an image's file path.
     */
    export type ImageString = string;

    /**
     * A parsed identifier.
     */
    export type ResolvedIdentifier = { slug: Slug, type?: Slug };

    export type GlobalFetchOptions = { invalid?: boolean };

    export type SyncFetchOptions = GlobalFetchOptions & { strict?: boolean };

    export type FetchOptions = GlobalFetchOptions & {
      /** Whether to only fetch from the relative document's children. */
      relativeOnly?: boolean;
      /** An optional document to compare against. */
      relativeTo?: TeriockActiveEffect | TeriockActor | TeriockItem;
    };

    /**
     * Options that control how multiple documents are resolved.
     */
    export type ResolveDocumentsOptions = {
      /** Whether to expand folders while resolving. */
      expandFolders?: boolean;
      /** Whether to expand tables while resolving. */
      expandTables?: boolean;
    };

    /**
     * Generic type corresponding to something that may or may not exist.
     */
    export type Existable<T> = Set<T> | T | T[] | null | undefined;

    /** Options on how to refresh documents. */
    export type RefreshOptions = {
      createChildren: boolean;
      deleteChildren: boolean;
      fullOverride: boolean;
      preservedPaths: string[];
      recursive: boolean;
      updateChildren: boolean;
      updateDocument: boolean;
    };

    type SerializablePrimitive = boolean | number | object | string | null;

    export type Serializable = SerializablePrimitive | SerializablePrimitive[];

    export type TimeAdvancementOptions = {
      teriock: {
        /** Override which triggers can automatically fire. */
        automaticTimeTriggers: TimeTrigger[];
      };
    };
  }
}
