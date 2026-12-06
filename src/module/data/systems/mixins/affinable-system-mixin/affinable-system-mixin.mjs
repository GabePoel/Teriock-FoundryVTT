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
    static migrateData(source, options) {
      const { affinity, category } = TERIOCK.CONFIG;
      const defaultQualifier = a => category[a.category ?? "ability"]?.qualifierBuilder?.(a.slug, "") ?? "";
      const affinities = Object.values(source.affinities ?? {});
      const used = new Set();
      const removed = new Set();
      for (const automation of Object.values(source.automations ?? {})) {
        if (automation?.type !== "childChange" || Number(automation.value) !== 1) { continue; }
        const type = Object.keys(affinity.types).find(t => affinity.types[t].childChange === automation.key);
        if (!type) { continue; }
        const candidates = affinities.filter(a => a?.type === type && !a.qualifier && !used.has(a));
        const match = candidates.find(a => defaultQualifier(a) === automation.qualifier) ?? candidates[0];
        if (!match) { continue; }
        if (defaultQualifier(match) !== automation.qualifier) { match.qualifier = automation.qualifier; }
        used.add(match);
        removed.add(automation);
      }
      if (Array.isArray(source.automations)) { source.automations = source.automations.filter(a => !removed.has(a)); }
      else if (removed.size) {
        for (const [id, a] of Object.entries(source.automations)) {
          if (removed.has(a)) { delete source.automations[id]; }
        }
      }
      return super.migrateData(source, options);
    }

    /** @inheritDoc */
    get childChanges() {
      return [...super.childChanges, ...this.affinities.active.filter(a => a.isPassive).flatMap(a => a.childChanges)];
    }

    /** @inheritDoc */
    async getEffectData(execution, toggle) {
      const collection = new ExecutionPseudoCollection("affinities", execution, this.affinities.values(), {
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
