import { BaseRoll } from "../../../../dice/rolls/_module.mjs";
import { mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { UnitField } from "../../../fields/_module.mjs";
import { ExecutedDurationUnitModel } from "../../../models/unit-models/_module.mjs";
import {
  AffinableSystemMixin,
  AutomatableSystemMixin,
  ExpirableSystemMixin,
  GmNotesSystemMixin,
  MetaphysicsSystemMixin,
} from "../../mixins/_module.mjs";
import { BasePageSystem } from "../abstract/_module.mjs";

/**
 * @extends {BasePageSystem}
 * @mixes AutomatableSystem
 * @mixes MetaphysicsSystem
 * @mixes AffinableSystem
 * @mixes ExpirableSystem
 * @mixes GmNotesSystem
 */
export default class HarmSystem
  extends mixClasses(
    BasePageSystem,
    AutomatableSystemMixin,
    MetaphysicsSystemMixin,
    AffinableSystemMixin,
    ExpirableSystemMixin,
    GmNotesSystemMixin,
  )
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Harm"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    automationTags: { harm: true, passive: true, triggered: true },
    icon: TERIOCK.DISPLAY.icons.manifest.effect.damage,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.damage,
    tags: { triggerable: true },
    type: "harm",
  });

  /** @inheritDoc */
  static get defaultSubtype() {
    return "damage";
  }

  /** @inheritDoc */
  static get subtypes() {
    return TERIOCK.CONFIG.harm.subtypes;
  }

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      duration: new UnitField(ExecutedDurationUnitModel, { info: "core:duration" }),
    });
  }

  /** @inheritDoc */
  get _color() {
    return TERIOCK.DISPLAY.colors.palette.red;
  }

  /** @inheritDoc */
  get _displayInputs() {
    return [...super._displayInputs, { fieldset: "time", group: "execution", path: "system.duration" }];
  }

  /** @inheritDoc */
  get _panelBars() {
    return [{
      icon: TERIOCK.DISPLAY.icons.manifest.ability.duration,
      info: "core:duration",
      label: _loc("TERIOCK.SYSTEMS.Harm.FIELDS.duration.label"),
      wrappers: [this.duration.tag],
    }, ...this._metaphysicsBars];
  }

  /** @inheritDoc */
  get makesChatData() {
    return true;
  }

  /** @inheritDoc */
  get makesEffectData() {
    return this.duration.unitType !== "zero";
  }

  /**
   * @inheritDoc
   * @returns {Teriock.Widgets.WidgetToggleEntry[]}
   */
  get widgetToggles() {
    return [...this._widgetTogglesHit, ...super.widgetToggles];
  }

  /** @inheritDoc */
  async _preCreate(data, options, user) {
    const yes = await super._preCreate(data, options, user);
    if (yes === false) { return false; }

    const effectType = this.constructor.subtypes[this.subtype]?.effectType;
    this.parent.updateSource(foundry.utils.mergeObject({ system: { effectTypes: [effectType] } }, data));
  }

  /** @inheritDoc */
  async getEffectData(execution, toggle) {
    const seconds = await BaseRoll.getValue(this.duration.formula, execution.getRollData());
    return foundry.utils.mergeObject(await super.getEffectData(execution, toggle), {
      description: `<p>@Embed[${this.parent.identifier} description inline]</p>`,
      duration: { expiry: null, seconds: seconds >= TERIOCK.CONST.INF / 10 ? undefined : seconds },
      name: _loc("TERIOCK.SYSTEMS.Harm.EMBED.effectName", {
        name: this.parent.name,
        type: _loc(TERIOCK.CONFIG.command[this.subtype].label),
      }),
      system: { kind: "flaw" },
    });
  }
}
