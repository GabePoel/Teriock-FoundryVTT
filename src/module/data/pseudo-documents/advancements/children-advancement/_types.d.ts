declare module "./children-advancement.mjs" {
  export default interface ChildrenAdvancement {
    globalIdentifiers: Set<Identifier>;
    globalUuids: Set<UUID>;
    localIdentifiers: Set<Identifier>;
    localQualifier: Teriock.System.FormulaString;
    unique: boolean;
  }
}

export {};
