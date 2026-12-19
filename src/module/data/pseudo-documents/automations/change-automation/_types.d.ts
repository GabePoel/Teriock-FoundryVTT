declare module "./change-automation.mjs" {
  export default interface ChangeAutomation {
    applyIfSuppressed: boolean;
    changeType: Teriock.Changes.Type;
    key: string;
    phase: Teriock.Changes.Phase;
    priority: number | null;
    qualifier: Teriock.System.FormulaString;
    target: Teriock.Changes.Target;
    value: string;
  }
}

export {};
