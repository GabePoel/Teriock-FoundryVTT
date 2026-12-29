import { AffinableSystemMixin, AttackSystemMixin, MetaphysicsSystemMixin } from "../_module.mjs";
import { listFormat, secondaryFormat } from "../../../../helpers/localization.mjs";
import {
  dotJoin,
  getName,
  makeIcon,
  mergeMetadata,
  migrateCommand,
  mixClasses,
  objectMap,
} from "../../../../utils/_module.mjs";
import { ExtendedSetField, FormulaField, MultiChangeField, SlugField, UnitField } from "../../../fields/_module.mjs";
import { rollableFormulaField, suggestionSlugSetField } from "../../../fields/tools/builders.mjs";
import {
  ArmamentRangeUnitModel,
  ArmamentReachUnitModel,
  DefenseModel,
  documentSettingsModels,
} from "../../../models/_module.mjs";

const { fields } = foundry.data;

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function ArmamentSystemMixin(Base) {
  /**
   * @mixes AffinableSystem
   * @mixes AttackSystem
   * @mixes MetaphysicsSystem
   * @mixin
   * @implements {Teriock.Models.ArmamentSystemData}
   */
  class ArmamentSystem
    extends mixClasses(
      /** @type {InitializedDataModel<T, Teriock.Models.ArmamentSystemData>} */ (Base),
      AffinableSystemMixin,
      AttackSystemMixin,
      MetaphysicsSystemMixin,
    )
  {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.ARMAMENT"];

    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, {
      automationTags: { triggered: true },
      childTypes: ["ability", "fluency", "property", "resource", "imbuement"],
      tags: { armament: true },
    });

    /** @inheritDoc */
    static get executionClass() {
      return teriock.executions.child.ArmamentExecution;
    }

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        av: new fields.EmbeddedDataField(DefenseModel, { info: "core:armor-class" }),
        bv: new fields.EmbeddedDataField(DefenseModel, { info: "interaction:block" }),
        classifications: suggestionSlugSetField("classification", { info: "core:classifications" }),
        commands: new fields.SetField(
          new fields.StringField({
            choices: objectMap(TERIOCK.CONFIG.command, i => i.numeric?.take, {
              localize: true,
              filter: c => c.numeric,
            }),
          }),
          { initial: () => ["damage"] },
        ),
        damage: new MultiChangeField({
          base: rollableFormulaField({ info: "core:base-damage", placeholder: _loc("COMMON.None") }),
          twoHanded: rollableFormulaField({ info: "property:two-handed", placeholder: _loc("COMMON.None") }),
          types: new ExtendedSetField(new SlugField(), { info: "core:damage" }),
        }, { multiChangePaths: ["base", "twoHanded"] }),
        range: new MultiChangeField({
          long: new UnitField(ArmamentRangeUnitModel),
          reach: new UnitField(ArmamentReachUnitModel, { info: "core:armament-reach" }),
          short: new UnitField(ArmamentRangeUnitModel),
        }, { info: "core:armament-range", multiChangePaths: ["long", "short"] }),
        rotators: new fields.BooleanField({ info: "ability:rotators", initial: false }),
        settings: new fields.EmbeddedDataField(documentSettingsModels.armament),
        spellTurning: new fields.BooleanField({ info: "property:spell-turning" }),
        style: new SlugField({
          info: "core:style-bonus",
          initial: null,
          nullable: true,
          placeholder: _loc("COMMON.None"),
          types: ["style"],
          validateChoices: false,
          choices: () =>
            teriock.helpers.localization.choicesWithNone(
              game.teriock.identifiers.getNames("style", { permission: "LIMITED" }),
            ),
        }),
        vitals: new fields.BooleanField({ info: "target:vitals" }),
      });
    }

    /** @inheritDoc */
    static migrateData(source, options) {
      if (Array.isArray(source.commands)) { source.commands = source.commands.map(migrateCommand); }
      return super.migrateData(source, options);
    }

    /** @inheritDoc */
    static parseEvent(event, source) {
      const parsed = super.parseEvent(event, source);
      const settings = source?.system?.settings;
      const rollSecretly = settings?.getSetting("rollSecretly")
        ?? game.settings.get("teriock", "armament").rollSecretly;
      const rollTwoHanded = settings?.getSetting("rollTwoHanded")
        ?? game.settings.get("teriock", "armament").rollTwoHanded;
      const hasTwoHandedAttack = Boolean(source?.system?.hasTwoHandedAttack);
      Object.assign(parsed.data, {
        crit: event.ctrlKey,
        secret: rollSecretly !== Boolean(event.shiftKey),
        twoHanded: hasTwoHandedAttack && (rollTwoHanded !== Boolean(event.altKey)),
      });
      return parsed;
    }

    /** @returns {Teriock.Display.DisplayChip[]} */
    get _classificationChips() {
      return Array.from(
        this.classifications,
        t => ({
          icon: TERIOCK.DISPLAY.icons.manifest.equipment.classifications,
          label: TERIOCK.CONFIG.equipment.classifications[t]?.label ?? getName(`classification:${t}`),
          tooltip: "TERIOCK.ARMAMENT.FIELDS.classifications.label",
        }),
      );
    }

    /** @returns {Teriock.Display.DisplayChip[]} */
    get _defenseChips() {
      const icons = TERIOCK.DISPLAY.icons.manifest;
      const tooltip = "TERIOCK.ARMAMENT.Defense";
      return [
        this.av.value
        && { icon: icons.armament.av, label: _loc("TERIOCK.ARMAMENT.AV", { value: this.av.value }), tooltip },
        this.bv.value && { icon: icons.armament.bv, label: this.summarizedBlock, tooltip },
        this.spellTurning
        && { icon: icons.interaction.block, label: "TERIOCK.ARMAMENT.FIELDS.spellTurning.label", tooltip },
      ].filter(Boolean);
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [
        ...super._displayInputs,
        { fieldset: "classification", group: "tags", path: "system.classifications" },
        ...["system.av.raw", "system.bv.raw", "system.spellTurning"].map(path => ({
          fieldset: "defense",
          group: "combat",
          path,
        })),
      ];
    }

    /** @inheritDoc */
    get _displayInputsAttack() {
      const range = [{ fieldset: "range", path: "system.range.long" }];
      if (ArmamentRangeUnitModel.finiteChoiceEntries.some(e => e.id === this._source.range.long.unit)) {
        range.push({
          fieldset: "range",
          hint: "",
          label: _loc("TERIOCK.ARMAMENT.FIELDS.range.short.raw.label"),
          path: "system.range.short.raw",
        });
      }
      range.push({ fieldset: "range", path: "system.range.reach" });
      return [
        { fieldset: "damage", path: "system.damage.base" },
        {
          fieldset: "damage",
          path: "system.damage.twoHanded",
          placeholder: this._source.damage.base || _loc("COMMON.None"),
        },
        { fieldset: "damage", path: "system.damage.types" },
        { fieldset: "damage", path: "system.commands" },
        ...super._displayInputsAttack,
        ...["system.style", "system.vitals"].map(path => ({ fieldset: "attack", path })),
        ...range,
      ].map(f => ({ group: "combat", ...f }));
    }

    /** @returns {Teriock.Display.DisplayChip[]} */
    get _offenseChips() {
      const icons = TERIOCK.DISPLAY.icons.manifest;
      const tooltip = "TERIOCK.ARMAMENT.Offense";
      return [
        this.piercing.value && { icon: this.piercing.icon, label: this.piercing.label, tooltip },
        this.damageTag && { icon: this.commandIcon, label: this.damageTag, tooltip: this.commandLabel },
        FormulaField.exists(this.hitBonus)
        && {
          icon: icons.armament.hitBonus,
          label: _loc("TERIOCK.ARMAMENT.HitBonus", { value: this.hitBonus }),
          tooltip,
        },
        this.attackPenalty
        && { icon: icons.armament.ap, label: _loc("TERIOCK.ATTACK.Penalty", { value: this.attackPenalty }), tooltip },
        this.warded && { icon: icons.interaction.attack, label: "TERIOCK.ATTACK.FIELDS.warded.label", tooltip },
      ].filter(Boolean);
    }

    /** @returns {Teriock.Display.DisplayChip[]} */
    get _rangeChips() {
      const icons = TERIOCK.DISPLAY.icons.manifest;
      return [
        this.isMelee
        && { icon: icons.armament.reach, label: this.meleeTag, tooltip: "TERIOCK.ARMAMENT.FIELDS.range.reach.label" },
        this.isRanged
        && { icon: icons.ability.range, label: this.rangedTag, tooltip: "TERIOCK.ARMAMENT.FIELDS.range.label" },
      ].filter(Boolean);
    }

    /**
     * An icon for the commands this deals.
     * @returns {string}
     */
    get commandIcon() {
      return TERIOCK.CONFIG.command[this.commands.first() ?? "damage"].icon;
    }

    /**
     * The names of the commands this deals.
     * @returns {string}
     */
    get commandLabel() {
      const commands = this.commands.size ? this.commands : ["damage"];
      return listFormat(Array.from(commands, c => TERIOCK.CONFIG.command[c].label), { sort: false });
    }

    /**
     * Formatted damage.
     * @returns {string}
     */
    get damageTag() {
      if (!this.hasAttack) { return ""; }
      return secondaryFormat(this.damage.base, this.damage.twoHanded, { secondFilter: FormulaField.exists });
    }

    /** @inheritDoc */
    get executionIcon() {
      return this.hasAttack ? this.commandIcon : super.executionIcon;
    }

    /**
     * Whether this has an attack.
     * @returns {boolean}
     */
    get hasAttack() {
      return FormulaField.exists(this.damage.base) || FormulaField.exists(this.damage.twoHanded);
    }

    /**
     * If this has a two-handed damage attack.
     * @returns {boolean}
     */
    get hasTwoHandedAttack() {
      return FormulaField.exists(this.damage.twoHanded) && (this.damage.twoHanded !== this.damage.base);
    }

    /**
     * Whether this can make melee attacks.
     * @returns {boolean}
     */
    get isMelee() {
      return this.range.reach.unitType !== "zero";
    }

    /** @inheritDoc */
    get isPassive() {
      return false;
    }

    /**
     * Whether this can make ranged attacks.
     * @returns {boolean}
     */
    get isRanged() {
      return this.range.long.unitType !== "zero";
    }

    /**
     * Formatted melee reach.
     * @returns {string}
     */
    get meleeTag() {
      if (!this.isMelee) { return ""; }
      const reach = this.range.reach;
      return [
        _loc("TERIOCK.RANGE.Melee"),
        reach.unitType === "finite" && FormulaField.exists(reach.raw)
          ? _loc("TERIOCK.UNIT.Format", {
            number: Number.isNumeric(reach.raw) ? Number(reach.raw).signedString() : reach.raw,
            unit: _loc(reach.symbol),
          })
          : "",
      ].filterJoin(" ");
    }

    /**
     * The abilities that activate on use.
     * @returns {TeriockActiveEffect<"ability">[]}
     */
    get onUseAbilities() {
      return this.parent.previewedTypes.ability.filter(a => a.system.grantUse);
    }

    /**
     * Formatted ranged range.
     * @returns {string}
     */
    get rangedTag() {
      if (!this.isRanged) { return ""; }
      return [_loc("TERIOCK.RANGE.Ranged"), this.rangeTag].filterJoin(" ");
    }

    /**
     * Formatted range.
     * @returns {string}
     */
    get rangeTag() {
      const long = this.range.long;
      if (long.unitType === "zero") { return ""; }
      if (long.unitType === "infinite") { return long.label; }
      if (!FormulaField.exists(long.raw)) { return ""; }
      return _loc("TERIOCK.UNIT.Format", {
        number: secondaryFormat(long.raw, this.range.short.raw, { reverse: true, secondFilter: FormulaField.exists }),
        unit: _loc(long.symbol),
      });
    }

    /**
     * Summary of attack stats.
     * @returns {string}
     */
    get summarizedAttack() {
      return dotJoin(this._offenseChips.map(c => _loc(c.label)));
    }

    /**
     * Summary of block stats.
     * @returns {string}
     */
    get summarizedBlock() {
      return _loc("TERIOCK.ARMAMENT.BV", { value: this.bv.value });
    }

    /**
     * @inheritDoc
     * @returns {Teriock.Widgets.WidgetToggleEntry[]}
     */
    get widgetToggles() {
      return [...this._widgetTogglesHit, ...super.widgetToggles];
    }

    /**
     * @inheritDoc
     * @param {object} [data]
     * @param {Teriock.Execution.ArmamentExecutionOptions} [options]
     */
    async _execute(data = {}, options = {}) {
      if (this.settings.getSetting("rollAttackOnUse")) {
        await this.actor?.useDocument("ability:basic-attack");
      }
      data.commands ??= this.commands;
      await super._execute(data, options);
    }

    /** @inheritDoc */
    getEmbedContextMenuEntries(options) {
      const entries = [{
        group: "usage",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.equipment.twoHanded, "contextMenu"),
        label: _loc("TERIOCK.EQUIPMENT.TwoHanded"),
        onClick: this.execute.bind(this, { twoHanded: true }),
        visible: this.parent.isOwner && this.hasTwoHandedAttack,
      }];
      return [...entries, ...super.getEmbedContextMenuEntries(options)];
    }

    /** @inheritDoc */
    getLocalRollData() {
      const data = super.getLocalRollData();
      Object.assign(data, {
        armament: 1,
        av: this.av.value,
        bv: this.bv.value,
        dmg: this.damage.base || 0,
        "dmg.2h": this.damage.twoHanded || 0,
        range: this.range.long.rollValue,
        "range.long": this.range.long.rollValue,
        "range.melee": Number(this.isMelee),
        "range.ranged": Number(this.isRanged),
        "range.reach": this.range.reach.rollValue,
        "range.short": this.range.short.rollValue,
        "spell-turning": Number(this.spellTurning),
        vitals: Number(this.vitals),
      });
      if (this.style) { data[`style.${this.style}`] = 1; }
      for (const type of this.damage.types) { data[`dmg.type.${type}`] = 1; }
      for (const p of this.parent.previewedTypes.property.filter(p => p.active)) {
        data[`property.${p.system.slug}`] = 1;
      }
      for (const command of this.commands) { data[`command.${TERIOCK.CONFIG.command[command].slug}`] = 1; }
      for (const classification of this.classifications) { data[`classification.${classification}`] = 1; }
      return data;
    }

    /** @inheritDoc */
    prepareBaseData() {
      super.prepareBaseData();

      // Bring two-handed attacks up to parity with base
      if (!FormulaField.exists(this.damage.twoHanded)) { this.damage.twoHanded = this.damage.base; }

      // Properties
      const properties = /** @type {TeriockActiveEffect<"property">[]} */ this.parent.effects.filter(e =>
        e.type === "property"
      );

      // Propagate damage types
      for (const p of properties.filter(p => p.active)) {
        if (p.system.damageType) { this.damage.types.add(p.system.damageType); }
      }
      this.damage.base = FormulaField.addTypes(this.damage.base, this.damage.types);
      this.damage.twoHanded = FormulaField.addTypes(this.damage.twoHanded, this.damage.types);
    }

    /** @inheritDoc */
    prepareDerivedData() {
      super.prepareDerivedData();

      // Range
      this.range.short.unit = this.range.long.unit;
    }

    /** @inheritDoc */
    prepareDescriptionData() {
      super.prepareDescriptionData();
      if (this.style) {
        this.appendToDescription(
          "style",
          `<p>@Embed[style:${this.style} description inline]</p>`,
          _loc("TERIOCK.ARMAMENT.NamedStyle", { name: getName(`style:${this.style}`) }),
        );
      }
    }
  }

  return ArmamentSystem;
}
