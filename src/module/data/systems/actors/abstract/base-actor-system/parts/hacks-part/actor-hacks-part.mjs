import { objectMap } from "../../../../../../../utils/_module.mjs";

/**
 * @import AbstractActorSystem from "../../abstract-actor-system.mjs";
 */

const { fields } = foundry.data;

/**
 * Actor data model mixin that handles hacks.
 *
 * Relevant wiki pages:
 * - [Hacked](https://wiki.teriock.com/index.php/Condition:Hacked)
 *
 * @template {MixinBase<typeof AbstractActorSystem>} T
 * @param {T} Base
 */
export default function ActorHacksPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.ActorHacksPartData}
   * @property {TeriockActor} parent
   */
  class ActorHacksPart extends /** @type {InitializedDataModel<T, Teriock.Models.ActorHacksPartData>} */ (Base) {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        hacks: new fields.SchemaField(
          objectMap(TERIOCK.CONFIG.hack, conf =>
            new fields.SchemaField({
              max: new fields.NumberField({ initial: conf.max }),
              min: new fields.NumberField({ initial: 0 }),
              value: new fields.NumberField({ initial: 0 }),
            })),
          { persisted: false },
        ),
      });
    }

    /** @inheritDoc */
    getRollData() {
      const rollData = super.getRollData();
      for (const [k, v] of Object.entries(this.hacks || {})) { rollData[`hacks.${k}`] = v.value; }
      return rollData;
    }
  }

  return ActorHacksPart;
}
