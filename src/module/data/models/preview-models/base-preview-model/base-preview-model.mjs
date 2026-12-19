import { sortObjectEntries } from "../../../../helpers/localization.mjs";
import { createElement, getTypeLabel, objectMap, pathSorterFactory } from "../../../../utils/_module.mjs";
import { BaseDataModel } from "../../../abstract/_module.mjs";
import { TernaryField } from "../../../fields/_module.mjs";
import { choiceSetField } from "../../../fields/tools/builders.mjs";

const { fields } = foundry.data;
const { SearchFilter } = foundry.applications.ux;

/**
 * @import { AbstractFormInputElement } from "@client/applications/elements/_module.mjs";
 * @import { DataSchema } from "@common/abstract/_types.mjs";
 */

// TODO: Move previews to top module directory or move executions down because both are the same type of non-persisted

/**
 * Previews are used for sorting and filtering documents in sheets and are never stored to the database.
 * @todo Have each group be a DocumentCollection instead of an array and use normal search and SearchFilter handling.
 */
export default class BasePreviewModel extends BaseDataModel {
  /**
   * The sort option selected by default.
   * @returns {string}
   */
  static get defaultSortOption() {
    return "name";
  }

  /**
   * Sorters.
   * @returns {Record<string, Teriock.Sort.DocumentSorterEntry>}
   */
  static get sorters() {
    return {
      age: { label: "TERIOCK.COMMON.Age", sorter: pathSorterFactory("_stats.createdTime") },
      competence: { label: "TERIOCK.COMMON.Competence", sorter: pathSorterFactory("system.competence.raw") },
      kind: { label: "TERIOCK.SYSTEMS.Child.FIELDS.kind.label", sorter: pathSorterFactory("system.kindIndex") },
      manual: { label: "FOLDER.SortManual", sorter: pathSorterFactory("sort") },
      name: { label: "DOCUMENT.FIELDS.name.label", sorter: pathSorterFactory("name") },
    };
  }

  /**
   * Build a preview model from a {@link Teriock.Previews.PreviewConfig}.
   * @param {string} id
   * @param {Teriock.Previews.PreviewConfig} config
   * @param {TeriockDocumentSheet} app
   * @returns {BasePreviewModel}
   */
  static create(id, config, app) {
    const Model = config.model ?? this;
    return new Model({ ...config.data, id }, { parent: app.document });
  }

  /**
   * The display fields.
   * @returns {DataSchema}
   */
  static defineDisplay() {
    return {
      gapless: new fields.BooleanField({
        hint: "TERIOCK.SCHEMA.BlackGapless.hint",
        initial: false,
        label: "TERIOCK.SCHEMA.BlackGapless.label",
      }),
      size: new fields.StringField({
        blank: false,
        choices: TERIOCK.CONFIG.display.sizes,
        hint: "TERIOCK.SCHEMA.BlockSize.hint",
        initial: "medium",
        label: "TERIOCK.SCHEMA.BlockSize.label",
        nullable: false,
        required: true,
      }),
    };
  }

