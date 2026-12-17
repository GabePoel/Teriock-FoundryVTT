import { createElement, makeIconClass, mixClasses } from "../../../utils/_module.mjs";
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
      const icon = this.options.teriock?.autoIcon && this.window.header && this.document.typeIcon;
      if (icon) { this.window.icon.className = makeIconClass(icon, "title"); }
      const license = this.element.querySelector("[name='system.reference.license']");
      if (!license || license.querySelector("button")) { return; }
      const getUrl = () => TERIOCK.CONFIG.reference.licenses[license.value]?.url;
      const button = createElement("button", {
        ariaLabel: _loc("TERIOCK.SYSTEMS.Reference.MENU.viewLicense"),
        className: `icon ${makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.license, "button")}`,
        dataset: { tooltip: "TERIOCK.SYSTEMS.Reference.MENU.viewLicense" },
        type: "button",
      });
      button.addEventListener("click", () => window.open(getUrl(), "_blank"));
      license.addEventListener("change", () => {
        button.hidden = !getUrl();
      });
      button.hidden = !getUrl();
      license.querySelector(".input-group").append(button);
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

    /** @inheritDoc */
    _toggleDisabled(disabled) {
      super._toggleDisabled(disabled);
      if (!disabled) { return; }
      // If a prose-mirror element is disabled, then we can't toggle whether any enriched panels are collapsed. This is
      // an ugly hack that enables the element but disables the editor toggle button.
      // TODO: Remove this if this ever changes.
      for (const editor of this.element?.querySelectorAll("prose-mirror") ?? []) {
        editor.disabled = false;
        const toggle = editor.querySelector(":scope > button.toggle");
        if (toggle) { toggle.disabled = true; }
      }
    }
  }
  return BaseDocumentSheet;
}
