import { createElement } from "../../../utils/_module.mjs";
import { ChildSheet } from "../utility-sheets/_module.mjs";

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 */

/**
 * Ability sheet.
 * @property {TeriockActiveEffect<"ability">} document
 */
export default class AbilitySheet extends ChildSheet {
  /** @type {Partial<ApplicationConfiguration & Teriock.Sheet._SheetConfiguration>} */
  static DEFAULT_OPTIONS = { classes: ["ability"] };

  /**
   * Reset elder sorcery theme classes and mask element.
   */
  #resetElderSorceryElements() {
    const content = this.window?.content;
    if (!content) { return; }
    content.classList.remove(...[...content.classList].filter(c => c.startsWith("es-")));
    const mask = content.querySelector(":scope > .es-mask-rotator");
    if (!this.document.system.provisions.has("elderSorcery")) {
      mask?.remove();
      return;
    }
    content.classList.add(this.document.system.elementClass);
    if (!mask) { content.prepend(createElement("div", { className: "es-mask-rotator" })); }
  }

  /** @inheritDoc */
  _replaceHTML(result, content, options) {
    super._replaceHTML(result, content, options);
    this.#resetElderSorceryElements();
  }
}
