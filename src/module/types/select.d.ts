import type { DialogV2Button } from "@client/applications/api/dialog.mjs";

import type DocumentSelector from "../applications/dialogs/document-selector.mjs";

declare global {
  namespace Teriock.Select {
    export type DocumentSelectionEntry = {
      /** Whether this is checked by default */
      checked?: boolean;
      /** Image path */
      img: string;
      /** Whether this can't be toggled */
      locked?: boolean;
      /** Name to display */
      name: string;
      /** Text to display */
      text?: string;
      /** UUID used for opening document sheets and fetching tooltips */
      uuid?: string;
    };

    // TODO: Clean up these types a little.
    export type DocumentSelectorButton = Omit<DialogV2Button, "callback" | "style"> & {
      callback?: (event: Event, button: HTMLButtonElement, dialog: DocumentSelector) => unknown;
    };

    type _BaseDocumentSelectDialogOptions = {
      /** Automatically select the only option if exactly one is provided? */
      auto?: boolean;
      /** Extra buttons */
      buttons?: DocumentSelectorButton[];
      /** HTML string or `<div>` element inserted below the documents, as with `DialogV2` */
      content?: string | HTMLDivElement;
      /** Text to display on the dialog */
      hint?: string;
      /** Additional hint with already enriched HTML */
      hintHtml?: string;
      /** Icon class */
      icon?: string;
      /** Path to an image to display for each document */
      imgKey?: string;
      /** Most documents that can be selected */
      max?: number;
      /** Fewest documents that can be selected */
      min?: number;
      /** Whether to include a "None" button that resolves with `null` in single mode or `[]` if multi */
      nullable?: boolean;
      /** Whether document sheets can be opened on double click */
      openable?: boolean;
      /** Whether to ensure selected documents are resolved to actual documents */
      resolve?: boolean;
      /** Whether to suppress warnings if there's no documents to select from */
      silent?: boolean;
      /** Path to some extra text to display for each document */
      textKey?: string;
      /** Title for the dialog */
      title?: string;
      /** Whether a tooltip should be displayed for each document option */
      tooltip?: boolean;
      /** Called with the event and button that confirmed the selection and the dialog */
      onConfirm?: (event: Event, button: HTMLButtonElement, dialog: DocumentSelector) => void;
      /** Called with the render event and the dialog whenever it renders, as with `DialogV2` */
      render?: (event: Event, dialog: DocumentSelector) => void;
    };

    export type SelectDocumentDialogOptions = _BaseDocumentSelectDialogOptions & {
      /** Which document is checked? */
      checked?: string;
      /** Which document can't be toggled? */
      locked?: string;
    };

    export type SelectDocumentsDialogOptions = _BaseDocumentSelectDialogOptions & {
      /** Whether to select every document without prompting if selecting multiple */
      all?: boolean;
      /** Which documents are checked? */
      checked?: string[];
      /** Which documents can't be toggled? */
      locked?: string[];
      /** Whether multiple documents can be selected */
      multi?: boolean;
      /** A custom message to show if there's no documents to select from. */
      noDocumentsMessage?: string;
      /** Whether to pick one document uniformly at random if not selecting multiple */
      random?: boolean;
    };

    export type _ChoiceSelectorOptions = {
      /** Field to prompt with instead of a select built from the choices. */
      field?: foundry.data.fields.DataField;
      /** Additional hint with more complex HTML. */
      hintHtml?: string;
      /** Icon to use for the select window. */
      icon?: string;
      /** Whether to include an "Other" button that resolves with `null`. */
      other?: boolean;
      /** Dialog title. */
      title?: string;
    };

    export type DocumentSelectionConfig = {
      /** Whether all options should automatically be selected */
      all?: boolean;
      /** Whether to automatically provide a document if only one is available */
      auto?: boolean;
      /** Whether to recursively expand folders in finding documents */
      expandFolders?: boolean;
      /** Whether to recursively expand tables in finding documents */
      expandTables?: boolean;
      /** Identifiers to get documents from globally */
      globalIdentifiers?: Iterable<Identifier>;
      /** IDs for compendium packs to get documents from globally */
      globalPacks?: string[];
      /** Identifier types to get documents from globally */
      globalTypes?: string[];
      /** UUIDs to get documents from globally */
      globalUuids?: Iterable<UUID>;
      /** Identifiers to get documents from relative to the provided document */
      localIdentifiers?: Iterable<Identifier>;
      /** Qualifier to get documents from relative to the provided document */
      localQualifier?: Teriock.System.FormulaString;
      /** Relative UUIDs to get documents from relative to the provided document */
      localUuids?: Iterable<UUID>;
      /** Whether to allow for multiple documents to be selected */
      multi?: boolean;
      /** Whether to pick one document uniformly at random if not selecting multiple */
      random?: boolean;
      /** A document to find local documents relative to */
      relativeTo?: TeriockActiveEffect | TeriockActor | TeriockItem;
      /** Something every document must satisfy to be selectable */
      filter?: (document: TeriockDocument) => boolean;
    };
  }
}

export {};
