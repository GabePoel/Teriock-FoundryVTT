import { selectDocument } from "../../../../applications/dialogs/_module.mjs";
import { getName, mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { archetypeField, classField } from "../../../fields/tools/builders.mjs";
import {
  AffiliationSystemMixin,
  ArmorSuppressionSystemMixin,
  CompetenceDisplaySystemMixin,
  StattedSystemMixin,
} from "../../mixins/_module.mjs";
import { BaseItemSystem } from "../abstract/_module.mjs";

const { fields } = foundry.data;

/**
 * Rank-specific item data model.
 *
 * Relevant wiki pages:
 * - [Classes](https://wiki.teriock.com/index.php/Category:Classes)
 *
 * @extends {BaseItemSystem}
 * @mixes ArmorSuppressionSystem
 * @mixes AffiliationSystem
 * @mixes CompetenceDisplaySystem
 * @mixes StattedSystem
 */
export default class RankSystem
  extends mixClasses(
    BaseItemSystem,
    ArmorSuppressionSystemMixin,
    AffiliationSystemMixin,
    CompetenceDisplaySystemMixin,
    StattedSystemMixin,
  )
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.RANK"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.rank,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.rank,
    importable: true,
    initialCompetence: TERIOCK.CONST.COMPETENCE_LEVELS.PROFICIENT,
    initialKind: "positive",
    labelPlural: "TYPES.Item.ranks",
    sortPaths: ["system.kindIndex", "system.archetype", "system.class", "system.number", "name", "_stats.createdTime"],
    type: "rank",
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      archetype: archetypeField({ blank: false, initial: "everyman", required: true }),
      class: classField({ blank: false, initial: "journeyman", required: true }),
      innate: new fields.BooleanField(),
      maxAv: new fields.ExtendedNumberField({
        info: "core:armor-class",
        initial: TERIOCK.CONFIG.class.defaults.maxAv,
        integer: true,
        min: 0,
        required: true,
      }),
      number: new fields.NumberField({ initial: 0, integer: true, min: 0 }),
    });
  }

  /** @inheritDoc */
  static async importDocument(createOptions = {}) {
    const classDocument = await selectDocument("class", {
      globalIdentifiers: Object.keys(TERIOCK.CONFIG.class.classes).map(c => `class:${c}`),
      globalTypes: [],
    });
    if (!classDocument) { return null; }
    const rank = await super.importDocument(createOptions, {
      globalIdentifiers: Array.from(classDocument.system.ranks ?? []),
      globalTypes: [],
    });
    if (rank && createOptions.parent) {
      foundry.utils.setProperty(rank, "system.innate", createOptions.parent.documentName !== "Actor");
    }
    return rank;
  }

  /** @inheritDoc */
  static migrateData(source, options) {
    if (source.kind === "innate") { source.innate = true; }
    return super.migrateData(source, options);
  }

  /**
   * Stage needed archetypes for creation.
   */
  #stageArchetypeCreation() {
    const archetypeConfig = TERIOCK.CONFIG.class.archetypes[this.archetype];
    if (
      !archetypeConfig?.dontStage
      && !this.actor.previewedTypes.archetype.some(a => a.identifier === `archetype:${this.archetype}`)
    ) {
      this.actor._staged.itemCreations.add(`archetype:${this.archetype}`);
    }
  }

  /**
   * Stage unneeded archetypes for deletion.
   */
  #stageArchetypeDeletion() {
    const neededArchetypes = new Set(this.actor.previewedTypes.rank.map(r => r.system.archetype));
    for (const a of this.actor.previewedTypes.archetype) {
      if (!neededArchetypes.has(a.system.slug)) { this.actor._staged.itemDeletions.add(a.id); }
    }
  }

  /** @inheritDoc */
  get _displayInputs() {
    const classes = Object.entries(TERIOCK.CONFIG.class.classes).filter(([, c]) =>
      c.archetype === this._source.archetype
    );
    return [
      ...super._displayInputs,
      "system.innate",
      { info: `archetype:${this.archetype}`, path: "system.archetype" },
      { choices: Object.fromEntries(classes), info: `class:${this.class}`, path: "system.class" },
      "system.number",
    ];
  }

  /** @inheritDoc */
  get _maxAvChip() {
    return { ...super._maxAvChip, tooltip: "TERIOCK.RANK.Details" };
  }

  /** @inheritDoc */
  get chips() {
    const [kindChip, ...chips] = super.chips;
    return [
      kindChip,
      {
        icon: TERIOCK.CONFIG.class.archetypes[this.archetype]?.icon,
        label: getName(`archetype:${this.archetype}`),
        tooltip: "TERIOCK.RANK.FIELDS.archetype.label",
      },
      { icon: this.classIcon, label: getName(`class:${this.class}`), tooltip: "TERIOCK.RANK.FIELDS.class.label" },
      {
        icon: TERIOCK.DISPLAY.icons.manifest.document.rank,
        label: _loc("TERIOCK.RANK.Rank", { value: this.number }),
        tooltip: "TERIOCK.RANK.FIELDS.number.label",
      },
      ...this._statChips,
      ...chips,
    ];
  }

  /**
   * The icon for this rank's class.
   * @returns {string}
   */
  get classIcon() {
    return TERIOCK.CONFIG.class.classes[this.class]?.icon;
  }

  /** @inheritDoc */
  _canToggleStatDice(stat) {
    return super._canToggleStatDice(stat) && !this.innate;
  }

  /** @inheritDoc */
  _onCreate(data, options, userId) {
    super._onCreate(data, options, userId);
    if (this.parent.checkEditor(userId) && this.actor) { this.#stageArchetypeCreation(); }
  }

  /** @inheritDoc */
  _onDelete(options, userId) {
    super._onDelete(options, userId);
    if (this.parent.checkEditor(userId) && this.actor) { this.#stageArchetypeDeletion(); }
  }

  /** @inheritDoc */
  _onUpdate(changed, options, userId) {
    super._onUpdate(changed, options, userId);
    // A class change carries an archetype change with it.
    const archetypeChanged = foundry.utils.hasProperty(changed, "system.archetype")
      || foundry.utils.hasProperty(changed, "system.class");
    if (this.parent.checkEditor(userId) && this.actor && archetypeChanged) {
      this.#stageArchetypeCreation();
      this.#stageArchetypeDeletion();
    }
  }

  /** @inheritDoc */
  async _preUpdate(changes, options, user) {
    const yes = await super._preUpdate(changes, options, user);
    if (yes === false) { return false; }

    const archetype = foundry.utils.getProperty(changes, "system.archetype");
    const classes = TERIOCK.CONFIG.class.classes;
    const cls = foundry.utils.getProperty(changes, "system.class") ?? this._source.class;
    if (archetype && classes[cls]?.archetype !== archetype) {
      foundry.utils.setProperty(
        changes,
        "system.class",
        Object.keys(classes).find(k => classes[k].archetype === archetype),
      );
    }
  }

  /** @inheritDoc */
  getLocalRollData() {
    const data = { ...super.getLocalRollData(), number: this.number };
    if (this.archetype) { data[`archetype.${this.archetype}`] = 1; }
    if (this.class) { data[`class.${this.class}`] = 1; }
    return data;
  }

  /** @inheritDoc */
  prepareBaseData() {
    super.prepareBaseData();
    // Enforce matching class/archetype
    this.archetype = TERIOCK.CONFIG.class.classes[this._source.class]?.archetype ?? this._source.archetype;
    if (this.parent.sup?.type === "species") { this.parent.override({ "system.innate": true }); }
    if (this.innate) {
      this.parent.override({
        system: { kind: "partial", statDice: { hp: { disabled: true }, mp: { disabled: true } } },
      });
    }
  }
}
