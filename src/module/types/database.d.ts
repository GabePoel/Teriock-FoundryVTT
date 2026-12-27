/* eslint-disable @typescript-eslint/no-unused-vars */

import { DatabaseWriteOperation } from "@common/abstract/_types.mjs";

declare global {
  namespace Teriock.Database {
    /**
     * Custom Teriock-specific options merged into {@link DatabaseWriteOperation}.
     */
    export type _DatabaseWriteOperation = {
      teriock?: {
        /**
         * (`ActiveEffect`, `Item`) Allows subs that would be created by other documents to also be created as their own
         * documents in the same database call. May cause odd results.
         */
        allowDuplicateSubs?: boolean;
        /** Forward this as a query to the GM. They handle the operation instead of the local client. */
        asGM?: boolean;
        /** (`Setting`) Override which triggers automatically fire when world time advances. */
        automaticTimeTriggers?: Teriock.System.TimeTrigger[];
        /**
         * (`ActiveEffect`, `Item`) Since `HierarchyDocument._preCreateOperation` manipulates the default `keepId`
         * value, subsequent operations using the same options object can get messed up. This allows us to reset it in
         * `HierarchyDocument.createDocuments`.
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
        /** (`ActiveEffect`, `Item`) The operation can prompt the user with interactive dialogs. */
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
        /** (`Item`) Some created equipment was merged into a stack instead. */
        stacked?: boolean;
        /** (`Actor`) How much each stat changed by actor ID. */
        statChanges?: Record<ID<TeriockActor>, Record<string, number>>;
        /** (`Combatant`) The operation already groups them with their summoners. */
        summonsGrouped?: boolean;
        /** (`Folder`) Update Hotbar Folders to match their Users without unlinking them. */
        syncHotbarFolder?: boolean;
        /** (`ChatMessage`) Apply the message mode for triggers. */
        triggeredMode?: boolean;
      };
    };
  }
}

export {};
