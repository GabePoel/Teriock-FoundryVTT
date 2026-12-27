import { getName, mergeMetadata, mixClasses, omit, resolveDocuments } from "../../../utils/_module.mjs";
import { ArmorSuppressionSystemMixin, CompetenceDisplaySystemMixin } from "../mixins/_module.mjs";
import { BaseItemSystem } from "./abstract/_module.mjs";

const { fields } = foundry.data;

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
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.ARCHETYPE"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.archetype,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.archetype,
    initialCompetence: TERIOCK.CONST.COMPETENCE_LEVELS.PROFICIENT,
    labelPlural: "TYPES.Item.archetypes",
    type: "archetype",
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(omit(super.defineSchema(), ["maxAv"]), { import: new fields.BooleanField({ initial: true }) });
  }

  /** @inheritDoc */
  get _displayInputs() {
    return [...super._displayInputs, "system.import"];
  }

  /** @inheritDoc */
  get chips() {
    const icon = TERIOCK.DISPLAY.icons.manifest.document.class;
    return [this._kindChip, ...this.classNames.map(label => ({ icon, label, tooltip: "TYPES.Item.ranks" }))];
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
    return new Set(this.ranks.map(r => r.system.class).filter(Boolean));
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

  /**
   * The classes that belong to this.
   * @returns {Promise<TeriockJournalEntryPage<"class">[]>}
   */
  async getClasses() {
    return resolveDocuments(
      game.teriock.classes.getChildren(this.parent.identifier, "class", { permission: "LIMITED" }),
    );
  }
}
