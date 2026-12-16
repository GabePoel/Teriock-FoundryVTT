import { BaseRoll } from "../../../dice/rolls/_module.mjs";
import { objectMap } from "../../../utils/_module.mjs";
import { BaseDataModel } from "../../abstract/_module.mjs";
import { ExtendedSetField, IdentifierField, SlugField } from "../../fields/_module.mjs";
import { factionsField, metaphysicsSchema, qualifierField, taxonomySchema } from "../../fields/tools/builders.mjs";

const { fields } = foundry.data;

/**
 * Model for which children something suppresses.
 */
export default class SuppressionModel extends BaseDataModel {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.MODELS.Suppression"];

  /** @inheritDoc */
  static defineSchema() {
    const { attunement, class: rank, effect, equipment, kind, metaphysics, species } = TERIOCK.CONFIG;
    const kinds = { ...kind.default, ...effect.kind, ...rank.kind, ...equipment.kind, ...attunement.kind };
    const levelsField = levels => new fields.SetField(new fields.NumberField({ choices: levels, integer: true }));
    return {
      ...metaphysicsSchema(),
      ...taxonomySchema(),
      factions: factionsField(),
      identifiers: new ExtendedSetField(new IdentifierField()),
      illusionLevels: levelsField(metaphysics.illusionLevels),
      insanityLevels: levelsField(metaphysics.insanityLevels),
      kinds: new fields.SetField(
        new fields.StringField({ choices: objectMap(kinds, k => k.label, { localize: true }) }),
      ),
      qualifier: qualifierField(),
      styles: new ExtendedSetField(new SlugField({ types: ["style"] })),
      transformationLevels: levelsField(metaphysics.transformationLevels),
      undeadLevels: levelsField(species.undeadLevels),
      visionLevels: levelsField(metaphysics.visionLevels),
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
      "illusionLevels",
      "insanityLevels",
      "transformationLevels",
      "visionLevels",
      "traits",
      "families",
      "undeadLevels",
      "factions",
      "styles",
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
      || ["domains", "effectTypes", "elements", "factions", "families", "powerSources", "traits"].some(k =>
        system[k] instanceof Set && !this[k].isDisjointFrom(system[k])
      )
      || this.kinds.has(system.kind)
      || this.styles.has(system.style)
      || ["illusionLevel", "insanityLevel", "transformationLevel", "undeadLevel", "visionLevel"].some(k =>
        this[`${k}s`].has(system[k])
      )
      || BaseRoll.qualify(this.qualifier, () => system.getLocalRollData());
  }
}
