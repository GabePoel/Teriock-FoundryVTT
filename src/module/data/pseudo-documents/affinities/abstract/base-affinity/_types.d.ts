declare module "./base-affinity.mjs" {
  export default interface BaseAffinity {
    _id: ID<BaseAffinity>;
    category: Teriock.Keys.Category;
    img: string;
    name: string;
    qualifier: Teriock.System.FormulaString;
    slug: Slug;
    type: AffinityType;
  }
}

export {};
