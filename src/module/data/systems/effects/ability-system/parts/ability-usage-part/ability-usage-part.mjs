import { choicesWithNone } from "../../../../../../helpers/localization.mjs";
import { FormulaField, SlugField, UnitField } from "../../../../../fields/_module.mjs";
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
        delivery: new SlugField({
          blank: false,
          choices: TERIOCK.CONFIG.ability.delivery,
          info: "core:deliveries",
          initial: "weapon",
          nullable: false,
          required: true,
          types: ["delivery"],
        }),
        executionTime: new fields.SchemaField({
          base: new fields.StringField({ blank: false, initial: "a1", required: true }),
          slow: new UnitField(SlowExecutionTimeUnitModel),
        }, { info: "core:maneuvers" }),
        expansion: new fields.SchemaField({
          cap: rollableFormulaField(),
          featSaveAttribute: new fields.StringField({
            blank: false,
            choices: TERIOCK.CONFIG.attribute,
            info: "interaction:feat",
            initial: "mov",
            required: true,
          }),
          range: new UnitField(RangeUnitModel),
          type: new SlugField({ initial: null, nullable: true, types: ["expansion"] }),
        }, { info: "core:expansions" }),
        featSaveAttribute: new fields.StringField({
          blank: false,
          choices: TERIOCK.CONFIG.attribute,
          info: "interaction:feat",
          initial: "mov",
          required: true,
        }),
        interaction: new SlugField({
          blank: false,
          choices: TERIOCK.CONFIG.ability.interaction,
          info: "core:interactions",
          initial: "attack",
          required: true,
          types: ["interaction"],
        }),
        maneuver: new SlugField({
          blank: false,
          choices: TERIOCK.CONFIG.ability.maneuver,
          info: "core:maneuvers",
          initial: "active",
          nullable: false,
          required: true,
          types: ["maneuver"],
        }),
        range: new UnitField(RangeUnitModel, { info: "core:ability-range" }),
        targets: new fields.SetField(new fields.StringField({ choices: TERIOCK.CONFIG.ability.targets }), {
          info: "core:targets",
          initial: () => ["creature"],
        }),
      });
    }

    /** @inheritDoc */
    get _displayInputs() {
      const source = this._source;
      const executionTime = ["system.maneuver"];
      if (source.maneuver === "slow") { executionTime.push("system.executionTime.slow"); }
      else if (source.maneuver !== "passive") {
        executionTime.push({
          choices: TERIOCK.CONFIG.ability.maneuver[source.maneuver].executionTimes,
          path: "system.executionTime.base",
        });
      }
      const interaction = ["system.interaction"];
      if (source.interaction === "feat") { interaction.push("system.featSaveAttribute"); }
      const delivery = ["system.delivery"];
      delivery.push("system.range");
      const expansion = [{ choices: choicesWithNone(TERIOCK.CONFIG.ability.expansion), path: "system.expansion.type" }];
      const expansionEntry = TERIOCK.CONFIG.ability.expansion[source.expansion.type];
      if (expansionEntry?.needsSaveAttribute) { expansion.push("system.expansion.featSaveAttribute"); }
      if (expansionEntry) { expansion.push("system.expansion.range", "system.expansion.cap"); }
      const fieldsets = [
        ["executionTime", executionTime],
        ["interaction", interaction],
        ["delivery", delivery],
        ["targeting", ["system.targets"]],
        ["expansion", expansion],
        ["granter", ["system.consumeSource", "system.grantOnly", "system.grantUse"]],
      ];
      return [
        ...super._displayInputs,
        ...fieldsets.flatMap(([fieldset, inputs]) =>
          inputs.map(f => ({ fieldset, group: "execution", ...(typeof f === "string" ? { path: f } : f) }))
        ),
      ];
    }

    /**
     * Expansion chips.
     * @returns {Teriock.Display.DisplayChip[]}
     */
    get _expansionChips() {
      const expansion = TERIOCK.CONFIG.ability.expansion[this.expansion.type];
      if (!expansion) { return []; }
      const icons = TERIOCK.DISPLAY.icons.manifest;
      const saveAttribute = TERIOCK.CONFIG.attribute[this.expansion.featSaveAttribute];
      const tooltip = "TERIOCK.ABILITY.FIELDS.expansion.label";
      return [
        {
          icon: icons.expansionDelivery[this.expansion.type] ?? icons.ability.expansion,
          label: expansion.label,
          tooltip,
        },
        expansion.needsSaveAttribute
        && {
          icon: saveAttribute?.icon,
          label: saveAttribute?.abbreviation,
          tooltip: "TERIOCK.ABILITY.FIELDS.expansion.featSaveAttribute.label",
        },
        { icon: icons.ability.expansionRange, label: this.expansion.range.tag, tooltip },
        FormulaField.exists(this.expansion.cap)
        && {
          icon: icons.ability.expansionCap,
          label: _loc("TERIOCK.ABILITY.ExpansionCap", { value: this.expansion.cap }),
          tooltip,
        },
      ].filter(Boolean);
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
      return this.delivery === "missile" && this.piercing.raw === TERIOCK.CONST.PIERCING_LEVELS.UB;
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
      return this.delivery === "missile" && this.piercing.raw === TERIOCK.CONST.PIERCING_LEVELS.AV0;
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
      return this.delivery === "hand" && this.piercing.raw === TERIOCK.CONST.PIERCING_LEVELS.UB;
    }

    /**
     * If this ability needs an armament.
     * @returns {boolean}
     */
    get needsArmament() {
      return Boolean(TERIOCK.CONFIG.ability.delivery[this.delivery]?.needsArmament);
    }

    /** @inheritDoc */
    async _preUpdate(changes, options, user) {
      const yes = await super._preUpdate(changes, options, user);
      if (yes === false) { return false; }

      if (foundry.utils.getProperty(changes, "system.expansion.type") === "") {
        foundry.utils.setProperty(changes, "system.expansion.type", null);
      }
      const maneuver = foundry.utils.getProperty(changes, "system.maneuver");
      const executionTimes = TERIOCK.CONFIG.ability.maneuver[maneuver]?.executionTimes;
      const base = foundry.utils.getProperty(changes, "system.executionTime.base") ?? this._source.executionTime.base;
      if (maneuver !== "slow" && executionTimes && !executionTimes[base]) {
        foundry.utils.setProperty(
          changes,
          "system.executionTime.base",
          { active: "a1", passive: "passive", reactive: "r1" }[maneuver],
        );
      }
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
      if (!TERIOCK.CONFIG.ability.delivery[this.delivery].allowPiercing) {
        this.piercing.raw = TERIOCK.CONST.PIERCING_LEVELS.NONE;
      }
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
