import { BaseRoll } from "../../../dice/rolls/_module.mjs";
import { objectMap } from "../../../utils/_module.mjs";
import { BaseDataModel } from "../../abstract/_module.mjs";
import { ExtendedSetField, IdentifierField } from "../../fields/_module.mjs";
import { metaphysicsSchema, qualifierField, taxonomySchema } from "../../fields/tools/builders.mjs";

const { fields } = foundry.data;

/**
 * Model for which children something suppresses.
 */
export default class SuppressionModel extends BaseDataModel {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.MODELS.Suppression"];

  /** @inheritDoc */
  static defineSchema() {
    const { attunement, class: rank, effect, equipment, kind } = TERIOCK.CONFIG;
    const kinds = { ...kind.default, ...effect.kind, ...rank.kind, ...equipment.kind, ...attunement.kind };
    return {
      ...metaphysicsSchema(),
      ...taxonomySchema(),
      identifiers: new ExtendedSetField(new IdentifierField()),
      kinds: new fields.SetField(
        new fields.StringField({ choices: objectMap(kinds, k => k.label, { localize: true }) }),
      ),
      qualifier: qualifierField(),
      undeadLevels: new fields.SetField(
        new fields.NumberField({ choices: TERIOCK.CONFIG.species.undeadLevels, integer: true }),
      ),
    };
  }

  /** @inheritDoc */
  get _formPaths() {
    return [
      "identifiers",
      "powerSources",
      "domains",
      "elements",
      "effectTypes",
      "traits",
      "families",
      "undeadLevels",
      "kinds",
      "qualifier",
    ];
  }

  /**
   * Whether this suppresses a child document.
   * @param {TeriockActiveEffect|TeriockItem} child
   * @returns {boolean}
   */
  suppresses(child) {
    const system = child.system;
    return this.identifiers.has(child.identifier)
      || ["domains", "effectTypes", "elements", "families", "powerSources", "traits"].some(k =>
        system[k] instanceof Set && !this[k].isDisjointFrom(system[k])
      )
      || this.kinds.has(system.kind)
      || this.undeadLevels.has(system.undeadLevel)
      || BaseRoll.qualify(this.qualifier, () => system.getLocalRollData());
  }
}
