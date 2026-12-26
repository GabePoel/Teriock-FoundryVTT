import { DocumentSelector } from "../../../../applications/dialogs/_module.mjs";
import { TeriockTextEditor } from "../../../../applications/ux/_module.mjs";
import { BaseRoll } from "../../../../dice/rolls/_module.mjs";
import { getSystemClass, mergeMetadata, mixClasses, omit } from "../../../../utils/_module.mjs";
import { FormulaField } from "../../../fields/_module.mjs";
import { localSelectionSchema } from "../../../fields/tools/builders.mjs";
import { SelectionPseudoDocumentMixin } from "../../mixins/_module.mjs";
import { BaseAdvancement } from "../abstract/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { AdvancementContext } from "../abstract/base-advancement.mjs";
 */

/**
 * Pick some number of children to import or keep on the parent document.
 * @extends {BaseAdvancement}
 * @mixes SelectionPseudoDocument
 */
export default class ChildrenAdvancement extends mixClasses(BaseAdvancement, SelectionPseudoDocumentMixin) {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.ADVANCEMENT.TYPES.children"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { type: "children" });

  /** @inheritDoc */
  static defineSchema() {
    return omit(Object.assign(super.defineSchema(), localSelectionSchema(), { unique: new fields.BooleanField() }), [
      "all",
      "auto",
      "localUuids",
      "multi",
      "random",
    ]);
  }

