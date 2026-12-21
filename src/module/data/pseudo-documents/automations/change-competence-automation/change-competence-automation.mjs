import { mergeMetadata, mixClasses, omit } from "../../../../utils/_module.mjs";
import { IdentifierField } from "../../../fields/_module.mjs";
import { OverrideCompetencePseudoDocumentMixin } from "../../mixins/_module.mjs";
import { BaseAutomation } from "../abstract/_module.mjs";

/**
 * @extends {BaseAutomation}
 * @mixes OverrideCompetenceWidget
 */
export default class ChangeCompetenceAutomation
  extends mixClasses(BaseAutomation, OverrideCompetencePseudoDocumentMixin)
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.AUTOMATION.TYPES.changeCompetence"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { tags: { passive: true }, type: "changeCompetence" });

  /** @inheritDoc */
  static defineSchema() {
    return omit(Object.assign(super.defineSchema(), { identifier: new IdentifierField() }), ["setCompetence"]);
  }

  /** @inheritDoc */
  get _formPaths() {
    return ["identifier", "competence.raw"];
  }

  /** @inheritDoc */
  get subtitle() {
    return game.teriock.identifiers.getName(this.identifier, { forced: true });
  }

  /** @inheritDoc */
  _makeFormGroup(path, groupConfig = {}, inputConfig = {}, config = {}) {
    if (path === "identifier") {
      inputConfig.suggestions = this.actor?.previewed.getNames({ filter: d => !d.system?.isBasic });
    }
    return super._makeFormGroup(path, groupConfig, inputConfig, config);
  }
}
