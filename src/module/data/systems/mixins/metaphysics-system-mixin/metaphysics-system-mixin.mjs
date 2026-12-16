import { getName } from "../../../../utils/_module.mjs";
import { levelField, metaphysicsSchema } from "../../../fields/tools/builders.mjs";
import { Panel } from "../../../pseudo-documents/_module.mjs";

/**
 * Data mixin to support metaphysics tags.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function MetaphysicsSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.MetaphysicsSystemData}
   */
  class MetaphysicsSystem extends /** @type {InitializedDataModel<T, Teriock.Models.MetaphysicsSystemData>} */ (Base) {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Metaphysics"];

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        ...metaphysicsSchema(),
        illusionLevel: levelField(TERIOCK.CONFIG.metaphysics.illusionLevels),
        insanityLevel: levelField(TERIOCK.CONFIG.metaphysics.insanityLevels),
        transformationLevel: levelField(TERIOCK.CONFIG.metaphysics.transformationLevels),
        visionLevel: levelField(TERIOCK.CONFIG.metaphysics.visionLevels),
      });
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [...super._displayInputs, ...this._displayInputsMetaphysics];
    }

    /**
     * Metaphysics display inputs.
     * @returns {Teriock.Display.DisplayField[]}
     */
    get _displayInputsMetaphysics() {
      return this._formPathsMetaphysics.map(p => ({ group: "metaphysics", path: `system.${p}` }));
    }

    /** @inheritDoc */
    get _displayTags() {
      return [...super._displayTags, ...this._metaphysicsTags];
    }

    /** @inheritDoc */
    get _formPaths() {
      return [...super._formPaths, { legend: "TERIOCK.COMMON.Metaphysics", paths: this._formPathsMetaphysics }];
    }

    /**
     * Metaphysics form paths.
     * @returns {string[]}
     */
    get _formPathsMetaphysics() {
      return [
        "powerSources",
        "domains",
        "elements",
        "effectTypes",
        ...TERIOCK.CONFIG.metaphysics.levelEffectTypes.filter(t => this.effectTypes.has(t)).map(t => `${t}Level`),
      ];
    }

    /**
     * Metaphysics panel bar.
     * @returns {Teriock.Panels.PanelBar}
     */
    get _metaphysicsBar() {
      return {
        icon: TERIOCK.DISPLAY.icons.manifest.ability.effectType,
        label: _loc("TERIOCK.SYSTEMS.Ability.PANELS.metaphysics"),
        wrappers: Panel.simplifyTags(this._metaphysicsTags),
      };
    }

    /**
     * Metaphysics tags.
     * @returns {Teriock.Display.DisplayTag[]}
     */
    get _metaphysicsTags() {
      return [
        ...Array.from(this.powerSources).map(t => {
          return {
            label: TERIOCK.CONFIG.metaphysics.powerSources[t]?.label ?? getName(`source:${t}`),
            tooltip: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.powerSources.label",
          };
        }),
        ...Array.from(this.domains).map(t => {
          return {
            label: TERIOCK.CONFIG.metaphysics.domains[t]?.label ?? getName(`domain:${t}`),
            tooltip: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.domains.label",
          };
        }),
        ...Array.from(this.elements).map(t => {
          return {
            label: TERIOCK.CONFIG.metaphysics.elements[t]?.label ?? getName(`element:${t}`),
            tooltip: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.elements.label",
          };
        }),
        ...Array.from(this.effectTypes.difference(this.powerSources)).map(t => {
          return {
            label: TERIOCK.CONFIG.metaphysics.effectTypes[t]?.label ?? getName(`effect:${t}`),
            tooltip: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.effectTypes.label",
          };
        }),
        ...(this.illusionLevel
          ? [{
            label: TERIOCK.CONFIG.metaphysics.illusionLevels[this.illusionLevel].label,
            tooltip: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.illusionLevel.label",
          }]
          : []),
        ...(this.insanityLevel
          ? [{
            label: TERIOCK.CONFIG.metaphysics.insanityLevels[this.insanityLevel].label,
            tooltip: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.insanityLevel.label",
          }]
          : []),
        ...(this.transformationLevel
          ? [{
            label: TERIOCK.CONFIG.metaphysics.transformationLevels[this.transformationLevel].label,
            tooltip: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.transformationLevel.label",
          }]
          : []),
        ...(this.visionLevel
          ? [{
            label: TERIOCK.CONFIG.metaphysics.visionLevels[this.visionLevel].label,
            tooltip: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.visionLevel.label",
          }]
          : []),
      ];
    }

    /** @inheritDoc */
    async getEffectData(execution, toggle) {
      return foundry.utils.mergeObject(await super.getEffectData(execution, toggle), {
        system: {
          domains: this.domains.toObject(),
          effectTypes: this.effectTypes.toObject(),
          elements: this.elements.toObject(),
          illusionLevel: this.illusionLevel,
          insanityLevel: this.insanityLevel,
          powerSources: this.powerSources.toObject(),
          transformationLevel: this.transformationLevel,
          visionLevel: this.visionLevel,
        },
      });
    }

    /** @inheritDoc */
    getLocalRollData() {
      const data = super.getLocalRollData();
      // Add power sources
      for (const powerSource of this.powerSources) { data[`source.${powerSource}`] = 1; }
      for (const domain of this.domains) { data[`domain.${domain}`] = 1; }
      // Add elements
      for (const element of this.elements) { data[`element.${element}`] = 1; }
      // Add effect types
      for (const effectType of this.effectTypes) { data[`effect.${effectType}`] = 1; }
      data.illusion = this.illusionLevel;
      data.insanity = this.insanityLevel;
      data.transformation = this.transformationLevel;
      data.vision = this.visionLevel;
      return data;
    }

    /** @inheritDoc */
    prepareCleanupData() {
      for (const t of TERIOCK.CONFIG.metaphysics.levelEffectTypes) {
        if (!this.effectTypes.has(t)) { this[`${t}Level`] = 0; }
      }
      super.prepareCleanupData();
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();

      // Give anything that has a power source the corresponding effect type. Maybe this is a bad decision but like
      // that's the content on the wiki is set up to work.
      for (const ps of this.powerSources) {
        if (ps in TERIOCK.CONFIG.metaphysics.effectTypes && !this.effectTypes.has(ps)) {
          this.effectTypes.add(ps);
        }
      }
    }
  }

  return MetaphysicsSystem;
}
