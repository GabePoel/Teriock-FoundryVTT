import { DataModel } from "@common/abstract/_module.mjs";
import { ChoiceInputConfig } from "@common/data/_types.mjs";

declare global {
  namespace Teriock.Fields {
    export type _ExtendedSetFieldOptions = {
      /** Number of columns for checkbox inputs */
      columns?: number;
      /** Multi-select input type */
      inputType?: "autocomplete" | "checkboxes" | "multi-select";
    };

    export type _FormulaFieldOptions = {
      /** Default roll context for inputs */
      context?: string;
      /** Is this formula deterministic? */
      deterministic?: boolean;
    };

    export type _MultiChangeFieldOptions = {
      /** Specific paths this should propagate to instead of all direct subfields */
      multiChangePaths?: string[];
    };

    export type _LocalDocumentFieldOptions = {
      /** Display string ID if no matching document is found */
      fallback?: boolean;
      /** Only display the ID and not the full document */
      idOnly?: boolean;
      /** Reset to the initial value if the document fails this test */
      filter?: (doc: TeriockDocument, model: DataModel) => boolean;
    };

    /** Basically {@link ChoiceInputConfig}, with `suggestions` in place of `choices`. */
    export type SuggestionsInputConfig = Partial<Pick<ChoiceInputConfig, "labelAttr" | "valueAttr">> & {
      suggestions?: ChoiceInputConfig["choices"];
      /** Prefix registry identifiers with their type. */
      typed?: boolean;
      /** Identifier types to pull registry names from when no explicit suggestions are given. */
      types?: string[];
    };

    export type _SuggestionFieldOptions = {
      /** Optional suggestions to offer in the input. */
      suggestions?: ChoiceInputConfig["choices"];
      /** Identifier types to pull registry names from when no explicit suggestions are given. */
      types?: string[];
      /** Whether values must be one of the field's `choices`. */
      validateChoices?: boolean;
    };

    export type _SlugFieldOptions = _SuggestionFieldOptions & { generate?: string | null };

    export type _UnitFieldOptions = {
      /** Use the earth calendar instead of the world calendar for time conversions */
      earth?: boolean;
    };

    export type _URLFieldOptions = _SuggestionFieldOptions & {
      /** A base URL that set values just add to. */
      base?: string;
    };

    /**
     * A single group that will be given the corresponding label in a generated `<select>` element.
     * @see {DynamicChoices}
     */
    export type DynamicChoiceGroup = {
      alwaysAvailable?: boolean;
      choices: Record<string, string>;
      granted?: boolean;
      label: string;
      /** Only widgets whose own document is the trigger's source respond. */
      self?: boolean;
    };

    /**
     * Select options will be built from dynamic choices. The key for each choice group will be used as that group's
     * value in the generated `<select>` element. Every choice within that {@link DynamicChoiceGroup} will be part of
     * the group designated by its key.
     */
    export type DynamicChoices = Record<string, DynamicChoiceGroup>;

    /**
     * Configuration passed down the `getEditor`/`_getEditorForms`/`_makeFormGroup` chain.
     */
    export type EditorConfig = {
      /** A per-window-unique id used to namespace generated form group ids. */
      rootId?: string;
    };

    export type BarField = { max: number, min: number, value: number };

    export type OverBarField = BarField & { over: boolean };
  }
}

export {};
