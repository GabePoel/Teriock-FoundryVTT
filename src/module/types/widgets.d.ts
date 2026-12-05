import { WidgetPseudoDocument } from "../data/pseudo-documents/abstract/_module.mjs";

declare global {
  namespace Teriock.Widgets {
    type WidgetToggleEntry = {
      group: string;
      icon: string;
      id: string;
      name?: string;
      off: string;
      on: string;
      variant?: boolean;
      visible?: (pseudo: WidgetPseudoDocument, doc: TeriockDocument) => boolean;
    };

    type WidgetToggleState = WidgetToggleEntry & { active: boolean };
  }
}

export {};
