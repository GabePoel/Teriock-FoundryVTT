import { TeriockTextEditor } from "../../applications/ux/_module.mjs";
import { PanelDataMixin } from "../../data/mixins/_module.mjs";
import { mixClasses, pathSorterFactory } from "../../utils/_module.mjs";
import TeriockChatMessage from "../chat-message/chat-message.mjs";
import { BaseDocumentMixin } from "../mixins/_module.mjs";

const { RollTable } = foundry.documents;

/**
 * The Teriock RollTable implementation.
 * @extends {RollTable}
 * @mixes BaseDocument
 * @mixes PanelData
 * @implements {Teriock.Functionality.Usable}
 */
export default class TeriockRollTable extends mixClasses(RollTable, BaseDocumentMixin, PanelDataMixin) {
  /**
   * Format a roll table result range for display in associations.
   * @param {number[]} [range]
   * @returns {string}
   */
  static formatResultRange(range) {
    if (!range?.length) { return ""; }
    const [min, max] = range;
    if (min === max) { return String(min); }
    return `${min}\u2013${max}`;
  }

  /** @inheritDoc */
  static async fromFolder(folder, options = {}) {
    return super.fromFolder(folder, { ...options, makeResultIdentifiers: true });
  }

  /** @inheritDoc */
  async _preCreate(data, options, user) {
    const yes = await super._preCreate(data, options, user);
    if (yes === false) { return false; }

    if (!options.makeResultIdentifiers) { return; }
    const clearUuid = game.settings.get("teriock", "dontDropUuidsInTables");
    for (const result of this.results) {
      if (result.type !== "document" || !result.documentUuid) { continue; }
      const entry = fromUuidSync(result.documentUuid);
      const documentClass = foundry.utils.getDocumentClass(foundry.utils.parseUuid(result.documentUuid)?.type);
      const documentIdentifier = entry && documentClass?.getIdentifier?.(entry);
      if (!documentIdentifier) { continue; }
      const updateData = { flags: { teriock: { documentIdentifier } } };
      if (clearUuid && documentIdentifier) { updateData.documentUuid = null; }
      result.updateSource(updateData);
    }
  }

  /**
   * All the documents in the results of this table.
   * @returns {Promise<TeriockDocument[]>}
   */
  async getAllContents() {
    const known = new Map();
    const queue = [this];
    while (queue.length) {
      const doc = queue.shift();
      if (known.has(doc.uuid)) { continue; }
      known.set(doc.uuid, doc);
      if (doc.documentName === "RollTable") { queue.push(...(await doc.getContents())); }
      else if (doc.documentName === "Folder") { queue.push(...(await doc.getAllContents())); }
    }
    return Array.from(known.values()).filter(d => !["Folder", "RollTable"].includes(d.documentName));
  }

  /**
   * The documents in the results of this table.
   * @returns {Promise<TeriockDocument[]>}
   */
  async getContents() {
    const out = await Promise.all(
      this.results.filter(r => r.type === "document").map(r => foundry.utils.fromUuid(r.documentUuid)),
    );
    return out.filter(Boolean);
  }

  /** @inheritDoc */
  async getPanelParts() {
    const results = [...this.results].sort(pathSorterFactory("range"));
    return Object.assign(await super.getPanelParts(), {
      associations: results.length && results.length <= 20
        ? [{
          cards: results.map(r => ({
            badge: TeriockRollTable.formatResultRange(r.range),
            id: r._id,
            img: r.img,
            makeTooltip: true,
            name: r.name || _loc("TERIOCK.COMMON.Unnamed"),
            type: r.documentName,
            uuid: r.uuid,
          })),
          icon: TERIOCK.DISPLAY.icons.manifest.document.tableResult,
          title: _loc("TERIOCK.DOCUMENTS.TableResult.base.plural"),
        }]
        : [],
      blocks: [{ text: this.description, title: this.getFieldForProperty("description").label }],
      chips: [
        this.formula
        && {
          icon: TERIOCK.DISPLAY.icons.manifest.ui.formula,
          label: _loc("TERIOCK.COMMON.Formula"),
          wrappers: [this.formula],
        },
      ].filter(Boolean),
      icon: TERIOCK.DISPLAY.icons.manifest.document.table,
    });
  }

  /**
   * @inheritDoc
   * @param {TeriockTableResult[]} results
   * @param {object} [options]
   * @param {BaseRoll} [options.roll]
   * @param {Partial<Teriock.Data.ChatMessageData>} [options.messageData]
   * @param {object} messageOptions
   * @version 371
   */
  async toMessage(results, { messageData = {}, messageOptions = {}, roll } = {}) {
    messageOptions.messageMode ??= game.settings.get("core", "messageMode");
    const flavorKey = `TABLE.DrawFlavor${results.length > 1 ? "Plural" : ""}`;
    messageData = foundry.utils.mergeObject({
      author: game.user.id,
      flags: { "core.RollTable": this.id },
      flavor: _loc(flavorKey, { name: foundry.utils.escapeHTML(this.name), number: results.length }),
      rolls: [],
      sound: roll ? CONFIG.sounds.dice : null,
      speaker: TeriockChatMessage.getSpeaker(),
      system: {
        activations: (await Promise.all(results.map(r => r.getActivations()))).flat(),
        origin: this.uuid,
        panels: await Promise.all(results.map(r => r.getPanelParts())),
      },
      type: "interactive",
    }, messageData);
    if (this.displayRoll && roll) { messageData.rolls.push(roll); }
    const panels = messageData.system.panels.filter(Boolean);
    if (this.description) {
      const text = await TeriockTextEditor.enrichHTML(this.description, { relativeTo: this });
      for (const panel of panels) {
        panel.blocks.push({ classes: [TERIOCK.DISPLAY.panels.styles.derived], text, title: this.name });
      }
    }
    messageData.system.panels = panels.map(p => new teriock.data.pseudoDocuments.Panel(p));
    return TeriockChatMessage.create(messageData, messageOptions);
  }

  /** @inheritDoc */
  async use(options = {}) {
    await this.draw(options);
  }
}
