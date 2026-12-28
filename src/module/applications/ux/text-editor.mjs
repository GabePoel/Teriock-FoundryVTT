import { validateIdentifier } from "../../data/fields/tools/validators.mjs";
import { toId } from "../../utils/_module.mjs";

const { TextEditor } = foundry.applications.ux;

/**
 * @import { DocumentHTMLEmbedConfig, EnrichmentOptions } from "@client/applications/ux/text-editor.mjs";
 */

/** @inheritDoc */
export default class TeriockTextEditor extends TextEditor {
  /**
   * Patched to allow for identifiers as well as UUIDs.
   * @inheritDoc
   */
  static async _embedContent(match, options = {}) {
    for (const part of match.groups.config.match(/(?:[^\s"]+|"[^"]*")+/g)) {
      const [key] = part.split("=");
      if (key === "identifier" || validateIdentifier(part, { strict: true })) {
        await game.teriock.identifiers.initializing;
      }
    }
    return super._embedContent(match, options);
  }

  /**
   * Patched to allow for identifiers as well as UUIDs.
   * @inheritDoc
   * @returns {DocumentHTMLEmbedConfig & { identifier?: Identifier }}
   */
  static _parseEmbedConfig(raw, options = {}) {
    /** @type {DocumentHTMLEmbedConfig & { identifier?: Identifier }} */
    const config = super._parseEmbedConfig(raw, options);
    if (!config.uuid) {
      if (config.identifier) { config.uuid = game.teriock.identifiers.get(config.identifier); }
      else if (validateIdentifier(config.values[0], { strict: true })) {
        const uuid = game.teriock.identifiers.get(config.values[0]);
        if (uuid) { config.uuid = uuid; }
      }
    }
    return config;
  }

  /**
   * Append a section to some HTML.
   * @param {string} html
   * @param {string} key
   * @param {string} text
   * @param {string} [title] - Heading to use in place of the section's configured label.
   * @returns {string}
   */
  static addSection(html, key, text, title) {
    const titleAttr = title ? ` data-title="${foundry.utils.escapeHTML(title)}"` : "";
    return `${html ?? ""}<section class="teriock-section" data-section="${key}"${titleAttr}>${text}</section>`;
  }

  /**
   * Clean the sections in some HTML.
   * @param {string} html
   * @returns {string}
   */
  static cleanSections(html) {
    const div = document.createElement("div");
    div.innerHTML = html ?? "";
    // Remove empty paragraphs.
    for (const p of div.querySelectorAll("p")) {
      if (!p.children.length && !p.textContent.trim()) { p.remove(); }
    }
    const merged = {};
    // Move all sections to the top level.
    for (const section of div.querySelectorAll("section[data-section]")) {
      const key = section.dataset.section;
      // Merge sections.
      if (merged[key]) { merged[key].append(...section.childNodes); }
      else {
        merged[key] = section;
        div.append(section);
      }
    }
    // Remove empty sections.
    div.querySelectorAll("section[data-section]:empty").forEach(s => s.remove());
    // Sort the sections consistently.
    const order = Object.keys(TERIOCK.CONFIG.section);
    const rank = node => {
      const key = node.dataset?.section;
      if (!key) { return -1; }
      return order.includes(key) ? order.indexOf(key) : order.length;
    };
    const nodes = Array.from(div.childNodes).filter(n => n.nodeType !== Node.TEXT_NODE || n.textContent.trim());
    div.replaceChildren(...nodes.sort((a, b) => rank(a) - rank(b)));
    return div.innerHTML;
  }

  /** @inheritDoc */
  static createAnchor({ attrs = {}, classes = [], dataset = {}, icon, name } = {}) {
    if (dataset.uuid && !dataset.hash && game.settings.get("teriock", "contentLinkTooltips")) {
      dataset.tooltipUuid = dataset.uuid;
      // Tooltip copying from the aria label is mainly for module compatibility.
      dataset.tooltip ||= attrs["aria-label"];
    }
    return super.createAnchor({ attrs, classes, dataset, icon, name });
  }

  /**
   * @inheritDoc
   * @param {string} content
   * @param {EnrichmentOptions & { rootId?: string }} [options]
   */
  static async enrichHTML(content, options = {}) {
    if (/data-section|teriock-collapsible/.test(content)) {
      const html = document.createElement("div");
      html.innerHTML = content;
      // Add localized titles to the sections.
      for (const section of html.querySelectorAll("section[data-section]:not(:has(> .teriock-section-title))")) {
        const entry = TERIOCK.CONFIG.section[section.dataset.section];
        if (!entry) { continue; }
        const title = document.createElement("div");
        title.className = "teriock-section-title";
        title.textContent = section.dataset.title || entry.title?.(options.relativeTo?.system) || entry.label;
        section.prepend(title);
        if (entry.derived) { section.classList.add("derived"); }
      }
      // Make collapsibles toggleable.
      const rootId = [options.relativeTo?.uuid, options.rootId].filterJoin("-");
      for (const [i, el] of html.querySelectorAll(".teriock-collapsible:not(.collapsible):has(> *)").entries()) {
        el.classList.add("collapsible", "collapsed");
        el.dataset.collapsibleId = rootId ? `${rootId}-collapsible-${i}` : toId(el.textContent, { hash: true });
        const [title, ...children] = el.children;
        title.dataset.action = "toggleCollapse";
        const body = document.createElement("div");
        body.className = "teriock-collapsible-content";
        body.append(...children);
        el.append(body);
      }
      content = html.innerHTML;
    }
    return super.enrichHTML(content, options);
  }

  /**
   * Set whether a section in some HTML is faded.
   * @param {string} html
   * @param {string} key
   * @param {boolean} faded
   * @returns {string}
   */
  static fadeSection(html, key, faded) {
    const attribute = `data-section="${key}"`;
    const fadedAttribute = `${attribute} data-faded="true"`;
    return (html ?? "").replaceAll(fadedAttribute, attribute).replaceAll(attribute, faded ? fadedAttribute : attribute);
  }

  /**
   * Get the contents of a section from some HTML.
   * @param {string} html
   * @param {string} key
   * @returns {string}
   */
  static getSection(html, key) {
    if (!html?.includes(`data-section="${key}"`)) { return ""; }
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.querySelector(`:scope > section[data-section="${key}"]`)?.innerHTML ?? "";
  }

  /**
   * Remove a section from some HTML.
   * @param {string} html
   * @param {string} key
   * @returns {string}
   */
  static removeSection(html, key) {
    if (!html?.includes(`data-section="${key}"`)) { return html; }
    const div = document.createElement("div");
    div.innerHTML = html;
    div.querySelectorAll(`:scope > section[data-section="${key}"]`).forEach(s => s.remove());
    return div.innerHTML;
  }

  /**
   * A wrapper for rendering templates with handlebars that ensures `TERIOCK` is always available.
   * @param {string} path
   * @param {object} data
   * @returns {Promise<string>}
   */
  static async renderTemplate(path, data) {
    await game.teriock.templatesReady;
    return foundry.applications.handlebars.renderTemplate(path, { ...data, TERIOCK });
  }
}
