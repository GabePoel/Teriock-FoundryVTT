import { BaseRoll } from "../../../../dice/rolls/_module.mjs";
import { mergeMetadata } from "../../../../utils/_module.mjs";
import { qualifierField } from "../../../fields/tools/builders.mjs";
import { BaseExpiration } from "../abstract/_module.mjs";

export default class QualifierExpiration extends BaseExpiration {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.EXPIRATION.TYPES.qualifier"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { type: "qualifier" });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), { qualifier: qualifierField() });
  }

  /** @inheritDoc */
  get _formPaths() {
    return [...super._formPaths, "qualifier"];
  }

  /**
   * Whether the actor's roll data satisfies this qualifier.
   * @returns {boolean}
   */
  get shouldExpire() {
    if (!this.actor) { return false; }
    return BaseRoll.qualify(this.qualifier, this.actor._cache.rollData ?? {});
  }

  /** @inheritDoc */
  _validateExpirationAttempt(type, context) {
    return super._validateExpirationAttempt(type, context)
      && !BaseRoll.qualify(this.qualifier, context.previousRollData)
      && this.shouldExpire;
  }
}
