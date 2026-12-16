import { BaseRoll } from "../../../dice/rolls/_module.mjs";
import { BaseDataModel } from "../../abstract/_module.mjs";
import { ExtendedSetField, IdentifierField } from "../../fields/_module.mjs";
import { qualifierField } from "../../fields/tools/builders.mjs";

/**
 * Model for which children something suppresses.
 */
export default class SuppressionModel extends BaseDataModel {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.MODELS.Suppression"];

  /** @inheritDoc */
  static defineSchema() {
    return {
      // TODO: Maybe just merge the identifiers into the qualifier some day if performance is alright.
      identifiers: new ExtendedSetField(new IdentifierField()),
      qualifier: qualifierField({ context: "child" }),
    };
  }

  /** @inheritDoc */
  get _formPaths() {
    return ["identifiers", "qualifier"];
  }

  /**
   * Whether this suppresses a child document.
   * @param {TeriockActiveEffect|TeriockItem} child
   * @returns {boolean}
   */
  suppresses(child) {
    return this.identifiers.has(child.identifier)
      || BaseRoll.qualify(this.qualifier, () => child.system.getLocalRollData());
  }
}
