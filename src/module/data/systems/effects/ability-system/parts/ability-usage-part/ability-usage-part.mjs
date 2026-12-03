import { FormulaField, UnitField } from "../../../../../fields/_module.mjs";
import { rollableFormulaField } from "../../../../../fields/tools/builders.mjs";
import { RangeUnitModel, SlowExecutionTimeUnitModel } from "../../../../../models/unit-models/_module.mjs";

const { fields } = foundry.data;

/**
 * Ability usage part: delivery, timing, interaction, targets, range, expansion.
 *
 * Relevant wiki pages:
 * - [Abilities](https://wiki.teriock.com/index.php/Core:Abilities)
 * - [Deliveries](https://wiki.teriock.com/index.php/Core:Deliveries)
 * - [Expansions](https://wiki.teriock.com/index.php/Core:Expansions)
 * - [Interactions](https://wiki.teriock.com/index.php/Core:Interactions)
 * - [Maneuvers](https://wiki.teriock.com/index.php/Core:Maneuvers)
 * - [Targets](https://wiki.teriock.com/index.php/Core:Targets)
 *
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AbilityUsagePart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.AbilityUsagePartData}
   * @property {TeriockActiveEffect<"ability">} parent
   */
  class AbilityUsagePart extends /** @type {InitializedDataModel<T, Teriock.Models.AbilityUsagePartData>} */ (Base) {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        delivery: new fields.StringField({
          blank: false,
          choices: TERIOCK.CONFIG.ability.delivery,
          initial: "weapon",
          nullable: false,
          required: true,
        }),
        executionTime: new fields.SchemaField({
          base: new fields.StringField({ blank: false, initial: "a1", required: true }),
          slow: new UnitField(SlowExecutionTimeUnitModel),
        }),
        expansion: new fields.SchemaField({
          cap: rollableFormulaField(),
          featSaveAttribute: new fields.StringField({
            blank: false,
            choices: TERIOCK.CONFIG.attribute,
            initial: "mov",
            required: true,
          }),
          range: new UnitField(RangeUnitModel),
          type: new fields.StringField({ initial: null, nullable: true }),
        }),
        featSaveAttribute: new fields.StringField({
          blank: false,
          choices: TERIOCK.CONFIG.attribute,
          initial: "mov",
          required: true,
        }),
        interaction: new fields.StringField({
          blank: false,
          choices: TERIOCK.CONFIG.ability.interaction,
          initial: "attack",
          required: true,
        }),
        maneuver: new fields.StringField({
          blank: false,
          choices: TERIOCK.CONFIG.ability.maneuver,
          initial: "active",
          nullable: false,
          required: true,
        }),
        range: new UnitField(RangeUnitModel),
        targets: new fields.SetField(new fields.StringField({ choices: TERIOCK.CONFIG.ability.targets }), {
          initial: () => ["creature"],
        }),
      });
    }

    /** @inheritDoc */
    static migrateData(source, options) {
      if (source.delivery === "item") { source.delivery = "armament"; }
      if (Array.isArray(source.targets)) { source.targets = source.targets.map(t => (t === "item" ? "armament" : t)); }
      return super.migrateData(source, options);
    }

    /**
     * Execution wrappers.
     * @returns {string[]}
     */
    get _executionWrappers() {
      let time;
      if (this.maneuver !== "slow") {
        time = TERIOCK.CONFIG.ability.maneuver[this.maneuver].executionTimes[this.executionTime.base]?.label;
      } else { time = this.executionTime.slow.tag; }
      return [
        time || "",
        this.piercing.label,
        TERIOCK.CONFIG.ability.delivery[this.delivery]?.label || "",
        this.interaction === "feat" ? TERIOCK.CONFIG.attribute[this.featSaveAttribute]?.label : "",
        TERIOCK.CONFIG.ability.interaction[this.interaction]?.label || "",
      ];
    }

    /**
     * Expansion wrappers.
     * @returns {string[]}
     */
    get _expansionWrappers() {
      return this.expansion.type
        ? [
          ["detonate", "ripple"].includes(this.expansion.type)
            ? TERIOCK.CONFIG.attribute[this.expansion.featSaveAttribute]?.label
            : "",
          TERIOCK.CONFIG.ability.expansion[this.expansion.type]?.label || "",
          this.expansion.range.tag,
          FormulaField.exists(this.expansion.cap)
            ? _loc("TERIOCK.SYSTEMS.Ability.PANELS.expansionCap", { value: this.expansion.cap })
            : "",
        ]
        : [];
    }

    /**
     * Targeting wrappers.
     * @returns {string[]}
     */
    get _targetingWrappers() {
      return [
        this.isRanged ? this.range.tag : "",
        ...Array.from(this.targets, target => TERIOCK.CONFIG.ability.targets[target]?.label),
        this.duration.tag || "",
      ];
    }

    /**
     * Whether this has an area of effect.
     * @returns {boolean}
     */
    get isAoe() {
      return Boolean(TERIOCK.CONFIG.ability.delivery[this.delivery]?.aoe)
        || Boolean(TERIOCK.CONFIG.ability.expansion[this.expansion.type]?.aoe);
    }

    /**
     * If this ability is a ball.
     * @returns {boolean}
     */
    get isBall() {
      return this.delivery === "missile" && this.piercing.raw === 2;
    }

    /**
     * Whether this requires contact with a target.
     * @returns {boolean}
     */
    get isContact() {
      return Boolean(TERIOCK.CONFIG.ability.delivery[this.delivery]?.contact);
    }

    /**
     * If this ability is ranged.
     * @returns {boolean}
     */
    get isRanged() {
      return Boolean(TERIOCK.CONFIG.ability.delivery[this.delivery]?.ranged);
    }

    /**
     * If this ability is a ray.
     * @returns {boolean}
     */
    get isRay() {
      return this.delivery === "missile" && this.piercing.raw === 1;
    }

    /**
     * If this ability is a strike.
     * @returns {boolean}
     */
    get isStrike() {
      return this.delivery === "weapon" && this.interaction === "attack";
    }

    /**
     * If this ability is a touch.
     * @returns {boolean}
     */
    get isTouch() {
      return this.delivery === "hand" && this.piercing.raw === 2;
    }

    /**
     * If this ability needs an armament.
     * @returns {boolean}
     */
    get needsArmament() {
      return Boolean(TERIOCK.CONFIG.ability.delivery[this.delivery]?.needsArmament);
    }

    /** @inheritDoc */
    getLocalRollData() {
      const data = super.getLocalRollData();
      Object.assign(data, {
        [`interaction.${this.interaction}`]: 1,
        [`maneuver.${this.maneuver}`]: 1,
        [`time.${TERIOCK.CONFIG.ability.maneuver[this.maneuver].executionTimes[this.executionTime.base]?.slug}`]: 1,
        range: this.range.rollValue,
      });
      // Add deliveries
      if (this.delivery) { data[`delivery.${this.delivery}`] = 1; }
      data["delivery.ball"] = Number(this.isBall);
      data["delivery.contact"] = Number(this.isContact);
      data["delivery.item"] = Number(this.needsArmament);
      data["delivery.ranged"] = Number(this.isRanged);
      data["delivery.ray"] = Number(this.isRay);
      data["delivery.strike"] = Number(this.isStrike);
      data["delivery.touch"] = Number(this.isTouch);
      if (this.interaction === "feat") { data[`feat.${this.featSaveAttribute}`] = 1; }
      if (this.expansion.type) {
        Object.assign(data, {
          [`expansion.${this.expansion.type}`]: 1,
          [`expansion.feat.${this.expansion.featSaveAttribute}`]: 1,
          ["expansion.range"]: this.expansion.range.rollValue,
        });
      }
      // Add targets
      for (const target of this.targets) { data[`target.${target}`] = 1; }
      return data;
    }

    /** @inheritDoc */
    prepareBaseData() {
      super.prepareBaseData();
      if (this.maneuver === "passive") { this.executionTime.base = "passive"; }
    }

    /** @inheritDoc */
    prepareCleanupData() {
      if (!TERIOCK.CONFIG.ability.delivery[this.delivery].allowPiercing) { this.piercing.raw = 0; }
      super.prepareCleanupData();
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();
      if (this.maneuver === "slow") {
        if (this.executionTime.slow.unit === "shortRest") { this.executionTime.base = "shortRest"; }
        else if (this.executionTime.slow.unit === "longRest") { this.executionTime.base = "longRest"; }
        else { this.executionTime.base = "custom"; }
      }
    }
  }

  return AbilityUsagePart;
}
