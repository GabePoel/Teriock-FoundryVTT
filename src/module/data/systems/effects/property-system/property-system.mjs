import { getName, mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { FormulaField, SlugField } from "../../../fields/_module.mjs";
import { rollableFormulaField } from "../../../fields/tools/builders.mjs";
import {
  AdjustableSystemMixin,
  AdvanceableSystemMixin,
  AffinableSystemMixin,
  ConsumableSystemMixin,
  GrantedSystemMixin,
  MetaphysicsSystemMixin,
  RevealableSystemMixin,
} from "../../mixins/_module.mjs";
import { CleanedEffectSystem } from "../abstract/_module.mjs";

/**
 * Property-specific effect data model.
 *
 * Relevant wiki pages:
 * - [Properties](https://wiki.teriock.com/index.php/Category:Properties)
 *
 * @extends {CleanedEffectSystem}
 * @mixes AdjustableSystem
 * @mixes AdvanceableSystem
 * @mixes AffinableSystem
 * @mixes ConsumableSystem
 * @mixes GrantedSystem
 * @mixes MetaphysicsSystem
 * @mixes RevealableSystem
 */
export default class PropertySystem
  extends mixClasses(
    CleanedEffectSystem,
    AdjustableSystemMixin,
    AdvanceableSystemMixin,
    AffinableSystemMixin,
    ConsumableSystemMixin,
    GrantedSystemMixin,
    MetaphysicsSystemMixin,
    RevealableSystemMixin,
  )
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.PROPERTY"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    automationTags: { passive: true, triggered: true },
    childTypes: ["property"],
    icon: TERIOCK.DISPLAY.icons.manifest.document.property,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.property,
    importable: true,
    labelPlural: "TYPES.ActiveEffect.properties",
    sortPaths: ["system.kindIndex", "name", "_stats.createdTime"],
    tags: { executable: true },
    type: "property",
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      damageType: new SlugField({ info: "core:damage", types: ["damage"] }),
      extraDamage: rollableFormulaField({ info: "core:damage" }),
    });
  }

  /** @inheritDoc */
  get _displayInputs() {
    return [
      ...super._displayInputs,
      ...["system.damageType", "system.extraDamage"].map(path => ({ fieldset: "damage", group: "combat", path })),
    ];
  }

  /** @inheritDoc */
  get chips() {
    return [
      this._kindChip,
      this.damageType
      && {
        icon: TERIOCK.DISPLAY.icons.manifest.command.damage,
        label: getName(`damage:${this.damageType}`),
        tooltip: "TERIOCK.PROPERTY.Damage",
      },
      FormulaField.exists(this.extraDamage)
      && {
        icon: TERIOCK.DISPLAY.icons.manifest.command.damage,
        label: _loc("TERIOCK.PROPERTY.ExtraDamage", { value: this.extraDamage }),
        tooltip: "TERIOCK.PROPERTY.Damage",
      },
      ...this._consumableChips,
      ...this._metaphysicsChips,
    ].filter(Boolean);
  }

  /**
   * @inheritDoc
   * @returns {Teriock.Widgets.WidgetToggleEntry[]}
   */
  get widgetToggles() {
    return [...this._widgetTogglesHit, ...super.widgetToggles];
  }

  /** @inheritDoc */
  getLocalRollData() {
    const data = Object.assign(super.getLocalRollData(), { "dmg.extra": this.extraDamage || 0 });
    if (this.damageType) { data[`dmg.type.${this.damageType}`] = 1; }
    return data;
  }
}
