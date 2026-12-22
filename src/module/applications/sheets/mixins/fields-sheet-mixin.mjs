import { checkEditable, checkFieldVisibility, makeIconClass } from "../../../utils/_module.mjs";
import * as updaters from "../../dialogs/updaters/_module.mjs";
import { TeriockTextEditor } from "../../ux/_module.mjs";

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import { DocumentSheetV2 } from "@client/applications/api/_module.mjs";
 * @import { DataSchema } from "@common/abstract/_types.mjs";
 */

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function FieldsSheetMixin(Base) {
  /**
   * @mixin
   * @property {TeriockActiveEffect|TeriockActor|TeriockItem} document
   */
  class FieldsSheet extends Base {
    /**
     * Toggle a text field's editor, saving it when closed.
     * @param {PointerEvent} _event
     * @param {HTMLElement} target
     */
    static #onEditField(_event, target) {
      const editor = target.closest(":has(prose-mirror)").querySelector("prose-mirror");
      editor.open = !editor.open;
    }

    /**
     * Open an updater for a single field.
     * @param {PointerEvent} _event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     * @this {DocumentSheetV2}
     */
    static async #onOpenFieldUpdater(_event, target) {
      if (!checkEditable(this)) { return; }
      const path = target.dataset.path ?? target.getAttribute("name");
      if (!this.document.getFieldForProperty(path)) { return; }
      await updaters.BaseUpdater.create({ document: this.document, parentApp: this, paths: [path] });
    }

    /**
     * Open the updater named by `data-updater` for this document. This is a little hacky, but it's simple and it works.
     * @param {PointerEvent} _event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     * @this {DocumentSheetV2}
     */
    static async #onOpenUpdater(_event, target) {
      if (!checkEditable(this)) { return; }
      await updaters[target.dataset.updater]?.create({ document: this.document, parentApp: this });
    }

    /**
     * Update several paths.
     * @param {PointerEvent} _event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     * @this {DocumentSheetV2}
     */
    static async #onUpdatePaths(_event, target) {
      if (!checkEditable(this)) { return; }
      const paths = target.dataset.paths?.split(/\s+/).filter(Boolean);
      if (!paths?.length) { return; }
      await updaters.BaseUpdater.create({
        document: this.document,
        parentApp: this,
        paths,
        window: { icon: makeIconClass(target.dataset.icon, "title"), title: target.dataset.title },
      });
    }

    /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
    static DEFAULT_OPTIONS = {
      actions: {
        editField: this.#onEditField,
        openFieldUpdater: { buttons: [2], handler: this.#onOpenFieldUpdater },
        openUpdater: this.#onOpenUpdater,
        updatePaths: this.#onUpdatePaths,
      },
    };

    /**
     * Expand display fields into their schema and value.
     * @param {Teriock.Display.DisplayField[]} fields
     * @returns {(Teriock.Display.FancyDisplayField & { schema: DataSchema; value: any })[]}
     */
    _expandFields(fields) {
      return fields.map(field => {
        const f = typeof field === "string" ? { path: field } : field;
        const schema = this.document?.getFieldForProperty(f.path);
        let info = f.info;
        for (let s = schema; s && !info; s = s.parent) { info = s.options?.info; }
        return {
          ...f,
          choices: f.choices || schema?.choices,
          dataset: { action: "openFieldUpdater", ...(info && { info }), ...f.dataset },
          label: f.label || _loc(schema?.label),
          model: this.document.system,
          schema,
          value: f.value ?? foundry.utils.getProperty(this.document._source, f.path)
            ?? foundry.utils.getProperty(this.document, f.path),
        };
      }).filter(f => checkFieldVisibility(f.schema, this.document));
    }

    /**
     * Prepare the document's text fields for display.
     * @returns {Promise<Teriock.Display.EnrichedDisplayField[]>}
     */
    async _prepareTextFields() {
      const fields = this._expandFields(this.document.system._displayFields).filter(f =>
        this.isEditable || f.value || foundry.utils.getProperty(this.document, f.path)
      );
      return Promise.all(
        fields.map(async f => ({
          ...f,
          enriched: await TeriockTextEditor.enrichHTML(foundry.utils.getProperty(this.document, f.path) || f.value, {
            relativeTo: this.document,
            secrets: this.document.isOwner,
          }),
        })),
      );
    }
  }

  return FieldsSheet;
}
