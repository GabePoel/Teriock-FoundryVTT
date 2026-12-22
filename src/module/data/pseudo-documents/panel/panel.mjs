import { TeriockTextEditor } from "../../../applications/ux/_module.mjs";
import { createElement, makeIconElement, mergeMetadata, toClass, toId } from "../../../utils/_module.mjs";
import { associationsField, nullStringField } from "../../fields/tools/builders.mjs";
import { BasePseudoDocument } from "../abstract/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { EnrichmentOptions } from "@client/applications/ux/text-editor.mjs";
 */

export default class Panel extends BasePseudoDocument {
  /**
   * Wrap bare tables in a collapsible HTML block.
   * @param {string} html
   * @param {string} rootId
   * @param {object} [options]
   * @param {boolean} [options.collapsed=true]
   * @returns {string}
   */
  static #wrapPanelTables(html, rootId, options = {}) {
    const { collapsed = true } = options;
    if (!html || !html.includes("<table")) { return html; }
    const container = document.createElement("div");
    container.innerHTML = html;
    let index = 0;
    for (const table of container.querySelectorAll("table")) {
      if (table.closest(".teriock-panel-table")) { continue; }
      const tableId = `${rootId}-table-${index++}`;
      const spacer = createElement("div", {
        className: "teriock-panel-subsection-spacer",
        dataset: { scrollableId: tableId },
      });
      const wrap = createElement("div", {
        childNodes: [
          createElement("div", {
            childNodes: [
              createElement("div", {
                childNodes: [makeIconElement(TERIOCK.DISPLAY.icons.manifest.document.table, "light")],
                className: "teriock-panel-subsection-icon",
              }),
              createElement("div", { className: "teriock-panel-subsection-name", textContent: _loc("EDITOR.Table") }),
              createElement("div", {
                childNodes: [makeIconElement(TERIOCK.DISPLAY.icons.manifest.ui.menuOpen, "light")],
                className: "teriock-panel-subsection-expander",
              }),
            ],
            className: "teriock-panel-subsection-title",
            dataset: { action: "toggleCollapse" },
          }),
          createElement("div", { childNodes: [spacer], className: "teriock-panel-subsection-content" }),
        ],
        className: toClass(["teriock-panel-subsection teriock-panel-table collapsible", collapsed && "collapsed"]),
        dataset: { collapsibleId: tableId },
      });
      table.replaceWith(wrap);
      spacer.append(table);
    }
    return container.innerHTML;
  }

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { documentName: "Panel" });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      associations: associationsField(),
      blocks: new fields.ArrayField(
        new fields.SchemaField({
          classes: new fields.SetField(new fields.StringField(), { initial: () => [] }),
          gm: new fields.BooleanField(),
          text: new fields.HTMLField({ blank: true, nullable: true }),
          title: new fields.StringField(),
        }),
        { required: false, initial: () => [] },
      ),
      chips: new fields.ArrayField(
        new fields.SchemaField({
          icon: new fields.StringField({ initial: "", required: false }),
          label: new fields.StringField({ blank: true, nullable: true, required: false }),
          wrappers: new fields.ArrayField(new fields.StringField({ blank: true, nullable: true }), {
            required: false,
            initial: () => [],
          }),
        }),
        { required: false, initial: () => [] },
      ),
      classes: new fields.SetField(new fields.StringField(), { initial: () => [] }),
      collapsed: new fields.BooleanField({ blank: true }),
      color: new fields.ColorField({ blank: true, initial: null, nullable: true, required: false }),
      documentUuid: new fields.DocumentUUIDField({ blank: true, initial: null, nullable: true, required: false }),
      icon: nullStringField(),
      img: new fields.FilePathField({ categories: ["IMAGE", "VIDEO"] }),
      name: nullStringField(),
      tips: new fields.ArrayField(
        new fields.SchemaField({ level: new fields.StringField(), text: new fields.StringField() }),
        { required: false, initial: () => [] },
      ),
    });
  }

  /** @inheritDoc */
  static migrateData(source, options) {
    if (source.bars && !source.chips) { source.chips = source.bars; }
    return super.migrateData(source, options);
  }

  /**
   * Simplify display tags into the plain strings that panel chips use.
   * @param {Teriock.Display.DisplayTag[]} tags
   * @returns {string[]}
   */
  static simplifyTags(tags) {
    return tags.map(tag => {
      if (typeof tag === "string") { return _loc(tag); }
      if (typeof tag.label === "string") { return _loc(tag.label); }
      return "";
    });
  }

  /**
   * Wrap Documents as a Panel association.
   * @param {TeriockDocument[]} documents
   * @param {string} title
   * @param {string} [icon]
   * @param {object} [options]
   * @param {boolean} [options.draggable]
   * @param {boolean} [options.makeTooltip]
   * @returns {Teriock.Panels.PanelAssociation}
   */
  static toAssociation(documents, title, icon = TERIOCK.DISPLAY.icons.manifest.ui.document, options = {}) {
    return { cards: documents.map(d => this.toAssociationCard(d, options)), icon, title: _loc(title) };
  }

  /**
   * Wrap a Document as a Panel association card.
   * @param {TeriockDocument} document
   * @param {object} [options]
   * @param {boolean} [options.draggable]
   * @param {boolean} [options.makeTooltip]
   * @returns {Teriock.Panels.PanelAssociationCard}
   */
  static toAssociationCard(document, options = {}) {
    return {
      color: document.system?.color ?? document.color,
      documentUuid: document.uuid,
      draggable: options.draggable,
      icon: document.system?.tagIcon,
      img: document.img,
      makeTooltip: options.makeTooltip,
      name: document.fullName || document.name,
    };
  }

  /**
   * Make a separate panel chip for each display tag.
   * @param {string} icon
   * @param {string} label
   * @param {Teriock.Display.DisplayTag[]} tags
   * @returns {Teriock.Panels.PanelChip[]}
   */
  static toChips(icon, label, tags) {
    return tags.filter(Boolean).map(tag => ({
      icon: tag.icon ?? icon,
      label: _loc(label),
      wrappers: this.simplifyTags([tag]),
    }));
  }

  /**
   * Enriched panel context.
   * @param {Teriock.Panels.EnrichmentOptions & EnrichmentOptions} [options]
   * @returns {Promise<Teriock.Panels.PanelParts>}
   */
  async prepareContext(options = {}) {
    // Todo: Fix draggable handling. Maybe needs a new DragDrop handler?
    const context = Object.assign(this.toObject(), {
      collapsed: Boolean(options.collapsed ?? this.collapsed),
      color: this.color,
    });
    const { collapseTables = true, keepId = true, usePanelRelativeTo = true } = options;
    if (options.associations === false) { context.associations = []; }
    if (options.chips === false) { context.chips = []; }
    if (options.blocks === false) { context.blocks = []; }
    const chips = [];
    for (const chip of context.chips) {
      const wrappers = (chip?.wrappers || []).filter(Boolean);
      if (!wrappers.length) { continue; }
      chips.push({ icon: chip?.icon, label: chip?.label, wrappers });
    }
    await Promise.all(
      context.associations.flatMap(association =>
        association.cards.filter(card => card.documentUuid).map(async card => {
          const doc = await fromUuid(card.documentUuid);
          Object.assign(card, {
            draggable: doc?.isViewer,
            id: doc?.id,
            makeTooltip: doc?.isViewer,
            pack: doc?.pack,
            type: doc?.documentName,
          });
        })
      ),
    );
    context.chips = chips;
    if (!context._id || !keepId) {
      context._id = toId(`${this.documentUuid}-${this.name}-${this.img}-${this.icon}`, { hash: true });
    }
    options.relativeTo ??= usePanelRelativeTo ? await fromUuid(this.documentUuid) : null;
    options.secrets ??= options.relativeTo?.isOwner;
    context.blocks = await Promise.all(
      context.blocks.filter(b => game.user.isGM || !b.gm).map(async (b, i) => {
        b.text = await TeriockTextEditor.enrichHTML(b.text, options);
        b.text = Panel.#wrapPanelTables(b.text, `panel-${context._id}-block-${i}`, { collapsed: collapseTables });
        return b;
      }),
    );
    return context;
  }

  /**
   * Render a panel as an HTML element.
   * @param {Teriock.Panels.EnrichmentOptions & EnrichmentOptions} [options]
   * @returns {Promise<HTMLDivElement>}
   */
  async renderElement(options = {}) {
    return foundry.utils.parseHTML(await this.renderHTML(options));
  }

  /**
   * Render a panel as HTML.
   * @param {Teriock.Panels.EnrichmentOptions & EnrichmentOptions} [options]
   * @returns {Promise<string>}
   */
  async renderHTML(options = {}) {
    return TeriockTextEditor.renderTemplate("teriock/ui/panel", await this.prepareContext(options));
  }
}
