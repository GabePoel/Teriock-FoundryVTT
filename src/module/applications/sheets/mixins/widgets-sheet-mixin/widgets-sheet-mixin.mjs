import { makeIcon, makeIconClass, mixClasses } from "../../../../utils/_module.mjs";
import { TeriockDragDrop } from "../../../ux/_module.mjs";
import * as parts from "./parts/_module.mjs";

/**
 * @import { ApplicationConfiguration, ApplicationRenderOptions, ApplicationTabsConfiguration } from "@client/applications/_types.mjs";
 * @import { Collection } from "@common/utils/_module.mjs";
 * @import * as hookEvents from "@client/hooks.mjs";
 */

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function WidgetsSheetMixin(Base) {
  /**
   * @mixes WidgetsSheetAdvancementsPart
   * @mixes WidgetsSheetChoicesPart
   * @mixes WidgetsSheetConstructionNodesPart
   * @mixes WidgetsSheetMorphPart
   * @mixes WidgetsSheetRegionBehaviorsPart
   * @mixin
   * @property {TeriockActiveEffect|TeriockActor|TeriockItem} document
   */
  class WidgetsSheet
    extends mixClasses(
      Base,
      parts.WidgetsSheetAdvancementsPart,
      parts.WidgetsSheetChoicesPart,
      parts.WidgetsSheetConstructionNodesPart,
      parts.WidgetsSheetMorphPart,
      parts.WidgetsSheetRegionBehaviorsPart,
    )
  {
    /**
     * Handle click events to copy the UUID of this PseudoDocument to clipboard.
     * @param {PointerEvent} event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     */
    static async #onCopyWidgetUuid(event, target) {
      const pseudo = await fromUuid(target.dataset.uuid);
      if (!pseudo) { return; }
      const id = event.button === 2 ? pseudo.id : pseudo.uuid;
      const type = event.button === 2 ? "ID" : "UUID";
      const label = _loc(`DOCUMENT.${pseudo.documentName}`);
      game.clipboard.copyPlainText(id);
      ui.notifications.info("DOCUMENT.IdCopiedClipboard", { format: { id, label, type } });
    }

    /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
    static DEFAULT_OPTIONS = {
      actions: {
        copyWidgetUuid: { buttons: [0, 2], handler: this.#onCopyWidgetUuid, suppressContextMenu: true },
        createWidget: this._onCreateWidget,
        deleteWidget: this._onDeleteWidget,
        editActiveQualifier: this._onEditActiveQualifier,
        setToggle: this._onSetToggle,
        toggleDisabledWidget: this._onToggleDisabledWidget,
      },
    };

    /** @type {Record<string, Partial<ApplicationTabsConfiguration>>} */
    static TABS = {
      ...super.TABS,
      widgets: {
        initial: "automations",
        labelPrefix: "EFFECT.TABS",
        tabs: [
          { icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.pseudoDocument.automation, "solid"), id: "automations" },
          { icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.pseudoDocument.affinity, "solid"), id: "affinities" },
          { icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.pseudoDocument.expiration, "solid"), id: "expirations" },
          {
            icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.pseudoDocument.advancement, "solid"),
            id: "advancements",
          },
        ],
      },
    };

    /**
     * Create a widget in one of the document's widget collections.
     * @param {PointerEvent} _event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     * @this {WidgetsSheet}
     */
    static async _onCreateWidget(_event, target) {
      const config = this._widgetCollections[target.dataset.collection];
      if (!config) { return; }
      const types = Object.keys(config.types);
      if (!types.length) { return; }
      await config.baseClass.createDialog({ sort: this.#nextSort(config.collection) }, { parent: this.document }, {
        types,
        window: { icon: makeIconClass(config.icon, "title") },
      });
    }

    /**
     * Delete a widget.
     * @param {PointerEvent} _event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     */
    static async _onDeleteWidget(_event, target) {
      const widget = await fromUuid(target.dataset.uuid);
      await widget?.deleteDialog({ modal: true });
    }

    /**
     * Edit a widget's active qualifier.
     * @param {PointerEvent} _event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     */
    static async _onEditActiveQualifier(_event, target) {
      const widget = await fromUuid(target.dataset.uuid);
      if (!widget) { return; }
      const editor = new foundry.applications.apps.FormulaEditor({
        context: widget._inputContextKey,
        formula: widget.activeQualifier,
        window: { title: widget.getFieldForProperty("activeQualifier")?.label },
      });
      editor.addEventListener("close", async () => {
        await widget.update({ activeQualifier: editor.formula });
      });
      await this.renderChild(editor);
    }

    /**
     * Toggle a term's inclusion within a set.
     * @param {PointerEvent} _event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     */
    static async _onSetToggle(_event, target) {
      const { path, term } = target.dataset;
      const set = new Set(foundry.utils.getProperty(this.document._source, path));
      if (!set.delete(term)) { set.add(term); }
      await this.document.update({ [path]: set.toObject() });
    }

    /**
     * Toggle whether a widget is disabled.
     * @param {PointerEvent} _event
     * @param {HTMLElement} target
     * @returns {Promise<void>}
     */
    static async _onToggleDisabledWidget(_event, target) {
      const widget = await fromUuid(target.dataset.uuid);
      await widget?.update({ disabled: !widget.disabled });
    }

    /**
     * The next sort value for a newly added widget in a collection.
     * @param {Collection<WidgetPseudoDocument>} collection
     * @returns {number}
     */
    #nextSort(collection) {
      return Math.max(0, ...collection.map(m => m.sort)) + CONST.SORT_INTEGER_DENSITY;
    }

    /** @inheritDoc */
    get _droppableDocumentNames() {
      return [...super._droppableDocumentNames, ...Object.keys(this.document.pseudoCollections)];
    }

    /**
     * Configuration for each widget collection that can be rendered on this document.
     * @returns {Record<string, Teriock.Sheet.WidgetCollectionConfig>}
     */
    get _widgetCollections() {
      if (this.document.isSecret) { return {}; }
      return Object.fromEntries(
        Object.entries(this.document.pseudoCollections).filter(([_documentName, collection]) =>
          collection.documentClass?.metadata?.tags?.widget && collection.types.length
        ).map(([documentName, collection]) => {
          const name = _loc(`DOCUMENT.${documentName}`);
          return [collection.field.name, {
            addLabel: _loc("TERIOCK.SHEETS.AddNamed", { name }),
            baseClass: collection.documentClass,
            collection,
            icon: TERIOCK.DISPLAY.icons.manifest.pseudoDocument[documentName.toLowerCase()]
              ?? TERIOCK.DISPLAY.icons.manifest.pseudoDocument.widget,
            id: collection.field.name,
            types: this.document.getFieldForProperty(this.document.metadata.pseudos[documentName])?.options?.types
              ?? {},
          }];
        }),
      );
    }

    /** @inheritDoc */
    _getDropRejections(options) {
      const { documentName, type } = options.document;
      return Object.assign(super._getDropRejections(options), {
        widget: () =>
          Object.hasOwn(this.document.pseudoCollections, documentName)
          && !Object.hasOwn(this._widgetCollectionFor(documentName)?.types ?? {}, type),
      });
    }

    /** @inheritDoc */
    _getTabsConfig(group) {
      const config = super._getTabsConfig(group);
      if (group !== "widgets" || !config) { return config; }
      const collections = this._widgetCollections;
      const tabs = config.tabs.filter(t => collections[t.id]);
      if (!tabs.some(t => t.id === this.tabGroups.widgets)) { this.tabGroups.widgets = null; }
      return { ...config, initial: tabs[0]?.id ?? null, tabs };
    }

    /** @inheritDoc */
    async _onDragOver(event) {
      await super._onDragOver(event);
      if (event.dataTransfer.dropEffect === "none" || this._fieldDropTarget(event)) { return; }
      const tabId = this._widgetCollectionFor(TeriockDragDrop.payload?.type)?.id;
      if (!tabId) { return; }
      this._revealDragTab("widgets", "sheet");
      this._revealDragTab(tabId, "widgets");
    }

    /** @inheritDoc */
    async _onDropData(event, dropData) {
      await super._onDropData(event, dropData);
      await this._onDropWidget(event, dropData);
    }

    /**
     * Create a widget from drop data on whichever of the document's widget collections it belongs to.
     * @param {DragEvent} _event
     * @param {Teriock.Application.DropData<WidgetPseudoDocument>} dropData
     * @returns {Promise<boolean>} Whether the drop was handled.
     */
    async _onDropWidget(_event, dropData) {
      const config = this._widgetCollectionFor(dropData.type);
      if (!config) { return false; }
      const pseudo = await config.baseClass.fromDropData(dropData);
      if (!pseudo || !this._validateDrop({ document: pseudo })) { return false; }
      await this.document.createPseudoDocuments(pseudo.documentName, [{
        ...pseudo.toObject(),
        sort: this.#nextSort(config.collection),
      }]);
      return true;
    }

    /** @inheritDoc */
    async _onFirstRender(context, options) {
      await super._onFirstRender(context, options);
      this._createContextMenu(
        () => [{
          icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.enable),
          label: _loc("TERIOCK.CHILD.Enable"),
          onClick: async (_ev, el) => {
            const widget = await fromUuid(el.dataset.uuid);
            await widget?.update({ disabled: false });
          },
          visible: el => this.isEditable && el.dataset.widgetDisabled === "true",
        }, {
          icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.disable),
          label: _loc("TERIOCK.CHILD.Disable"),
          onClick: async (_ev, el) => {
            const widget = await fromUuid(el.dataset.uuid);
            await widget?.update({ disabled: true });
          },
          visible: el => this.isEditable && el.dataset.widgetDisabled === "false",
        }, {
          icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.duplicate),
          label: _loc("SIDEBAR.Duplicate"),
          onClick: async (_ev, el) => {
            const uuid = el.dataset.uuid;
            if (!uuid) { return; }
            const widget = await fromUuid(uuid);
            await widget?.duplicate();
          },
          visible: () => this.isEditable,
        }, {
          icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.ui.delete),
          label: _loc("COMMON.Delete"),
          onClick: async (_ev, el) => {
            const uuid = el.dataset.uuid;
            if (!uuid) { return; }
            const widget = await fromUuid(uuid);
            await widget?.deleteDialog({ modal: true });
          },
          visible: () => this.isEditable,
        }],
        ".teriock-widget-header[data-uuid]",
        { eventName: "contextmenu", fixed: true, jQuery: false },
      );
    }

    /** @inheritDoc */
    async _prepareContext(options = {}) {
      const context = await super._prepareContext(options);
      const groups = Object.keys(this.constructor.TABS).filter(g => g !== "widgets");
      if (groups.length === 1) { context.tabs ??= this._prepareTabs(groups[0]); }
      const tabs = this._prepareTabs("widgets");
      context.widgetSections = await Promise.all(
        Object.values(this._widgetCollections).map(async config => {
          return {
            active: tabs[config.id]?.active ?? false,
            addLabel: config.addLabel,
            entries: await this._prepareWidgetEntries(config.collection),
            id: config.id,
          };
        }),
      );
      context.widgetsTabs = tabs;
      return context;
    }

    /**
     * Build the entries for a widget collection.
     * @param {Collection<WidgetPseudoDocument>} collection
     * @returns {Promise<Teriock.Sheet.WidgetEntry[]>}
     */
    async _prepareWidgetEntries(collection) {
      const config = { rootId: this.id };
      return Promise.all(collection.map(async widget => {
        return { formEditor: (await widget.getEditor(config)).outerHTML, tips: widget.formTips, widget };
      }));
    }

    /**
     * The widget collection a dropped document name belongs to, if any of them accept it.
     * @param {string} documentName
     * @returns {Teriock.Sheet.WidgetCollectionConfig|undefined}
     */
    _widgetCollectionFor(documentName) {
      if (!documentName) { return undefined; }
      return Object.values(this._widgetCollections).find(c => c.baseClass.metadata.documentName === documentName);
    }
  }

  return WidgetsSheet;
}

/**
 * Adds a right-click option to the delete button of widgets.
 * @param {WidgetsSheet} application
 * @param {HTMLElement} _element
 * @param {object} _context
 * @param {ApplicationRenderOptions} options
 * @see {@link hookEvents.renderApplicationV2}
 */
function addWidgetDebugListener(application, _element, _context, options) {
  if (!options.isFirstRender) { return; }
  application.element.addEventListener("contextmenu", async e => {
    const el = e.target.closest("[data-action=deleteWidget]");
    if (!el || !game.settings.get("teriock", "developerMode")) { return; }
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    const pseudo = await fromUuid(el.dataset.uuid);
    console.warn("Debug Pseudo");
    if (pseudo) { console.log("Pseudo-Document", pseudo); }
  }, { capture: true });
}
Hooks.on("renderWidgetsSheet", addWidgetDebugListener);
