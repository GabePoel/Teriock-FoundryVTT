declare module "./widget-pseudo-document/widget-pseudo-document.mjs" {
  export default interface WidgetPseudoDocument extends Teriock.PseudoDocuments.WidgetPseudoDocumentData {
    _id: ID<WidgetPseudoDocument>;
  }
}

declare global {
  namespace Teriock.PseudoDocuments {
    export type WidgetPseudoDocumentData = {
      activeQualifier: Teriock.System.FormulaString;
      disabled: boolean;
      disabledToggles: Set<string>;
      sort: number;
    };
  }
}

export {};
