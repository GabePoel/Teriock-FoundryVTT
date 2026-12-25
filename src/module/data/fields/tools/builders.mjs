import { ExtendedSetField, FormulaField, IdentifierField, SlugField } from "../_module.mjs";
import { _sloc } from "../../../helpers/localization.mjs";
import { formatDynamicSelectOptions, objectMap } from "../../../utils/_module.mjs";
import { categorySuggestions } from "./suggestions.mjs";

const {
  ArrayField,
  BooleanField,
  ColorField,
  DocumentIdField,
  DocumentUUIDField,
  FilePathField,
  JSONField,
  NumberField,
  SchemaField,
  SetField,
  StringField,
} = foundry.data.fields;

/**
 * @import { FormSelectOption } from "@client/applications/forms/fields.mjs";
 * @import { ArrayFieldOptions, DataFieldOptions, StringFieldOptions } from "@common/data/_types.mjs";
 */

/**
 * Tradecraft choices.
 * @returns {Record<string, FormSelectOption>}
 */
function getTradecraftChoices() {
  const RAW_TRADECRAFT_CHOICES = {};
  for (const [k, v] of Object.entries(TERIOCK.CONFIG.tradecraft.tradecrafts)) {
    const fieldKey = v.field;
    if (!RAW_TRADECRAFT_CHOICES[fieldKey]) {
      RAW_TRADECRAFT_CHOICES[fieldKey] = {
        choices: {},
        label: _sloc(TERIOCK.CONFIG.tradecraft.fields[fieldKey].label),
      };
    }
    RAW_TRADECRAFT_CHOICES[fieldKey].choices[k] = _sloc(v.label);
  }
  return formatDynamicSelectOptions(RAW_TRADECRAFT_CHOICES);
}

/**
 * Class choices.
 * @returns {Record<string, FormSelectOption>}
 */
function getClassChoices() {
  const RAW_CLASS_CHOICES = {};
  for (const [k, v] of Object.entries(TERIOCK.CONFIG.class.classes)) {
    const archetypeKey = v.archetype;
    if (!RAW_CLASS_CHOICES[archetypeKey]) {
      RAW_CLASS_CHOICES[archetypeKey] = {
        choices: {},
        label: _sloc(TERIOCK.CONFIG.class.archetypes[archetypeKey].label),
      };
    }
    RAW_CLASS_CHOICES[archetypeKey].choices[k] = _sloc(v.label);
  }
  return formatDynamicSelectOptions(RAW_CLASS_CHOICES);
}

/**
 * Field that represents panel associations.
 * @todo Find a better way to handle this and do group effect tracking at some point.
 * @param {ArrayFieldOptions} [options]
 * @returns {ArrayField}
 */
export function associationsField(options = {}) {
  return new ArrayField(
    new SchemaField({
      cards: new ArrayField(
        new SchemaField({
          badge: new StringField(),
          color: new ColorField({ blank: true, initial: null, nullable: true, required: false }),
          documentUuid: new StringField({ blank: false, initial: null, nullable: true, required: true }),
          icon: new SchemaField({ icon: new StringField(), tooltip: new StringField() }, {
            initial: null,
            nullable: true,
            required: false,
          }),
          img: new FilePathField({
            categories: ["IMAGE", "VIDEO"],
            initial: TERIOCK.DISPLAY.thumbnails.common.unknown,
          }),
          name: new StringField(),
        }),
        { required: false, initial: () => [] },
      ),
      icon: new StringField({ initial: null, nullable: true, required: false }),
      title: new StringField({ initial: "Associations", required: false }),
    }),
    { required: false, initial: () => [], ...options },
  );
}

/**
 * Field that represents chips.
 * @param {ArrayFieldOptions} [options]
 * @returns {ArrayField}
 */
export function chipsField(options = {}) {
  return new ArrayField(
    new SchemaField({ icon: nullStringField(), label: nullStringField(), tooltip: nullStringField() }),
    { required: false, initial: () => [], ...options },
  );
}

/**
 * A string that is initially null.
 * @param {StringFieldOptions} options
 * @returns {StringField}
 */
export function nullStringField(options) {
  return new StringField({ blank: true, initial: null, nullable: true, required: false, ...options });
}

