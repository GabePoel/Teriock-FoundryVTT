import { makeIconClass, mergeMetadata } from "../../../../utils/_module.mjs";
import { SuggestionField, URLField } from "../../../fields/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { ApplicationHeaderControlsEntry } from "@client/applications/_types.mjs";
 * @import { DocumentSheetV2 } from "@client/applications/api/_module.mjs";
 */

/**
 * Mixin for documents that reference a page on the [wiki](https://wiki.teriock.com) or another source.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function ReferenceSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.ReferenceSystemData}
   */
  class ReferenceSystem extends /** @type {InitializedDataModel<T, Teriock.Models.ReferenceSystemData>} */ (Base) {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Reference"];

    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, { tags: { reference: true } });

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        reference: new fields.SchemaField({
          license: new SuggestionField({
            initial: null,
            nullable: true,
            suggestions: () => TERIOCK.CONFIG.reference.licenses,
          }),
          url: new URLField(),
          wiki: new URLField({ base: TERIOCK.CONST.WIKI_URL }),
        }),
      });
    }

    /**
     * The URL of this document's reference.
     * @returns {string}
     */
    get referenceUrl() {
      const { url, wiki } = this.reference;
      if (url) { return url; }
      return wiki ? `${TERIOCK.CONST.WIKI_URL}/${encodeURIComponent(wiki)}` : "";
    }

    /**
     * Opens this document's reference in the default browser.
     */
    openReference() {
      ui.notifications.info("TERIOCK.SYSTEMS.Reference.DIALOG.opening", {
        format: { value: this.reference.wiki || this.referenceUrl },
        localize: true,
      });
      window.open(this.referenceUrl, "_blank");
    }
  }

  return ReferenceSystem;
}

/**
 * Add a reference open button to the sheet header.
 * @param {DocumentSheetV2 & { document: TeriockDocument }} application
 * @param {ApplicationHeaderControlsEntry[]} controls
 * @see {getHeaderControlsApplicationV2}
 */
function addReferenceOpenToHeader(application, controls) {
  if (!application.window.header || !foundry.utils.getProperty(application, "options.teriock.reference")) { return; }
  if (application.document.system?.referenceUrl) {
    controls.push({
      action: "openReference",
      icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.wiki, "contextMenu"),
      label: _loc("TERIOCK.SYSTEMS.Reference.MENU.view"),
      onClick: () => application.document.system.openReference(),
    });
  }
}
Hooks.on("getHeaderControlsDocumentSheetV2", addReferenceOpenToHeader);
