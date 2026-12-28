import { DocumentSelector } from "../../../../applications/dialogs/_module.mjs";
import { BaseRoll } from "../../../../dice/rolls/_module.mjs";
import { mergeMetadata } from "../../../../utils/_module.mjs";
import { FormulaField } from "../../../fields/_module.mjs";
import WidgetPseudoDocument from "../../abstract/widget-pseudo-document/widget-pseudo-document.mjs";

const { fields } = foundry.data;

/**
 * @typedef {object} AdvancementContext
 * @property {TeriockActiveEffect|TeriockActor|TeriockItem} [parent] - What the document is being added to.
 * @property {object} [rollData] - Roll data for formulas. Defaults to that of the parent.
 * @property {object[]} [siblings] - Creation data of documents being added alongside this one.
 */

/**
 * A choice made while adding a document to something. It can be made again later.
 */
export default class BaseAdvancement extends WidgetPseudoDocument {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.ADVANCEMENT"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    documentName: "Advancement",
    icon: TERIOCK.DISPLAY.icons.manifest.pseudoDocument.advancement,
    typed: true,
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      description: new fields.HTMLField(),
      max: new FormulaField({ deterministic: true, initial: "", placeholder: _loc("COMMON.None") }),
      min: new FormulaField({ deterministic: true, initial: "1", placeholder: "0" }),
      name: new fields.StringField(),
      target: new fields.StringField({
        blank: false,
        choices: TERIOCK.CONFIG.advancement.targets,
        initial: "self",
        required: true,
      }),
    });
  }

  /**
   * Run the advancements from added documents that put their options on something else. These have to wait until their
   * documents exist because that's what determines their targets.
   * @param {(TeriockActiveEffect|TeriockItem)[]} documents
   * @returns {Promise<void>}
   */
  static async runExternal(documents) {
    const added = new Set(documents.flatMap(d => [d, ...(d.effects ?? [])]));
    const advancements = Array.from(added).filter(d => !d.isReference).flatMap(d => d.system.advancements?.active ?? [])
      .filter(a => a.isViewer && a.targetDocument && (a.isExternal || added.has(a.getNearestDocument().elder)));
    await this.runMultiple(advancements.map(a => a.uuid), { auto: true });
  }

  /**
   * Run advancements in order.
   * @param {UUID<Advancement>[]} uuids
   * @param {object} [options] - Options for `runOnDocument`.
   * @returns {Promise<void>}
   */
  static async runMultiple(uuids, options = {}) {
    for (const uuid of uuids) {
      await game.teriock.writeDialogSemaphore.add(async () => {
        const advancement = await fromUuid(uuid);
        await advancement?.runOnDocument(options);
      });
    }
  }

  /**
   * Ask which documents this created (or could create) should be deleted.
   * @param {(TeriockActiveEffect|TeriockItem)[]} documents
   * @returns {Promise<void>}
   */
  static async undoExternal(documents) {
    const deleted = new Set(documents.flatMap(d => [d, ...(d.effects ?? [])]));
    const advancements = Array.from(deleted).filter(d => !d.isReference).flatMap(d =>
      d.system.advancements?.contents ?? []
    ).filter(a => a.isViewer && a.isExternal && a.targetDocument);
    for (const [uuid, undone] of Map.groupBy(advancements, a => a.targetDocument.uuid)) {
      await game.teriock.writeDialogSemaphore.add(async () => {
        const target = await fromUuid(uuid);
        if (!target) { return; }
        const remaining = target.system.receivedAdvancements;
        const children = (await target.children.getContents()).filter(c =>
          foundry.utils.parseUuid(c.flags?.teriock?.createdBy, { relative: target })?.type === "Advancement"
          && undone.some(a => a.checkIfProvided(c)) && !remaining.some(a => a.checkIfProvided(c))
        );
        const selected = await DocumentSelector.selectMulti(children, {
          checked: children.map(c => c.uuid),
          hint: _loc("TERIOCK.ADVANCEMENT.DeleteHint"),
          icon: "fa-solid fa-trash",
          openable: true,
          silent: true,
          title: _loc("TERIOCK.ADVANCEMENT.DeleteTitle"),
        });
        if (!selected?.length) { return; }
        const operation = { teriock: { interactive: true } };
        await foundry.documents.modifyBatch(
          Array.from(
            Map.groupBy(selected, c => c.documentName),
            ([name, docs]) => target.getDeleteChildDocumentsOperation(name, docs.map(d => d.id), operation),
          ),
        );
      });
    }
  }

  /** @inheritDoc */
  static validateJoint(data) {
    super.validateJoint(data);
    if (data.max && Number(data.min) > Number(data.max)) { throw new Error(_loc("TERIOCK.WIDGET.MinAboveMax")); }
  }

  /** @inheritDoc */
  get _formPaths() {
    return ["name", "description", "target", "min", "max"];
  }

  /** @inheritDoc */
  get appliesToActor() {
    return false;
  }

  /**
   * The name of this combined with that of the document it belongs to.
   * @returns {string}
   */
  get fullName() {
    const title = this.getNearestDocument().fullName;
    return this.name ? _loc("TERIOCK.FORMAT.Subtitle", { subtitle: this.name, title }) : title;
  }

  /**
   * The image of the document this belongs to.
   * @returns {string}
   */
  get img() {
    return this.getNearestDocument().img;
  }

  /**
   * Whether options go on something other than the document this belongs to.
   * @returns {boolean}
   */
  get isExternal() {
    return this.targetDocument !== this.getNearestDocument();
  }

  /**
   * Whether this still needs a choice to be made.
   * @returns {boolean}
   */
  get isOpen() {
    return false;
  }

  /** @inheritDoc */
  get isViewer() {
    const document = this.getNearestDocument();
    return super.isViewer && !document.isSecret && (document.system.revealed !== false || game.user.isGM);
  }

  /** @inheritDoc */
  get subtitle() {
    return this.name;
  }

  /**
   * The document that options go on.
   * @returns {TeriockActiveEffect|TeriockActor|TeriockItem|null}
   */
  get targetDocument() {
    return this.getNearestDocument(TERIOCK.CONFIG.advancement.targets[this.target].documentName);
  }

  /** @inheritDoc */
  get toggles() {
    const { competence } = super.toggles;
    return competence ? { competence } : {};
  }

  /**
   * Whether a child is one of the options of this choice.
   * @param {TeriockActiveEffect|TeriockItem} _child
   * @returns {boolean}
   */
  checkIfOption(_child) {
    return false;
  }

  /**
   * Whether a child is one of the options of this choice. This also checks if it would be created by this if it was
   * missing.
   * @param {TeriockActiveEffect|TeriockItem} child
   * @returns {boolean}
   */
  checkIfProvided(child) {
    return this.checkIfOption(child);
  }

  /**
   * The most and fewest options that can be picked.
   * @param {AdvancementContext} [context]
   * @returns {{ max: number, min: number }}
   */
  getLimits({ parent, rollData = parent?.getRollData() ?? this.getRollData() } = {}) {
    const data = { ...rollData, ...this._getOwnRollData() };
    const evaluate = formula => Math.max(0, Math.floor(BaseRoll.minValue(formula || "0", data)));
    const max = this.max ? evaluate(this.max) : Infinity;
    return { max, min: Math.min(evaluate(this.min), max) };
  }

  /**
   * Make this choice if it needs to be made and write the result into data for a copy of this document.
   * @param {object} _data
   * @param {AdvancementContext} [_context]
   * @returns {Promise<boolean>} Whether the copy should still be created.
   */
  async runOnData(_data, _context = {}) {
    return true;
  }

  /**
   * Make this choice again on a document that already exists.
   * @param {object} [_options]
   * @param {boolean} [_options.auto] - Skip asking if there's nothing to decide.
   * @returns {Promise<void>}
   */
  async runOnDocument(_options = {}) {}
}
