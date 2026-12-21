import { listFormat } from "../../../../helpers/localization.mjs";
import { mergeMetadata, objectMap } from "../../../../utils/_module.mjs";
import { SlugField } from "../../../fields/_module.mjs";
import { BaseExpiration } from "../abstract/_module.mjs";

const { fields } = foundry.data;

/**
 * A condition chosen from the condition statuses.
 * @returns {SlugField}
 */
function conditionField() {
  return new SlugField({
    blank: false,
    nullable: false,
    choices: () => objectMap(TERIOCK.STATUSES.conditions, c => c.name),
  });
}

export default class StatusExpiration extends BaseExpiration {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.EXPIRATION.TYPES.status"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { type: "status" });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      statuses: new fields.SchemaField({
        absent: new fields.SetField(conditionField()),
        present: new fields.SetField(conditionField()),
      }),
    });
  }

  /** @inheritDoc */
  get _formPaths() {
    return [...super._formPaths, "statuses.absent", "statuses.present"];
  }

  /**
   * Whether this has statuses that will cause expiration.
   * @returns {boolean}
   */
  get shouldExpire() {
    if (!this.actor) { return false; }
    return this.statuses.present.intersects(this.actor.statuses)
      || !this.statuses.absent.isSubsetOf(this.actor.statuses);
  }

  /** @inheritDoc */
  get subtitle() {
    const name = s => _loc(TERIOCK.STATUSES.conditions[s]?.name ?? s);
    return listFormat([
      ...Array.from(this.statuses.present, name),
      ...Array.from(this.statuses.absent, s => _loc("TERIOCK.FORMAT.Invert", { value: name(s) })),
    ]);
  }

  /**
   * Whether a set of changed statuses includes any that this cares about.
   * @param {Set<Teriock.Keys.Condition>} [changedStatuses]
   * @returns {boolean}
   */
  _isRelevantChange(changedStatuses) {
    if (!changedStatuses) { return true; }
    return this.statuses.present.intersects(changedStatuses) || this.statuses.absent.intersects(changedStatuses);
  }

  /** @inheritDoc */
  _validateExpirationAttempt(type, context) {
    return super._validateExpirationAttempt(type, context)
      && this._isRelevantChange(context.changedStatuses)
      && this.shouldExpire;
  }
}
