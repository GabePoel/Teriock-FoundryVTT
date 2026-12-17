import { checkFieldVisibility, createElement } from "../../utils/_module.mjs";

/**
 * @import { DataModel, TypeDataModel } from "@common/abstract/_module.mjs";
 * @import { FormGroupConfig, FormInputConfig } from "@common/data/_types.mjs";
 */

/**
 * Mixin to ensure data models have access to the data they need.
 * @template {MixinBase<Constructor<DataModel | TypeDataModel>>} T
 * @param {T} Base
 */
export default function AccessDataMixin(Base) {
  /** @mixin */
  class AccessData extends Base {
    /**
     * Data model metadata.
     * @type {Teriock.Metadata.ModelMetadata}
     */
    static metadata = Object.freeze({ initialCompetence: 0, pseudos: {} });

    /**
     * Paths to forms to display in the editor.
     * @returns {(string|{ legend: string, paths: string[] })[]}
     */
    get _formPaths() {
      return [];
    }

    /**
     * A key for what roll editor context to use when building forms.
     * @returns {string}
     */
    get _inputContextKey() {
      return this.parent?._inputContextKey ?? "actor";
    }

    /**
     * This data model's actor.
     * @returns {TeriockActor}
     */
    get actor() {
      return this.parent?.actor;
    }

    /**
     * Data model metadata.
     * @returns {Teriock.Metadata.ModelMetadata}
     */
    get metadata() {
      return this.constructor.metadata;
    }

    /**
     * Forms that go into a simple editor for this data model.
     * @param {Teriock.Fields.EditorConfig} [config]
     * @returns {Promise<HTMLDivElement>}
     */
    async _getEditorForms(config = {}) {
      return this._getEditorFormsSync(config);
    }

    /**
     * Synchronously get forms that go into a simple editor for this data model.
     * @param {Teriock.Fields.EditorConfig} [config]
     * @returns {HTMLDivElement}
     */
    _getEditorFormsSync(config = {}) {
      const group = createElement("div", { className: "teriock-form-container standard-form" });
      this._makeFormGroups(this._formPaths, config).forEach(fg => group.append(fg));
      return group;
    }

    /**
     * Make a form group from the specified field path.
     * @param {string} path
     * @param {FormGroupConfig} groupConfig
     * @param {FormInputConfig} inputConfig
     * @param {Teriock.Fields.EditorConfig} [config]
     * @returns {HTMLDivElement}
     */
    _makeFormGroup(path, groupConfig = {}, inputConfig = {}, config = {}) {
      const field = this.getFieldForProperty(path);
      let info;
      for (let f = field; f && !info; f = f.parent) { info = f.options?.info; }
      const gc = { localize: true, rootId: [config.rootId, this.localPath].filterJoin("-") };
      const ic = {
        context: this._inputContextKey,
        dataset: { action: "openFieldUpdater", ...(info && { info }) },
        model: this,
        name: `${this.localPath}.${path}`,
        value: foundry.utils.getProperty(this, `_source.${path}`),
      };
      return field.toFormGroup(Object.assign(gc, groupConfig), Object.assign(ic, inputConfig));
    }

    /**
     * Make form groups from specified field paths.
     * @param {string[]} paths
     * @param {Teriock.Fields.EditorConfig} [config]
     * @returns {HTMLElement[]}
     */
    _makeFormGroups(paths, config = {}) {
      const visiblePaths = paths.filter(p =>
        typeof p === "object" || p === "hr" || checkFieldVisibility(this.getFieldForProperty(p), this)
      );
      const cleanedPaths = visiblePaths.filter((p, i) => p !== "hr" || visiblePaths[i - 1] !== "hr").filter((
        p,
        i,
        arr,
      ) => p !== "hr" || (i > 0 && i < arr.length - 1));
      return cleanedPaths.map(p => {
        if (p === "hr") { return document.createElement("hr"); }
        if (typeof p === "string") { return this._makeFormGroup(p, {}, {}, config); }
        const fieldset = createElement("fieldset", { className: "teriock-full-width teriock-form-container" });
        fieldset.append(
          createElement("legend", { textContent: _loc(p.legend) }),
          ...this._makeFormGroups(p.paths, config),
        );
        return fieldset;
      });
    }

    /**
     * A simple editor for this data model.
     * @param {Teriock.Fields.EditorConfig} [config]
     * @returns {Promise<HTMLDivElement>}
     */
    async getEditor(config = {}) {
      return this._getEditorForms(config);
    }

    /**
     * Roll data specific to this data model.
     * @returns {object}
     */
    getLocalRollData() {
      return {};
    }

    /**
     * Recursively fetch roll data.
     * @returns {object}
     */
    getRollData() {
      return this.parent?.getRollData() || {};
    }
  }

  return AccessData;
}