/**
 * An ID that is initially null.
 * @param {StringFieldOptions} options
 * @returns {DocumentIdField}
 */
export function nullIdField(options) {
  return new DocumentIdField({
    blank: true,
    initial: null,
    nullable: true,
    readonly: false,
    required: true,
    ...options,
  });
}

/**
 * A JSON field with an empty object.
 * @param {DataFieldOptions} [options]
 * @returns {JSONField}
 */
export function defaultJSONField(options = {}) {
  return new JSONField({ blank: true, initial: "{}", nullable: true, ...options });
}

/**
 * Competence field.
 * @param {NumberFieldOptions} [options]
 * @returns {NumberField}
 */
export function competenceField(options = {}) {
  return new NumberField({
    choices: TERIOCK.CONFIG.competence.levels,
    initial: TERIOCK.CONST.COMPETENCE_LEVELS.NONE,
    label: _sloc("TERIOCK.COMPETENCE.Competence"),
    max: TERIOCK.CONST.COMPETENCE_LEVELS.FLUENT,
    min: TERIOCK.CONST.COMPETENCE_LEVELS.NONE,
    nullable: false,
    required: false,
    ...options,
  });
}

/**
 * For things with none, minor, full, and greater levels.
 * @param {Record<number, { label: string, short: string }>} levels
 * @param {NumberFieldOptions} [options]
 * @returns {NumberField}
 */
export function levelField(levels, options = {}) {
  return new NumberField({ choices: levels, initial: 0, integer: true, nullable: false, required: false, ...options });
}

/**
 * For things whose levels have no non-`null` none level. The blank label will be displayed for whatever `null` is.
 * @param {Record<number, { label: string }>} levels
 * @param {NumberFieldOptions & { blankLabel?: string }} [options]
 * @returns {NumberField}
 */
export function nullLevelField(levels, options = {}) {
  return new NumberField({
    blankLabel: "COMMON.None",
    choices: levels,
    initial: null,
    integer: true,
    nullable: true,
    required: false,
    ...options,
  });
}

/**
 * Field for selecting a document ownership level.
 * @param {NumberFieldOptions} [options]
 * @returns {NumberField}
 */
export function permissionField(options = {}) {
  return new NumberField({
    choices: Object.fromEntries(
      ["NONE", "LIMITED", "OBSERVER", "OWNER"].map(k => [CONST.DOCUMENT_OWNERSHIP_LEVELS[k], `OWNERSHIP.${k}`]),
    ),
    initial: CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE,
    integer: true,
    nullable: false,
    required: true,
    ...options,
  });
}

/**
 * Attribute field.
 * @param {StringFieldOptions} [options]
 * @param {boolean} [options.unp]
 * @param {boolean} [options.nullable]
 * @returns {StringField}
 */
export function attributeField(options = { nullable: true, unp: false }) {
  const { unp = false, ...rest } = options;
  const fieldOptions = {
    initial: options.nullable ? null : "int",
    nullable: options.nullable ?? true,
    required: false,
    ...rest,
  };
  const allowBlank = fieldOptions.blank || fieldOptions.nullable || !fieldOptions.required;
  return new StringField({
    ...fieldOptions,
    blank: allowBlank,
    choices: objectMap(TERIOCK.CONFIG.attribute, (v) => v.label, {
      localize: true,
      none: allowBlank,
      filter: (v) => unp || !v?.notImprovable,
    }),
  });
}

/**
 * Field for a movement action.
 * @param {StringFieldOptions} [options]
 * @returns {StringField}
 */
export function movementActionField(options = {}) {
  const fieldOptions = { initial: "walk", nullable: false, required: true, ...options };
  const allowBlank = fieldOptions.blank || fieldOptions.nullable || !fieldOptions.required;
  return new StringField({
    ...fieldOptions,
    choices: objectMap(
      Object.fromEntries(
        Object.entries(CONFIG.Token.movement.actions).filter(([_k, v]) => {
          if (typeof v.canSelect === "function") { return v.canSelect(); }
          else if (typeof v.canSelect === "boolean") { return v.canSelect; }
          return true;
        }),
      ),
      t => t.label,
      { localize: true, none: allowBlank },
    ),
  });
}

