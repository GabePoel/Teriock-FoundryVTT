import { mixClasses } from "../../utils/_module.mjs";
import { InventoryManagementSheetMixin } from "./mixins/_module.mjs";
import { ChildSheet } from "./utility-sheets/_module.mjs";

/**
 * Equipment sheet.
 * @extends {ChildSheet}
 * @mixes InventoryManagementSheet
 * @property {TeriockItem<"equipment">} document
 */
export default class EquipmentSheet extends mixClasses(ChildSheet, InventoryManagementSheetMixin) {
  /** @inheritDoc */
  _getDropRejections(options) {
    const rejections = super._getDropRejections(options);
    if (this.document.system.storage.enabled && this.document.isEditable && options.document.type === "equipment") {
      delete rejections.notEditable;
    }
    return rejections;
  }
}
