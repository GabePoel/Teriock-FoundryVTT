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

    export type FancyDisplayTag = { icon?: string, label: string, tooltip?: string };

    export type DisplayTag = string | Partial<FancyDisplayTag>;

    export type EnrichedDisplayField = { enriched: string, label: string, schema: HTMLField, value: string };
  }
}

export {};