/**
 * Field for a rollable formula.
 * @param {StringFieldOptions & Teriock.Fields._FormulaFieldOptions} options
 * @returns {FormulaField}
 */
export function rollableFormulaField(options = {}) {
  return new FormulaField({ deterministic: false, initial: "", nullable: false, placeholder: "0", ...options });
}

/**
 * Field for a qualifier formula.
 * @param {StringFieldOptions & Teriock.Fields._FormulaFieldOptions} [options]
 * @returns {FormulaField}
 */
export function qualifierField(options = {}) {
  return new FormulaField({
    blank: true,
    deterministic: true,
    initial: "",
    nullable: false,
    placeholder: "0",
    ...options,
  });
}

/**
 * Field for the number of a single color of stone in the death bag.
 * @param {Teriock.Keys.DeathBagStoneColor} color - Stone color key.
 * @param {number} number - Default number of stones of this color.
 * @param {StringFieldOptions & Teriock.Fields._FormulaFieldOptions} [options]
 * @returns {FormulaField}
 */
function deathBagStoneField(color, number, options = {}) {
  return new FormulaField({
    deterministic: false,
    initial: `${number}`,
    label: _sloc("TERIOCK.DEATH_BAG.ColorStones", { color: _sloc(`TERIOCK.DEATH_BAG.COLORS.${color}`) }),
    nullable: false,
    ...options,
  });
}

/**
 * Selection fields for expanding folders and tables.
 * @returns {Record<string, BooleanField>}
 */
export function expandSelectionSchema() {
  return { expandFolders: new BooleanField({ initial: true }), expandTables: new BooleanField({ initial: true }) };
}

/**
 * Selection fields that resolve relative to a local document.
 * @returns {Record<string, FormulaField | SetField>}
 */
export function localSelectionSchema() {
  return {
    localIdentifiers: new ExtendedSetField(new IdentifierField()),
    localQualifier: qualifierField(),
    localUuids: new SetField(new DocumentUUIDField({ relative: true })),
  };
}

/**
 * Schema fields for the death bag.
 * @param {StringFieldOptions & Teriock.Fields._FormulaFieldOptions} [options]
 * @returns {Record<string, FormulaField | SchemaField>}
 */
export function deathBagSchema(options = {}) {
  return {
    pull: new FormulaField({
      deterministic: false,
      hint: "TERIOCK.ACTOR.FIELDS.deathBag.pull.hint",
      initial: "10",
      label: "TERIOCK.ACTOR.FIELDS.deathBag.pull.label",
      nullable: false,
      ...options,
    }),
    stones: new SchemaField(
      Object.fromEntries(
        Object.entries(TERIOCK.CONFIG.deathBag.stones).map((
          [color, c],
        ) => [color, deathBagStoneField(color, c.number)]),
      ),
    ),
  };
}

/**
 * Schema fields for Elder Sorcery creation.
 *
 * Relevant wiki pages:
 * - [Elder Sorcery](https://wiki.teriock.com/index.php/Core:Elder_Sorcery)
 *
 * @returns {Record<"bonuses" | "penalties" | "ratings", SchemaField>}
 */
export function elderSorceryCreationSchema() {
  const prefix = "TERIOCK.ACTOR.FIELDS.elderSorceryCreation";
  const bonusField = key => rollableFormulaField({ label: `${prefix}.bonuses.${key}.label`, units: "±" });
  const penaltyField = key => rollableFormulaField({ label: `${prefix}.penalties.${key}.label`, units: "±" });
  const ratingField = key =>
    new NumberField({
      hint: `${prefix}.ratings.${key}.hint`,
      initial: 0,
      integer: true,
      label: `${prefix}.ratings.${key}.label`,
      max: 10,
      min: 0,
      nullable: false,
    });
  return {
    // no sort
    bonuses: new SchemaField({
      assistance: bonusField("assistance"),
      effort: bonusField("effort"),
      experience: bonusField("experience"),
      other: bonusField("other"),
    }, { label: `${prefix}.bonuses.label` }),
    // no sort
    penalties: new SchemaField({
      metaphysics: penaltyField("metaphysics"),
      strain: penaltyField("strain"),
      other: penaltyField("other"),
    }, { label: `${prefix}.penalties.label` }),
    ratings: new SchemaField({
      castingCost: ratingField("castingCost"),
      creationCost: ratingField("creationCost"),
      incantation: ratingField("incantation"),
      intention: ratingField("intention"),
    }, { label: `${prefix}.ratings.label` }),
  };
}