  /**
   * The filter fields.
   * @returns {DataSchema}
   */
  static defineFilters() {
    return {
      active: new TernaryField({ label: "TERIOCK.SHEETS.Common.TAGS.active" }),
      children: new TernaryField({ label: "EFFECT.TABS.children" }),
      duplicates: new TernaryField({ label: "TERIOCK.COMMON.Duplicates" }),
      fluent: new TernaryField({ label: "TERIOCK.SCHEMA.Competence.choices.2" }),
      kind: choiceSetField(TERIOCK.CONFIG.kind, { label: "TERIOCK.SYSTEMS.Child.FIELDS.kind.label" }),
      proficient: new TernaryField({ label: "TERIOCK.SCHEMA.Competence.choices.1" }),
    };
  }

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      display: new fields.SchemaField(this.defineDisplay()),
      filters: new fields.SchemaField(this.defineFilters()),
      id: new fields.StringField(),
      search: new fields.StringField(),
      sort: new fields.SchemaField({
        ascending: new fields.BooleanField({ initial: true }),
        option: new fields.StringField({
          blank: false,
          choices: sortObjectEntries(objectMap(this.sorters, (s) => s.label, { localize: true })),
          initial: this.defaultSortOption,
          required: true,
        }),
      }),
      toggles: new fields.SchemaField({
        block: new fields.BooleanField(),
        filter: new fields.BooleanField(),
        sort: new fields.BooleanField(),
      }),
    });
  }

  /**
   * Get the render context for a preview's add button.
   * @param {Teriock.Previews.PreviewConfig} config
   * @param {TeriockDocumentSheet} app - The sheet the preview belongs to.
   * @returns {Teriock.Previews.PreviewAddButtonContext | null}
   */
  static resolveAddButton({ addButton: add, types: shown }, app) {
    if (!add) { return null; }
    const shouldShow = add.types ?? shown;
    const resolved = typeof shouldShow === "function" ? shouldShow(app) : shouldShow;
    const { childTypes } = app.document.system;
    const types = (resolved ?? (add.type ? [add.type] : []))?.filter(t => t && (!childTypes || childTypes.includes(t)))
      ?? [];
    if (!types.length) { return null; }
    const dataType = types.includes(add.type) ? add.type : (types.length === 1 ? types[0] : null);
    const tooltip = add.label
      ? _loc(add.label)
      : dataType
      ? _loc("TERIOCK.SHEETS.Common.PREVIEW.addType", { type: getTypeLabel(dataType) ?? dataType })
      : _loc("TERIOCK.SHEETS.Common.PREVIEW.addChildDocument");
    return { dataType, dataTypes: types.join(","), tooltip };
  }

  constructor(...args) {
    super(...args);
    this.#rootId = foundry.utils.randomID();
  }

  /** @type {string} */
  #rootId;

  /**
   * Prepare an array of documents for rendering.
   * @template T
   * @param {T[]} documents
   * @param {(doc: T) => Partial<Teriock.Embeds.EmbedParts>} [parts]
   * @returns {Teriock.Previews.RenderedPreviewEntry<T>[]}
   */
  #prepareDocuments(documents, parts) {
    const docs = Array.isArray(documents) ? documents : [];
    const rgx = this.#searchRegex();
    const ordered = this.sortDocuments(docs);
    const visible = new Set(this.filterDocuments(docs));
    return ordered.map(doc => ({
      doc,
      hidden: !visible.has(doc) || !this.matchesSearch(doc, rgx),
      parts: parts?.(doc),
    }));
  }

  /**
   * The regular expression matching the current search query.
   * @returns {RegExp|null}
   */
  #searchRegex() {
    const query = foundry.applications.ux.SearchFilter.cleanQuery(this.search ?? "");
    return query ? new RegExp(RegExp.escape(query), "i") : null;
  }

  /**
   * The add button, set by the sheet each render, or `null` when the preview has no add button.
   * @type {Teriock.Previews.PreviewAddButtonContext | null}
   */
  add = null;

  /**
   * The raw group definitions for this preview, set by the sheet each render.
   * @type {Teriock.Previews.PreviewGroup[]}
   */
  groups = [];

  /** @inheritDoc */
  get _formPaths() {
    return [...this._formPathsSelect.sort(this.fieldSorter), ...this._formPathsTernary.sort(this.fieldSorter)];
  }

  /**
   * Paths for fields that will be displayed as select inputs.
   * @returns {string[]}
   */
  get _formPathsSelect() {
    return ["filters.kind"];
  }

  /**
   * Paths for fields that will be displayed as ternary inputs.
   * @returns {string[]}
   */
  get _formPathsTernary() {
    const paths = ["filters.active", "filters.duplicates", "filters.fluent", "filters.proficient"];
    if (this.relativeTo && this.relativeTo?.documentName === "Actor") { paths.push("filters.children"); }
    return paths;
  }

  /**
   * The filter-menu form HTML for this preview.
   * @returns {string}
   */
  get filterForm() {
    return this._getEditorFormsSync().outerHTML;
  }

  /**
   * The document this is relative to.
   * @returns {TeriockActiveEffect|TeriockActor|TeriockItem|null}
   */
  get relativeTo() {
    return this.parent;
  }

  /**
   * The groups to render, in DOM order.
   * @returns {Teriock.Previews.RenderedPreviewGroup[]}
   */
  get renderedGroups() {
    return (this.groups ?? []).filter(group => !group.optional || group.docs?.length).map(group => ({
      docs: this.#prepareDocuments(group.docs ?? [], group.parts),
      empty: group.empty,
      sortable: this.sort.option === "manual" && (group.sortable ?? true),
    }));
  }

  /**
   * Check a ternary filter.
   * @param {boolean|null} filter
   * @param {*} value
   * @returns {boolean}
   */
  _checkTernaryFilter(filter, value) {
    if (filter === null) { return true; }
    return (Boolean(filter) === Boolean(value));
  }

  /**
   * Check a value filter.
   * @param {Set<string|number>} filter
   * @param {*} value
   * @returns {boolean}
   */
  _checkValueFilter(filter, value) {
    if (!filter?.size) { return true; }
    if (value instanceof Set || Array.isArray(value)) { return filter.isSubsetOf(new Set(value)); }
    return filter.has(value);
  }

  /** @inheritDoc */
  _getEditorFormsSync(config = {}) {
    const container = createElement("div", { className: "teriock-form-container" });
    for (
      const pathsArrays of [this._formPathsSelect.sort(this.fieldSorter), this._formPathsTernary.sort(this.fieldSorter)]
    ) {
      if (!pathsArrays.length) { continue; }
      const group = createElement("div", { className: "ttable" });
      this._makeFormGroups(pathsArrays, config).forEach(fg => group.append(fg));
      container.append(group);
    }
    return container;
  }

  /** @inheritDoc */
  _makeFormGroup(path, groupConfig = {}, inputConfig = {}, config = {}) {
    const group = super._makeFormGroup(
      path,
      { ...groupConfig, classes: ["teriock-sheet-multi-select-label"], rootId: this.#rootId },
      { ...inputConfig, dataset: { disable: "false" }, name: `previews.${this.id}.${path}` },
      config,
    );
    const field = this.getFieldForProperty(path);
    if (
      field instanceof fields.StringField || field instanceof fields.NumberField || field instanceof fields.SetField
    ) {
      group.classList.remove("form-group");
      const label = group.querySelector("label");
      if (label) { label.className = "tsubtle"; }
    }
    const outerContainer = createElement("div", { className: "tgrid-item" });
    outerContainer.append(group);
    return outerContainer;
  }

  /**
   * Apply this preview in-place by editing the DOM.
   * @param {HTMLElement} element
   */
  apply(element) {
    const rgx = this.#searchRegex();
    element?.querySelectorAll(`[data-preview-search-for="${this.id}"]`).forEach(el =>
      el.classList.toggle(
        "hidden",
        Boolean(rgx) && !foundry.applications.ux.SearchFilter.testQuery(rgx, el.dataset.searchName ?? ""),
      )
    );
    const results = element?.querySelector(`.teriock-block-results[data-preview-search-key="${this.id}"]`);
    if (!results) { return; }
    const rendered = this.renderedGroups;
    const sizes = Object.keys(TERIOCK.CONFIG.display.sizes);
    results.querySelectorAll(":scope .teriock-block-container").forEach((container, i) => {
      const group = rendered[i];
      if (!group) { return; }
      const noResults = container.querySelector(":scope > .no-results");
      const cards = new Map();
      container.querySelectorAll(":scope > .teriock-block[data-uuid]").forEach(card =>
        cards.set(card.dataset.uuid, card)
      );
      for (const { doc, hidden } of group.docs) {
        const card = cards.get(doc.uuid);
        if (!card) { continue; }
        card.classList.toggle("hidden", hidden);
        container.insertBefore(card, noResults);
      }
      container.classList.toggle("gapless", this.display.gapless);
      for (const size of sizes) { container.classList.toggle(size, size === this.display.size); }
      container.toggleAttribute("data-sort-container", group.sortable);
      container.toggleAttribute("data-sort-descending", !this.sort.ascending);
    });
  }

  /**
   * Bind this preview's interactive controls within the sheet element.
   * @param {HTMLElement} element - The sheet root element containing this preview.
   */
  bind(element) {
    if (!element) { return; }
    if (element.querySelector(`.teriock-block-search[data-preview-search-key="${this.id}"]`)) {
      new SearchFilter({
        contentSelector: `.teriock-block-results[data-preview-search-key="${this.id}"]`,
        initial: this.search,
        inputSelector: `.teriock-block-search[data-preview-search-key="${this.id}"]`,
        callback: (_event, query) => {
          this.updateSource({ search: query });
          this.apply(element);
        },
      }).bind(element);
    }
    element.querySelectorAll(`[name^="previews.${this.id}."]`).forEach(el => {
      el.addEventListener("change", e => {
        /** @type {AbstractFormInputElement} */
        const input = e.target;
        const value = input.type === "checkbox" ? input.checked : input.value;
        this.updateSource({ [input.name.split(".").slice(2).join(".")]: value });
        this.apply(element);
      });
    });
  }

  /**
   * Filter an array of documents.
   * @param {(TeriockActiveEffect|TeriockItem)[]} documents
   * @returns {Generator<TeriockActiveEffect|TeriockItem, void, void>}
   */
  *filterDocuments(documents) {
    // Special handling for the duplicates filter since it has different
    // behavior depending on if it's on or off. If it's on, then all duplicate
    // documents should be shown. If it's off, then only the first instance of
    // each document should be shown.
    const knownIdentifiers = new Set();
    const duplicateIdentifiers = new Set();
    if (this.filters.duplicates === true) {
      const identifierCounts = {};
      for (const document of documents) {
        const identifier = document?.identifier;
        if (identifier) {
          identifierCounts[identifier] = (identifierCounts[identifier] || 0) + 1;
          if (identifierCounts[identifier] > 1) { duplicateIdentifiers.add(identifier); }
        }
      }
    }

    for (const document of documents) {
      let duplicateFilter = true;
      if (this.filters.duplicates === true) {
        // Show only the duplicate documents.
        duplicateFilter = duplicateIdentifiers.has(document?.identifier);
      } else if (this.filters.duplicates === false) {
        // Show only the first instance of any duplicate document.
        const identifier = document?.identifier;
        if (identifier) {
          duplicateFilter = !knownIdentifiers.has(identifier);
          knownIdentifiers.add(identifier);
        }
      }

      if (
        this._checkTernaryFilter(this.filters.active, document?.active)
        && this._checkTernaryFilter(this.filters.proficient, document?.system?.competence?.proficient)
        && this._checkTernaryFilter(this.filters.fluent, document?.system?.competence?.fluent)
        && this._checkValueFilter(this.filters.kind, document?.system?.kind)
        && duplicateFilter
        && (!this.relativeTo
          || this._checkTernaryFilter(
            this.filters.children,
            document?.sup && (document?.sup?.uuid !== this.relativeTo?.uuid),
          ))
      ) {
        yield document;
      }
    }
  }

  /**
   * Whether a document's name matches the current search query.
   * @param {*} document
   * @param {RegExp|null} [rgx]
   * @returns {boolean}
   */
  matchesSearch(document, rgx = this.#searchRegex()) {
    return !rgx || foundry.applications.ux.SearchFilter.testQuery(rgx, document?.name ?? "");
  }

  /**
   * Sort an array of documents according to the current sort settings.
   * @template T
   * @param {T[]} documents
   * @returns {T[]}
   */
  sortDocuments(documents) {
    if (!Array.isArray(documents) || documents.length === 0) { return []; }
    const { sorter } = this.constructor.sorters[this.sort.option] ?? {};
    const sorted = sorter ? [...documents].sort(sorter) : [...documents];
    return this.sort.ascending ? sorted : sorted.reverse();
  }
}
