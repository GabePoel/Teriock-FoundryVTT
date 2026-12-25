import { mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { socialStatusField } from "../../../fields/tools/builders.mjs";
import { AffiliationSystemMixin, ArmorSuppressionSystemMixin } from "../../mixins/_module.mjs";
import { SimpleItemSystem } from "../abstract/_module.mjs";

/**
 * Backstory-specific item data model.
 * @extends {SimpleItemSystem}
 * @mixes ArmorSuppressionSystem
 * @mixes AffiliationSystem
 */
export default class BackstorySystem
  extends mixClasses(SimpleItemSystem, ArmorSuppressionSystemMixin, AffiliationSystemMixin)
{
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.backstory,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.backstory,
    initialCompetence: TERIOCK.CONST.COMPETENCE_LEVELS.PROFICIENT,
    initialKind: "neutral",
    labelPlural: "TYPES.Item.backstories",
    type: "backstory",
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), { socialStatus: socialStatusField() });
  }

  /** @inheritDoc */
  get _displayInputs() {
    return [...super._displayInputs, "system.socialStatus"];
  }

  /** @inheritDoc */
  get chips() {
    return [
      ...super.chips,
      TERIOCK.CONFIG.socialStatus.levels[this.socialStatus]
      && {
        icon: TERIOCK.DISPLAY.icons.manifest.socialStatus.level,
        label: TERIOCK.CONFIG.socialStatus.levels[this.socialStatus].label,
        tooltip: "TERIOCK.SOCIAL_STATUS.FIELDS.socialStatus.label",
      },
    ].filter(Boolean);
  }

  /** @inheritDoc */
  async _preCreate(data, options, user) {
    const yes = await super._preCreate(data, options, user);
    if (yes === false) { return false; }

    this.parent.updateSource(foundry.utils.mergeObject({ system: { powerSources: ["martial"] } }, data));
  }

  /** @inheritDoc */
  getLocalRollData() {
    return Object.assign(super.getLocalRollData(), { social: this.socialStatus ?? 0 });
  }
}
