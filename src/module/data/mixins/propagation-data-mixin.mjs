/**
 * @import { TypeDataModel } from "@common/abstract/_module.mjs";
 */

const SCOPE_MAP = { ActiveEffect: "effect", Actor: "actor", Automation: "automation", Item: "item" };

/**
 * A mixin that can be used by both documents and data models to propagate shared operations.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function PropagationDataMixin(Base) {
  /** @mixin */
  class PropagationData extends Base {
    /**
     * Collections that this propagates operations through.
     * @returns {Collection[]}
     */
    get _propagationCollections() {
      return [...Object.values(this.collections ?? {}), ...Object.values(this.pseudoCollections ?? {})];
    }

    /**
     * Internal helper to propagate methods through documents and their systems.
     * @param {string} methodName - The method to call.
     */
    _propagateOperation(methodName) {
      // Propagate operation to embedded collections
      for (const collection of this._propagationCollections) {
        for (const doc of collection) {
          if (typeof doc[methodName] === "function") { doc[methodName](); }
        }
      }
      // Propagate operation to system
      if (typeof this.system?.[methodName] === "function") { this.system[methodName](); }
    }

    /**
     * A scope built from this and its ancestors. Explicit keys win over this which wins over ancestors.
     * @param {Partial<Teriock.System.TriggerScope>} [scope]
     * @returns {Teriock.System.TriggerScope}
     */
    getScope(scope = {}) {
      const key = SCOPE_MAP[this.documentName];
      return { ...(this.parent?.getScope?.() ?? {}), ...(key ? { [key]: this } : {}), ...scope };
    }

    /**
     * The final step of data preparation that happens after `prepareSpecialData()`. This ensures that values are
     * constrained by maximum and minimum values.
     */
    prepareCleanupData() {
      this._propagateOperation("prepareCleanupData");
    }

    /**
     * The step after `prepareCleanupData()` where derived sections are added to descriptions.
     */
    prepareDescriptionData() {
      this._propagateOperation("prepareDescriptionData");
    }

    /**
     * Data preparation that happens after `prepareDerivedData()`. This allows child documents to
     * apply changes from the parent {@link TeriockActor} and should be primarily used for that purpose.
     * {@link TeriockActor}s are the only documents that call this directly. In all other cases, it is only called
     * if the parent document calls it.
     */
    prepareSpecialData() {
      this._propagateOperation("prepareSpecialData");
    }
  }

  return PropagationData;
}
