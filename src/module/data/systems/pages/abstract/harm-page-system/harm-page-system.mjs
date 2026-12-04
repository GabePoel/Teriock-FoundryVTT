import { BaseRoll } from "../../../../../dice/rolls/_module.mjs";
import { mergeMetadata, mixClasses } from "../../../../../utils/_module.mjs";
import { UnitField } from "../../../../fields/_module.mjs";
import { ExecutedDurationUnitModel } from "../../../../models/unit-models/_module.mjs";
import {
  AffinableSystemMixin,
  AutomatableSystemMixin,
  ExpirableSystemMixin,
  MetaphysicsSystemMixin,
  WikiSystemMixin,
} from "../../../mixins/_module.mjs";
import BasePageSystem from "../base-page-system/base-page-system.mjs";

/**
 * @extends {BasePageSystem}
 * @mixes AutomatableSystem
 * @mixes MetaphysicsSystem
 * @mixes WikiSystem
 * @mixes AffinableSystem
 * @mixes ExpirableSystem
 */
export default class HarmPageSystem
  extends mixClasses(
    BasePageSystem,
    AutomatableSystemMixin,
    MetaphysicsSystemMixin,
    WikiSystemMixin,
    AffinableSystemMixin,
    ExpirableSystemMixin,
  )
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Harm"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    automationTags: { harm: true, passive: true, triggered: true },
    tags: { triggerable: true },
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), { duration: new UnitField(ExecutedDurationUnitModel) });
  }

  /** @inheritDoc */
  get _color() {
    return TERIOCK.DISPLAY.colors.palette.red;
  }

  /** @inheritDoc */
  get _panelBars() {
    return [this._metaphysicsBar];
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
   * @returns {Teriock.Mechanics.MechanicToggleEntry[]}
   */
  get mechanicToggles() {
    return [...this._mechanicTogglesHit, ...super.mechanicToggles];
  }

  /** @inheritDoc */
  async getEffectData(execution, toggle) {
    const seconds = await BaseRoll.getValue(this.duration.formula, execution.getRollData());
    return foundry.utils.mergeObject(await super.getEffectData(execution, toggle), {
      description: `<p>@Embed[${this.parent.identifier} description inline]</p>`,
      duration: { expiry: null, seconds: seconds >= TERIOCK.CONST.INF / 10 ? undefined : seconds },
      name: _loc("TERIOCK.SYSTEMS.Harm.EMBED.effectName", {
        name: this.parent.name,
        type: _loc(TERIOCK.CONFIG.command[this.parent.type].label),
      }),
      system: { kind: "flaw" },
    });
  }
}
