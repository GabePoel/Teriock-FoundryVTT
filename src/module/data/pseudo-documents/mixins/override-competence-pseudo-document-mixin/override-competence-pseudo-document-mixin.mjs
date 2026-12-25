import { localizeChoices } from "../../../../helpers/localization.mjs";
import { CompetenceModel } from "../../../models/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { WidgetPseudoDocument } from "../../abstract/_module.mjs";
 */

/**
 * Adds an optional competence override to a {@link WidgetPseudoDocument}.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function OverrideCompetencePseudoDocumentMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.PseudoDocuments.OverrideCompetencePseudoDocumentData}
   */
  class OverrideCompetenceWidget
    extends /** @type {InitializedDataModel<T, Teriock.PseudoDocuments.OverrideCompetencePseudoDocumentData>} */ (Base)
  {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.AUTOMATION.TYPES.competence"];

    /**
     * The initial setCompetence value.
     * @returns {""|"override"|"inherit"}
     */
    static get _setCompetenceInitial() {
      return "";
    }

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        competence: new fields.EmbeddedDataField(CompetenceModel),
        setCompetence: new fields.StringField({
          blank: true,
          choices: localizeChoices({
            inherit: "TERIOCK.AUTOMATION.TYPES.competence.FIELDS.setCompetence.choices.inherit",
            override: "TERIOCK.AUTOMATION.TYPES.competence.FIELDS.setCompetence.choices.override",
          }, { none: true, sort: false }),
          initial: this._setCompetenceInitial,
          nullable: false,
          required: true,
        }),
      });
    }

    /**
     * Competence paths.
     * @returns {string[]}
     */
    get _competencePaths() {
      const paths = ["setCompetence"];
      if (this.setCompetence === "override") { paths.push("competence.raw"); }
      return paths;
    }

    /** @inheritDoc */
    get _formPaths() {
      return [...super._formPaths, ...this._competencePaths];
    }

    /** @inheritDoc */
    getCompetence(scope) {
      if (
        this.setCompetence === "inherit"
        && (scope?.execution?.competence || this.getNearestDocument()?.system?.competence)
      ) {
        return scope?.execution?.competence?.raw ?? this.getNearestDocument()?.system?.competence?.raw;
      }
      if (this.setCompetence === "override") { return this.competence.raw; }
      return undefined;
    }
  }

  return OverrideCompetenceWidget;
}
