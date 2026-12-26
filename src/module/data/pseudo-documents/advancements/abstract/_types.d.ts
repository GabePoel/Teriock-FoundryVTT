declare module "./base-advancement.mjs" {
  export default interface BaseAdvancement {
    description: string;
    max: Teriock.System.FormulaString;
    min: Teriock.System.FormulaString;
    name: string;
    target: Teriock.Keys.AdvancementTarget;
  }
}

export {};
