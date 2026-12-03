declare module "./equipment-preview-model.mjs" {
  export default interface EquipmentPreviewModel {
    filters: Teriock.Models.BaseFilters & {
      attuned: boolean | null;
      classifications: Teriock.Keys.Classification | null;
      consumable: boolean | null;
      equipped: boolean | null;
      identified: boolean | null;
      kind: Teriock.Keys.EquipmentKind | null;
      properties: string | null;
      style: string | null;
    };
  }
}

export {};
