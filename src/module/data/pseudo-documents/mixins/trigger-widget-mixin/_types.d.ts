declare global {
  namespace Teriock.PseudoDocuments {
    export interface TriggerWidgetData {
      triggerQualifier: Teriock.System.FormulaString;
      triggers: Set<Teriock.System.Trigger>;
    }
  }
}

export {};