/**
 * Field for selecting a tradecraft.
 * @param {StringFieldOptions & Teriock.Fields._SlugFieldOptions} [options]
 * @returns {SlugField}
 */
export function tradecraftField(options = {}) {
  return new SlugField({
    choices: getTradecraftChoices(),
    initial: Object.keys(TERIOCK.CONFIG.tradecraft.tradecrafts)[0],
    label: _sloc("TERIOCK.TRADECRAFT.Tradecraft"),
    nullable: false,
    types: ["tradecraft"],
    ...options,
  });
}

/**
 * Field for selecting multiple tradecrafts.
 * @param {ArrayFieldOptions} [options]
 * @returns {SetField}
 */
export function tradecraftsField(options = {}) {
  return choiceSetField(getTradecraftChoices, options);
}

/**
 * Field for selecting terrains.
 *
 * Relevant wiki pages:
 * - [Terrain Types](https://wiki.teriock.com/index.php?title=Core:Terrain_Types)
 *
 * @param {ArrayFieldOptions} [options]
 * @returns {ExtendedSetField}
 * @category Terrain
 */
export function terrainsField(options = {}) {
  return suggestionSlugSetField("terrain", {
    hint: _sloc("TERIOCK.TERRAIN.FIELDS.terrains.hint"),
    label: _sloc("TERIOCK.TERRAIN.FIELDS.terrains.label"),
    ...options,
  });
}

/**
 * Schema fields for changing terrains.
 * @returns {Record<"terrainMode" | "terrains", SetField | StringField>}
 * @category Terrain
 */
export function terrainSchema() {
  return {
    terrainMode: new StringField({
      choices: objectMap(TERIOCK.CONFIG.terrain.modes, m => m.label, { localize: true }),
      hint: _sloc("TERIOCK.TERRAIN.FIELDS.mode.hint"),
      initial: "add",
      label: _sloc("TERIOCK.TERRAIN.FIELDS.mode.label"),
      required: true,
    }),
    terrains: terrainsField(),
  };
}

/**
 * Field for selecting identifiers from a config table.
 * @param {Record<Slug, { label: string }>} table
 * @param {ArrayFieldOptions & Teriock.Fields._ExtendedSetFieldOptions} [options]
 * @returns {ExtendedSetField}
 */
export function choiceSlugSetField(table, options = {}) {
  return new ExtendedSetField(new SlugField({ choices: table, validateChoices: false }), options);
}

/**
 * Field for selecting multiple choices.
 * @param {StringFieldOptions["choices"]} choices
 * @param {ArrayFieldOptions} [options]
 * @returns {SetField}
 */
export function choiceSetField(choices, options = {}) {
  return new SetField(new StringField({ choices }), options);
}

/**
 * Field for selecting identifiers from a category's suggestions that also accepts custom ones.
 * @param {string} category
 * @param {ArrayFieldOptions & Teriock.Fields._ExtendedSetFieldOptions} [options]
 * @returns {ExtendedSetField}
 */
export function suggestionSlugSetField(category, options = {}) {
  return new ExtendedSetField(new SlugField({ suggestions: () => categorySuggestions(category) }), options);
}

/**
 * Schema fields for metaphysics tags.
 * @returns {Record<"domains" | "effectTypes" | "elements" | "powerSources", ExtendedSetField>}
 */
export function metaphysicsSchema() {
  const label = key => _sloc(`TERIOCK.METAPHYSICS.FIELDS.${key}.label`);
  return {
    domains: suggestionSlugSetField("domain", { info: "core:domains", label: label("domains") }),
    effectTypes: suggestionSlugSetField("effect", { info: "core:effect-types", label: label("effectTypes") }),
    elements: suggestionSlugSetField("element", { info: "core:elements", label: label("elements") }),
    powerSources: suggestionSlugSetField("source", { info: "core:power-sources", label: label("powerSources") }),
  };
}

/**
 * Field for selecting factions.
 * @param {ArrayFieldOptions} [options]
 * @returns {ExtendedSetField}
 */
