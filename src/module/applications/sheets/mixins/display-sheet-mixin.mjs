import { makeIconClass, mixClasses, omit } from "../../../utils/_module.mjs";
import { PathControlsApplicationMixin } from "../../mixins/_module.mjs";

/**
 * @import { ApplicationConfiguration, ApplicationTabsConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 * @import { BaseSheet } from "@client/applications/sheets/_module.mjs";
 */

/**
 * Mixin that displays a document on overview, details, and widgets tabs.
 * @template {MixinBase<typeof BaseSheet>} T
 * @param {T} Base
 */
export default function DisplaySheetMixin(Base) {
  /**
   * @mixes PathControlsApplication
   * @mixin
   */
  class DisplaySheet extends mixClasses(Base, PathControlsApplicationMixin) {
    /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
    static DEFAULT_OPTIONS = { classes: ["unpadded"], position: { height: 600, width: 580 } };

    /** @type {Record<string, HandlebarsTemplatePart & Teriock.Sheet._TemplatePart>} */
    static PARTS = {
      header: { template: "teriock/sheets/shared/top", templates: ["templates/generic/tab-navigation.hbs"] },
      overview: {
        scrollable: [""],
        template: "teriock/sheets/shared/overview-tab",
        teriock: { previews: ["children"] },
      },
      details: { scrollable: [".scrollable.active"], template: "teriock/sheets/shared/details-tab" },
      widgets: { scrollable: [".scrollable.active"], template: "teriock/sheets/shared/widgets-tab" },
    };

    /** @type {Record<string, Partial<ApplicationTabsConfiguration>>} */
    static TABS = {
      ...super.TABS,
      sheet: {
        initial: "overview",
        labelPrefix: "EFFECT.TABS",
        tabs: [{ icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.description, "solid"), id: "overview" }, {
          icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.details, "solid"),
          id: "details",
        }, { icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.pseudoDocument.widget, "solid"), id: "widgets" }],
      },
    };

    /**
     * Details fields grouped into sections and fieldsets.
     * @returns {object[]}
     */
    #prepareDetailsSections() {
      const toContext = f => ({
        choices: f.choices,
        context: this.document.system._inputContextKey,
        dataset: this._pathSets.length ? omit(f.dataset, ["action"]) : f.dataset,
        disabled: f.disabled || !this.isEditable,
        field: f.schema,
        hint: f.hint,
        label: f.label,
        localize: true,
        model: f.model,
        name: f.path,
        placeholder: f.placeholder,
        value: f.value,
      });
      const byGroup = Map.groupBy(
        this._expandFields(this.document.system._displayInputs).filter(f => f.schema),
        f => f.group ?? "general",
      );
      const toContexts = (fields, sort) => {
        const contexts = fields.map(toContext);
        return sort ? contexts.sort((a, b) => a.label.localeCompare(b.label, game.i18n.lang)) : contexts;
      };
      const sections = Object.entries(TERIOCK.CONFIG.display.groups).filter(([id]) => byGroup.has(id)).map(
        ([id, { icon, label, sort }]) => {
          const { "": fields = [], ...fieldsets } = Object.groupBy(byGroup.get(id), f => f.fieldset ?? "");
          return {
            fields: toContexts(fields, sort),
            fieldsets: Object.entries(TERIOCK.CONFIG.display.fieldsets).filter(([key]) => fieldsets[key]).map((
              [key, config],
            ) => ({ fields: toContexts(fieldsets[key], config.sort), label: config.label })),
            group: "details",
            icon: makeIconClass(icon, "solid"),
            id,
            label,
          };
        },
      );
      const active = sections.find(s => s.id === this.tabGroups.details) ?? sections[0];
      if (active) {
        Object.assign(active, { active: true, cssClass: "active" });
        this.tabGroups.details = active.id;
      }
      return sections;
    }

    /** @inheritDoc */
    _configureRenderParts(options) {
      const parts = super._configureRenderParts(options);
      const tabs = this._getTabsConfig("sheet").tabs.map(t => t.id);
      for (const { id } of this.constructor.TABS.sheet.tabs) { if (!tabs.includes(id)) { delete parts[id]; } }
      return parts;
    }

    /** @inheritDoc */
    _getTabsConfig(group) {
      const config = super._getTabsConfig(group);
      if (group !== "sheet" || !foundry.utils.isEmpty(this._widgetCollections)) { return config; }
      return { ...config, tabs: config.tabs.filter(t => t.id !== "widgets") };
    }

    /** @inheritDoc */
    async _prepareContext(options = {}) {
      const panel = await this.document.toPanel();
      return Object.assign(await super._prepareContext(options), {
        chips: (await panel.prepareContext({ associations: false, blocks: false })).chips,
        displayFields: await this._prepareTextFields(),
        displayTips: this.document.system.getVisibleTips("sheets"),
      });
    }

    /** @inheritDoc */
    async _preparePartContext(partId, context, options) {
      context = await super._preparePartContext(partId, context, options);
      context.tab = context.tabs?.[partId];
      if (partId === "details") { context.detailsSections = this.#prepareDetailsSections(); }
      return context;
    }

    /** @inheritDoc */
    _replaceHTML(result, content, options) {
      // TODO: Find a better way to decide when path controls happen.
      if (this._pathSets.length) { this._addPathControls(result.details); }
      super._replaceHTML(result, content, options);
    }
  }

  return DisplaySheet;
}
