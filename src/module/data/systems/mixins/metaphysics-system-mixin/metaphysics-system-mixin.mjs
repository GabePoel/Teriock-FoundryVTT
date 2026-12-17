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
        illusionLevel: levelField(TERIOCK.CONFIG.metaphysics.illusionLevels, { info: "keyword:illusionary" }),
        insanityLevel: levelField(TERIOCK.CONFIG.metaphysics.insanityLevels, { info: "keyword:insanity" }),
        transformationLevel: levelField(TERIOCK.CONFIG.metaphysics.transformationLevels, {
          info: "keyword:transformed",
        }),
        visionLevel: levelField(TERIOCK.CONFIG.metaphysics.visionLevels, { info: "keyword:visions" }),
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
      return [
        ...["powerSources", "domains", "elements", "effectTypes"].map(p => ({
          fieldset: "metaphysics",
          group: "tags",
          path: `system.${p}`,
        })),
        ...TERIOCK.CONFIG.metaphysics.levelEffectTypes.filter(t => this.effectTypes.has(t)).map(t => ({
          fieldset: "levels",
          group: "tags",
          path: `system.${t}Level`,
        })),
      ];
    }

    /**
     * Metaphysics panel bars, one per kind of tag.
     * @returns {Teriock.Panels.PanelBar[]}
     */
    get _metaphysicsBars() {
      const icons = TERIOCK.DISPLAY.icons.manifest;
      const bars = [["powerSources", icons.document.source], ["domains", icons.document.domain], [
        "elements",
        icons.document.element,
      ], ["effectTypes", icons.ability.effectType]];
      const tags = Object.groupBy(this._metaphysicsTags, t => {
        const key = t.tooltip?.split(".").at(-2);
        return bars.some(([k]) => k === key) ? key : "effectTypes";
      });
      return bars.map(([k, icon]) => ({
        icon,
        label: _loc(`TERIOCK.SYSTEMS.Metaphysics.FIELDS.${k}.label`),
        wrappers: Panel.simplifyTags(tags[k] ?? []),
      }));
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
        ...Array.from(this.effectTypes).map(t => {
          const level = this[`${t}Level`];
          return {
            label: level
              ? TERIOCK.CONFIG.metaphysics[`${t}Levels`][level].label
              : (TERIOCK.CONFIG.metaphysics.effectTypes[t]?.label ?? getName(`effect:${t}`)),
            tooltip: "TERIOCK.SYSTEMS.Metaphysics.FIELDS.effectTypes.label",
          };
        }),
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
