import { DocumentSelector, selectDocument } from "../../../../applications/dialogs/_module.mjs";
import { TeriockTextEditor } from "../../../../applications/ux/_module.mjs";
import { getName, mergeMetadata, mixClasses, resolveDocuments } from "../../../../utils/_module.mjs";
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
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Rank"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.rank,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.rank,
    importable: true,
    initialCompetence: 1,
    initialKind: "positive",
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
    const selectedRanks = await DocumentSelector.selectFromConfig({
      globalIdentifiers: Array.from(classDocument.system.ranks ?? []),
    }, {
      hint: _loc("TERIOCK.DIALOGS.Select.Name.hint", {
        name: _loc("TYPES.Item.rank").toLocaleLowerCase(game.i18n.lang),
      }),
      title: _loc("TERIOCK.DIALOGS.Select.Name.title", { name: _loc("TYPES.Item.rank") }),
    });
    if (!selectedRanks?.length) { return null; }
    const rank = game.items.fromCompendium(selectedRanks[0]);
    if (createOptions.parent) {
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
   * Prompt to choose which combat and support abilities to keep.
   * @returns {Promise<void>}
   */
  async #onCreateSelectAbilities() {
    const elder = await this.parent.getElder();
    const otherRanks = (await resolveDocuments(elder?.previewedTypes.rank ?? [])).filter(r =>
      r.system.class === this.class && r.id !== this.parent.id
    );
    const toDelete = [];
    for (const category of ["combat", "support"]) {
      const selectMap = new Map(
        this.parent.children.getTypeSync("ability").filter(a => a.getFlag("teriock", "category") === category).map(
          a => [a.identifier, a]
        ),
      );
      for (const rank of otherRanks) {
        for (const a of rank.children.getTypeSync("ability")) {
          const key = a.identifier;
          if (selectMap.has(key)) {
            toDelete.push(selectMap.get(key).id);
            selectMap.delete(key);
          }
        }
      }
      if (selectMap.size) {
        const chosen = await DocumentSelector.selectSingle(Array.from(selectMap.values()), {
          hint: _loc("TERIOCK.DIALOGS.Select.Name.hint", {
            name: _loc("TYPES.ActiveEffect.ability").toLocaleLowerCase(game.i18n.lang),
          }),
          openable: true,
          title: _loc(`TERIOCK.SHEETS.Common.MENU.CreateRank.select${category.capitalize()}`),
        });
        if (!chosen) { continue; }
        toDelete.push(...selectMap.values().filter(a => a.id !== chosen.id).map(a => a.id));
      }
    }
    if (toDelete.length) {
      const description = TeriockTextEditor.removeNote(this._source.description, "instructions");
      await foundry.documents.modifyBatch([{
        action: "delete",
        documentName: "ActiveEffect",
        ids: toDelete,
        pack: this.parent.pack,
        parent: this.parent,
      }, {
        action: "update",
        documentName: "Item",
        pack: this.parent.pack,
        parent: this.parent.parent,
        updates: [{ _id: this.parent.id, system: { description } }],
      }]);
    }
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
    const innate = this.parent.sup?.type === "species"
      ? {
        disabled: true,
        hint: _loc("TERIOCK.SYSTEMS.Rank.DIALOG.speciesInnate"),
        path: "system.innate",
        value: this.innate,
      }
      : "system.innate";
    const classes = Object.entries(TERIOCK.CONFIG.class.classes).filter(([, c]) =>
      c.archetype === this._source.archetype
    );
    return [...super._displayInputs, innate, { info: `archetype:${this.archetype}`, path: "system.archetype" }, {
      choices: Object.fromEntries(classes),
      info: `class:${this.class}`,
      path: "system.class",
    }, "system.number"];
  }

  /** @inheritDoc */
  get _maxAvChip() {
    return { ...super._maxAvChip, label: _loc("TERIOCK.SYSTEMS.Rank.PANELS.details") };
  }

  /** @inheritDoc */
  get _panelChips() {
    return [
      {
        icon: TERIOCK.CONFIG.class.archetypes[this.archetype]?.icon,
        label: _loc("TERIOCK.SYSTEMS.Rank.FIELDS.archetype.label"),
        wrappers: [getName(`archetype:${this.archetype}`)],
      },
      {
        icon: this.classIcon,
        label: _loc("TERIOCK.SYSTEMS.Rank.PANELS.class"),
        wrappers: [getName(`class:${this.class}`), _loc("TERIOCK.SYSTEMS.Rank.PANELS.rank", { value: this.number })],
      },
      ...this._statChips,
      ...super._panelChips,
    ];
  }

  /** @inheritDoc */
  get _refreshCanCreateChildren() {
    return this.number < 3 || this.parent.previewedTypes.ability.length !== 2;
  }

  /**
   * The icon for this rank's class.
   * @returns {string}
   */
  get classIcon() {
    return TERIOCK.CONFIG.class.classes[this.class]?.icon;
  }

  /** @inheritDoc */
  get embedParts() {
    const parts = super.embedParts;
    parts.subtitle = getName(`archetype:${this.archetype}`);
    parts.text ||= _loc(this._kindEntry.label);
    return parts;
  }

  /** @inheritDoc */
  _canToggleStatDice(stat) {
    return super._canToggleStatDice(stat) && !this.innate;
  }

  /** @inheritDoc */
  _onCreate(data, options, userId) {
    super._onCreate(data, options, userId);
    if (this.parent.checkEditor(userId)) {
      if (this.actor) { this.#stageArchetypeCreation(); }
      if (options.interactive) { this.#onCreateSelectAbilities(); }
    }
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
    if (this.parent.sup?.type === "species") { this.innate = true; }
  }
}
