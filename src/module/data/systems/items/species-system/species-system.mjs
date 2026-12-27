import { TeriockDialog } from "../../../../applications/api/_module.mjs";
import { TeriockTextEditor } from "../../../../applications/ux/_module.mjs";
import { TeriockActor } from "../../../../documents/_module.mjs";
import { makeIconClass, mergeMetadata, mixClasses, safeInf } from "../../../../utils/_module.mjs";
import { validateNonZero } from "../../../fields/tools/validators.mjs";
import {
  CompetenceDisplaySystemMixin,
  MetaphysicsSystemMixin,
  StattedSystemMixin,
  TaxonomySystemMixin,
} from "../../mixins/_module.mjs";
import { BaseItemSystem } from "../abstract/_module.mjs";
import { SpeciesChipsPart, SpeciesMorphPart } from "./parts/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { ActorData } from "@common/documents/_types.mjs";
 */

const POOL_STATS = Object.keys(TERIOCK.CONFIG.stat).filter(k => TERIOCK.CONFIG.stat[k].pool?.enabled);

/**
 * Species-specific item data model.
 *
 * Relevant wiki pages:
 * - [Creatures](https://wiki.teriock.com/index.php/Category:Creatures)
 *
 * @extends {BaseItemSystem}
 * @mixes CompetenceDisplaySystem
 * @mixes MetaphysicsSystem
 * @mixes TaxonomySystem
 * @mixes StattedSystem
 * @mixes SpeciesChipsPart
 * @mixes SpeciesMorphPart
 */
