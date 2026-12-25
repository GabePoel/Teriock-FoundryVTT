import { FormulaField } from "../../../../../../fields/_module.mjs";

/**
 * @import AbstractActorSystem from "../../abstract-actor-system.mjs";
 */

const { fields } = foundry.data;

/**
 * Actor data model that handles cover.
 *
 * Relevant wiki pages:
 * - [Cover](https://wiki.teriock.com/index.php/Core:Cover)
 *
 * @template {MixinBase<typeof AbstractActorSystem>} T
 * @param {T} Base
 */
export default function ActorCoverPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.ActorCoverPartData}
   * @property {TeriockActor} parent
   */
  class ActorCoverPart extends /** @type {InitializedDataModel<T, Teriock.Models.ActorCoverPartData>} */ (Base) {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        cover: new fields.NumberField({ initial: TERIOCK.CONST.COVER_LEVELS.NONE, persisted: false }),
      });
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();
      if (this.cover <= TERIOCK.CONST.COVER_LEVELS.NONE) { return; }
      const bonus = this.cover >= TERIOCK.CONST.COVER_LEVELS.THREE_QUARTERS ? 5 : 2;
      this.parent.override({
        system: {
          attributes: { mov: { bonus: FormulaField.add(this.attributes.mov.bonus, String(bonus)) } },
          defense: { ac: this.defense.ac + bonus },
        },
      });
    }
  }

  return ActorCoverPart;
}
