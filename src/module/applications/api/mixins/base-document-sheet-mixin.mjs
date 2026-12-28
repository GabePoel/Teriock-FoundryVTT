import { makeIconClass, mixClasses } from "../../../utils/_module.mjs";
import BaseApplicationMixin from "./base-application-mixin.mjs";

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import { DocumentSheetV2 } from "@client/applications/api/_module.mjs";
 */

/**
 * @template {MixinBase<typeof DocumentSheetV2>} T
 * @param {T} Base
 */
export default function BaseDocumentSheetMixin(Base) {
  /**
   * @mixes BaseApplication
   * @mixin
   * @property {ApplicationConfiguration & Teriock.Sheet._SheetConfiguration} options
   * @property {BaseDocument} document
   */
  class BaseDocumentSheet extends mixClasses(Base, BaseApplicationMixin) {
    /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
    static DEFAULT_OPTIONS = {
      classes: ["teriock-sheet"],
      teriock: {
        autoIcon: true,
        dragDrop: { style: { maximizeOnDragEnter: true, minimizeOnDragStart: true } },
        embedEntries: true,
        reference: true,
        rollData: true,
      },
    };

    /** @inheritDoc */
    get isEditable() {
      if (this.document?.isStatus) { return false; }
      return super.isEditable;
    }

    /** @inheritDoc */
    async _onRender(context, options) {
      await super._onRender(context, options);
      if (!this.options.teriock?.autoIcon || !this.window.header) { return; }
      const icon = this.document.typeIcon;
      if (icon) { this.window.icon.className = makeIconClass(icon, "title"); }
    }

    /** @inheritDoc */
    async _prepareContext(options = {}) {
      return Object.assign(await super._prepareContext(options), {
        editable: this.isEditable,
        fields: this.document?.schema.fields,
        flags: this.document.flags,
        highlightModified: game.settings.get("teriock", "highlightModifiedValues"),
        id: this.document.id,
        img: this.document?.img,
        imgPath: "img",
        isGM: game.user.isGM,
        limited: this.document?.limited,
        name: this.document.name,
        owner: this.document?.isOwner,
        source: this.document?._source,
        system: this.document.system,
        systemFields: this.document.system?.schema.fields,
        type: this.document.type,
        uuid: this.document.uuid,
      });
    }
  }
  return BaseDocumentSheet;
}
