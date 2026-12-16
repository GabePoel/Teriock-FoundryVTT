import { SuggestionField } from "../../../data/fields/_module.mjs";
import { makeIconClass } from "../../../utils/_module.mjs";
import BaseUpdater from "./base-updater.mjs";

const { BooleanField } = foundry.data.fields;

/**
 * Dialog for updating rulebook flags.
 * @property {TeriockJournalEntryPage} document
 */
export default class RulebookUpdater extends BaseUpdater {
  /** @inheritDoc */
  async _onRender(context, options) {
    await super._onRender(context, options);
    const icon = foundry.utils.getProperty(this._currentData, "flags.teriock.ruleIcon") || this.document.typeIcon;
    if (this.window?.icon) { this.window.icon.className = `window-icon ${makeIconClass(icon, "title")}`; }
  }

  /** @inheritDoc */
  _prepareFieldContext(path) {
    const context = super._prepareFieldContext(path);
    if (path === "flags.teriock.ruleIcon") {
      const subtypes = this.document.system.constructor.subtypes ?? {};
      context.field = new SuggestionField({
        hint: "TERIOCK.SHEETS.Journal.rulebook.ruleIcon.hint",
        label: "TERIOCK.SHEETS.Journal.rulebook.ruleIcon.label",
        placeholder: subtypes[this.document.system.subtype]?.icon ?? this.document.system.metadata.icon,
        suggestions: Object.values(subtypes).map(s => s.icon).filter(Boolean),
      });
    } else if (path === "flags.teriock.hiddenSubpage") {
      context.field = new BooleanField({
        hint: "TERIOCK.SHEETS.Journal.rulebook.hiddenSubpage.hint",
        label: "TERIOCK.SHEETS.Journal.rulebook.hiddenSubpage.label",
      });
    }
    return context;
  }
}
