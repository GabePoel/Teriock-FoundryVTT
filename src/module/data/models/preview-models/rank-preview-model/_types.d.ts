declare module "./rank-preview-model.mjs" {
  export default interface RankPreviewModel {
    filters: Teriock.Models.BaseFilters & {
      archetype: Set<Slug>;
      class: Set<Slug>;
      innate: boolean | null;
      specialization: Set<Slug>;
    };
  }
}

export {};
