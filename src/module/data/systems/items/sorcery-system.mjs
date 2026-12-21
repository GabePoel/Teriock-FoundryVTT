import { mergeMetadata, mixClasses } from "../../../utils/_module.mjs";
import {
  ArmorSuppressionSystemMixin,
  CompetenceDisplaySystemMixin,
  MetaphysicsSystemMixin,
} from "../mixins/_module.mjs";
import { BaseItemSystem } from "./abstract/_module.mjs";

/**
 * Sorcery-specific item data model.
 * @extends {BaseItemSystem}
 * @mixes ArmorSuppressionSystem
 * @mixes CompetenceDisplaySystem
 * @mixes MetaphysicsSystem
 */
export default class SorcerySystem
  extends mixClasses(BaseItemSystem, CompetenceDisplaySystemMixin, MetaphysicsSystemMixin, ArmorSuppressionSystemMixin)
{
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    childTypes: ["ability"],
    icon: TERIOCK.DISPLAY.icons.manifest.document.sorcery,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.sorcery,
    importable: true,
    initialCompetence: 1,
    initialKind: "wondrous",
    labelPlural: "TYPES.Item.sorceries",
    tags: { simple: true },
    type: "sorcery",
  });

  /** @inheritDoc */
  get _panelChips() {
    return [...this._metaphysicsChips];
  }

  /** @inheritDoc */
  get embedParts() {
    return Object.assign(super.embedParts, { subtitle: _loc(this.constructor.typeLabel) });
  }
}
