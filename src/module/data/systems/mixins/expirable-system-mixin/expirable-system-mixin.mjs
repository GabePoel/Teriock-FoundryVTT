import { mergeMetadata, toSlug } from "../../../../utils/_module.mjs";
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
    static migrateData(source, options) {
      if (Object.values(source.expirations ?? {}).some(e => ["qualifier", "status"].includes(e?.type))) {
        source.expirations = Object.fromEntries(
          Object.entries(source.expirations).flatMap(([id, e]) => {
            if (!["qualifier", "status"].includes(e?.type)) { return [[id, e]]; }
            const { qualifier, statuses, ...rest } = e;
            const conditions = [
              ...(statuses?.present ?? []).filter(Boolean).map(s => `@condition.${toSlug(s)}`),
              ...(statuses?.absent ?? []).filter(Boolean).map(s => `not(@condition.${toSlug(s)})`),
            ];
            const triggerQualifier = qualifier
              ?? (conditions.length > 1 ? `or(${conditions.join(", ")})` : conditions[0]);
            return triggerQualifier
              ? [[id, { ...rest, triggerQualifier, triggers: ["qualify"], type: "trigger" }]]
              : [];
          }),
        );
      }
      return super.migrateData(source, options);
    }

    /** @inheritDoc */
    async getEffectData(execution, toggle) {
      const collection = new ExecutionPseudoCollection(execution, this.expirations.values(), {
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
