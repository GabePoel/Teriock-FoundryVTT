import { BaseRoll } from "../../../../../dice/rolls/_module.mjs";
import { dotJoin, makeIcon, mergeMetadata, mixClasses, toCamelCase } from "../../../../../utils/_module.mjs";
import { SlugField } from "../../../../fields/_module.mjs";
import { qualifierField } from "../../../../fields/tools/builders.mjs";
import { categorySuggestions } from "../../../../fields/tools/suggestions.mjs";
import { EmbeddableDataMixin, ExecutableDataMixin, PanelDataMixin } from "../../../../mixins/_module.mjs";
import { WidgetPseudoDocument } from "../../../abstract/_module.mjs";

const { fields } = foundry.data;

/**
 * An affinity that some effect grants against a specific thing.
 *
 * Relevant wiki pages:
 * - [Affinity keywords](https://wiki.teriock.com/index.php?title=Category:Affinity_keywords)
 *
 * @extends {WidgetPseudoDocument}
 * @mixes PanelData
 * @mixes EmbeddableData
 * @mixes ExecutableData
 * @property {BaseEffectSystem} parent
 * @property {TeriockActiveEffect} document
 */
export default class BaseAffinity
  extends mixClasses(WidgetPseudoDocument, PanelDataMixin, EmbeddableDataMixin, ExecutableDataMixin)
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.AFFINITY"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    documentName: "Affinity",
    icon: TERIOCK.DISPLAY.icons.manifest.pseudoDocument.affinity,
    typed: true,
  });

  /** @inheritDoc */
  static get executionClass() {
    return teriock.executions.activity.AffinityExecution;
  }

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      category: new fields.StringField({ choices: TERIOCK.CONFIG.category, initial: "ability", required: true }),
      img: new fields.FilePathField({ blank: true, categories: ["IMAGE"], initial: null, nullable: true }),
      name: new fields.StringField(),
      qualifier: qualifierField(),
      slug: new SlugField({ blank: true, label: _loc("TERIOCK.COMMON.Slug") }),
    });
  }

  /** @type {TrackedCondition|null} */
  sourceCondition = null;

  /**
   * The category config for this Affinity.
   * @returns {object}
   */
  get _categoryConfig() {
    return TERIOCK.CONFIG.category[this.category];
  }

  /**
   * The image this falls back to when none is set.
   * @returns {string}
   */
  get _defaultImg() {
    const fallback = this.getNearestDocument()?.img ?? this._typeConfig?.img;
    if (this.category === "other") { return fallback; }
    return game.teriock.identifiers.getImg(this.targetIdentifier)
      ?? TERIOCK.DISPLAY.thumbnails.manifest[this._categoryConfig?.imgCategory ?? this.category]
        ?.[toCamelCase(this.slug)]
      ?? fallback;
  }

  /**
   * The name this falls back to when none is set.
   * @returns {string}
   */
  get _defaultName() {
    if (this.category === "other") { return ""; }
    return game.teriock.identifiers.getName(this.targetIdentifier) || this._suggestions[this.slug] || this.slug || "";
  }

  /**
   * The default qualifier when none is specified.
   * @returns {Teriock.System.FormulaString}
   */
  get _defaultQualifier() {
    if (!this.slug) { return ""; }
    return this._categoryConfig?.qualifierBuilder?.(this.slug, this.children ? "" : "exec.") ?? "";
  }

  /** @inheritDoc */
  get _embedIcons() {
    if (!this._typeConfig.competence) { return []; }
    const level = TERIOCK.CONFIG.competence.levels[this.getCompetence()];
    return [{ icon: level?.icon, tooltip: level?.label }];
  }

  /** @inheritDoc */
  get _formPaths() {
    if (this.category === "other") { return ["category", "name", "img", "qualifier"]; }
    return ["category", "slug", "name", "img", "qualifier"];
  }

  /**
   * Suggested values for this affinity's category.
   * @returns {Record<string, string>}
   */
  get _suggestions() {
    return categorySuggestions(this.category);
  }

  /**
   * The type config for this Affinity.
   * @returns {object}
   */
  get _typeConfig() {
    return TERIOCK.CONFIG.affinity.types[this.type];
  }

  /** @inheritDoc */
  get appliesToActor() {
    return this.subject?.documentName !== "Item";
  }

  /**
   * The label for the kind of thing this affinity is against.
   * @returns {string}
   */
  get categoryLabel() {
    return _loc(this._categoryConfig?.label ?? "");
  }

  /**
   * Changes this applies to children.
   * @returns {Teriock.Changes.ChildChangeData[]}
   */
  get childChanges() {
    const key = this._typeConfig.childChange;
    if (!key || !this.qualifier) { return []; }
    return [{
      key,
      phase: TERIOCK.CONFIG.change.defaultPhase,
      priority: ActiveEffect.CHANGE_TYPES.add.defaultPriority,
      qualifier: this.qualifier,
      target: "ability",
      type: "add",
      value: this.amount ?? 1,
    }];
  }

  /**
   * If this applies to the actor's children instead of matching chat messages.
   * @returns {boolean}
   */
  get children() {
    return Boolean(this._typeConfig.children);
  }

  /**
   * Chips that describe this wherever it is displayed.
   * @returns {Teriock.Display.DisplayChip[]}
   */
  get chips() {
    return [this.typeLabel, this.categoryLabel].filter(Boolean).map(label => ({
      icon: TERIOCK.DISPLAY.icons.manifest.pseudoDocument.affinity,
      label,
      tooltip: this.name,
    }));
  }

  /**
   * A color for this.
   * @returns {Color}
   */
  get color() {
    return foundry.utils.Color.from(TERIOCK.CONFIG.kind[this.kind]?.color);
  }

  /** @inheritDoc */
  get embedParts() {
    return {
      action: "executeDoc",
      chips: this.chips,
      color: this.color,
      draggable: false,
      executable: true,
      icons: this._embedIcons,
      identifier: this.identifier,
      img: this.img,
      openable: true,
      source: this.sourceName,
      title: this.name,
      uuid: this.uuid,
    };
  }

  /**
   * The identifier for this type of affinity.
   * @returns {Identifier}
   */
  get identifier() {
    return this._typeConfig.identifier;
  }

  /** @inheritDoc */
  get isPassive() {
    return this.subject === this.getNearestDocument() || super.isPassive;
  }

  /**
   * The kind of this, determined by its type.
   * @returns {Teriock.Keys.Kind}
   */
  get kind() {
    return this._typeConfig?.kind;
  }

  /**
   * If this is a protection.
   * @returns {boolean}
   */
  get protection() {
    return Boolean(this._typeConfig.protection);
  }

  /**
   * The name of the source of this.
   * @returns {string}
   */
  get sourceName() {
    if (this.sourceCondition) { return this.sourceCondition.name; }
    const name = this.getNearestDocument().fullName || this.getNearestDocument().name || "";
    if (this.appliesToActor || this.subject === this.getNearestDocument()) { return name; }
    return dotJoin([name, this.subject.fullName]);
  }

  /**
   * The document that has this affinity. Affinities on an item or on things granted to it belong to the item.
   * @returns {TeriockActor|TeriockItem|null}
   */
  get subject() {
    const doc = this.getNearestDocument();
    if (doc?.documentName === "Item") { return doc; }
    return (this.parent?.metadata?.tags?.granted ? this.getNearestDocument("Item") : null) ?? this.actor ?? null;
  }

  /** @inheritDoc */
  get subtitle() {
    return this.name;
  }

  /**
   * The identifier for whatever this targets.
   * @returns {Identifier}
   */
  get targetIdentifier() {
    return `${this.category}:${this.slug}`;
  }

  /**
   * The label for this type of affinity.
   * @returns {string}
   */
  get typeLabel() {
    const name = _loc(this._typeConfig?.label ?? "");
    if (!this._typeConfig?.stacking) { return name; }
    return _loc("TERIOCK.FORMAT.ValuedName", { name, value: this.amount });
  }

  /**
   * Whether this affinity points at a real thing and should be applied.
   * @returns {boolean}
   */
  get valid() {
    if (this.category === "other") { return Boolean(this.name); }
    return Boolean(this._suggestions[this.slug]);
  }

  /**
   * If this is a weakness.
   * @returns {boolean}
   */
  get weakness() {
    return Boolean(this._typeConfig.weakness);
  }

  /** @inheritDoc */
  async _execute(data = {}, options = {}) {
    options.competence = this.getCompetence();
    options.source = this;
    return super._execute(data, options);
  }

  /** @inheritDoc */
  _makeFormGroup(path, groupConfig = {}, inputConfig = {}, config = {}) {
    if (path === "slug") { Object.assign(inputConfig, { suggestions: this._suggestions, types: [this.category] }); }
    if (path === "img") { inputConfig.placeholder = this._defaultImg; }
    if (path === "name") { inputConfig.placeholder = this._defaultName; }
    if (path === "qualifier") {
      Object.assign(inputConfig, { context: this.children ? "child" : "message", placeholder: this._defaultQualifier });
    }
    return super._makeFormGroup(path, groupConfig, inputConfig, config);
  }

  /** @inheritDoc */
  getEmbedContextMenuEntries(_options) {
    return [{
      group: "open",
      icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.openWindow, "contextMenu"),
      label: _loc("TERIOCK.DOCUMENT.OpenSource"),
      onClick: async () => {
        const source = await this.sourceCondition?.getCondition() ?? this.getNearestDocument();
        await source.display();
      },
    }];
  }

  /** @inheritDoc */
  async getPanelParts() {
    const page = await teriock.fromIdentifier(this.identifier);
    return Object.assign(await page?.getPanelParts?.() ?? {}, {
      chips: this.chips,
      color: this.color,
      icon: TERIOCK.DISPLAY.icons.manifest.pseudoDocument.affinity,
      img: this.img,
      name: this.name,
    });
  }

  /** @inheritDoc */
  getScope(scope = {}) {
    const armament = this.subject?.metadata?.tags?.armament ? { armament: this.subject } : {};
    return super.getScope({ ...armament, ...scope });
  }

  /**
   * Whether this affinity matches a chat message's roll data.
   * @param {object} rollData
   * @returns {boolean}
   */
  matches(rollData) {
    return !this.children && BaseRoll.qualify(this.qualifier, rollData);
  }

  /** @inheritDoc */
  prepareData() {
    super.prepareData();
    this.qualifier ||= this._defaultQualifier;
    // Doing this before identifiers are initialized means name/img lookups can be broken.
    const prepareDefaults = () => {
      this.name ||= this._defaultName;
      this.img ||= this._defaultImg;
    };
    if (game.teriock.identifiers.initialized) { prepareDefaults(); }
    else { game.teriock.identifiers.initializing.then(prepareDefaults); }
  }

  /**
   * Whether this suppresses a child document.
   * @param {TeriockActiveEffect|TeriockItem} child
   * @returns {boolean}
   */
  suppresses(child) {
    return !this.isOwnDocument(child) && BaseRoll.qualify(this.qualifier, () => child.system.getLocalRollData());
  }
}
