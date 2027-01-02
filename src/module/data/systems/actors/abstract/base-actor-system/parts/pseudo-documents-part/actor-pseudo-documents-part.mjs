import { BaseRoll } from "../../../../../../../dice/rolls/_module.mjs";
import { mergeMetadata } from "../../../../../../../utils/_module.mjs";
import { PseudoCollectionField } from "../../../../../../fields/_module.mjs";
import { BaseAffinity } from "../../../../../../pseudo-documents/affinities/abstract/_module.mjs";
import { BaseAutomation } from "../../../../../../pseudo-documents/automations/abstract/_module.mjs";
import { BaseExpiration } from "../../../../../../pseudo-documents/expirations/abstract/_module.mjs";

/**
 * @import AbstractActorSystem from "../../abstract-actor-system.mjs";
 */

/**
 * Actor data model that handles Pseudo-Documents.
 * @template {MixinBase<typeof AbstractActorSystem>} T
 * @param {T} Base
 */
export default function ActorPseudoDocumentsPart(Base) {
  /**
   * @mixin
   * @property {TeriockActor} parent
   * @implements {Teriock.Models.ActorPseudoDocumentsPartData}
   */
  class ActorPseudoDocumentsPart extends Base {
    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, {
      pseudos: { Affinity: "system.affinities", Automation: "system.automations", Expiration: "system.expirations" },
    });

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        affinities: new PseudoCollectionField(BaseAffinity, { persisted: false }),
        automations: new PseudoCollectionField(BaseAutomation, { persisted: false }),
        expirations: new PseudoCollectionField(BaseExpiration, { persisted: false }),
      });
    }

    /**
     * UUIDs of the widgets that started meeting their trigger qualifiers since the last time this was called.
     * @returns {Set<string>}
     */
    #consumeQualified() {
      const { previousUnqualified, unqualified } = this.parent._cache;
      this.parent._cache.previousUnqualified = unqualified;
      return previousUnqualified.difference(unqualified);
    }

    /**
     * Advancements that put their options on this.
     * @returns {Advancement[]}
     */
    get receivedAdvancements() {
      return [...this.parent.items, ...this.parent.allApplicableEffects()].flatMap(d =>
        d.system.advancements?.contents ?? []
      ).filter(a => a.targetDocument === this.parent);
    }

    /**
     * Active advancements on this actor's documents that the user is allowed to see.
     * @returns {Advancement[]}
     */
    get visibleAdvancements() {
      return [...this.parent.items, ...this.parent.allApplicableEffects()].flatMap(d =>
        d.system.advancements?.active ?? []
      ).filter(a => a.isViewer);
    }

    /** @inheritDoc */
    _getTipErrors() {
      return Object.assign(super._getTipErrors(), {
        effectsPastDuration: () => this.parent.previewedTags.applicable.some(e => e.isPastDuration),
        openAdvancement: () => this.visibleAdvancements.some(a => a.isOpen),
      });
    }

    /**
     * UUIDs of the widgets with a `qualify` trigger that don't currently meet their trigger qualifiers.
     * @returns {Set<string>}
     */
    _getUnqualified() {
      const { rollData } = this.parent._cache;
      const widgets = [...this.automations, ...this.expirations].filter(w =>
        w.triggers?.has("qualify")
        && !BaseRoll.qualify(w.triggerQualifier, () => ({ ...rollData, ...w._getOwnRollData() }))
      );
      return new Set(widgets.map(w => w.uuid));
    }

    /** @inheritDoc */
    async postUpdate(userId) {
      await super.postUpdate(userId);
      const qualified = this.#consumeQualified();
      if (!qualified.size || !this.parent.checkEditor(userId)) { return; }
      await this.parent.fireTrigger("qualify", { qualified });
    }
  }

  return ActorPseudoDocumentsPart;
}
