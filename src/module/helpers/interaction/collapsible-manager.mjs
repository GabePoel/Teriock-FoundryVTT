import { findMatchingElements } from "../../utils/_module.mjs";

/**
 * @import { ApplicationV2, DocumentSheetV2 } from "@client/applications/api/_module.mjs";
 */

/**
 * Allow for collapsible element toggling and synchronization on render.
 */
export default class CollapsibleManager {
  /**
   * States of collapsible elements to persist between renders.
   * @type {WeakMap<ApplicationV2, Map<string, boolean>>}
   */
  #states = new WeakMap();

  /**
   * Apply a collapse to every `.collapsible` element and every toggle control (`[data-collapsible-target]`) sharing the
   * same `collapsible-id` so they stay in sync.
   * @param {ParentNode} root
   * @param {string} collapsibleId
   * @param {boolean} collapsed
   */
  #apply(root, collapsibleId, collapsed) {
    for (const el of findMatchingElements(root, `.collapsible[data-collapsible-id="${collapsibleId}"]`)) {
      el.classList.toggle("collapsed", collapsed);
    }
    for (const control of findMatchingElements(root, `[data-collapsible-target="${collapsibleId}"]`)) {
      control.classList.toggle("collapse-toggle-open", !collapsed);
    }
  }

  /**
   * Get the collapsible ID from an HTML element.
   * @param {HTMLElement} element
   * @returns {string|null}
   */
  getId(element) {
    return element.dataset.collapsibleTarget
      ?? element.closest(".collapsible[data-collapsible-id]")?.dataset.collapsibleId ?? null;
  }

  /**
   * Toggle the collapse state of a clicked collapsible element.
   * @param {ApplicationV2} application
   * @param {PointerEvent} event
   * @param {HTMLElement} target
   */
  onToggle(application, event, target) {
    event.stopPropagation();
    if (event.target instanceof Element && event.target.closest("[data-collapsible-ignore]")) { return; }
    const collapsibleId = this.getId(target);
    if (collapsibleId) { this.toggle(application, collapsibleId, { target }); }
  }

  /**
   * Track and apply the collapsible states of an application.
   * @param {ApplicationV2} application
   */
  prepare(application) {
    if (this.#states.has(application)) { return; }
    this.#states.set(application, new Map());
    const replaceHTML = application._replaceHTML;
    application._replaceHTML = (result, ...args) => {
      const roots = result instanceof Element ? [result] : Object.values(result ?? {});
      for (const root of roots) { if (root instanceof Element) { this.reapply(application, root); } }
      return replaceHTML.call(application, result, ...args);
    };
  }

  /**
   * Re-apply every tracked collapsible state of an application.
   * @param {ApplicationV2} application
   * @param {ParentNode} [root]
   */
  reapply(application, root = application.element) {
    for (const [collapsibleId, collapsed] of this.#states.get(application)) {
      this.#apply(root, collapsibleId, collapsed);
    }
  }

  /**
   * Toggle the collapse state of a collapsible element.
   * @param {ApplicationV2} application
   * @param {string} collapsibleId
   * @param {object} [options]
   * @param {boolean} [options.collapsed]
   * @param {HTMLElement} [options.target]
   */
  toggle(application, collapsibleId, { collapsed, target } = {}) {
    const { element } = application;
    const root = (target instanceof Element && !element.contains(target)) ? target.getRootNode() : element;
    const states = this.#states.get(application);
    collapsed ??=
      !(states.get(collapsibleId)
        ?? root.querySelector(`.collapsible[data-collapsible-id="${collapsibleId}"]`)?.classList.contains("collapsed"));
    states.set(collapsibleId, collapsed);
    this.#apply(root, collapsibleId, collapsed);
    for (const button of root.querySelectorAll(`toggle-button[data-collapsible-target="${collapsibleId}"]`)) {
      button.value = !collapsed;
    }
  }
}

/**
 * Make every application track its collapsible elements.
 * @param {ApplicationV2} application
 * @see {preRenderApplicationV2}
 */
function prepareCollapsibles(application) {
  game.teriock.collapsibles.prepare(application);
}
Hooks.on("preRenderApplicationV2", prepareCollapsibles);

/**
 * Make collapsible elements work in every application.
 * @param {ApplicationV2} application
 * @see {renderApplicationV2}
 */
function activateCollapsibles(application) {
  const { actions } = application.options;
  const onToggle = (event, target) => game.teriock.collapsibles.onToggle(application, event, target);
  actions.toggleCollapse ??= onToggle;
  actions.toggleCollapseRightClick ??= { buttons: [2], handler: onToggle };
  game.teriock.collapsibles.reapply(application);
}
Hooks.on("renderApplicationV2", activateCollapsibles);

/**
 * If a prose-mirror element is disabled, then we can't toggle whether any enriched panels are collapsed. This is an
 * ugly hack that enables the element but disables the editor toggle button.
 * @param {DocumentSheetV2} application
 * @see {renderDocumentSheetV2}
 */
function enableDisabledEditors(application) {
  if (application.isEditable) { return; }
  // TODO: Remove this if this ever changes.
  for (const toggle of application.element.querySelectorAll("prose-mirror > button.toggle")) {
    toggle.parentElement.disabled = false;
    toggle.disabled = true;
  }
}
Hooks.on("renderDocumentSheetV2", enableDisabledEditors);
