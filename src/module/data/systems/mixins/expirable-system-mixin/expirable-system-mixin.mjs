import { mergeMetadata } from "../../../../utils/_module.mjs";
import { PseudoCollectionField } from "../../../fields/_module.mjs";
import { ExecutionPseudoCollection } from "../../../pseudo-documents/collections/_module.mjs";
import { BaseExpiration } from "../../../pseudo-documents/expirations/abstract/_module.mjs";

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function ExpirableSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.ExpirableSystemData}
   */
  class ExpirableSystem extends /** @type {InitializedDataModel<T, Teriock.Models.ExpirableSystemData>} */ (Base) {
    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, { pseudos: { Expiration: "system.expirations" } });

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), { expirations: new PseudoCollectionField(BaseExpiration) });
    }

    /** @inheritDoc */
    async getEffectData(execution, toggle) {
      const collection = new ExecutionPseudoCollection("expirations", execution, this.expirations.values(), {
        documentClass: BaseExpiration,
      });
      return foundry.utils.mergeObject(await super.getEffectData(execution, toggle), {
        system: {
          expirations: collection.active.filter(m => !m.disabledToggles.has(toggle.id)).map(m =>
            m.getEffectData(execution)
          ),
        },
      });
    }
  }

  return ExpirableSystem;
}