  /**
   * Whether any options could be from somewhere external to the document.
   * @returns {boolean}
   */
  get #hasElsewhere() {
    return this.globalUuids.size > 0 || this.globalIdentifiers.size > 0;
  }

  /**
   * The options this document already has.
   * @returns {Promise<(TeriockActiveEffect|TeriockItem)[]>}
   */
  async #getChosen() {
    const children = await this.getNearestDocument().children.getContents();
    return children.filter(c => this.checkIfOption(c));
  }

  /**
   * Get the identifiers of children that siblings have. The options of a sibling's open choices don't count.
   * @param {AdvancementContext} context
   * @returns {Promise<Set<Identifier>>}
   */
  async #getTaken({ parent, siblings = [] }) {
    const document = this.getNearestDocument();
    const existing = (await parent?.children.getType(document.type)) ?? [];
    const taken = await Promise.all(
      existing.filter(s => s.uuid !== document.uuid).map(async s => {
        const open = s.system.advancements.filter(a => a.isOpen);
        const children = await s.children.getContents();
        return children.filter(c => !open.some(a => a.checkIfOption(c))).map(c => c.identifier);
      }),
    );
    const added = siblings.filter(s => s.type === document.type).flatMap(
      s => [
        ...s.effects.filter(e => !e.system._sup),
        ...s.subs.map(d => typeof d === "string" ? fromUuidSync(d) : d),
        ...(s.children ?? []),
      ]
    );
    return new Set([...taken.flat(), ...added.map(d => document.constructor.getIdentifier(d))]);
  }

  /**
   * Ask which options to pick.
   * @param {object} config
   * @param {(TeriockActiveEffect|TeriockItem)[]} config.chosen - Options this document already has.
   * @param {AdvancementContext} config.context
   * @param {boolean} [config.auto] - Skip asking if there's nothing to decide.
   * @param {(TeriockActiveEffect|TeriockItem)[]} [config.others] - More options that aren't from elsewhere.
   * @returns {Promise<{ added: object[], removed: (TeriockActiveEffect|TeriockItem)[] }|null>} `null` if canceled
   */
  async #pickChildren({ auto = false, chosen, context, others = [] }) {
    const elsewhere = await this.getSelectableDocuments({ expandTables: false, relativeTo: null });
    const groups = Map.groupBy([...chosen, ...others, ...elsewhere], o => o.identifier);
    const options = Array.from(groups.values(), ([first]) => first);
    const limits = this.getLimits(context);
    const checked = chosen.length > limits.max ? [] : chosen;
    const min = Math.min(limits.min, options.length);
    const taken = this.unique ? await this.#getTaken(context) : new Set();
    const untaken = options.filter(o => (!auto && checked.includes(o)) || !taken.has(o.identifier));
    const choices = untaken.length < min ? options : untaken;
    const max = Math.min(limits.max, choices.length);
    const selected = auto && choices.length <= min
      ? choices
      : await DocumentSelector.selectMulti(choices, {
        checked: checked.map(c => c.uuid),
        hint: _loc("TERIOCK.ADVANCEMENT.SelectHint", { count: min === max ? min : `${min}–${max}` }),
        hintHtml: await TeriockTextEditor.enrichHTML(this.description, { relativeTo: this.getNearestDocument() }),
        max,
        min,
        multi: max > 1,
        noneLabel: min > 0 ? "TERIOCK.ADVANCEMENT.Skip" : "COMMON.None",
        nullable: auto || min === 0,
        openable: true,
        title: this._selectionTitle,
      });
    if (selected === false) { return null; }
    const picks = selected ?? [];
    if (picks.length < min) { return { added: [], removed: [] }; }

    const added = [];
    for (const pick of picks.filter(p => !chosen.includes(p))) {
      const data = pick.toObject(true);
      foundry.utils.setProperty(data, "system._sup", null);
      if (elsewhere.includes(pick)) { foundry.utils.setProperty(data, "_stats.compendiumSource", pick.uuid); }
      const proceed = await pick.system.runAdvancementsOnData?.(data, {
        parent: this.getNearestDocument(),
        rollData: context.rollData ?? context.parent?.getRollData(),
        siblings: added,
      });
      if (proceed === false) { return null; }
      added.push(data);
    }
    return { added, removed: chosen.filter(c => !picks.includes(c)) };
  }

  /** @inheritDoc */
  get _formPaths() {
    return [...super._formPaths, "unique", "hr", ...this._selectionPaths, "hr"];
  }

  /** @inheritDoc */
  get _selectionRelativeTo() {
    return this.getNearestDocument();
  }

  /** @inheritDoc */
  get _selectionTitle() {
    return this.fullName;
  }

  /** @inheritDoc */
  get isOpen() {
    const { max, min } = this.getLimits();
    const number = this.getNearestDocument().children.filter(c => this.checkIfOption(c)).length;
    return number > max || (number < min && this.#hasElsewhere);
  }

  /** @inheritDoc */
  _isSelectable(document) {
    const parent = this.getNearestDocument();
    return parent.constructor.validateChildType(parent, document);
  }

  /** @inheritDoc */
  checkIfOption(child) {
    if (this.localIdentifiers.has(child.identifier) || this.globalIdentifiers.has(child.identifier)) { return true; }
    const rollData = child.system?.getLocalRollData?.();
    if (rollData && FormulaField.exists(this.localQualifier) && BaseRoll.qualify(this.localQualifier, rollData)) {
      return true;
    }
    const source = child._stats?.compendiumSource;
    if (!source) { return false; }
    return this.globalUuids.some(uuid =>
      uuid === source || fromUuidSync(uuid, { strict: false })?.allContents?.some(d => d.uuid === source)
    );
  }

  /**
   * @inheritDoc
   * @remarks Something that isn't on anything yet will get asked about so long as its number of options is allowed
   * but could still be different.
   */
  async runOnData(data, context = {}) {
    const chosen = await this.#getChosen();
    const { max, min } = this.getLimits(context);
    const couldDiffer = chosen.length > min || (chosen.length < max && this.#hasElsewhere);
    if (this.getNearestDocument().elder ? !this.isOpen : !couldDiffer) { return true; }
    const picked = await this.#pickChildren({ auto: true, chosen, context });
    if (!picked) { return false; }
    const removedIds = new Set(picked.removed.flatMap(c => [c.id, ...c.allSubs.map(s => s._id)]));
    for (const key of ["effects", "subs"]) {
      data[key] = data[key].filter(d => !removedIds.has(d._id ?? foundry.utils.parseUuid(d).id));
    }
    data.children ??= [];
    data.children.push(...picked.added);
    return true;
  }

  /** @inheritDoc */
  async runOnDocument() {
    const document = this.getNearestDocument();
    const [source] = await document.system.getRefreshSources();
    const sourceChildren = (await source?.document.children.getContents()) ?? [];
    const picked = await this.#pickChildren({
      chosen: await this.#getChosen(),
      context: { parent: await document.getElder() },
      others: sourceChildren.filter(c => this.checkIfOption(c)),
    });
    if (!picked) { return; }
    const operations = [
      ...Array.from(
        Map.groupBy(picked.removed, c => c.documentName),
        ([name, docs]) => document.getDeleteChildDocumentsOperation(name, docs.map(d => d.id)),
      ),
      ...Array.from(
        Map.groupBy(picked.added, d => getSystemClass(d.type).metadata.documentName),
        ([name, data]) => document.getCreateChildDocumentsOperation(name, data),
      ),
    ];
    if (operations.length) { await foundry.documents.modifyBatch(operations); }
  }
}
