import { BaseAutomation } from "../data/pseudo-documents/automations/abstract/_module.mjs";
import BaseExecution from "../executions/abstract/base-execution/base-execution.mjs";
import { AbilityExecution, ArmamentExecution } from "../executions/child-executions/_module.mjs";
import triggerConfig from "../static/config/trigger-config.mjs";
import * as CONST from "../static/constants.mjs";

declare global {
  export namespace Teriock.System {
    export type ActivityTrigger = keyof typeof triggerConfig.activity.choices;
    export type AttunableTrigger = keyof typeof triggerConfig.attunable.choices;
    export type CombatTrigger = keyof typeof triggerConfig.combat.choices;
    export type DocumentTrigger = keyof typeof triggerConfig.document.choices;
    export type EquipmentTrigger = keyof typeof triggerConfig.equipment.choices;
    export type CommandTrigger = keyof typeof triggerConfig.command.choices;
    export type MountTrigger = keyof typeof triggerConfig.mount.choices;
    export type AffinityTrigger = keyof typeof triggerConfig.affinity.choices;
    export type StateTrigger = keyof typeof triggerConfig.state.choices;
    export type TimeTrigger = keyof typeof triggerConfig.time.choices;
    export type Trigger =
      | ActivityTrigger
      | AffinityTrigger
      | AttunableTrigger
      | CombatTrigger
      | CommandTrigger
      | DocumentTrigger
      | EquipmentTrigger
      | MountTrigger
      | StateTrigger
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
      /** UUIDs of the widgets that started meeting their trigger qualifiers. */
      qualified?: Set<string>;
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
    export type CompetenceLevel = typeof CONST.COMPETENCE_LEVELS[keyof typeof CONST.COMPETENCE_LEVELS];

    /**
     * Something's piercing level specifies if it's AV0 or UB.
     * - `0`: Neither AV0 nor UB
     * - `1`: AV0
     * - `2`: UB
     */
    export type PiercingLevel = typeof CONST.PIERCING_LEVELS[keyof typeof CONST.PIERCING_LEVELS];

    /**
     * Something's edge level specifies if it has a boon or bane.
     * - `-2`: Double bane
     * - `-1`: Bane
     * - `0`: Neither boon nor bane
     * - `1`: Boon
     * - `2`: Double boon
     */
    export type EdgeLevel = typeof CONST.EDGE_LEVELS[keyof typeof CONST.EDGE_LEVELS];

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
  }
}
