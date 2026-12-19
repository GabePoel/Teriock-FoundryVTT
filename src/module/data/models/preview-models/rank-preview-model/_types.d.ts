declare module "./rank-preview-model.mjs" {
  export default interface RankPreviewModel {
    filters: Teriock.Models.BaseFilters & {
      archetype: Teriock.Keys.Archetype | null;
      class: Teriock.Keys.Class | null;
      innate: boolean | null;
    };
  }
}

export {};
