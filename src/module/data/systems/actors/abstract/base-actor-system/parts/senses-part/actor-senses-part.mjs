import { objectMap } from "../../../../../../../utils/_module.mjs";
import { MultiChangeField, UnitField } from "../../../../../../fields/_module.mjs";
import { levelField } from "../../../../../../fields/tools/builders.mjs";
import { UnlimitedLengthUnitModel } from "../../../../../../models/_module.mjs";

/**
 * @import AbstractActorSystem from "../../abstract-actor-system.mjs";
 */

const { fields } = foundry.data;

/**
 * Actor data model that handles senses.
 *
 * Relevant wiki pages:
 * - [Hidden](https://wiki.teriock.com/index.php/Condition:Hidden)
 * - [Perceive](https://wiki.teriock.com/index.php/Ability:Perceive)
 * - [Perception](https://wiki.teriock.com/index.php/Core:Perception)
 * - [Sensory effects](https://wiki.teriock.com/index.php/Category:Sensory_effects)
 * - [Sneak](https://wiki.teriock.com/index.php/Core:Sneak)
 *
 * @template {MixinBase<typeof AbstractActorSystem>} T
 * @param {T} Base
 * @category Perception
 */
export default function ActorSensesPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.ActorSensesPartData}
   * @property {TeriockActor} parent
   */
  class ActorSensesPart extends /** @type {InitializedDataModel<T, Teriock.Models.ActorSensesPartData>} */ (Base) {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        detection: new fields.SchemaField({
          hiding: new fields.NumberField({
            initial: null,
            integer: true,
            nullable: true,
            placeholder: _loc("TERIOCK.ROLL_CONTEXT.Mod.passive", {
              name: _loc("TERIOCK.TERMS.Attributes.snk.abbreviation"),
            }),
          }),
          illusionLevel: levelField(TERIOCK.CONFIG.metaphysics.illusionLevels),
          perceiving: new fields.NumberField({
            initial: null,
            integer: true,
            nullable: true,
            placeholder: _loc("TERIOCK.ROLL_CONTEXT.Mod.passive", {
              name: _loc("TERIOCK.TERMS.Attributes.per.abbreviation"),
            }),
          }),
          transformationLevel: levelField(TERIOCK.CONFIG.metaphysics.transformationLevels),
        }),
        senses: new MultiChangeField({
          ...objectMap(TERIOCK.CONFIG.actor.senses, c => senseField(c.label), { filter: c => !c?.hidden }),
        }),
      });
    }

    /** @inheritDoc */
    static migrateData(source, options) {
      for (const [k, v] of Object.entries(source.senses ?? {})) {
        if (v === null) { source.senses[k] = { unit: "unlimited" }; }
      }
      return super.migrateData(source, options);
    }

    /** @inheritDoc */
    getRollData() {
      const rollData = super.getRollData();
      Object.assign(rollData, {
        "detection.hiding": this.detection.hiding ?? this.attributes.snk.passive,
        "detection.perceiving": this.detection.perceiving ?? this.attributes.per.passive,
      });
      for (const [k, v] of Object.entries(this.senses)) { rollData[`sense.${k}`] = v.rollValue; }
      return rollData;
    }

    /** @inheritDoc */
    prepareCleanupData() {
      this.detection.hiding ??= this.attributes.snk.passive;
      this.detection.perceiving ??= this.attributes.per.passive;
      const cache = this.parent._cache;
      const prior = cache.detection ?? {};
      const lowestLevels = { illusionLevel: 0, transformationLevel: 0 };
      for (const e of this.parent.appliedEffects) {
        if (!e.system.isPassive) { continue; }
        for (const [k, v] of Object.entries(lowestLevels)) {
          if (e.system[k] > 0 && (!v || e.system[k] < v)) { lowestLevels[k] = e.system[k]; }
        }
      }
      const perceivedChange = prior.hiding !== this.detection.hiding
        || Object.entries(lowestLevels).some(([k, v]) => cache.lowestLevels?.[k] !== v);
      const perceivingChange = ["illusionLevel", "perceiving", "transformationLevel"].some(k =>
        prior[k] !== this.detection[k]
      );
      for (const token of /** @type {TeriockToken[]} */ (this.actor.getActiveTokens())) {
        if (perceivedChange) { token.renderFlags.set({ refreshVisibility: true }); }
        if (perceivingChange) { token.initializeVisionSource(); }
      }
      super.prepareCleanupData();
      cache.detection = { ...this.detection };
      cache.lowestLevels = lowestLevels;
    }
  }

  return ActorSensesPart;
}

/**
 * Creates a unit field for a specific sense.
 * @param {string} label
 * @returns {UnitField}
 */
function senseField(label) {
  return new UnitField(UnlimitedLengthUnitModel, {
    label: _loc("TERIOCK.SYSTEMS.BaseActor.FIELDS.senses.subLabel", { name: _loc(label) }),
  });
}
