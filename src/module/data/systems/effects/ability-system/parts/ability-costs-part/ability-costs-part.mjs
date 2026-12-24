import { formatCost, objectMap } from "../../../../../../utils/_module.mjs";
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
              rollableFormulaField({ label: _loc("TERIOCK.COST.Named", { key: _loc(v.label) }) })),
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
      if (foundry.utils.getType(costs?.components) === "Object") {
        const keys = Object.keys(costs.components).filter(k => costs.components[k]?.type);
        if (source.invoked || source.provisions?.includes("invoked")) { keys.push("somatic", "verbal"); }
        costs.components = [...new Set(keys)];
      }
      return super.migrateData(source, options);
    }

    /**
     * Component cost panel chips.
     * @returns {Teriock.Display.DisplayChip[]}
     */
    get _costChipsComponents() {
      return Object.entries(TERIOCK.CONFIG.cost.components.keys).filter(([k]) => this.costs.components.has(k)).map((
        [, v],
      ) => ({
        icon: TERIOCK.DISPLAY.icons.manifest.ability.components,
        label: v,
        tooltip: "TERIOCK.ABILITY.FIELDS.costs.components.label",
      }));
    }

    /**
     * Primary cost panel chips.
     * @returns {Teriock.Display.DisplayChip[]}
     */
    get _costChipsPrimary() {
      return [
        ...Object.entries(TERIOCK.CONFIG.stat).map(([k, v]) => ({
          icon: TERIOCK.CONFIG.command[v.command].icon,
          label: FormulaField.exists(this.costs.primary[k])
            ? formatCost(k, this.costs.primary[k])
            : this.hasSection(`cost${k.capitalize()}`)
            ? _loc("TERIOCK.ABILITY.VariableCost", { cost: v.abbreviation })
            : "",
          tooltip: "TERIOCK.ABILITY.FIELDS.costs.label",
        })).filter(c => c.label),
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
  }

  return AbilityCostsPart;
}
