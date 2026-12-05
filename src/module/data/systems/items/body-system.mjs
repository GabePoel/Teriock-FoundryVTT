import { mergeMetadata, mixClasses } from "../../../utils/_module.mjs";
import { Panel } from "../../pseudo-documents/_module.mjs";
import { AppearanceSystemMixin, ArmamentSystemMixin, WikiSystemMixin } from "../mixins/_module.mjs";
import { BaseItemSystem } from "./abstract/_module.mjs";

/**
 * Body part-specific item data model.
 *
 * Relevant wiki pages:
 * - [Body Parts](https://wiki.teriock.com/index.php/Category:Body_parts)
 *
 * @extends {BaseItemSystem}
 * @mixes AppearanceSystem
 * @mixes WikiSystem
 * @mixes ArmamentSystem
 */
export default class BodySystem
  extends mixClasses(BaseItemSystem, AppearanceSystemMixin, WikiSystemMixin, ArmamentSystemMixin)
{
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

  /** @inheritDoc */
  async getPanelParts() {
    return {
      ...(await super.getPanelParts()),
      bars: this._withKindBar([this._attackBar, this._defenseBar, {
        icon: TERIOCK.DISPLAY.icons.manifest.equipment.classifications,
        label: _loc("TERIOCK.SYSTEMS.Equipment.FIELDS.classifications.label"),
        wrappers: [
          this.range.description,
          ...Panel.simplifyTags(this._classificationTags),
          ...Panel.simplifyTags(this._armamentTags),
        ],
      }, this._metaphysicsBar]),
    };
  }

  /** @inheritDoc */
  prepareSpecialData() {
    this.classifications.add("body-parts");
    if (this.av.value) { this.classifications.add("armor"); }
    super.prepareSpecialData();
  }
}
