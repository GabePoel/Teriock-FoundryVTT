import { mergeMetadata, mixClasses } from "../../../utils/_module.mjs";
import { ArmamentSystemMixin } from "../mixins/_module.mjs";
import { BaseItemSystem } from "./abstract/_module.mjs";

/**
 * Body part-specific item data model.
 *
 * Relevant wiki pages:
 * - [Body Parts](https://wiki.teriock.com/index.php/Category:Body_parts)
 *
 * @extends {BaseItemSystem}
 * @mixes ArmamentSystem
 */
export default class BodySystem extends mixClasses(BaseItemSystem, ArmamentSystemMixin) {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.body,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.body,
    importable: true,
    initialKind: "intrinsic",
    kinds: _replace({ intrinsic: TERIOCK.CONFIG.effect.kind.intrinsic, ...TERIOCK.CONFIG.equipment.kind }),
    tags: { executable: true },
    type: "body",
  });

  /** @inheritDoc */
  get embedParts() {
    return Object.assign(super.embedParts, { subtitle: _loc("TYPES.Item.body") });
  }

  /**
   * Body parts always count as attuned.
   * @returns {boolean}
   */
  get isAttuned() {
    return true;
  }

  /** @inheritDoc */
  getLocalRollData() {
    return Object.assign(super.getLocalRollData(), { attuned: Number(this.isAttuned) });
  }

  /** @inheritDoc */
  async getPanelParts() {
    return {
      ...(await super.getPanelParts()),
      chips: this._withKindChip([
        ...this._offenseChips,
        ...this._defenseChips,
        ...this._rangeChips,
        ...this._classificationChips,
        ...this._metaphysicsChips,
      ]),
    };
  }

  /** @inheritDoc */
  prepareSpecialData() {
    this.classifications.add("body-parts");
    if (this.av.value) { this.classifications.add("armor"); }
    super.prepareSpecialData();
  }
}
