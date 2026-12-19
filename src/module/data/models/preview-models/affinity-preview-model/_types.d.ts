declare module "./affinity-preview-model.mjs" {
  // @ts-expect-error Filter override
  export default interface AffinityPreviewModel {
    filters: {
      category: Teriock.Keys.Category | null;
      kind: Teriock.Keys.Kind | null;
      protection: boolean | null;
      type: AffinityType | null;
      weakness: boolean | null;
    };
  }
}

export {};
