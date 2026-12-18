import { TimeUnitModel } from "../../../models/unit-models/_module.mjs";

declare global {
  namespace Teriock.PseudoDocuments {
    export interface TriggerWidgetData {
      triggerQualifier: Teriock.System.FormulaString;
      triggerTimeInterval: TimeUnitModel;
      triggers: Set<Teriock.System.Trigger>;
    }
  }
}

export {};
