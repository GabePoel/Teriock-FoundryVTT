import { mergeMetadata, objectMap, toSlug } from "../../../../../../../utils/_module.mjs";
import { PseudoCollectionField } from "../../../../../../fields/_module.mjs";
import { TrackedCondition } from "../../../../../../pseudo-documents/_module.mjs";

/**
 * @import AbstractActorSystem from "../../abstract-actor-system.mjs";
 */

const { fields } = foundry.data;

/**
 * Actor data model that handles conditions.
 *
 * Relevant wiki pages:
 * - [Conditions](https://wiki.teriock.com/index.php/Category:Conditions)
 *
 * @template {MixinBase<typeof AbstractActorSystem>} T
 * @param {T} Base
 */
export default function ActorConditionsPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.ActorConditionsPartData}
   * @property {TeriockActor} parent
   */
  class ActorConditionsPart
    extends /** @type {InitializedDataModel<T, Teriock.Models.ActorConditionsPartData>} */ (Base)
  {
    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, { pseudos: { TrackedCondition: "system.trackedConditions" } });

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        conditionInformation: new fields.SchemaField(
          objectMap(TERIOCK.STATUSES.conditions, () => {
            return new fields.SchemaField({ trackers: new fields.SetField(new fields.DocumentUUIDField()) });
          }),
          { persisted: false },
        ),
        trackedConditions: new PseudoCollectionField(TrackedCondition, { persisted: false }),
      });
    }

    /**
     * Add a TrackedCondition for each status from ActiveEffects.
     */
    #addAppliedTrackedConditions() {
      for (const e of this.parent.appliedEffects) {
        this._addTrackedConditions(Array.from(e.statuses), e);
      }
    }

    /**
     * Add a tracked condition to this actor.
     * @param {Teriock.Keys.Condition} status
     * @param {TeriockDocument|string} source
     */
    _addTrackedCondition(status, source) {
      TrackedCondition.addTrackedCondition(this.parent, status, source);
      this.parent.statuses.add(status);
      this._addTrackedConditions(TERIOCK.STATUSES.conditions[status]?.statuses ?? [], source);
    }

    /**
     * Add tracked conditions to this actor.
     * @param {Teriock.Keys.Condition[]} statuses
     * @param {TeriockDocument|string} source
     */
    _addTrackedConditions(statuses, source) {
      for (const status of statuses) {
        this._addTrackedCondition(status, source);
      }
    }

    /** @inheritDoc */
    getRollData() {
      const data = super.getRollData();
      for (const s of this.parent.statuses) { data[`condition.${toSlug(s)}`] = 1; }
      return data;
    }

    /** @inheritDoc */
    prepareVirtualEffects() {
      this.#addAppliedTrackedConditions();
      super.prepareVirtualEffects();
    }
  }

  return ActorConditionsPart;
}
