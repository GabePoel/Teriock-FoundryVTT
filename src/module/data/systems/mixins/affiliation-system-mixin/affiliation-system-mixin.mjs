import { getName, mergeMetadata } from "../../../../utils/_module.mjs";
import { factionsField } from "../../../fields/tools/builders.mjs";
import { Panel } from "../../../pseudo-documents/_module.mjs";

/**
 * Data mixin to support faction affiliations.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AffiliationSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.AffiliationSystemData}
   */
  class AffiliationSystem extends /** @type {InitializedDataModel<T, Teriock.Models.AffiliationSystemData>} */ (Base) {
    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, { tags: { affiliation: true } });

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), { factions: factionsField() });
    }

    /**
     * Affiliation panel bar.
     * @returns {Teriock.Panels.PanelBar}
     */
    get _affiliationBar() {
      return {
        icon: TERIOCK.DISPLAY.icons.manifest.document.faction,
        label: _loc("TERIOCK.DOCUMENTS.JournalEntryPage.faction.plural"),
        wrappers: Panel.simplifyTags(this._affiliationTags),
      };
    }

    /**
     * Affiliation tags.
     * @returns {Teriock.Display.DisplayTag[]}
     */
    get _affiliationTags() {
      return Array.from(
        this.affiliations,
        f => ({ label: getName(`faction:${f}`), tooltip: "TERIOCK.DOCUMENTS.JournalEntryPage.faction.plural" }),
      );
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [...super._displayInputs, "system.factions"];
    }

    /** @inheritDoc */
    get _displayTags() {
      return [...super._displayTags, ...this._affiliationTags];
    }

    /** @inheritDoc */
    get _panelBars() {
      return [...super._panelBars, this._affiliationBar];
    }

    /**
     * The factions this document is affiliated with.
     * @returns {Set<Slug>}
     */
    get affiliations() {
      return this.factions;
    }

    /** @inheritDoc */
    getLocalRollData() {
      const data = super.getLocalRollData();
      for (const f of this.affiliations) { data[`faction.${f}`] = 1; }
      return data;
    }
  }

  return AffiliationSystem;
}
