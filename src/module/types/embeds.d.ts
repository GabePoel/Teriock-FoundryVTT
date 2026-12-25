import { ApplicationV2 } from "@client/applications/api/_module.mjs";
import { ContextMenuEntry } from "@client/applications/ux/context-menu.mjs";
import { Color } from "@client/utils/_module.mjs";

declare global {
  namespace Teriock.Embeds {
    export type EmbedIcon = {
      action?: string;
      cssClass?: string;
      dataset?: object;
      icon?: Teriock.Embeds.EmbedIcon;
      /** Text to show instead of an icon. */
      label?: string;
      /** Whether this can be clicked when the application isn't editable. */
      readonly?: boolean;
      tooltip?: string;
      visible?: (() => boolean) | boolean;
      onClick?: (event: PointerEvent, options: Teriock.Embeds.EmbedOptions) => Promise<void>;
    };

    export type EmbedParts = {
      action?: string;
      /** Chips and nothing else. */
      chips?: Teriock.Display.DisplayChip[];
      color?: Color;
      draggable?: boolean;
      executable?: boolean;
      hidden?: boolean;
      icons?: Teriock.Embeds.EmbedIcon[];
      id?: ID<TeriockActiveEffect | TeriockActor | TeriockItem>;
      identifier?: string | Identifier;
      img: string;
      inactive?: boolean;
      makeTooltip?: boolean;
      openable?: boolean;
      parentId?: ID<TeriockActiveEffect | TeriockActor | TeriockItem>;
      shattered?: boolean;
      /** Name of the parent or source and nothing else. */
      source?: string;
      struck?: boolean;
      title: string;
      tooltip?: string;
      tooltipUuid?: UUID<TeriockDocument>;
      uuid?: string | UUID<TeriockActiveEffect | TeriockActor | TeriockItem>;
    };

    export type EmbedOptions = {
      /** The application this is shown on. */
      application?: ApplicationV2;
      /** The document of the application this is shown on. */
      relativeTo?: TeriockDocument;
    };

    /**
     * @todo Make this more like `DEFAULT_OPTIONS`.
     */
    export type EmbedAction = {
      /** Whether this can be used when the application isn't editable. */
      readonly?: boolean;
      primary: (event: PointerEvent, options: Teriock.Embeds.EmbedOptions) => Promise<void>;
      secondary?: (event: PointerEvent, options: Teriock.Embeds.EmbedOptions) => Promise<void>;
    };

    /**
     * Shared interface for anything that can be displayed as an embedded card.
     */
    export interface Embeddable {
      /**
       * Actions that can fire from the embedded card.
       */
      get _embedActions(): Record<string, Partial<Teriock.Embeds.EmbedAction>>;

      /**
       * Interactive icons to display on the embedded card.
       */
      get _embedIcons(): Partial<Teriock.Embeds.EmbedIcon>[];

      /**
       * Parts passed into the block template to make the embedded card.
       */
      get embedParts(): Partial<Teriock.Embeds.EmbedParts>;

      /**
       * Connect listeners to the embedded card when it is rendered on a sheet.
       */
      attachEmbedListeners(element: HTMLElement, options: Teriock.Embeds.EmbedOptions): void;

      /**
       * Context menu entries for right-clicking on the embedded card.
       */
      getEmbedContextMenuEntries(options?: Teriock.Embeds.EmbedOptions): ContextMenuEntry[];

      /** A name used for searching and sorting. */
      name: string;

      /** A stable ID to distinguish this within previews. */
      uuid: UUID<Embeddable>;
    }
  }
}

export {};
