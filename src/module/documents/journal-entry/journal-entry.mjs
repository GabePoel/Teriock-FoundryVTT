import { mergeMetadata, mixClasses } from "../../utils/_module.mjs";
import { BaseDocumentMixin } from "../mixins/_module.mjs";

const { JournalEntry } = foundry.documents;

/**
 * The Teriock JournalEntry implementation.
 * @extends {JournalEntry}
 * @mixes BaseDocument
 */
export default class TeriockJournalEntry extends mixClasses(JournalEntry, BaseDocumentMixin) {
  /**
   * @inheritDoc
   * @category Identifiers
   */
  static documentMetadata = mergeMetadata(super.documentMetadata, { identifier: { trackEmbeds: true } });

  /** @inheritDoc */
  static migrateData(source, options) {
    const { ruleIcon, ruleType } = source.flags?.teriock ?? {};
    if (ruleIcon !== undefined || ruleType !== undefined) {
      for (const page of source.pages ?? []) {
        if (page.type !== "rule") { continue; }
        page.system ??= {};
        page.system.subtype ||= page.flags?.teriock?.ruleType ?? ruleType ?? "";
        const subtypeIcon = TERIOCK.CONFIG.rule.subtypes[page.system.subtype]?.icon;
        if (ruleIcon && !page.flags?.teriock?.ruleIcon && ruleIcon !== subtypeIcon) {
          foundry.utils.setProperty(page, "flags.teriock.ruleIcon", ruleIcon);
        }
      }
      delete source.flags.teriock.ruleIcon;
      delete source.flags.teriock.ruleType;
    }
    return super.migrateData(source, options);
  }

  /**
   * @inheritDoc
   * @category Identifiers
   */
  _onDelete(options, userId) {
    super._onDelete(options, userId);
    for (const page of this.pages) { game.teriock.identifiers.untrackDocument(page); }
  }
}
