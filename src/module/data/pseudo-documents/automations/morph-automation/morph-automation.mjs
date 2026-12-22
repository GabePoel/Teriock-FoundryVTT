import { listFormat } from "../../../../helpers/localization.mjs";
import { createElement, mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { ExtendedSetField, IdentifierField } from "../../../fields/_module.mjs";
import { levelField } from "../../../fields/tools/builders.mjs";
import { automationMorphFields } from "../../../fields/tools/morph-fields.mjs";
import { OverrideCompetencePseudoDocumentMixin, SelectionPseudoDocumentMixin } from "../../mixins/_module.mjs";
import { BaseAutomation } from "../abstract/_module.mjs";

/**
 * @extends {BaseAutomation}
 * @mixes SelectionPseudoDocument
 * @mixes OverrideCompetenceWidget
 * @category Morph
 */
export default class MorphAutomation
  extends mixClasses(BaseAutomation, SelectionPseudoDocumentMixin, OverrideCompetencePseudoDocumentMixin)
{
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    tags: { ability: true, harm: true, interactInExecution: true },
    type: "morph",
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      ...automationMorphFields(),
      globalIdentifiers: new ExtendedSetField(
        new IdentifierField({
          types: [...Actor.implementation.TYPES.filter(t => t !== "base"), "species"],
          suggestions: () => game.teriock.identifiers.getNames("species", { permission: "LIMITED", typed: true }),
        }),
      ),
      transformationLevel: levelField(TERIOCK.CONFIG.metaphysics.transformationLevels, {
        hint: "TERIOCK.MORPH.FIELDS.morph.transformationLevel.hint",
        label: "TERIOCK.MORPH.FIELDS.morph.transformationLevel.label",
      }),
    });
  }

  /**
   * Documents resolved while generating effect data.
   * @type {UUID<TeriockItem>[]}
   */
  #speciesUuids = [];

  /** @inheritDoc */
  get _formPaths() {
    const paths = [
      ...this._selectionPaths,
      "interactInExecution",
      "hr",
      ...this._competencePaths,
      "hr",
      "transformationLevel",
      "attributes",
      "resets",
      "suppress",
      "override",
    ];
    if (this.override.has("art")) {
      paths.push(...["ring", "img", "ringImg"]);
    }
    return paths;
  }

  /** @inheritDoc */
  get makesEffectData() {
    return true;
  }

  /** @inheritDoc */
  get subtitle() {
    return listFormat(
      Array.from(this.globalIdentifiers, i => game.teriock.identifiers.getName(i, { forced: true }) ?? i),
    );
  }

  /** @inheritDoc */
  async getEditor(config = {}) {
    const editor = await super.getEditor(config);
    if (!this.sheet?.isEditable) { return editor; }
    const group = createElement("div", {
      childNodes: [
        createElement("label", { textContent: _loc("TERIOCK.MORPH.FIELDS.morph.presets.label") }),
        createElement("div", {
          childNodes: Object.entries(TERIOCK.CONFIG.morph.presets).map(([preset, { label }]) =>
            createElement("button", {
              dataset: { action: "applyMorphPreset", preset, uuid: this.uuid },
              textContent: label,
              type: "button",
            })
          ),
          className: "form-fields teriock-button-row",
        }),
        createElement("p", { className: "hint", textContent: _loc("TERIOCK.MORPH.FIELDS.morph.presets.hint") }),
      ],
      className: "form-group",
    });
    editor.querySelector(`[name="${this.localPath}.transformationLevel"]`)?.closest(".form-group")?.before(group);
    return editor;
  }

  /** @inheritDoc */
  async getSelectableDocuments(overrides = {}) {
    const out = await super.getSelectableDocuments(overrides);
    const species = out.filter(d => d.type === "species");
    for (const a of out.filter(d => d.documentName === "Actor")) {
      species.push(...a.previewedTypes.species);
    }
    return species;
  }

  /** @inheritDoc */
  async interactOnExecutionEffectData(execution) {
    const overrides = { relativeTo: execution.actor };
    const documents = this.interactInExecution
      ? await this.selectDocuments(overrides)
      : await this.getSelectableDocuments(overrides);
    if (documents === false) { return false; }
    this.#speciesUuids = (documents || []).map(d => d.uuid);
  }

  /** @inheritDoc */
  async modifyExecutionEffectData(execution, data) {
    await super.modifyExecutionEffectData(execution, data);
    const morph = foundry.utils.getProperty(data, "system.morph") ?? {};
    if (!morph.enabled) {
      Object.assign(morph, {
        attributes: this.attributes.toObject(),
        competence: { raw: this.getCompetence({ execution }) },
        enabled: true,
        img: this.img,
        override: this.override.toObject(),
        resets: this.resets.toObject(),
        ring: this.ring,
        ringImg: this.ringImg,
        suppress: this.suppress.toObject(),
      });
    }
    foundry.utils.setProperty(data, "system.morph", morph);
    if (this.transformationLevel) {
      foundry.utils.setProperty(data, "system.transformationLevel", this.transformationLevel);
      data.system.effectTypes = Array.from(new Set(data.system.effectTypes).add("transformation"));
    }
    if (!this.#speciesUuids.length) { return; }
    const automations = foundry.utils.getProperty(data, "system.automations") ?? {};
    const [automationId, nodeId] = [foundry.utils.randomID(), foundry.utils.randomID()];
    const { all, auto, multi, random } = this.interactInExecution
      ? { all: true, auto: true, multi: true, random: false }
      : this;
    automations[automationId] = {
      _id: automationId,
      all: true,
      constructionNodes: {
        [nodeId]: {
          _id: nodeId,
          all,
          auto,
          globalUuids: this.#speciesUuids,
          multi,
          parentId: null,
          random,
          type: "base",
        },
      },
      type: "addDocuments",
    };
    foundry.utils.setProperty(data, "system.automations", automations);
  }
}