export default class SpeciesSystem
  extends mixClasses(
    BaseItemSystem,
    CompetenceDisplaySystemMixin,
    MetaphysicsSystemMixin,
    TaxonomySystemMixin,
    StattedSystemMixin,
    SpeciesChipsPart,
    SpeciesMorphPart,
  )
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SPECIES"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    childTypes: ["ability", "body", "equipment", "fluency", "rank", "resource"],
    icon: TERIOCK.DISPLAY.icons.manifest.document.species,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.species,
    importable: true,
    initialCompetence: TERIOCK.CONST.COMPETENCE_LEVELS.PROFICIENT,
    labelPlural: "TYPES.Item.species",
    type: "species",
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      br: new fields.NumberField({ info: "core:battle-rating", initial: 1 }),
      lifespan: new fields.SchemaField({
        adulthood: new fields.NumberField({ initial: 0, min: 0, placeholder: _loc("COMMON.None") }),
        enabled: new fields.BooleanField({ initial: false }),
        max: new fields.ExtendedNumberField({ min: 0, required: true }),
      }, { info: "core:aging" }),
      size: new fields.SchemaField({
        enabled: new fields.BooleanField({ initial: true }),
        max: new fields.NumberField({ placeholder: _loc("COMMON.None") }),
        min: new fields.NumberField({ placeholder: _loc("COMMON.None") }),
        value: new fields.NumberField({
          initial: TERIOCK.CONFIG.actor.defaults.size,
          min: 0,
          nullable: false,
          placeholder: `${TERIOCK.CONFIG.actor.defaults.size}`,
          validate: validateNonZero,
          validationError: _loc("TERIOCK.SPECIES.FIELDS.size.value.zeroValidationError"),
        }),
      }, { info: "core:size" }),
    });
  }

  /**
   * Abilities made non-proficient by a minor or full transformation during data preparation.
   * @type {TeriockActiveEffect<"ability">[]}
   */
  #unproficientAbilities = [];

  /**
   * Offer to resize the actor to match the size this species specifies.
   * @returns {Promise<void>}
   */
  async #onChangeSize() {
    const actor = this.actor;
    if (!this.size.enabled || this.size.value === actor.system._source.size.value) { return; }
    const proceed = await TeriockDialog.confirm({
      content: await TeriockTextEditor.enrichHTML(
        _loc("TERIOCK.ACTOR.ChangeSizeContent", {
          actor: `@UUID[${actor.uuid}]`,
          actorSize: actor.system._source.size.value,
          species: `@UUID[${this.parent.uuid}]`,
          speciesSize: this.size.value,
        }),
      ),
      modal: true,
      position: { width: 400 },
      window: {
        icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ui.confirm, "title"),
        title: _loc("TERIOCK.ACTOR.ChangeSizeTitle"),
      },
    });
    if (proceed) { await actor.update({ "system.size.value": this.size.value }); }
  }

  /** @inheritDoc */
  get _color() {
    const color =
      {
        [TERIOCK.CONST.METAPHYSICS_LEVELS.FULL]: "green",
        [TERIOCK.CONST.METAPHYSICS_LEVELS.GREATER]: "purple",
        [TERIOCK.CONST.METAPHYSICS_LEVELS.MINOR]: "blue",
      }[this.transformationLevel];
    return color ? TERIOCK.DISPLAY.colors.palette[color] : super._color;
  }

  /** @inheritDoc */
  get _displayInputs() {
    const lifespan = ["enabled"];
    if (this._source.lifespan.enabled) { lifespan.push("adulthood", "max"); }
    const size = ["enabled"];
    if (this._source.size.enabled) { size.push("value", "min", "max"); }
    return [
      ...super._displayInputs,
      { group: "stats", path: "system.br" },
      ...lifespan.map(k => ({ fieldset: "lifespan", group: "biology", path: `system.lifespan.${k}` })),
      ...size.map(k => ({ fieldset: "size", group: "biology", path: `system.size.${k}` })),
    ];
  }

  /** @inheritDoc */
  _onCreate(data, options, userId) {
    super._onCreate(data, options, userId);
    if (
      this.parent.checkEditor(userId) && this.actor && options.teriock?.interactive
      && this.parent.master?.documentName === "Actor"
    ) { game.teriock.writeDialogSemaphore.add(() => this.#onChangeSize()); }
  }

  /** @inheritDoc */
  _onUpdate(changed, options, userId) {
    super._onUpdate(changed, options, userId);
    if (
      this.parent.checkEditor(userId) && foundry.utils.hasProperty(changed, "system.size.value") && this.actor
      && options.teriock?.interactive && this.parent.master?.documentName === "Actor"
    ) {
      game.teriock.writeDialogSemaphore.add(() => this.#onChangeSize());
    }
  }

  /** @inheritDoc */
  getLocalRollData() {
    const data = super.getLocalRollData();
    Object.assign(data, {
      br: this.br,
      lifespan: this.lifespan.enabled ? safeInf(this.lifespan.max) : 0,
      "lifespan.adulthood": this.lifespan.enabled ? this.lifespan.adulthood : 0,
      "lifespan.enabled": Number(this.lifespan.enabled),
      "lifespan.max": this.lifespan.enabled ? safeInf(this.lifespan.max) : 0,
      size: this.size.enabled ? this.size.value : 0,
      "size.enabled": Number(this.size.enabled),
      "size.max": this.size.enabled ? this.size.max : 0,
      "size.min": this.size.enabled ? this.size.min : 0,
    });
    return data;
  }

  /** @inheritDoc */
  getRollData() {
    const rollData = super.getRollData();
    if (!this.actor) { rollData.size = this.size.enabled ? this.size.value : 0; }
    return rollData;
  }

  /** @inheritDoc */
  prepareBaseData() {
    if (this.size.enabled && !this.size.value) { this.size.value = TERIOCK.CONFIG.actor.defaults.size; }
    super.prepareBaseData();
    // Abilities from minor and full transformations are not proficient.
    this.#unproficientAbilities = [];
    if (
      [TERIOCK.CONST.METAPHYSICS_LEVELS.FULL, TERIOCK.CONST.METAPHYSICS_LEVELS.MINOR].includes(this.transformationLevel)
    ) {
      for (const a of this.parent.previewed.getTypeSync("ability")) {
        if (a.system.fixedPaths.has("system.competence.raw")) { continue; }
        a.system.competence.raw = TERIOCK.CONST.COMPETENCE_LEVELS.NONE;
        this.#unproficientAbilities.push(a);
      }
    }
  }

  /** @inheritDoc */
  prepareDerivedData() {
    super.prepareDerivedData();
    for (const a of this.#unproficientAbilities) {
      foundry.utils.setProperty(a.overrides, "system.competence.raw", TERIOCK.CONST.COMPETENCE_LEVELS.NONE);
    }
  }

  /**
   * Data that represents this species as a creature.
   * @param {object} [data] Optional data to mutate the created creature.
   * @returns {Promise<ActorData>}
   */
  async toCreature(data = {}) {
    return foundry.utils.mergeObject({
      _id: this.parent.id,
      img: this.parent.img,
      items: [this.parent.toObject()],
      name: this.parent.name,
      prototypeToken: {
        height: TeriockActor.getSizeConfig(this.size.value).length,
        name: this.parent.name,
        ring: { enabled: this.morph.ring, subject: { texture: this.morph.ringImg } },
        texture: { src: this.parent.img },
        width: TeriockActor.getSizeConfig(this.size.value).length,
      },
      system: {
        ...Object.fromEntries(POOL_STATS.map(k => [k, { value: TERIOCK.CONST.INF }])),
        size: { value: this.size.value },
      },
      type: "creature",
    }, data);
  }
}
