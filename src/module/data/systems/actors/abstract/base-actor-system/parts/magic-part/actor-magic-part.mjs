import { safeInf } from "../../../../../../../utils/_module.mjs";
import { ElderSorceryWordsField } from "../../../../../../fields/_module.mjs";
import { elderSorceryCreationSchema } from "../../../../../../fields/tools/builders.mjs";
import { ElderSorceryWordsModel } from "../../../../../../models/_module.mjs";

/**
 * @import AbstractActorSystem from "../../abstract-actor-system.mjs";
 */

const { fields } = foundry.data;

/**
 * Actor data model that handles magic stuff.
 *
 * Relevant wiki pages:
 * - [Curse](https://wiki.teriock.com/index.php/Keyword:Curse)
 * - [Elder Sorcery](https://wiki.teriock.com/index.php/Core:Elder_Sorcery)
 * - [Rotator Fluency](https://wiki.teriock.com/index.php/Ability:Rotator_Fluency)
 * - [Rotators](https://wiki.teriock.com/index.php/Ability:Rotators)
 *
 * @template {MixinBase<typeof AbstractActorSystem>} T
 * @param {T} Base
 */
export default function ActorMagicPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.ActorMagicPartData}
   * @property {TeriockActor} parent
   */
  class ActorMagicPart extends /** @type {InitializedDataModel<T, Teriock.Models.ActorMagicPartData>} */ (Base) {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        curses: new fields.SchemaField({
          max: new fields.ExtendedNumberField({
            initial: TERIOCK.CONFIG.actor.defaults.maxCurses,
            integer: true,
            min: 0,
            required: true,
          }),
          min: new fields.NumberField({ initial: 0, persisted: false }),
          over: new fields.BooleanField({ persisted: false }),
          value: new fields.NumberField({ initial: 0, persisted: false }),
        }),
        elderSorceryCreation: new fields.SchemaField(elderSorceryCreationSchema()),
        rotators: new fields.SchemaField({
          max: new fields.ExtendedNumberField({ initial: 0, integer: true, min: 0, required: true }),
          min: new fields.NumberField({ initial: 0, persisted: false }),
          over: new fields.BooleanField({ persisted: false }),
          value: new fields.NumberField({ initial: 0, persisted: false }),
        }),
        words: new ElderSorceryWordsField(),
      });
    }

    /**
     * The curses that count towards the maximum value.
     * @returns {TeriockItem<"curse">[]}
     */
    get curseDocuments() {
      return this.parent.previewedTypes.curse;
    }

    /**
     * The rotators that count towards the maximum value.
     * @returns {TeriockActiveEffect<"ability">[]}
     */
    get rotatorDocuments() {
      return this.parent.previewedTypes.ability.filter(a =>
        a.system.provisions.has("rotator") && !a.isReference && (!a.parent || a.parent.system.rotators)
      );
    }

    /**
     * Every Elder Sorcery word the actor knows.
     * @returns {Promise<ElderSorceryWordsModel>}
     * @category Sorcery
     */
    async getAllWords() {
      const automations = this.automations.getTypeSync("elderSorcery", { active: true, isPassive: true });
      return ElderSorceryWordsModel.merge(this.words, ...(await Promise.all(automations.map(a => a.getAllWords()))));
    }

    /** @inheritDoc */
    getRollData() {
      return Object.assign(super.getRollData(), {
        curses: this.curses.value,
        "curses.max": safeInf(this.curses.max),
        rotators: this.rotators.value,
        "rotators.max": safeInf(this.rotators.max),
      });
    }

    /** @inheritDoc */
    prepareCleanupData() {
      super.prepareCleanupData();
      this.curses.value = this.curseDocuments.filter(c => c.active).length;
      this.curses.over = this.curses.value > this.curses.max;
      this.rotators.value = this.rotatorDocuments.filter(r => r.active).length;
      this.rotators.over = this.rotators.value > this.rotators.max;
    }
  }

  return ActorMagicPart;
}
