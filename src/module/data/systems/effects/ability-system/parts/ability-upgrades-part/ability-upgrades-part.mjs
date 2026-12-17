import { attributeField, competenceField } from "../../../../../fields/tools/builders.mjs";

const { fields } = foundry.data;

/**
 * Ability improvements part.
 *
 * Relevant wiki pages:
 * - [Attribute by Ability](https://wiki.teriock.com/index.php/Core:Attributes#Attribute_by_Ability)
 * - [Attributes and Feat Saves](https://wiki.teriock.com/index.php/Core:Attributes#Attributes_and_Feat_Saves)
 *
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AbilityUpgradesPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.AbilityUpgradesPartData}
   * @property {TeriockActiveEffect<"ability">} parent
   */
  class AbilityUpgradesPart
    extends /** @type {InitializedDataModel<T, Teriock.Models.AbilityUpgradesPartData>} */ (Base)
  {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        upgrades: new fields.SchemaField({
          competence: new fields.SchemaField({
            attribute: attributeField({ nullable: true, unp: true }),
            value: competenceField({ initial: 1 }),
          }, { info: "core:competence" }),
          score: new fields.SchemaField({
            attribute: attributeField({ nullable: true, unp: false }),
            value: new fields.NumberField({ initial: 0, max: 5, min: -3, nullable: false }),
          }, { info: "core:attributes" }),
        }),
      });
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [...super._displayInputs, ...this._displayInputsUpgrades];
    }

    /**
     * Upgrades display inputs.
     * @returns {Teriock.Display.DisplayField[]}
     */
    get _displayInputsUpgrades() {
      return ["score", "competence"].flatMap(k => {
        const inputs = [`system.upgrades.${k}.attribute`];
        if (this._source.upgrades[k].attribute) { inputs.push(`system.upgrades.${k}.value`); }
        return inputs.map(path => ({ fieldset: "upgrades", path }));
      });
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();
      if (this.upgrades.score.attribute) {
        this.changes.push({
          key: `system.attributes.${this.upgrades.score.attribute}.score`,
          phase: TERIOCK.CONFIG.ability.attributeChange.phase,
          priority: TERIOCK.CONFIG.ability.attributeChange.priority,
          target: "actor",
          type: "upgrade",
          value: this.upgrades.score.value.toString(),
        });
      }
      if (this.upgrades.competence.attribute && this.upgrades.competence.value) {
        this.changes.push({
          key: `system.attributes.${this.upgrades.competence.attribute}.competence.raw`,
          phase: TERIOCK.CONFIG.ability.attributeChange.phase,
          priority: TERIOCK.CONFIG.ability.attributeChange.priority,
          target: "actor",
          type: "upgrade",
          value: this.upgrades.competence.value.toString(),
        });
      }
    }

    /** @inheritDoc */
    prepareDescriptionData() {
      super.prepareDescriptionData();
      const { competence, score } = this.upgrades;
      if (score.attribute) {
        const attribute = attributeLink(score.attribute);
        this.appendToDescription(
          "scoreUpgrade",
          `<p>${
            _loc("TERIOCK.SYSTEMS.Ability.FIELDS.upgrades.score.description", { attribute, value: score.value })
          }</p>`,
        );
      }
      if (competence.attribute && competence.value) {
        const attribute = attributeLink(competence.attribute);
        const { identifier, label } = TERIOCK.CONFIG.competence.levels[competence.value];
        const upgrade = `@Identifier[${identifier}]{${label.toLocaleLowerCase(game.i18n.lang)}}`;
        const saves = `@Identifier[interaction:feat]{${
          _loc("TERIOCK.SYSTEMS.Ability.FIELDS.upgrades.competence.saves")
        }}`;
        this.appendToDescription(
          "competenceUpgrade",
          `<p>${
            _loc("TERIOCK.SYSTEMS.Ability.FIELDS.upgrades.competence.description", { attribute, saves, upgrade })
          }</p>`,
        );
      }
    }
  }

  return AbilityUpgradesPart;
}

/**
 * Build an attribute link.
 * @param {Teriock.Keys.Attribute} attribute
 * @returns {string}
 */
function attributeLink(attribute) {
  if (!TERIOCK.CONFIG.attribute[attribute]) { return ""; }
  const identifier = TERIOCK.CONFIG.attribute[attribute].identifier;
  const label = TERIOCK.CONFIG.attribute[attribute].abbreviation;
  return `@Identifier[${identifier}]{${label}}`;
}
