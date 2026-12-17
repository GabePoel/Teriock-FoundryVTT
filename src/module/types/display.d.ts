import { HTMLField } from "@common/data/fields.mjs";

declare global {
  namespace Teriock.Display {
    export type FancyDisplayField = {
      choices?: Record<string, string>;
      dataset?: Record<string, string>;
      group?: string;
      label?: string;
      path: string;
    };

    export type DisplayField = string | FancyDisplayField;

    export type DisplayAddOption = {
      group?: string;
      id: string;
      label: string;
      subgroup?: string;
      update: Record<string, unknown>;
    };

    export type FancyDisplayTag = { label: string, tooltip?: string };

    export type DisplayTag = string | Partial<FancyDisplayTag>;

    export type EnrichedDisplayField = { enriched: string, label: string, schema: HTMLField, value: string };
  }
}

export {};
