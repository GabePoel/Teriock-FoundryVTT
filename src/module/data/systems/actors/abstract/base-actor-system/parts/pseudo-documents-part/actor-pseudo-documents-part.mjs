import { mergeMetadata } from "../../../../../../../utils/_module.mjs";
import { PseudoCollectionField } from "../../../../../../fields/_module.mjs";
import { BaseAffinity } from "../../../../../../pseudo-documents/affinities/abstract/_module.mjs";
import { BaseAutomation } from "../../../../../../pseudo-documents/automations/abstract/_module.mjs";
import { QualifierExpiration } from "../../../../../../pseudo-documents/expirations/_module.mjs";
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
     * The roll data from the last time this was called.
     * @returns {object}
     */
    #consumePreviousRollData() {
      const previous = this.parent._cache.previousRollData;
      this.parent._cache.previousRollData = this.parent._cache.rollData;
      return previous;
    }

    /** @inheritDoc */
    async postUpdate(userId) {
      await super.postUpdate(userId);
      const previousRollData = this.#consumePreviousRollData();
      if (previousRollData !== this.parent._cache.rollData && this.parent.checkEditor(userId)) {
        await BaseExpiration.massExpire([this.parent], QualifierExpiration.metadata.type, { previousRollData });
      }
    }
  }

  return ActorPseudoDocumentsPart;
}
