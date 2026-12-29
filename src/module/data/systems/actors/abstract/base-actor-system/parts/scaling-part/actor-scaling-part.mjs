/**
 * @import AbstractActorSystem from "../../abstract-actor-system.mjs";
 */

const { fields } = foundry.data;

/**
 * Actor data model that handles scaling.
 *
 * Relevant wiki pages:
 * - [Leveling Up](https://wiki.teriock.com/index.php/Core:Leveling_Up)
 * - [Battle Rating](https://wiki.teriock.com/index.php/Core:Battle_Rating)
 *
 * @template {MixinBase<typeof AbstractActorSystem>} T
 * @param {T} Base
 */
export default function ActorScalingPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.ActorScalingPartData}
   * @property {TeriockActor} parent
   */
  class ActorScalingPart extends /** @type {InitializedDataModel<T, Teriock.Models.ActorScalingPartData>} */ (Base) {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        presence: new fields.SchemaField({
          max: new fields.NumberField({ initial: TERIOCK.CONFIG.actor.defaults.maxPresence }),
          min: new fields.NumberField({ initial: 0 }),
          over: new fields.BooleanField(),
          value: new fields.NumberField({ initial: 0 }),
        }, { persisted: false }),
        scaling: new fields.SchemaField({
          basis: new fields.StringField({
            blank: false,
            choices: TERIOCK.CONFIG.actor.scalingBases,
            initial: "lvl",
            required: true,
          }),
          br: new fields.NumberField({ initial: null, nullable: true }),
          f: new fields.NumberField({ initial: 0, persisted: false }),
          lvl: new fields.NumberField({ initial: 1, integer: true, min: 1 }),
          p: new fields.NumberField({ initial: 0, persisted: false }),
          rank: new fields.NumberField({ initial: 0, persisted: false }),
          scale: new fields.NumberField({ initial: 0, persisted: false }),
        }),
      });
    }

    /**
     * Get rank roll data.
     * @returns {object}
     */
    #getRankRollData() {
      const data = {};
      const keys = ["archetype", "class", "specialization"];
      for (const key of keys) {
        for (const slug of Object.keys(game.teriock.identifiers.getEntries(key))) { data[`ranks.${key}.${slug}`] = 0; }
      }
      for (const r of this.parent.previewedTypes.rank.filter(r => r.active)) {
        for (const key of keys) {
          if (!r.system[key]) { continue; }
          const path = `ranks.${key}.${r.system[key]}`;
          data[path] = (data[path] ?? 0) + 1;
        }
      }
      return data;
    }

    /**
     * Get species roll data.
     * @returns {object}
     */
    #getSpeciesRollData() {
      const data = {};
      for (const s of this.parent.previewedTypes.species.filter(s => s.active)) {
        data[`species.${s.system.slug}`] = 1;
      }
      return data;
    }

    /**
     * Includes the taxonomy of active species.
     * @inheritDoc
     */
    get taxonomy() {
      const species = this.parent.previewedTypes.species.filter(s => s.active).map(s => s.system);
      const { families, traits, undeadLevel } = super.taxonomy;
      return {
        families: species.reduce((set, s) => set.union(s.families), families),
        traits: species.reduce((set, s) => set.union(s.traits), traits),
        undeadLevel: Math.max(undeadLevel, ...species.map(s => s.undeadLevel)),
      };
    }

    /** @inheritDoc */
    getRollData() {
      const rollData = super.getRollData();
      Object.assign(rollData, {
        br: this.scaling.br,
        f: this.scaling.f,
        lvl: this.scaling.lvl,
        p: this.scaling.p,
        scale: this.scaling.scale,
        ...this.#getRankRollData(),
        ...this.#getSpeciesRollData(),
      });
      return rollData;
    }

    /** @inheritDoc */
    prepareBaseData() {
      this.scaling.br ??= Math.max(0, ...this.parent.previewedTypes.species.map(s => s.system.br));
      this.scaling.scale = this.scaling[this.scaling.basis];
      this.presence.max = Math.max(
        TERIOCK.CONFIG.actor.defaults.maxPresence,
        Math.floor(1 + (this.scaling.scale + 1) / 5),
      );
      this.scaling.rank = Math.max(0, Math.floor((this.scaling.lvl - 1) / 5));
      this.scaling.p = Math.max(
        TERIOCK.CONFIG.actor.defaults.p,
        Math.floor(TERIOCK.CONFIG.actor.defaults.p + 1 + (this.scaling.scale - 7) / 10),
      );
      this.scaling.f = Math.max(
        TERIOCK.CONFIG.actor.defaults.f,
        Math.floor(TERIOCK.CONFIG.actor.defaults.f + (this.scaling.scale - 2) / 5),
      );
      super.prepareBaseData();
    }
  }

  return ActorScalingPart;
}
