import { ExtendedSetField, LocalDocumentField, TernaryField } from "../_module.mjs";
import { CompetenceModel } from "../../models/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { DataSchema } from "@common/abstract/_types.mjs";
 */

/**
 * Species morph fields.
 * @returns {DataSchema}
 * @category Morph
 */
export function speciesMorphFields() {
  return {
    img: new fields.FilePathField({
      categories: ["IMAGE", "VIDEO"],
      hint: "TERIOCK.MORPH.FIELDS.morph.img.hint",
      label: "TERIOCK.MORPH.FIELDS.morph.img.label",
      placeholder: _loc("COMMON.None"),
    }),
    ring: new TernaryField({
      hint: "TERIOCK.MORPH.FIELDS.morph.ring.hint",
      label: "TERIOCK.MORPH.FIELDS.morph.ring.label",
    }),
    ringImg: new fields.FilePathField({
      categories: ["IMAGE"],
      hint: "TERIOCK.MORPH.FIELDS.morph.ringImg.hint",
      label: "TERIOCK.MORPH.FIELDS.morph.ringImg.label",
      placeholder: _loc("COMMON.None"),
    }),
  };
}

/**
 * Actor morph fields.
 * @returns {DataSchema}
 * @category Morph
 */
export function actorMorphFields() {
  return {
    primary: new LocalDocumentField(foundry.documents.BaseActiveEffect, {
      filter: d => d.system.metadata.tags.morph && d.system.morph.enabled,
    }),
  };
}

/**
 * Automation morph fields.
 * @returns {DataSchema}
 * @category Morph
 */
export function automationMorphFields() {
  return Object.assign(speciesMorphFields(), {
    attributes: new ExtendedSetField(new fields.StringField({ choices: TERIOCK.CONFIG.attribute }), {
      columns: 3,
      hint: "TERIOCK.MORPH.FIELDS.morph.attributes.hint",
      inputType: "checkboxes",
      label: "TERIOCK.MORPH.FIELDS.morph.attributes.label",
    }),
    override: new ExtendedSetField(new fields.StringField({ choices: TERIOCK.CONFIG.morph.override }), {
      columns: 2,
      hint: "TERIOCK.MORPH.FIELDS.morph.override.hint",
      inputType: "checkboxes",
      label: "TERIOCK.MORPH.FIELDS.morph.override.label",
    }),
    resets: new ExtendedSetField(new fields.StringField({ choices: TERIOCK.CONFIG.stat }), {
      columns: 4,
      hint: "TERIOCK.MORPH.FIELDS.morph.resets.hint",
      inputType: "checkboxes",
      label: "TERIOCK.MORPH.FIELDS.morph.resets.label",
    }),
    suppress: new ExtendedSetField(new fields.StringField({ choices: TERIOCK.CONFIG.morph.suppress }), {
      columns: 3,
      hint: "TERIOCK.MORPH.FIELDS.morph.suppress.hint",
      inputType: "checkboxes",
      label: "TERIOCK.MORPH.FIELDS.morph.suppress.label",
    }),
  });
}

/**
 * Effect morph fields.
 * @returns {DataSchema}
 * @category Morph
 */
export function effectMorphFields() {
  return Object.assign(automationMorphFields(), {
    competence: new fields.EmbeddedDataField(CompetenceModel),
    enabled: new fields.BooleanField({
      hint: "TERIOCK.MORPH.FIELDS.morph.enabled.hint",
      initial: false,
      label: "TERIOCK.MORPH.FIELDS.morph.enabled.label",
      nullable: false,
      required: false,
    }),
    primary: new LocalDocumentField(foundry.documents.BaseItem, {
      hint: "TERIOCK.MORPH.FIELDS.morph.primary.hint",
      label: "TERIOCK.MORPH.FIELDS.morph.primary.label",
      filter: (d, m) => d.type === "species" && d.dependee === m.getNearestDocument(),
    }),
  });
}
