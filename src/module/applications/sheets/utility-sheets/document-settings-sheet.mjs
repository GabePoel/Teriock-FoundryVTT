import { makeIconClass } from "../../../utils/_module.mjs";
import { DocumentDialog } from "../../api/_module.mjs";

/**
 * @import { ApplicationConfiguration, ApplicationTabsConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

const TAB_PART = { classes: ["scrollable", "scroll-fade"], scrollable: [""], template: "teriock/menus/tabbed-menu" };

export default class DocumentSettingsSheet extends DocumentDialog {
  /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
  static DEFAULT_OPTIONS = {
    form: { closeOnSubmit: true, submitOnChange: false },
    position: { width: 650 },
    window: {
      contentClasses: ["standard-form", "teriock-settings"],
      icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.configure, "title"),
      resizable: true,
    },
  };

  /** @type {Record<string, HandlebarsTemplatePart>} */
  static PARTS = {
    tabs: { template: "templates/generic/tab-navigation.hbs" },
    sources: TAB_PART,
    paths: TAB_PART,
    behavior: TAB_PART,
    footer: { template: "templates/generic/form-footer.hbs" },
  };

  /** @type {Record<string, ApplicationTabsConfiguration>} */
  static TABS = {
    primary: {
      initial: "sources",
      tabs: [{
        icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.compendium, "solid"),
        id: "sources",
        label: "TERIOCK.SHEETS.DocumentSettings.FIELDS.sources.legend",
      }, {
        icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.settings.documentBehavior, "solid"),
        id: "behavior",
        label: "TERIOCK.SHEETS.DocumentSettings.FIELDS.behavior.legend",
      }, {
        icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.settings.paths, "solid"),
        id: "paths",
        label: "TERIOCK.SHEETS.DocumentSettings.FIELDS.paths.legend",
      }],
    },
  };

  /**
   * Fields for each relevant tab.
   * @returns {Record<string, object[]>}
   */
  #getTabFields() {
    const doc = this.document;
    const slug = doc.constructor.getIdentifierSlug({ name: doc.name });
    const tabPaths = {
      behavior: Object.values(doc.system?.settings?.schema.fields ?? {}).map(f => f.fieldPath),
      paths: Object.values(TERIOCK.CONFIG.path).map(c => c.fieldPath).filter(p => doc.getFieldForProperty(p)),
      sources: doc._stats?.compendiumSource === undefined || doc.isSecret
        ? []
        : ["system.slug", "_stats.compendiumSource", "_stats.duplicateSource"],
    };
    const tabFields = {};
    for (const [id, paths] of Object.entries(tabPaths)) {
      if (!paths.length) { continue; }
      tabFields[id] = paths.map(path => ({
        field: doc.getFieldForProperty(path),
        generate: path === "system.slug" ? slug : undefined,
        localize: true,
        name: path,
        placeholder: path === "system.slug" ? slug : undefined,
        value: foundry.utils.getProperty(doc._source, path),
      }));
    }
    return tabFields;
  }

  /** @inheritDoc */
  get _titlePrefix() {
    return "TERIOCK.SYSTEMS.Common.MENU.configureDocument";
  }

  /** @inheritDoc */
  _configureRenderParts(options) {
    const parts = super._configureRenderParts(options);
    const tabs = this._getTabsConfig("primary").tabs.map(t => t.id);
    for (const { id } of this.constructor.TABS.primary.tabs) { if (!tabs.includes(id)) { delete parts[id]; } }
    if (tabs.length < 2) { delete parts.tabs; }
    return parts;
  }

  /** @inheritDoc */
  _getTabsConfig(group) {
    const config = super._getTabsConfig(group);
    if (group !== "primary") { return config; }
    const tabFields = this.#getTabFields();
    const tabs = config.tabs.filter(t => tabFields[t.id]);
    if (!tabs.some(t => t.id === this.tabGroups.primary)) { this.tabGroups.primary = tabs[0]?.id ?? null; }
    return { ...config, tabs };
  }

  /** @inheritDoc */
  async _prepareContext(options = {}) {
    return Object.assign(await super._prepareContext(options), { tabFields: this.#getTabFields() });
  }

  /** @inheritDoc */
  async _preparePartContext(partId, context, options) {
    context = await super._preparePartContext(partId, context, options);
    context.fields = context.tabFields[partId];
    context.tab = context.tabs?.[partId];
    context.tabClasses = "top-tabs";
    return context;
  }
}
