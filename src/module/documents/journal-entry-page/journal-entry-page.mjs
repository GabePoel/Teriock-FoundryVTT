import { EmbeddableDataMixin, PanelDataMixin } from "../../data/mixins/_module.mjs";
import { BasePageSystem } from "../../data/systems/pages/_module.mjs";
import { mergeMetadata, mixClasses } from "../../utils/_module.mjs";
import { BaseDocumentMixin, IdentifierDocumentMixin } from "../mixins/_module.mjs";

const { JournalEntryPage } = foundry.documents;

/**
 * The Teriock JournalEntryPage implementation.
 * @extends {JournalEntryPage}
 * @mixes BaseDocument
 * @mixes EmbeddableData
 * @mixes PanelData
 * @mixes IdentifierDocument
 */
export default class TeriockJournalEntryPage
  extends mixClasses(JournalEntryPage, BaseDocumentMixin, EmbeddableDataMixin, PanelDataMixin, IdentifierDocumentMixin)
{
  /**
   * @inheritDoc
   * @category Identifiers
   */
  static documentMetadata = mergeMetadata(super.documentMetadata, { identifier: { depth: 2 } });

  /**
   * Determine default artwork based on the provided source data.
   * @param {object} data
   * @returns {{system: {img: string|undefined}}}
   */
  static getDefaultArtwork(data) {
    const model = CONFIG.JournalEntryPage.dataModels[data?.type];
    const subtype = data?.system?.subtype || model?.defaultSubtype;
    return { system: { img: model?.subtypes?.[subtype]?.img ?? model?.metadata?.img } };
  }

  /**
   * @inheritDoc
   * @category Identifiers
   */
  static getIdentifierType(doc) {
    const subtype = foundry.utils.getProperty(doc, "system.subtype");
    if (subtype) { return teriock.utils.toSlug(subtype); }
    return super.getIdentifierType(doc);
  }

  /** @inheritDoc */
  static migrateData(source, options) {
    const retype = { damage: "harm", drain: "harm", faction: "rule", style: "rule", tradecraft: "rule" }[source.type];
    if (retype) {
      foundry.utils.setProperty(source, "system.subtype", source.type);
      source.type = retype;
    }
    const ruleType = source.flags?.teriock?.ruleType;
    if (ruleType !== undefined) {
      if (source.type === "rule" && !source.system?.subtype) {
        foundry.utils.setProperty(source, "system.subtype", ruleType);
      }
      delete source.flags.teriock.ruleType;
    }
    if (CONFIG.JournalEntryPage.dataModels[source.type]?.schema.fields.img && !source.system?.img) {
      foundry.utils.setProperty(source, "system.img", this.getDefaultArtwork(source).system.img);
    }
    return super.migrateData(source, options);
  }

  /**
   * Whether to temporarily override the `hiddenSubpage` flag.
   * @type {boolean}
   */
  revealedSubpage = false;

  /**
   * An image that represents this.
   * @returns {string}
   */
  get img() {
    return this.system?.img || this.getFlag("teriock", "journalImage")
      || TERIOCK.DISPLAY.thumbnails.manifest.power.learnedElderSorceries;
  }

  /**
   * Whether this should be hidden from the journal entry sheet table of contents. This is used when we have pages that
   * exist to make nice tooltips but are mainly just embedded in other pages.
   * @returns {boolean}
   */
  get isHidden() {
    return !this.revealedSubpage && !game.settings.get("teriock", "showHiddenSubpages")
      && this.getFlag("teriock", "hiddenSubpage");
  }

  /** @inheritDoc */
  get typeIcon() {
    return this.getFlag("teriock", "ruleIcon") ?? this.system?.constructor.subtypes?.[this.system.subtype]?.icon
      ?? super.typeIcon;
  }

  /** @inheritDoc */
  get typeLabel() {
    return this.system?.constructor.subtypes?.[this.system.subtype]?.label ?? super.typeLabel;
  }

  /** @inheritDoc */
  async _embedPanel(config, options = {}) {
    if (!(this.system instanceof BasePageSystem)) { return null; }
    return super._embedPanel(config, options);
  }

  /** @inheritDoc */
  _onClickDocumentLink(event) {
    this.revealedSubpage = true;
    const out = super._onClickDocumentLink(event);
    this.revealedSubpage = false;
    return out;
  }

  /**
   * Roll data.
   * @returns {object}
   */
  getRollData() {
    if (typeof this.system?.getRollData === "function") { return this.system.getRollData(); }
    return {};
  }

  /** @inheritDoc */
  async toTooltip(data = {}, options = {}) {
    if (!(this.system instanceof BasePageSystem)) { return null; }
    return super.toTooltip(data, options);
  }
}
