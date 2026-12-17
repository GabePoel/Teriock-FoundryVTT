import { createElement, makeIconClass } from "../../../utils/_module.mjs";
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
      resizable: false,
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

  /** @type {Record<string, Partial<ApplicationTabsConfiguration>>} */
  static TABS = {
    primary: {
      initial: "sources",
      labelPrefix: "TERIOCK.SHEETS.DocumentSettings.TABS",
      tabs: [{ icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.compendium, "solid"), id: "sources" }, {
        icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.settings.documentBehavior, "solid"),
        id: "behavior",
      }, { icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.settings.paths, "solid"), id: "paths" }],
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
        : [
          "system.slug",
          "_stats.compendiumSource",
          "_stats.duplicateSource",
          ...doc.system?.metadata?.tags.reference
            ? ["system.reference.wiki", "system.reference.url", "system.reference.license"]
            : [],
        ],
    };
    const placeholders = {
      "system.reference.license": _loc("TERIOCK.SYSTEMS.Reference.FIELDS.reference.license.placeholder"),
      "system.reference.url": _loc("TERIOCK.COMMON.None"),
      "system.reference.wiki": _loc("TERIOCK.COMMON.None"),
      "system.slug": slug,
    };
    const tabFields = {};
    for (const [id, paths] of Object.entries(tabPaths)) {
      if (!paths.length) { continue; }
      tabFields[id] = paths.map(path => ({
        field: doc.getFieldForProperty(path),
        generate: path === "system.slug" ? slug : undefined,
        hint: id === "sources" && path !== "system.slug" ? "" : undefined,
        localize: true,
        name: path,
        placeholder: placeholders[path],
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
  async _onRender(context, options) {
    await super._onRender(context, options);
    const license = this.element.querySelector("[name='system.reference.license']");
    if (!license || !options.parts.includes("sources")) { return; }
    const getUrl = () => TERIOCK.CONFIG.reference.licenses[license.value]?.url;
    const button = createElement("button", {
      ariaLabel: _loc("TERIOCK.SYSTEMS.Reference.MENU.viewLicense"),
      className: `icon ${makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.license, "button")}`,
      dataset: { tooltip: "TERIOCK.SYSTEMS.Reference.MENU.viewLicense" },
      type: "button",
    });
    button.addEventListener("click", () => window.open(getUrl(), "_blank"));
    license.addEventListener("change", () => {
      button.hidden = !getUrl();
    });
    button.hidden = !getUrl();
    license.querySelector(".input-group").append(button);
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
