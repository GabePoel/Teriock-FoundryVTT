import { dotJoin, mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { AffiliationSystemMixin, ArmorSuppressionSystemMixin } from "../../mixins/_module.mjs";
import { SimpleItemSystem } from "../abstract/_module.mjs";

/**
 * Power-specific item data model.
 * @extends {SimpleItemSystem}
 * @mixes ArmorSuppressionSystem
 * @mixes AffiliationSystem
 */
export default class PowerSystem
  extends mixClasses(SimpleItemSystem, ArmorSuppressionSystemMixin, AffiliationSystemMixin)
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Power"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.power,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.power,
    initialCompetence: 1,
    type: "power",
  });

  /** @inheritDoc */
  get embedParts() {
    const parts = super.embedParts;
    parts.text = dotJoin([_loc(this._kindEntry.label), parts.text]);
    return parts;
  }
}
