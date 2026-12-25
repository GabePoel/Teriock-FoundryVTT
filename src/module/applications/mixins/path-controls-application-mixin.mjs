import { createElement, makeIconClass, makeIconElement } from "../../utils/_module.mjs";

/**
 * @import { DocumentSheetV2 } from "@client/applications/api/_module.mjs";
 * @import { ContextMenuEntry } from "@client/applications/ux/context-menu.mjs";
 */

/**
 * Mixin that adds a menu for managing paths to form groups.
 * @template {MixinBase<typeof DocumentSheetV2>} T
 * @param {T} Base
 */
export default function PathControlsApplicationMixin(Base) {
  /**
   * @mixin
   * @property {TeriockDocument} document
   */
  class PathControlsApplication extends Base {
    /**
     * The path sets which the document supports.
     * @returns {string[]}
     */
    get _pathSets() {
      return Object.keys(TERIOCK.CONFIG.path).filter(k =>
        this.document.getFieldForProperty(TERIOCK.CONFIG.path[k].fieldPath)
      );
    }

    /**
     * Add path controls to each form group in an element and show whether its path is changed or fixed.
     * @param {HTMLElement} [element]
     */
    _addPathControls(element) {
      for (const group of element?.querySelectorAll(".form-group") ?? []) {
        const path = group.querySelector("[name]")?.getAttribute("name");
        if (!path || !this.document.getFieldForProperty(path)) { continue; }
        group.querySelector(".form-fields").append(
          createElement("button", {
            className: `icon inline-control teriock-path-controls ${
              makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.controls)
            }`,
            dataset: { disable: "false", path, tooltip: "APPLICATION.TOOLS.ToggleControls" },
            type: "button",
          }),
        );
        if (this.getPathSet("fixed").has(path)) {
          const icon = makeIconElement(TERIOCK.DISPLAY.icons.manifest.path.fixed, "light");
          icon.dataset.tooltip = "TERIOCK.SHEETS.UPDATE_STATUS.fixed";
          group.classList.add("teriock-form-fixed");
          group.querySelector(":scope > label").append(icon);
          continue;
        }
        if (!foundry.utils.hasProperty(this.document.overrides, path)) { continue; }
        group.classList.toggle("teriock-form-changed", game.settings.get("teriock", "highlightModifiedValues"));
        const name = this.document.getStringForProperty(path, { list: "unit" });
        if (!name) { continue; }
        group.querySelector(":scope > .form-fields").after(
          createElement("p", {
            className: "hint teriock-form-live",
            textContent: _loc("TERIOCK.FORMAT.PrefixedName", { name, prefix: _loc("TERIOCK.SHEETS.UPDATE.data") }),
          }),
        );
      }
    }

    /**
     * Change the values at some paths.
     * @param {Record<string, any>} changes
     * @returns {Promise<void>}
     */
    async _changePaths(changes) {
      await this.document.update(
        Object.fromEntries(Object.entries(changes).map(([path, value]) => [path, value === undefined ? _del : value])),
      );
    }

    /**
     * Get the context menu entries for a field's path.
     * @returns {ContextMenuEntry[]}
     */
    _getPathContextOptions() {
      return [
        {
          icon: TERIOCK.DISPLAY.icons.manifest.path.copy,
          label: "TERIOCK.SHEETS.CopyPath",
          onClick: async (_event, target) => {
            const text = target.dataset.path;
            await game.clipboard.copyPlainText(text);
            ui.notifications.info("TERIOCK.SHEETS.CopiedToClipboard", { format: { text } });
          },
        },
        {
          icon: TERIOCK.DISPLAY.icons.manifest.ui.reset,
          label: "SETTINGS.UI.ACTIONS.Reset",
          onClick: (_event, target) => this._resetPaths([target.dataset.path]),
          visible: target => {
            const path = target.dataset.path;
            const field = this.document.getFieldForProperty(path);
            return this.isEditable && !this.element.querySelector(`[name="${path}"]`)?.disabled
              && (!field?.required || field.getInitialValue() !== undefined);
          },
        },
        ...this._pathSets.flatMap(key =>
          ["on", "off"].map(state => ({
            ...TERIOCK.CONFIG.path[key][state],
            onClick: (_event, target) => this._togglePath(key, target.dataset.path),
            visible: target => this.isEditable && this.getPathSet(key).has(target.dataset.path) === (state === "off"),
          }))
        ),
      ];
    }

    /** @inheritDoc */
    async _onFirstRender(context, options) {
      await super._onFirstRender(context, options);
      this._createContextMenu(this._getPathContextOptions, ".teriock-path-controls", {
        eventName: "click",
        fixed: true,
        hookName: "getUpdaterPathContextOptions",
        parentClassHooks: false,
        relative: "target",
      });
    }

    /**
     * Reset paths to their initial values from the document's schema.
     * @param {string[]} paths
     * @returns {Promise<void>}
     */
    async _resetPaths(paths) {
      await this._changePaths(Object.fromEntries(paths.map(p => {
        if (p.startsWith("flags.")) { return [p, undefined]; }
        const field = this.document.getFieldForProperty(p);
        const { name, parent } = field ?? {};
        // TODO: Fix this kinda sussy two-level initial check that's added for initiative resets to work.
        return [p, parent?.initial ? parent.getInitialValue()[name] : field?.getInitialValue()];
      })));
    }

    /**
     * Toggle whether a path is in one of the document's path sets.
     * @param {string} key
     * @param {string} path
     * @returns {Promise<void>}
     */
    async _togglePath(key, path) {
      const paths = this.getPathSet(key);
      if (paths.has(path)) { paths.delete(path); }
      else { paths.add(path); }
      await this._changePaths({ [TERIOCK.CONFIG.path[key].fieldPath]: paths.toObject() });
    }

    /**
     * The current paths in one of the document's path sets.
     * @param {string} key
     * @returns {Set<string>}
     */
    getPathSet(key) {
      return new Set(foundry.utils.getProperty(this.document._source, TERIOCK.CONFIG.path[key].fieldPath));
    }
  }

  return PathControlsApplication;
}
