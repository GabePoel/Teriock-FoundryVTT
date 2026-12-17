import { mergeMetadata } from "../../../../utils/_module.mjs";
import { PseudoCollectionField } from "../../../fields/_module.mjs";
import { BaseAffinity } from "../../../pseudo-documents/affinities/abstract/_module.mjs";
import { ExecutionPseudoCollection } from "../../../pseudo-documents/collections/_module.mjs";

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AffinableSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.AffinableSystemData}
   */
  class AffinableSystem extends /** @type {InitializedDataModel<T, Teriock.Models.AffinableSystemData>} */ (Base) {
    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, { pseudos: { Affinity: "system.affinities" } });

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), { affinities: new PseudoCollectionField(BaseAffinity) });
    }

    /** @inheritDoc */
    get childChanges() {
      const affinities = this.affinities.active.filter(a => a.appliesToActor && a.isPassive);
      return [...super.childChanges, ...affinities.flatMap(a => a.childChanges)];
    }

    /** @inheritDoc */
    async getEffectData(execution, toggle) {
      const collection = new ExecutionPseudoCollection(execution, this.affinities.values(), {
        documentClass: BaseAffinity,
      });
      return foundry.utils.mergeObject(await super.getEffectData(execution, toggle), {
        system: {
          affinities: collection.active.filter(m => !m.disabledToggles.has(toggle.id)).map(m =>
            m.getEffectData(execution)
          ),
        },
      });
    }
  }

  return AffinableSystem;
}
