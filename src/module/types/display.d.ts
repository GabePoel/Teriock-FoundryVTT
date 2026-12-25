import { HTMLField } from "@common/data/fields.mjs";

declare global {
  namespace Teriock.Display {
    export type FancyDisplayField = {
      choices?: Record<string, string>;
      dataset?: Record<string, string>;
      disabled?: boolean;
      fieldset?: string;
      group?: string;
      hint?: string;
      info?: string;
      label?: string;
      path: string;
      placeholder?: string;
      sheetOnly?: boolean;
      value?: unknown;
    };

    export type DisplayField = string | FancyDisplayField;

    /** Pieces of a chip. */
    export type DisplayChip = {
      /** Name of the icon to display in the chip. */
      icon?: string;
      /** The text of the chip. */
      label?: string;
      /** Whether this can be left out of embed blocks because they already show it another way. */
      optional?: boolean;
      /** Tooltip that says what kind of thing the chip represents. */
      tooltip?: string;
    };

    export type EnrichedDisplayField = { enriched: string, label: string, schema: HTMLField, value: string };
  }
}

export {};
