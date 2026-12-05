import { WidgetPseudoDocument } from "../data/pseudo-documents/abstract/_module.mjs";
import { PseudoCollection } from "../data/pseudo-documents/collections/_module.mjs";

declare global {
  namespace Teriock.Sheet {
    export type WidgetCollectionConfig = {
      addLabel: string;
      baseClass: typeof WidgetPseudoDocument;
      collection: PseudoCollection<WidgetPseudoDocument>;
      icon: string;
      id: string;
      types: Record<string, typeof WidgetPseudoDocument>;
    };

    export type WidgetEntry = {
      collapsed: boolean;
      formEditor: string;
      tips: Teriock.UI.Tip[];
      widget: Teriock.PseudoDocuments.WidgetPseudoDocumentData;
    };

    export type _TemplatePart = { teriock?: { previews?: string[] } };

    export type _SheetConfiguration = Teriock.Application._ApplicationConfiguration & {
      teriock?: { autoIcon?: boolean, embedEntries?: boolean, reference?: boolean, rollData?: boolean };
    };

    export type _ActorSheetConfiguration = _SheetConfiguration & { teriock?: { tabHeaders: boolean } };
  }
}

export {};
