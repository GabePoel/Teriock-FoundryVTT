import { mergeMetadata, mixClasses } from "../../../utils/_module.mjs";
import {
  AdvanceableSystemMixin,
  ConsumableSystemMixin,
  MetaphysicsSystemMixin,
  RevealableSystemMixin,
} from "../mixins/_module.mjs";
import { CleanedEffectSystem } from "./abstract/_module.mjs";

/**
 * Resource-specific effect data model.
 * @extends {CleanedEffectSystem}
 * @mixes AdvanceableSystem
 * @mixes ConsumableSystem
 * @mixes MetaphysicsSystem
 * @mixes RevealableSystem
 */
export default class ResourceSystem
  extends mixClasses(
    CleanedEffectSystem,
    AdvanceableSystemMixin,
    ConsumableSystemMixin,
    MetaphysicsSystemMixin,
    RevealableSystemMixin,
  )
{
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    automationTags: { triggered: true },
    icon: TERIOCK.DISPLAY.icons.manifest.document.resource,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.resource,
    initialConsumable: true,
    labelPlural: "TYPES.ActiveEffect.resources",
    tags: { executable: true },
    type: "resource",
  });

  /** @inheritDoc */
  get chips() {
    return [this._kindChip, ...this._metaphysicsChips, ...this._consumableChips];
  }

  /** @inheritDoc */
  get isPassive() {
    return false;
  }
}
