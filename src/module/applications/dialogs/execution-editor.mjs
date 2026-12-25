import { FormulaField } from "../../data/fields/_module.mjs";
import { makeIconClass } from "../../utils/_module.mjs";
import { ResolvableDialog } from "../api/_module.mjs";
import DocumentSelector from "./document-selector.mjs";

const { FormDataExtended } = foundry.applications.ux;
const { fields } = foundry.data;

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 * @import { SchemaField } from "@common/data/fields.mjs";
 */

export default class ExecutionEditor extends ResolvableDialog {
  /**
   * Change the message mode.
   * @param {PointerEvent} _event
   * @param {HTMLButtonElement} target
   * @returns {Promise<void>}
   * @this {ExecutionEditor}
   */
  static async #onMessageMode(_event, target) {
    this.#execution._messageMode = target.dataset.mode;
    await this.render();
  }

  /** @type {Partial<ApplicationConfiguration>} */
  static DEFAULT_OPTIONS = {
    actions: { changeDocument: this._onChangeDocument, confirm: this._onConfirm, messageMode: this.#onMessageMode },
    classes: ["execution-editor"],
    form: { closeOnSubmit: false, submitOnChange: false },
    position: { width: 550 },
    tag: "form",
    window: { contentClasses: ["wide-toggles"] },
  };

  /** @type {Record<string, HandlebarsTemplatePart>} */
  static PARTS = {
    content: { scrollable: [""], template: "teriock/dialogs/execution-editor" },
    messageModes: { template: "teriock/ui/message-modes" },
    footer: { template: "templates/generic/form-footer.hbs" },
  };

  /**
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   * @returns {Promise<void>}
   * @this {ExecutionEditor}
   */
  static async _onChangeDocument(event, target) {
    event?.preventDefault();
    const control = /** @type {HTMLElement} */ target?.closest("[data-document-index]");
    const index = Number(control?.dataset.documentIndex);
    const entry = this.#documents[index];
    if (!entry?.editable || typeof entry.getChoices !== "function") { return; }
    const choices = await entry.getChoices();
    const name = _loc("TYPES.Item.armament");
    const options = {
      hint: entry.selectHint ?? _loc("TERIOCK.SELECT.NamedHint", { name: name.toLocaleLowerCase(game.i18n.lang) }),
      openable: true,
      textKey: this.#execution?.source?.system?.interaction === "attack"
        ? "system.summarizedAttack"
        : this.#execution?.source?.system?.interaction === "block"
        ? "system.summarizedBlock"
        : null,
      title: entry.selectTitle ?? _loc("TERIOCK.SELECT.Named", { name }),
    };
    const selected = entry.multi
      ? await DocumentSelector.selectMulti(choices, {
        ...options,
        checked: (entry.selected ?? []).map(d => d.uuid),
        locked: (entry.locked ?? []).map(d => d.uuid),
      })
      : await DocumentSelector.selectSingle(choices, {
        ...options,
        auto: false,
        checked: entry.document?.uuid,
        nullable: entry.nullable,
      });
    if (selected === false || (selected === null && !entry.nullable)) { return; }
    if (typeof entry.update === "function") { await entry.update(selected); }
    await this.render();
  }

  /**
   * @param {PointerEvent} event
   * @param {HTMLButtonElement} target
   * @returns {Promise<void>}
   * @this {ExecutionEditor}
   */
  static async _onConfirm(event, target) {
    event?.preventDefault();
    const name = target?.name;
    const button = this.#execution._dialogButtons.find(b => b.name === name);
    if (button?.callback) { button.callback(); }
    this._finish(true);
    await this.close();
  }

  /**
   * @param {BaseExecution} execution
   * @param {Partial<ApplicationConfiguration>} [config]
   */
  constructor(execution, config = {}) {
    super(config);
    this.#execution = execution;
    foundry.utils.setProperty(
      this.options,
      "window.title",
      _loc("TERIOCK.EXECUTION.OptionsTitle", { name: execution.name, use: _loc("TERIOCK.EXECUTION.Execution") }).trim(),
    );
    foundry.utils.setProperty(this.options, "window.icon", makeIconClass(execution.icon, "title"));
  }

  /** @type {BaseExecution} */
  #execution;

  /**
   * The execution's dialog documents from highest to lowest priority.
   * @returns {Teriock.Execution.ExecutionDialogDocumentEntry[]}
   */
  get #documents() {
    return this.#execution._dialogDocuments.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  }

  /**
   * Expand a form path into the paths of the inputs it renders. {@link SchemaField} renders sub-paths ina fieldset.
   * @param {string} path
   * @returns {string[]}
   */
  #expandPath(path) {
    const field = this.#execution.schema.getField(path);
    if (field instanceof fields.SchemaField) { return Object.keys(field.fields).map(k => `${path}.${k}`); }
    return [path];
  }

  /**
   * Build the render context for a single execution schema field.
   * @param {string} path
   * @returns {object}
   */
  #prepareFieldContext(path) {
    const field = this.#execution.schema.getField(path);
    const small = field instanceof fields.BooleanField;
    const numeric = field instanceof FormulaField || (field instanceof fields.NumberField && !field?.choices);
    return {
      classes: small ? ["slim", "tgrid-item"] : undefined,
      field,
      localize: true,
      name: path,
      placeholder: (path === "formula" && this.#execution.defaultFormula) || (numeric ? "0" : undefined),
      small,
      value: foundry.utils.getProperty(this.#execution._source, path),
    };
  }

  /**
   * The execution being edited.
   * @returns {BaseExecution}
   */
  get execution() {
    return this.#execution;
  }

  /** @inheritDoc */
  _onChangeForm(formConfig, event) {
    super._onChangeForm(formConfig, event);
    const form = /** @type {HTMLFormElement} */ (event.currentTarget);
    const submitted = new FormDataExtended(form).object;
    const changes = {};
    for (const path of this.#execution._formPaths.flatMap(p => this.#expandPath(p))) {
      if (path in submitted) { changes[path] = submitted[path]; }
    }
    this.#execution.updateSource(changes);
    this.render();
  }

  /** @inheritDoc */
  async _onFirstRender(context, options = {}) {
    await super._onFirstRender(context, options);
    const btn = this.#execution._dialogButtons.find(d => d.default);
    if (btn?.name) { this.element.querySelector(`.form-footer button[name=${btn.name}]`)?.focus(); }
  }

  /** @inheritDoc */
  async _onRender(context, options = {}) {
    await super._onRender(context, options);
    this.element.querySelectorAll(".teriock-block[data-uuid]").forEach(/** @param {HTMLElement} el */ el => {
      const uuid = el.dataset.uuid;
      fromUuid(uuid).then(doc => doc?.attachEmbedListeners?.(el, { application: this }));
    });
  }

  /** @inheritDoc */
  async _prepareContext(options = {}) {
    // TODO: Clean this up a little. It's a little much with small fields, normal fields, and fieldsets.
    /** @type {{ fields: object[], legend?: string }[]} */
    const sections = [];
    const smallFields = [];
    for (const path of this.#execution._formPaths) {
      if (path === "hr") { continue; }
      const field = this.#execution.schema.getField(path);
      if (field instanceof fields.SchemaField) {
        sections.push({
          fields: this.#expandPath(path).map(p => this.#prepareFieldContext(p)),
          legend: _loc(field.label),
        });
        continue;
      }
      const fieldContext = this.#prepareFieldContext(path);
      if (fieldContext.small) {
        smallFields.push(fieldContext);
        continue;
      }
      if (sections.at(-1)?.legend !== undefined || !sections.length) { sections.push({ fields: [] }); }
      sections.at(-1).fields.push(fieldContext);
    }
    smallFields.sort((a, b) => _loc(a.field.label).localeCompare(_loc(b.field.label), game.i18n.lang));
    const dialogDocuments = this.#documents;
    const multipleDocuments = dialogDocuments.length > 1;
    const documents = dialogDocuments.map((entry, index) => {
      return {
        editable: entry.editable,
        embedParts: entry.document?.embedParts ?? { title: _loc("COMMON.None") },
        index,
        label: entry.label,
        openable: entry.openable ?? true,
        showFooter: entry.editable || (multipleDocuments && Boolean(entry.label)),
        showLabel: multipleDocuments,
      };
    });
    return Object.assign(await super._prepareContext(options), {
      buttons: this.#execution._dialogButtons.map(button => ({
        type: "submit",
        ...button,
        icon: makeIconClass(button.icon || this.#execution.icon, "button"),
        label: _loc(button.label),
      })),
      documents,
      messageModes: Object.entries(CONFIG.ChatMessage.modes).map(([action, { icon, label }]) => {
        return { action, active: action === this.#execution._messageMode, icon, label };
      }),
      sections,
      smallFields,
    });
  }
}
