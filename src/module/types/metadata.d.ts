/* eslint-disable @typescript-eslint/no-unused-vars */

import { ApplicableEffectSystem } from "../data/systems/effects/abstract/_module.mjs";
import { SimpleItemSystem } from "../data/systems/items/abstract/_module.mjs";
import {
  AffiliationSystemMixin,
  ArmamentSystemMixin,
  AttunableSystemMixin,
  ConsumableSystemMixin,
  GrantedSystemMixin,
  HierarchySystemMixin,
  MorphSystemMixin,
  ReferenceSystemMixin,
  RevealableSystemMixin,
} from "../data/systems/mixins/_module.mjs";

declare global {
  namespace Teriock.Metadata {
    export type CollectionMetadata = { validate: boolean };

    export type DocumentMetadata = {
      child: boolean;
      hierarchy: boolean;
      identifier: { depth: number, track: boolean, trackEmbeds: boolean };
      tooltip: boolean;
    };

    export type ModelMetadata = { initialCompetence: Teriock.System.CompetenceLevel, pseudos: Record<string, string> };

    export type ModifierMetadata = ModelMetadata & {
      initialBase: Teriock.System.FormulaString;
      initialDie: string;
      initialMultiplier: number;
      initialScore: number;
    };

    export type UnitMetadata = ModelMetadata & {
      formula: boolean;
      groupLabels: Record<"finite" | "infinite" | "zero", string>;
      icon: string;
      rawOptions: { placeholder?: string } & Record<string, unknown>;
      unitConfig: string | null;
      unitOptions: Record<string, unknown>;
      unlimited: boolean;
    };

    export type TypeMetadata = ModelMetadata & { documentName: string, icon: string, type: string };

    type PseudoDocumentTags = { widget: boolean };

    export type PseudoDocumentMetadata = TypeMetadata & { tags: PseudoDocumentTags, typed: boolean };

    export type ActivationMetadata = PseudoDocumentMetadata & {
      check: "actors" | "scene" | "tokens" | null;
      reversible: boolean;
    };

    type AutomationTags = {
      ability: boolean;
      changes: boolean;
      consumable: boolean;
      harm: boolean;
      interactInExecution: boolean;
      passive: boolean;
      species: boolean;
      triggered: boolean;
      useInExecution: boolean;
    };

    export type AutomationMetadata = PseudoDocumentMetadata & {
      requires: Partial<SystemMetadataTags>;
      tags: PseudoDocumentTags & AutomationTags;
    };

    type SystemMetadataTags = {
      /** Supports factions and maybe someday other affiliations {@link AffiliationSystemMixin} */
      affiliation: boolean;
      /** Primarily applied to actors {@link ApplicableEffectSystem} */
      applicable: boolean;
      /** Is an armament {@link ArmamentSystemMixin} */
      armament: boolean;
      /** Can be attuned {@link AttunableSystemMixin} */
      attunable: boolean;
      /** Should be embedded in panel blocks instead of having text copied */
      blocks: boolean;
      /** Is consumable {@link ConsumableSystemMixin} */
      consumable: boolean;
      /** Only show in creation dialogs if developer mode is on */
      developer: boolean;
      /** Can be executed */
      executable: boolean;
      /** Primarily goes on armaments {@link GrantedSystemMixin} */
      granted: boolean;
      /** Supports sub-documents of the same type {@link HierarchySystemMixin} */
      hierarchy: boolean;
      /** Can morph an actor's species {@link MorphSystemMixin} */
      morph: boolean;
      /** Supports wiki pages, URLs, licensing, and other reference stuff like that {@link ReferenceSystemMixin} */
      reference: boolean;
      /** Can be hidden on unidentified equipment {@link RevealableSystemMixin} */
      revealable: boolean;
      /** Is a simple power-like item {@link SimpleItemSystem} */
      simple: boolean;
      /** Supplies stat dice */
      statted: boolean;
      /** Supports triggers on its widgets */
      triggerable: boolean;
      /** Should not be tracked by active effects registry */
      untrackable: boolean;
    };

    export type SystemMetadata = TypeMetadata & {
      automationTags: Partial<AutomationTags>;
      descriptionPath: string | null;
      disabledPath: "disabled" | "system.disabled" | null;
      img: string;
      initialConsumable: boolean;
      preserveOnRefresh: string[];
      sortPaths: string[];
      tags: SystemMetadataTags;
    };

    export type BehaviorSystemMetadata = SystemMetadata & { unqualifiedEvents: string[] };

    export type CommonSystemMetadata = SystemMetadata & {
      associationTypes?: Teriock.Documents.ChildType[];
      childTypes: Teriock.Documents.ChildType[];
      importable: boolean;
      labelPlural: string;
    };

    export type ActorSystemMetadata = CommonSystemMetadata & { playable: boolean };

    export type CharacterActorSystemMetadata = ActorSystemMetadata & { defaultChildIdentifiers: Identifier[] };

    export type ChildSystemMetadata = CommonSystemMetadata & { initialKind: Teriock.Keys.Kind };
  }
}

export {};
