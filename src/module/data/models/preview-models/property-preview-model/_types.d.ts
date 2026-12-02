declare module "./property-preview-model.mjs" {
  export default interface PropertyPreviewModel {
    filters: Teriock.Models.MetaphysicsFilters & {
      consumable: boolean | null;
      ignoredSuppression: Teriock.Config.SuppressionMessageKey | null;
    };
  }
}

export {};
