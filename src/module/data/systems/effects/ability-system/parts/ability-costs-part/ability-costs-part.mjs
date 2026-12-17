import { objectMap } from "../../../../../../utils/_module.mjs";
import { ExtendedSetField, FormulaField } from "../../../../../fields/_module.mjs";
import { rollableFormulaField } from "../../../../../fields/tools/builders.mjs";

const { fields } = foundry.data;

/**
 * Ability costs part.
 *
 * Relevant wiki pages:
 * - [Costs](https://wiki.teriock.com/index.php/Core:Costs)
 *
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AbilityCostsPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.AbilityCostsPartData}
   * @property {TeriockActiveEffect<"ability">} parent
   */
  class AbilityCostsPart extends /** @type {InitializedDataModel<T, Teriock.Models.AbilityCostsPartData>} */ (Base) {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        costs: new fields.SchemaField({
          components: new ExtendedSetField(new fields.StringField({ choices: TERIOCK.CONFIG.cost.components.keys }), {
            columns: 3,
            info: "core:components",
            inputType: "checkboxes",
          }),
          primary: new fields.SchemaField(
            objectMap(TERIOCK.CONFIG.stat, v =>
              rollableFormulaField({ label: _loc("TERIOCK.COSTS.Long.primary", { key: _loc(v.label) }) })),
          ),
          tweaks: new fields.SchemaField(
            objectMap(TERIOCK.CONFIG.cost.tweaks, v =>
              new fields.NumberField({ initial: 0, integer: true, label: v.label, min: 0, nullable: false })),
          ),
        }),
      });
    }

    /** @inheritDoc */
    static migrateData(source, options) {
      const costs = source.costs;
      for (const [k, v] of Object.entries(costs?.primary ?? {})) {
        if (v && typeof v === "object") { costs.primary[k] = v.formula ?? ""; }
      }
      if (costs?.components && !Array.isArray(costs.components)) {
        costs.components = Object.entries(costs.components).filter(([, v]) => v?.type).map(([k]) => k);
      }
      return super.migrateData(source, options);
    }

    /**
     * Component cost tags.
     * @returns {Teriock.Display.DisplayTag[]}
     */
    get _costTagsComponents() {
      return [
        ...(this.provisions.has("invoked") ? ["TERIOCK.COSTS.Components.invoked"] : []),
        ...Object.entries(TERIOCK.CONFIG.cost.components.keys).filter(([k]) => this.costs.components.has(k)).map((
          [, v],
        ) => ({ label: v, tooltip: _loc("TERIOCK.COMMON.Components") })),
      ];
    }

    /**
     * Primary cost tags.
     * @returns {Teriock.Display.DisplayTag[]}
     */
    get _costTagsPrimary() {
      return [
        ...Object.entries(TERIOCK.CONFIG.stat).map(([k, v]) =>
          FormulaField.exists(this.costs.primary[k])
            ? _loc("TERIOCK.SYSTEMS.Ability.PANELS.constant", { cost: v.abbreviation, value: this.costs.primary[k] })
            : this.hasSection(`cost${k.capitalize()}`)
            ? _loc("TERIOCK.SYSTEMS.Ability.PANELS.variable", { cost: v.abbreviation })
            : ""
        ).filter(Boolean).map(w => ({ label: w, tooltip: _loc("TERIOCK.COMMON.Costs") })),
      ];
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [...super._displayInputs, ...this._displayInputsCosts];
    }

    /**
     * Cost display inputs.
     * @returns {Teriock.Display.DisplayField[]}
     */
    get _displayInputsCosts() {
      return [
        ...Object.entries(TERIOCK.CONFIG.stat).map(([k, v]) => ({
          fieldset: "primary",
          info: v.costIdentifier,
          path: `system.costs.primary.${k}`,
        })),
        { path: "system.costs.components" },
        ...Object.keys(TERIOCK.CONFIG.cost.tweaks).map(k => ({
          fieldset: "tweaks",
          info: `keyword:${k}`,
          path: `system.costs.tweaks.${k}`,
        })),
      ].map(f => ({ group: "costs", ...f }));
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), {
        ...Object.fromEntries(Object.entries(this.costs.tweaks).map(([k, v]) => [`tweak.${k}`, v])),
        ...Object.fromEntries(
          Object.keys(TERIOCK.CONFIG.cost.components.keys).map(
            k => [`component.${k}`, Number(this.costs.components.has(k))]
          ),
        ),
        ...Object.fromEntries(
          Object.entries(this.costs.primary).map((
            [k, v],
          ) => [`cost.${k}`, FormulaField.exists(v) ? v : Number(this.hasSection(`cost${k.capitalize()}`))]),
        ),
      });
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();

      // Enforce invoked costs
      if (this.provisions.has("invoked")) {
        this.costs.components.add("somatic").add("verbal");
      }
    }
  }

  return AbilityCostsPart;
}
