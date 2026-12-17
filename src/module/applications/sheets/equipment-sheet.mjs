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
  _validateDropEditable(options) {
    return (this.document.system.storage.enabled && this.document.isEditable && options.document?.type === "equipment")
      || super._validateDropEditable(options);
  }
}
