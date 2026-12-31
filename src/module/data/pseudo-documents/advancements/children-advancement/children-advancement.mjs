import { DocumentSelector } from "../../../../applications/dialogs/_module.mjs";
import { TeriockTextEditor } from "../../../../applications/ux/_module.mjs";
import { BaseRoll } from "../../../../dice/rolls/_module.mjs";
import { getSystemClass, makeIconClass, mergeMetadata, mixClasses, omit } from "../../../../utils/_module.mjs";
import { FormulaField } from "../../../fields/_module.mjs";
import { localSelectionSchema } from "../../../fields/tools/builders.mjs";
import { OverrideCompetencePseudoDocumentMixin, SelectionPseudoDocumentMixin } from "../../mixins/_module.mjs";
import { BaseAdvancement } from "../abstract/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { AdvancementContext } from "../abstract/base-advancement.mjs";
 */

/**
 * Pick some number of children to import or keep on the target document.
 * @extends {BaseAdvancement}
 * @mixes SelectionPseudoDocument
 * @mixes OverrideCompetencePseudoDocument
 */
export default class ChildrenAdvancement
  extends mixClasses(BaseAdvancement, SelectionPseudoDocumentMixin, OverrideCompetencePseudoDocumentMixin)
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.ADVANCEMENT.TYPES.children"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { type: "children" });

  /** @inheritDoc */
  static get _setCompetenceInitial() {
    return "inherit";
  }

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
    if (!this.unique || !this.isExternal) { return this.globalUuids.size > 0 || this.globalIdentifiers.size > 0; }
    const { identifiers } = this.targetDocument.children;
    const { constructor: cls } = this.getNearestDocument();
    return this.globalIdentifiers.some(i => !identifiers.has(i)) || this.globalUuids.some(uuid => {
      const document = fromUuidSync(uuid, { strict: false });
      return (document?.allContents ?? [document]).some(d => !d || !identifiers.has(cls.getIdentifier(d)));
    });
  }

  /**
   * Where this is relative to its target. This stays the same if the target gets copied.
   * @returns {string}
   */
  get #origin() {
    return foundry.utils.buildRelativeUuid(this.uuid, this.targetDocument);
  }

  /**
   * Whether a child matches something this would get from somewhere external to the parent document.
   * @param {TeriockActiveEffect|TeriockItem} child
   * @returns {boolean}
   */
  #checkIfElsewhere(child) {
    if (this.globalIdentifiers.has(child.identifier)) { return true; }
    const source = child._stats?.compendiumSource;
    if (!source) { return false; }
    return this.globalUuids.some(uuid =>
      uuid === source || fromUuidSync(uuid, { strict: false })?.allContents?.some(d => d.uuid === source)
    );
  }

  /**
   * The options the target already has.
   * @returns {Promise<(TeriockActiveEffect|TeriockItem)[]>}
   */
  async #getChosen() {
    const children = await this.targetDocument.children.getContents();
    return children.filter(c => this.checkIfOption(c));
  }

  /**
   * Get the data to create an option and its subs with.
   * @param {TeriockActiveEffect|TeriockItem} option
   * @returns {Promise<object>}
   */
  async #getOptionData(option) {
    const data = option.toObject(true);
    const subs = await option.subs.getContents();
    data.subs = await Promise.all(subs.map(s => this.#getOptionData(s)));
    const competence = this.getCompetence();
    if (this.setCompetence === "override" || (competence !== undefined && !option.metadata.initialCompetence)) {
      foundry.utils.setProperty(data, "system.competence.raw", competence);
    }
    return data;
  }

  /**
   * Get the identifiers of children that siblings or an external target have. The options of a sibling's open choices
   * don't count.
   * @param {AdvancementContext} context
   * @returns {Promise<Set<Identifier>>}
   */
  async #getTaken({ parent, siblings = [] }) {
    if (this.isExternal) {
      const children = await this.targetDocument.children.getContents();
      return new Set(children.filter(c => !this.checkIfOption(c)).map(c => c.identifier));
    }
    const document = this.getNearestDocument();
    const existing = (await parent?.children.getType(document.type)) ?? [];
    const taken = await Promise.all(
      existing.filter(s => s.uuid !== document.uuid).map(async s => {
        const open = s.system.receivedAdvancements.filter(a => a.isOpen);
        const children = await s.children.getContents();
        return children.filter(c => !open.some(a => a.checkIfOption(c))).map(c => c.identifier);
      }),
    );
    const added = siblings.filter(s => s.type === document.type).flatMap(
      s => [
        ...(s.effects ?? []).filter(e => !e.system._sup),
        ...s.subs.map(d => typeof d === "string" ? fromUuidSync(d) : d),
        ...(s.children ?? []),
      ]
    );
    return new Set([...taken.flat(), ...added.map(d => document.constructor.getIdentifier(d))]);
  }

  /**
   * Ask which options to pick.
   * @param {object} config
   * @param {(TeriockActiveEffect|TeriockItem)[]} config.chosen - Options the target already has.
   * @param {AdvancementContext} config.context
   * @param {boolean} [config.auto] - Skip asking if there's nothing to decide.
   * @param {() => unknown} config.disable - Don't ask again.
   * @param {(TeriockActiveEffect|TeriockItem)[]} [config.others] - More options that aren't from elsewhere.
   * @returns {Promise<{ added: object[], removed: (TeriockActiveEffect|TeriockItem)[] }|null>} `null` if canceled
   */
  async #pickChildren({ auto = false, chosen, context, disable, others = [] }) {
    const elsewhere = await this.getSelectableDocuments({ expandTables: false, relativeTo: null });
    const groups = Map.groupBy([...chosen, ...others, ...elsewhere], o => o.identifier);
    const options = Array.from(groups.values(), ([first]) => first);
    const limits = this.getLimits(context);
    const checked = chosen.length > limits.max ? [] : chosen;
    const taken = this.unique ? await this.#getTaken(context) : new Set();
    const choices = options.filter(o => (!auto && checked.includes(o)) || !taken.has(o.identifier));
    const min = Math.min(limits.min, choices.length);
    const max = Math.min(limits.max, choices.length);
    const selected = auto && choices.length <= min && choices.every(c => chosen.includes(c))
      ? choices
      : await DocumentSelector.selectMulti(choices, {
        buttons: [
          {
            action: "skip",
            icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.skip, "button"),
            label: "TERIOCK.ADVANCEMENT.Skip",
          },
          !this.isDerived
          && {
            action: "none",
            icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.disable, "button"),
            label: "COMMON.None",
            callback: async () => {
              await disable();
            },
          },
        ].filter(Boolean),
        checked: checked.map(c => c.uuid),
        hint: _loc("TERIOCK.ADVANCEMENT.SelectHint", { count: min === max ? min : `${min}–${max}` }),
        hintHtml: await TeriockTextEditor.enrichHTML(this.description, { relativeTo: this.getNearestDocument() }),
        max,
        min,
        multi: max > 1,
        openable: true,
        silent: true,
        title: this._selectionTitle,
      });
    if (selected === false) { return null; }
    const picks = Array.isArray(selected) ? selected : [];
    if (picks.length < min) { return { added: [], removed: [] }; }

    const added = [];
    for (const pick of picks.filter(p => !chosen.includes(p))) {
      const data = await this.#getOptionData(pick);
      foundry.utils.setProperty(data, "system._sup", null);
      if (elsewhere.includes(pick)) { foundry.utils.setProperty(data, "_stats.compendiumSource", pick.uuid); }
      if (this.isExternal) { foundry.utils.setProperty(data, "flags.teriock.createdBy", this.#origin); }
      const proceed = await pick.system.runAdvancementsOnData?.(data, {
        parent: this.targetDocument,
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
    return this.targetDocument;
  }

  /** @inheritDoc */
  get _selectionTitle() {
    return this.fullName;
  }

  /** @inheritDoc */
  get isOpen() {
    const target = this.targetDocument;
    if (!target || this.disabled) { return false; }
    const { max, min } = this.getLimits();
    const number = target.children.filter(c => this.checkIfOption(c)).length;
    return number > max || (number < min && this.#hasElsewhere);
  }

  /** @inheritDoc */
  _isSelectable(document) {
    const target = this.targetDocument;
    return !target || target.constructor.validateChildType(target, document);
  }

  /**
   * @inheritDoc
   * @remarks Something from elsewhere only counts on an external target if this is what put it there.
   */
  checkIfOption(child) {
    if (this.localIdentifiers.has(child.identifier)) { return true; }
    const rollData = FormulaField.exists(this.localQualifier) && child.system?.getLocalRollData?.();
    if (rollData && BaseRoll.qualify(this.localQualifier, rollData)) { return true; }
    if (this.isExternal) { return child.flags?.teriock?.createdBy === this.#origin; }
    return this.#checkIfElsewhere(child);
  }

  /** @inheritDoc */
  checkIfProvided(child) {
    if (super.checkIfProvided(child)) { return true; }
    if (!this.active || !this.#checkIfElsewhere(child)) { return false; }
    const chosen = this.targetDocument.children.filter(c => this.checkIfOption(c));
    return chosen.length < this.getLimits().max && !chosen.some(c => c.identifier === child.identifier);
  }

  /** @inheritDoc */
  getCompetence(scope) {
    if (this.setCompetence === "inherit") { return this.getNearestDocument()._source.system.competence.raw; }
    return super.getCompetence(scope);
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
    const picked = await this.#pickChildren({
      auto: true,
      chosen,
      context,
      disable: () => foundry.utils.setProperty(data, `${this.localPath}.disabled`, true),
    });
    if (!picked) { return false; }
    const removedIds = new Set(picked.removed.flatMap(c => [c.id, ...c.allSubs.map(s => s._id)]));
    for (const key of ["effects", "subs"].filter(k => data[k])) {
      data[key] = data[key].filter(d => !removedIds.has(d._id ?? foundry.utils.parseUuid(d).id));
    }
    data.children ??= [];
    data.children.push(...picked.added);
    return true;
  }

  /** @inheritDoc */
  async runOnDocument({ auto = false } = {}) {
    const target = this.targetDocument;
    if (!target) {
      ui.notifications.warn("TERIOCK.ADVANCEMENT.NoTarget", { localize: true });
      return;
    }
    const chosen = await this.#getChosen();
    const isUnmade = !chosen.length && this.#hasElsewhere && this.getLimits().max > 0;
    if (auto && !isUnmade && !this.isOpen) { return; }
    const [source] = await target.system.getRefreshSources();
    const sourceChildren = (await source?.document.children.getContents()) ?? [];
    const picked = await this.#pickChildren({
      auto,
      chosen,
      context: { parent: await this.getNearestDocument().getElder() },
      others: sourceChildren.filter(c => this.checkIfOption(c)),
      disable: () => this.update({ disabled: true }),
    });
    if (!picked) { return; }
    const operations = [
      ...Array.from(
        Map.groupBy(picked.removed, c => c.documentName),
        ([name, docs]) =>
          target.getDeleteChildDocumentsOperation(
            name,
            docs.map(d => d.id),
            { teriock: { interactive: true } },
          ),
      ),
      ...Array.from(
        Map.groupBy(picked.added, d => getSystemClass(d.type).metadata.documentName),
        ([name, data]) =>
          target.getCreateChildDocumentsOperation(name, data, { teriock: { interactive: true, keepCompetence: true } }),
      ),
    ];
    if (!operations.length) { return; }
    await foundry.documents.modifyBatch(operations);
  }
}