export function factionsField(options = {}) {
  return new ExtendedSetField(new SlugField({ types: ["faction"] }), {
    info: "core:factions",
    label: "TERIOCK.TAXONOMY.Factions",
    ...options,
  });
}

/**
 * Field for selecting a social status.
 * @param {NumberFieldOptions & { blankLabel?: string }} [options]
 * @returns {NumberField}
 */
export function socialStatusField(options = {}) {
  return nullLevelField(TERIOCK.CONFIG.socialStatus.levels, {
    info: "core:social-status",
    label: _sloc("TERIOCK.SOCIAL_STATUS.FIELDS.socialStatus.label"),
    ...options,
  });
}

/**
 * Schema fields for taxonomy tags.
 * @returns {Record<"families" | "traits", ExtendedSetField>}
 */
export function taxonomySchema() {
  const label = key => _sloc(`TERIOCK.TAXONOMY.FIELDS.${key}.label`);
  return {
    families: suggestionSlugSetField("family", { info: "core:families", label: label("families") }),
    traits: suggestionSlugSetField("trait", { info: "core:traits", label: label("traits") }),
  };
}

/**
 * Field for selecting a field. (Yes, the name is silly. It is what it is.)
 * @param {StringFieldOptions & Teriock.Fields._SlugFieldOptions} [options]
 * @returns {SlugField}
 */
export function fieldField(options = {}) {
  return new SlugField({
    choices: TERIOCK.CONFIG.tradecraft.fields,
    initial: Object.keys(TERIOCK.CONFIG.tradecraft.fields).find(k => TERIOCK.CONFIG.tradecraft.fields[k].initial),
    label: _sloc("TERIOCK.TRADECRAFT.Field"),
    nullable: false,
    types: ["field"],
    validateChoices: false,
    ...options,
  });
}

/**
 * Field for selecting a class.
 * @param {StringFieldOptions & Teriock.Fields._SlugFieldOptions} [options]
 * @returns {SlugField}
 */
export function classField(options = {}) {
  return new SlugField({
    choices: getClassChoices(),
    initial: Object.keys(TERIOCK.CONFIG.class.classes)[0],
    label: _sloc("TERIOCK.RANK.FIELDS.class.label"),
    nullable: false,
    types: ["class"],
    validateChoices: false,
    ...options,
  });
}

/**
 * Field for selecting multiple classes.
 * @param {ArrayFieldOptions} [options]
 * @returns {SetField}
 */
export function classesField(options = {}) {
  return choiceSetField(getClassChoices, options);
}

/**
 * Field for an equipment type with reference-based suggestions.
 * @param {StringFieldOptions & Teriock.Fields._SlugFieldOptions} [options]
 * @returns {SlugField}
 */
export function equipmentTypeField(options = {}) {
  return new SlugField({
    types: ["equipment"],
    suggestions: () =>
      Object.fromEntries(
        game.teriock.identifiers.equipmentTypes.entries().filter(([, e]) => e.name).map((
          [identifier, e],
        ) => [identifier, e.name]),
      ),
    ...options,
  });
}

/**
 * Field for a mount type with reference-based suggestions.
 * @param {StringFieldOptions & Teriock.Fields._SlugFieldOptions} [options]
 * @returns {SlugField}
 */
export function mountTypeField(options = {}) {
  return new SlugField({
    types: ["mount"],
    suggestions: () =>
      Object.fromEntries(
        game.teriock.identifiers.mountTypes.entries().filter(([, e]) => e.name).map((
          [identifier, e],
        ) => [identifier, e.name]),
      ),
    ...options,
  });
}

/**
 * Field for selecting an archetype.
 * @param {StringFieldOptions & Teriock.Fields._SlugFieldOptions} [options]
 * @returns {SlugField}
 */
export function archetypeField(options = {}) {
  return new SlugField({
    choices: TERIOCK.CONFIG.class.archetypes,
    initial: Object.keys(TERIOCK.CONFIG.class.archetypes).find(k => TERIOCK.CONFIG.class.archetypes[k].initial),
    label: _sloc("TERIOCK.RANK.FIELDS.archetype.label"),
    nullable: false,
    types: ["archetype"],
    validateChoices: false,
    ...options,
  });
}
