import { mergeMetadata } from "../../../../utils/_module.mjs";
import { PseudoCollectionField } from "../../../fields/_module.mjs";
import { BaseAdvancement } from "../../../pseudo-documents/advancements/abstract/_module.mjs";

/**
 * @import { AdvancementContext } from "../../../pseudo-documents/advancements/abstract/base-advancement.mjs";
 */

/**
 * Mixin for documents with choices that are made while adding them to something.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AdvanceableSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.AdvanceableSystemData}
   */
  class AdvanceableSystem extends /** @type {InitializedDataModel<T, Teriock.Models.AdvanceableSystemData>} */ (Base) {
    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, { pseudos: { Advancement: "system.advancements" } });

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), { advancements: new PseudoCollectionField(BaseAdvancement) });
    }

    /**
     * Advancements that put their options on this.
     * @returns {Advancement[]}
     */
    get receivedAdvancements() {
      return [this.parent, ...(this.parent.effects ?? [])].flatMap(d => d.system.advancements?.contents ?? []).filter(
        a => a.targetDocument === this.parent
      );
    }

    /**
     * Options of a choice are left alone once this has any of them or if it doesn't need any.
     * @inheritDoc
     */
    _getRefreshExemptChildren(document, srcChildren, dstChildren) {
      const received = [
        ...document.system.receivedAdvancements,
        ...this.receivedAdvancements.filter(a => a.isExternal),
      ];
      const made = received.filter(a =>
        a.getLimits({ parent: this.parent }).min === 0 || dstChildren.some(c => a.checkIfOption(c))
      );
      return new Set([...srcChildren, ...dstChildren].filter(c => made.some(a => a.checkIfOption(c))));
    }

    /** @inheritDoc */
    _getTipErrors() {
      return Object.assign(super._getTipErrors(), {
        openAdvancement: () => Boolean(this.parent.elder) && this.advancements.active.some(a => a.isViewer && a.isOpen),
      });
    }

    /**
     * Make every open choice that isn't external and write the results into data for a copy of this document.
     * @param {object} data
     * @param {AdvancementContext} [context]
     * @returns {Promise<boolean>} Whether the copy should still be created.
     */
    async runAdvancementsOnData(data, context = {}) {
      for (const advancement of this.advancements.active.filter(a => a.isViewer && !a.isExternal)) {
        if (!(await advancement.runOnData(data, context))) { return false; }
      }
      return true;
    }
  }

  return AdvanceableSystem;
}
