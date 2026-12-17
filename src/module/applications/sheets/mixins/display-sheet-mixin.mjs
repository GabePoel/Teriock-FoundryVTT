const { ImagePopout } = foundry.applications.apps;

/**
 * @import { ApplicationConfiguration, ApplicationRenderOptions } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 * @import { BaseSheet } from "@client/applications/sheets/_module.mjs";
 */

/**
 * Mixin that displays the parts of sheets configured in document systems.
 * @template {MixinBase<typeof BaseSheet>} T
 * @param {T} Base
 */
export default function DisplaySheetMixin(Base) {
  /** @mixin */
  class DisplaySheet extends Base {
    /**
     * Apply the selected add option.
     * @param {PointerEvent} _event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     * @this {DisplaySheet}
     */
    static async #onAddOption(_event, target) {
      const option = this.#addOptions.find(o => o.id === target.previousElementSibling.value);
      if (this.isEditable && option) { await this.document.update(option.update); }
    }

    /**
     * Open the image for this document.
     * @returns {Promise<void>}
     */
    static async #onOpenImage() {
      await new ImagePopout({ src: this.document.img, window: { title: "TERIOCK.SYSTEMS.Child.MENU.imagePreview" } })
        .render(true);
    }

    /** @type {Record<string, HandlebarsTemplatePart & Teriock.Sheet._TemplatePart>} */
    static CONTENT_PARTS = {
      content: {
        template: "teriock/sheets/shared/content",
        templates: ["templates/generic/tab-navigation.hbs"],
        teriock: { previews: ["children"] },
      },
    };

    /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
    static DEFAULT_OPTIONS = {
      actions: { addOption: this.#onAddOption, openImage: this.#onOpenImage },
      classes: ["unpadded"],
    };

    /** @type {Record<string, HandlebarsTemplatePart>} */
    static HEADER_PARTS = { header: { template: "teriock/sheets/shared/top" } };

    /** @type {Record<string, HandlebarsTemplatePart>} */
    static MENU_PARTS = {
      menu: { template: "teriock/sheets/shared/menu", templates: ["templates/generic/tab-navigation.hbs"] },
    };

    /** @type {Record<string, HandlebarsTemplatePart & Teriock.Sheet._TemplatePart>} */
    static DISPLAY_PARTS = { ...this.HEADER_PARTS, ...this.MENU_PARTS, ...this.CONTENT_PARTS };

    /**
     * Options for adding fields and values from the sheet menu.
     * @type {Teriock.Display.DisplayAddOption[]}
     */
    #addOptions = [];

    /**
     * Prepare display tags.
     * @param {Teriock.Display.DisplayTag[]} tags
     * @returns {Teriock.Display.FancyDisplayTag[]}
     */
    #expandTags(tags) {
      const defaultTooltip = _loc("TERIOCK.SHEETS.Child.DISPLAY.defaultTagTooltip");
      return tags.map(t =>
        typeof t === "string"
          ? { label: _loc(t), tooltip: defaultTooltip }
          : { label: _loc(t.label), tooltip: _loc(t.tooltip) }
      );
    }

    /**
     * Prepare menu toggles, inputs, add options, etc.
     * @returns {object[]}
     */
    #prepareMenuSections() {
      const { groups, subgroups } = TERIOCK.CONFIG.display;
      this.#addOptions = this.document.system._displayAddOptions.map(o => ({ ...o, label: _loc(o.label) }));
      const fields = [
        ...this._expandFields(this.document.system._displayToggles).map(f => ({ ...f, kind: "toggles" })),
        ...this._expandFields(this.document.system._displayInputs).map(f => ({
          ...f,
          kind: f.schema instanceof foundry.data.fields.SetField ? "sets" : "inputs",
        })),
        ...this.#addOptions.map(o => ({ ...o, kind: "adds" })),
      ];
      const order = Object.keys(groups);
      const sections = [...Map.groupBy(fields, f => f.group ?? "general")].sort(([a], [b]) =>
        order.indexOf(a) - order.indexOf(b)
      ).map(([id, group]) => {
        group.sort((a, b) => (a.label ?? "").localeCompare(b.label ?? "", game.i18n.lang));
        const { adds = [], inputs, sets, toggles } = Object.groupBy(group, f => f.kind);
        return {
          adds: adds.map(({ id, label, subgroup }) => ({ group: subgroups[subgroup ?? "overview"], label, value: id })),
          group: "menu",
          id,
          inputs: [sets, inputs].filter(Boolean),
          label: groups[id],
          toggles,
        };
      });
      const active = sections.find(s => s.id === this.tabGroups.menu) ?? sections[0];
      if (active) {
        active.cssClass = "active";
        this.tabGroups.menu = active.id;
      }
      return sections;
    }

    /** @inheritDoc */
    _assignScrollableIds(root = this.element) {
      super._assignScrollableIds(root);
      // A dumb hack for when the scroll position jumps to the bottom below the menu.
      // TODO: Do a real fix some day.
      if (this.window?.content) { this.window.content.dataset.scrollableId ??= "window-content"; }
    }

    /**
     * @inheritDoc
     * @param {ApplicationRenderOptions} options
     */
    _configureRenderOptions(options) {
      super._configureRenderOptions(options);
      if (this._tab !== "overview") { options.parts.findSplice(p => p === "menu"); }
    }

    /** @inheritDoc */
    async _prepareContext(options = {}) {
      const context = await super._prepareContext(options);
      await this._prepareDisplayFields(context);
      context.displayTags = this.#expandTags(this.document.system._displayTags);
      return context;
    }

    /**
     * Prepare display fields.
     * @param {object} context
     * @returns {Promise<void>}
     */
    async _prepareDisplayFields(context) {
      context.menuSections = this.#prepareMenuSections();
      context.displayFields = await this._prepareTextFields();
      context.displayTips = this.document.system.getVisibleTips("sheets");
      context.bars = this._tab === "overview" ? this.constructor.BARS : [];
    }
  }

  return DisplaySheet;
}
