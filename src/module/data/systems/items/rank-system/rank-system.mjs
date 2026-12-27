import { selectDocument } from "../../../../applications/dialogs/_module.mjs";
import { fromIdentifierSync, getName, mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { SlugField } from "../../../fields/_module.mjs";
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
    sortPaths: [
      "system.kindIndex",
      "system.archetype",
      "system.class",
      "system.specialization",
      "system.number",
      "name",
      "_stats.createdTime",
    ],
    type: "rank",
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      archetype: new SlugField({ info: "core:archetypes", types: ["archetype"] }),
      class: new SlugField({ info: "core:classes", types: ["class"] }),
      innate: new fields.BooleanField(),
      maxAv: new fields.ExtendedNumberField({
        info: "core:armor-class",
        initial: 2,
        integer: true,
        min: 0,
        required: true,
      }),
      number: new fields.NumberField({ initial: 0, integer: true, min: 0 }),
      specialization: new SlugField({ info: "core:specializations", types: ["specialization"] }),
    });
  }

  /** @inheritDoc */
  static async importDocument(createOptions = {}) {
    const archetype = await selectDocument("archetype");
    if (!archetype) { return null; }
    const classes = await archetype.system.getClasses();
    const classDocument = await selectDocument("class", { globalTypes: [], globalUuids: classes.map(c => c.uuid) });
    if (!classDocument) { return null; }
    const specializations = await classDocument.system.getSpecializations();
    const host = specializations.length
      ? await selectDocument("specialization", {
        globalTypes: [],
        globalUuids: [classDocument, ...specializations].map(d => d.uuid),
      })
      : classDocument;
    if (!host) { return null; }
    const ranks = await host.system.getRanks();
    const rank = await super.importDocument(createOptions, { globalTypes: [], globalUuids: ranks.map(r => r.uuid) });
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
    if (!this.archetype) { return; }
    const identifier = `archetype:${this.archetype}`;
    if (
      fromIdentifierSync(identifier)?.system?.import !== false
      && !this.actor.previewedTypes.archetype.some(a => a.identifier === identifier)
    ) {
      this.actor._staged.itemCreations.add(identifier);
    }
  }

  /**
   * Stage unneeded archetypes for deletion.
   */
  #stageArchetypeDeletion() {
    if (!game.teriock.identifiers.initialized) { return; }
    const neededArchetypes = new Set(this.actor.previewedTypes.rank.map(r => r.system.archetype));
    for (const a of this.actor.previewedTypes.archetype) {
      if (!neededArchetypes.has(a.system.slug)) { this.actor._staged.itemDeletions.add(a.id); }
    }
  }

  /** @inheritDoc */
  get _displayInputs() {
    const inherited = game.teriock.classes.getInherited(this);
    return [
      ...super._displayInputs,
      ...["archetype", "class", "specialization"].map(key => ({
        fieldset: "class",
        info: inherited[key] && `${key}:${inherited[key]}`,
        path: `system.${key}`,
        placeholder: inherited[key] ? getName(`${key}:${inherited[key]}`) : _loc("COMMON.None"),
      })),
      { fieldset: "class", path: "system.number" },
      { fieldset: "class", path: "system.innate" },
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
      this.archetype
      && {
        icon: TERIOCK.DISPLAY.icons.manifest.document.archetype,
        label: getName(`archetype:${this.archetype}`),
        tooltip: "TERIOCK.RANK.FIELDS.archetype.label",
      },
      this.class
      && {
        icon: TERIOCK.DISPLAY.icons.manifest.document.class,
        label: getName(`class:${this.class}`),
        tooltip: "TERIOCK.RANK.FIELDS.class.label",
      },
      this.specialization
      && {
        icon: TERIOCK.DISPLAY.icons.manifest.document.specialization,
        label: getName(`specialization:${this.specialization}`),
        tooltip: "TERIOCK.RANK.FIELDS.specialization.label",
      },
      {
        icon: TERIOCK.DISPLAY.icons.manifest.document.rank,
        label: _loc("TERIOCK.RANK.Rank", { value: this.number }),
        tooltip: "TERIOCK.RANK.FIELDS.number.label",
      },
      ...this._statChips,
      ...chips,
    ].filter(Boolean);
  }

  /** @inheritDoc */
  _canToggleStatDice(stat) {
    return super._canToggleStatDice(stat) && !this.innate;
  }

  /** @inheritDoc */
  _initialize(options = {}) {
    super._initialize(options);
    this.prepareClassData();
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
    const archetypeChanged = ["archetype", "class", "specialization"].some(k =>
      foundry.utils.hasProperty(changed, `system.${k}`)
    );
    if (this.parent.checkEditor(userId) && this.actor && archetypeChanged) {
      this.#stageArchetypeCreation();
      this.#stageArchetypeDeletion();
    }
  }

  /** @inheritDoc */
  getLocalRollData() {
    const data = { ...super.getLocalRollData(), number: this.number };
    for (const key of ["archetype", "class", "specialization"]) {
      if (this[key]) { data[`${key}.${this[key]}`] = 1; }
    }
    return data;
  }

  /** @inheritDoc */
  prepareBaseData() {
    super.prepareBaseData();
    if (this.parent.sup?.type === "species") { this.parent.override({ "system.innate": true }); }
    if (this.innate) {
      this.parent.override({
        system: { kind: "partial", statDice: { hp: { disabled: true }, mp: { disabled: true } } },
      });
    }
  }

  /**
   * Prepare the class data.
   */
  prepareClassData() {
    const { classes, identifiers } = game.teriock;
    if (!identifiers.initialized) { return; }
    const inherited = classes.getInherited(this);
    this.archetype ??= inherited.archetype;
    this.class ??= inherited.class;
  }
}

Hooks.once("teriock.identifiersInit", () => {
  for (const i of game.items) { if (i.type === "rank") { i.system.prepareClassData(); } }
});
