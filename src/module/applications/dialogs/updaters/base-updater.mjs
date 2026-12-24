import { createElement, makeIconClass } from "../../../utils/_module.mjs";
import { DocumentDialog } from "../../api/_module.mjs";

const { FormDataExtended } = foundry.applications.ux;

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

/**
 * Dialog for updating fields of a document.
 * @property {TeriockDocument} document
 */
export default class BaseUpdater extends DocumentDialog {
  /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
  static DEFAULT_OPTIONS = {
    actions: { reset: this._onReset, togglePath: this._onTogglePath },
    form: { closeOnSubmit: true, submitOnChange: false },
    position: { width: 450 },
    window: { contentClasses: ["standard-form"], minimizable: false, resizable: false },
  };

  /** @type {Record<string, HandlebarsTemplatePart>} */
  static PARTS = {
    form: { template: "teriock/shared/field-list-part" },
    footer: { template: "templates/generic/form-footer.hbs" },
  };

  /**
   * Reset this updater's form values to initial values from the document's schema.
   * @this {BaseUpdater}
   */
  static async _onReset() {
    for (const p of this._dataPaths) {
      if (p.startsWith("flags.")) {
        foundry.utils.setProperty(this._currentData, p, undefined);
        continue;
      }
      const field = this.document.getFieldForProperty(p);
      if (!field) { continue; }
      foundry.utils.setProperty(this._currentData, p, field.getInitialValue());
    }
    await this.render();
  }

  /**
   * Toggle whether a path is in one of the special sets of paths.
   * @param {MouseEvent} _event
   * @param {HTMLElement} target
   * @this {BaseUpdater}
   */
  static async _onTogglePath(_event, target) {
    const { path, pathSet } = target.dataset;
    const paths = this.getPathSet(pathSet);
    if (paths.has(path)) { paths.delete(path); }
    else { paths.add(path); }
    foundry.utils.setProperty(this._currentData, TERIOCK.CONFIG.path[pathSet].fieldPath, paths.toObject());
    await this.render();
  }

  /**
   * @inheritDoc
   * @param {Partial<ApplicationConfiguration & { TeriockDocument: document, paths?: string[] }>} options
   */
  constructor(options) {
    super(options);
    if (options.paths) { this.#dataPaths = options.paths; }
    this._currentData = {};
    for (const key of this._pathSets) {
      foundry.utils.setProperty(
        this._currentData,
        TERIOCK.CONFIG.path[key]?.fieldPath,
        foundry.utils.getProperty(this.document._source, TERIOCK.CONFIG.path[key]?.fieldPath),
      );
    }
    for (const p of this._dataPaths) {
      foundry.utils.setProperty(
        this._currentData,
        p,
        foundry.utils.deepClone(foundry.utils.getProperty(this.document, p.replace("system.", "system._source."))),
      );
    }
    this._currentData = foundry.utils.expandObject(this._currentData);
  }

  /** @type {string[]} */
  #dataPaths = [];

  /** @type {object} */
  _currentData;

  /**
   * The paths to initially get data for.
   * @returns {string[]}
   */
  get _dataPaths() {
    return this.#dataPaths;
  }

  /**
   * The paths to display at any given time.
   * @returns {string[]}
   */
  get _formPaths() {
    return this._dataPaths;
  }

  /**
   * The path sets which the document supports.
   * @returns {string[]}
   */
  get _pathSets() {
    return Object.keys(TERIOCK.CONFIG.path).filter(k =>
      this.document.getFieldForProperty(TERIOCK.CONFIG.path[k].fieldPath)
    );
  }

  /** @inheritDoc */
  get _titlePrefix() {
    return this.options.window.title || this.document.getFieldForProperty(this._formPaths[0])?.label
      || super._titlePrefix;
  }

  /**
   * Get the choices for a path based on some other data.
   * @param {string} path
   * @returns {object | null}
   */
  _getChoicesForPath(path) {
    return this.document.getFieldForProperty(path)?.choices;
  }

  /**
   * Keep the current data consistent.
   */
  _normalizeCurrentData() {}

  /** @inheritDoc */
  _onChangeForm(formConfig, event) {
    super._onChangeForm(formConfig, event);
    this._currentData = foundry.utils.mergeObject(
      this._currentData,
      this._processFormData(event, this.form, new FormDataExtended(this.form)),
    );
    this._normalizeCurrentData();
    this.render();
  }

  /** @inheritDoc */
  async _onFirstRender(context, options = {}) {
    await super._onFirstRender(context, options);
    this.element.querySelector("button[type='submit']")?.focus();
  }

  /**
   * Prepare context for a single field.
   * @param {string} path
   * @returns {object}
   */
  _prepareFieldContext(path) {
    const field = this.document.getFieldForProperty(path);
    let info;
    for (let f = field; f && !info; f = f.parent) { info = f.options?.info; }
    const fieldContext = {
      choices: this._getChoicesForPath(path),
      context: this.document.system?._inputContextKey ?? "actor",
      ...(info && { dataset: { info } }),
      field,
      localize: true,
      name: path,
      value: foundry.utils.getProperty(this._currentData, path),
    };
    if (field?.options?.units) { fieldContext.units = field.options.units; }
    return fieldContext;
  }

  /** @inheritDoc */
  async _preparePartContext(partId, context, options) {
    context = await super._preparePartContext(partId, context, options);
    if (partId === "form") { context.fields = this._formPaths.map(p => this._prepareFieldContext(p)); }
    if (partId === "footer") {
      context.buttons.push({
        action: "reset",
        icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.reset, "button"),
        label: "SETTINGS.UI.ACTIONS.Reset",
        type: "button",
      });
    }
    return context;
  }

  /** @inheritDoc */
  async _processSubmitData(event, form, submitData, options = {}) {
    foundry.utils.mergeObject(options, { teriock: { interactive: true } }, { overwrite: false });
    for (const p of this._formPaths) {
      if (!p.startsWith("flags.")) { continue; }
      const value = foundry.utils.getProperty(submitData, p);
      if (value === null || value === "" || value === false) { foundry.utils.setProperty(submitData, p, _del); }
    }
    for (const key of this._pathSets) {
      foundry.utils.setProperty(submitData, TERIOCK.CONFIG.path[key].fieldPath, this.getPathSet(key).toObject());
    }
    return super._processSubmitData(event, form, submitData, options);
  }

  /** @inheritDoc */
  _replaceHTML(result, content, options) {
    const pathSets = Object.fromEntries(this._pathSets.map(k => [k, this.getPathSet(k)]));
    result.form?.querySelectorAll(".form-fields").forEach(el => {
      const path = el.querySelector("[name]")?.getAttribute("name");
      for (const [pathSet, paths] of Object.entries(pathSets)) {
        const { icon, label } = TERIOCK.CONFIG.path[pathSet][paths.has(path) ? "on" : "off"];
        el.append(
          createElement("button", {
            className: `icon inline-control updater-toggle ${makeIconClass(icon)}`,
            dataset: { action: "togglePath", path, pathSet, tooltip: label },
          }),
        );
      }
    });
    super._replaceHTML(result, content, options);
  }

  /**
   * The current paths in one of the document's path sets.
   * @param {string} key
   * @returns {Set<string>}
   */
  getPathSet(key) {
    return new Set(foundry.utils.getProperty(this._currentData, TERIOCK.CONFIG.path[key].fieldPath));
  }
}
