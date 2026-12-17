import { dotJoin, getName, mergeMetadata, mixClasses, omit } from "../../../utils/_module.mjs";
import { Panel } from "../../pseudo-documents/_module.mjs";
import { ArmorSuppressionSystemMixin, CompetenceDisplaySystemMixin } from "../mixins/_module.mjs";
import { BaseItemSystem } from "./abstract/_module.mjs";

/**
 * Archetype-specific item data model.
 * @extends {BaseItemSystem}
 * @mixes ArmorSuppressionSystem
 * @mixes CompetenceDisplaySystem
 */
export default class ArchetypeSystem
  extends mixClasses(BaseItemSystem, ArmorSuppressionSystemMixin, CompetenceDisplaySystemMixin)
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Archetype"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.archetype,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.archetype,
    initialCompetence: 1,
    tags: { developer: true },
    type: "archetype",
  });

  /** @inheritDoc */
  static defineSchema() {
    return omit(super.defineSchema(), ["maxAv"]);
  }

  /** @inheritDoc */
  get _panelChips() {
    return Panel.toChips(
      teriock.data.systems.items.RankSystem.metadata.icon,
      "TERIOCK.DOCUMENTS.Item.rank.plural",
      this.classNames,
    );
  }

  /**
   * The localized names of all the classes that provide this.
   * @returns {string[]}
   */
  get classNames() {
    return Array.from(this.classSlugs, slug => getName(`class:${slug}`)).sort((a, b) =>
      a.localeCompare(b, game.i18n.lang)
    );
  }

  /**
   * The slugs for the classes that provide this.
   */
  get classSlugs() {
    return new Set(this.ranks.map(r => r.system.class));
  }

  /** @inheritDoc */
  get embedParts() {
    return Object.assign(super.embedParts, { text: dotJoin(this.classNames) });
  }

  /**
   * The max AV of this archetype's ranks.
   * @returns {number}
   */
  get maxAv() {
    return Math.max(...this.ranks.map((r) => r.system.maxAv), 0);
  }

  /**
   * The ranks that provide this.
   * @returns {TeriockItem<"rank">[]}
   */
  get ranks() {
    if (!this.actor) { return []; }
    return this.actor.previewedTypes.rank.filter(r => r.system.archetype === this.slug);
  }

  /** @inheritDoc */
  _getTipSuppressions() {
    return Object.assign(super._getTipSuppressions(), { inactiveRanks: this._isSuppressedInactiveRanks.bind(this) });
  }

  /**
   * If this is suppressed due to having no active ranks.
   * @returns {boolean}
   */
  _isSuppressedInactiveRanks() {
    return Boolean(this.actor && !this.ranks.some(r => r.active));
  }
}
