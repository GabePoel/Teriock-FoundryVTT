import { ActiveEffectChangeTypeConfig } from "@client/config.mjs";
import { DatabaseWriteOperation } from "@common/abstract/_types.mjs";
import { DataField } from "@common/data/fields.mjs";

import AbilitySystem from "../data/systems/effects/ability-system/ability-system.mjs";
import changeConfig, { typeGroups } from "../static/config/change-config.mjs";
import tipConfig from "../static/config/tip-config.mjs";

declare global {
  namespace Teriock.Config {
    // Tip Keys
    export type SuppressionMessageKey = keyof typeof tipConfig.suppression;
    export type ErrorMessageKey = keyof typeof tipConfig.error;

    export type AdvancementTargetEntry = { documentName?: "Actor" | "Item", label: string };

    export type ChangeTypeEntry = ActiveEffectChangeTypeConfig & {
      group: keyof typeof typeGroups;
      value?: () => DataField;
    };

    export type ChangeTargetEntry = { child?: boolean, context: string, label: string, suppressible?: boolean };

    export type ChildChangePathEntry = {
      group: keyof typeof changeConfig.child.groups;
      initial?: boolean;
      label: string;
      targets: Teriock.Changes.ChildTarget[];
      types: string[];
    };

    export type UnitEntry = {
      conversion: number;
      label: string;
      plural: string;
      scale?: number;
      symbol: string;
      system?: string;
    };

    export type TimeUnitEntry = UnitEntry & {
      /** Seconds in this unit for the world or earth calendar */
      convert: (earth?: boolean) => number;
    };

    export type CategoryEntry = {
      format?: string;
      homebrew?: boolean;
      imgCategory?: string;
      label: string;
      suggestions: string | "none" | "registry";
      qualifierBuilder?: (slug: Slug, exec?: string) => string;
    };

    export type CurrencyEntry = {
      code: string;
      conversion: number;
      equipmentType: Slug;
      label: string;
      plural: string;
      slug: Slug;
      symbol: string;
      weight: number;
    };

    export type MovementEntry = {
      direction?: "horizontal" | "vertical";
      icon: string;
      initial: number;
      label: string;
      movementAction?: string;
      slug: Slug;
      status?: Teriock.Keys.Status;
    };

    export type SenseEntry = {
      detectionModes?: string[];
      grantsSight: boolean;
      icon: string;
      label: string;
      visionMode?: string;
    };

    export type StatEntry = {
      abbreviation: string;
      bar?: { class: string, initial: number, lockInputs?: boolean, max?: number, min?: number, temp?: boolean };
      color?: { base: string, dark: string, darkest: string, light: string };
      command: Teriock.Keys.Command;
      costIdentifier: Identifier;
      /** DSN flavor key */
      die?: string;
      hacks?: boolean;
      icon: string;
      identifier?: Identifier;
      label: string;
      morganti?: boolean;
      morphReset?: Record<string, unknown>;
      multiplier: number;
      /** Stat pool configuration */
      pool?: {
        enabled: boolean;
        icons: { disabled: string, enabled: string };
        img: string;
        panel: { name: string, text: string };
      };
      /** DSN appearance options */
      style?: { colorset: string };
      /** Icon for this stat's temporary value */
      tempIcon?: string;
    };

    export type SimpleEntry = { img?: string, label: string };

    type CommandOperation = (
      actor: TeriockActor,
      options: object,
    ) => DatabaseWriteOperation[] | Promise<DatabaseWriteOperation[]>;

    export type CommandNumericEntry = {
      /** Localization string for dealing this */
      deal: string;
      /** Whether this is an integer */
      integer?: boolean;
      /** A minimum value allowed for this */
      min?: number;
      /** Whether to show a morganti checkbox */
      morganti?: boolean;
      /** Whether a blank amount should default to `null` instead of `0` */
      nullable?: boolean;
      /** Named options that can be passed along with the formula */
      options?: string[];
      /** Localization string for taking this */
      take: string;
      /** Localization string for taking a specific `{amount}` of this or a function of the options */
      tooltip: ((options: { amount: number }) => string) | string;
    };

    export type CommandEntry = {
      /** Alternate strings that can be used to invoke this command */
      aliases?: string[];
      /** Explicit arguments that are always assumed to be passed along when this is run in chat (order matters) */
      args?: string[];
      /** Whether to restrict to Actors that can have armaments only */
      armaments?: boolean;
      /** Whether this should be bunched with other common commands in one Automation */
      common?: boolean;
      /** Icon that represents this command */
      icon: ((options: object) => string) | string;
      /** Localization string handling for the label of this command */
      label: ((options: object) => string) | string;
      /** Whether this command can run without an Actor */
      noActor?: boolean;
      /** Takes an amount from a formula and deals it from a roll unless applied */
      numeric?: CommandNumericEntry;
      /** Write operations for one Actor */
      operations?: CommandOperation;
      /** Whether to restrict to playable Actors only */
      playable?: boolean;
      /** The command to run instead or the operations that reverse this one */
      reverse?: string | CommandOperation;
      /** Message roll data keys for what this command does */
      rollData?: ((options: object) => string[]) | string[];
      /** Whether this shared group rolls and only certain actors should roll */
      shared?: boolean;
      slug: Slug;
      /** Fire a trigger named after this command before taking it */
      trigger?: boolean;
      /** Run on all Actors at once instead of batching operations */
      execute?: (actors: TeriockActor[], options: object) => Promise<false | void>;
    };

    export type HackEntry = {
      icon: string;
      label: string;
      max: number;
      part: string;
      remove: string;
      statuses: string[];
    };

    export type SizeEntry = {
      /** Label for this size category */
      label: string;
      /** Number of tiles wide this size category is on the battlefield */
      length: number;
      /** Maximum size corresponding to this category */
      max: number;
      /** Number of feet this size category can reach for mêlée attacks */
      reach: number;
      /** Slug for this size category */
      slug: Slug;
    };

    export type TargetEntry = { label: string, targetsActor?: boolean, targetsArmament?: boolean };

    export type InteractionEntry = {
      base?: Teriock.System.FormulaString;
      die: string;
      identifier: Identifier;
      label: string;
      results: { alt: string, altCrit?: string, base: string, baseCrit?: string };
    };

    export type TerrainModeEntry = { label: string };

    export type ExecutionTimeEntry = { actions?: number, icon: string, label: string, reactions?: number, slug: Slug };

    export type ManeuverEntry = {
      executionTimes: Record<string, ExecutionTimeEntry>;
      identifier: Identifier;
      label: string;
    };

    export type DeliveryEntry = {
      allowPiercing?: boolean;
      aoe?: boolean;
      contact?: boolean;
      identifier: Identifier;
      label: string;
      needsArmament?: boolean;
      ranged?: boolean;
      sizes?: string;
      template?: string;
    };

    export type ExpansionEntry = DeliveryEntry & { needsSaveAttribute?: boolean };

    export type KindEntry = { color: string, icon: string, label: string };

    export type HarmSubtypeEntry = PageSubtypeEntry & { effectType: string };

    export type PageSubtypeEntry = { developer?: boolean, icon?: string, img?: string, label: string };

    export type SectionEntry = {
      derived?: boolean;
      group?: string;
      label: string;
      labelData?: Record<string, string>;
      migrationPath?: string;
      title?: (system?: AbilitySystem) => string;
    };

    export type PseudoDocumentEntry<TPseudo> = {
      dataModels: Record<string, TPseudo>;
      typeHints: Record<string, string>;
      typeIcons: Record<string, string>;
      typeLabels: Record<string, string>;
    };
  }
}

export {};
