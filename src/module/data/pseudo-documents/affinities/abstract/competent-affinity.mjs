import { mixClasses } from "../../../../utils/_module.mjs";
import { OverrideCompetencePseudoDocumentMixin } from "../../mixins/_module.mjs";
import BaseAffinity from "./base-affinity/base-affinity.mjs";

/**
 * An affinity that is rolled and applies at the competence of whatever it comes from. Affinities of an armament
 * itself are proficient while it's used by a creature attuned to it.
 *
 * Relevant wiki pages:
 * - [Resistance](https://wiki.teriock.com/index.php/Keyword:Resistance)
 *
 * @extends {BaseAffinity}
 * @mixes OverrideCompetenceWidget
 */
export default class CompetentAffinity extends mixClasses(BaseAffinity, OverrideCompetencePseudoDocumentMixin) {
  /** @inheritDoc */
  static get _setCompetenceInitial() {
    return "inherit";
  }

  /** @inheritDoc */
  getCompetence(scope) {
    if (this.setCompetence !== "inherit" || this.appliesToActor) { return super.getCompetence(scope); }
    const { equipped = true, isAttuned } = this.subject.system;
    return Number(Boolean(equipped && isAttuned));
  }
}
