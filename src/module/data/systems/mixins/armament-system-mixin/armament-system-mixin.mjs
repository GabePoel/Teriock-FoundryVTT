import { AffinableSystemMixin, AttackSystemMixin, MetaphysicsSystemMixin } from "../_module.mjs";
import { listFormat, secondaryFormat } from "../../../../helpers/localization.mjs";
import { dotJoin, getName, makeIcon, mergeMetadata, mixClasses, objectMap } from "../../../../utils/_module.mjs";
import { ExtendedSetField, FormulaField, MultiChangeField, SlugField, UnitField } from "../../../fields/_module.mjs";
import { rollableFormulaField, suggestionSlugSetField } from "../../../fields/tools/builders.mjs";
import {
  ArmamentRangeUnitModel,
  ArmamentReachUnitModel,
  DefenseModel,
  documentSettingsModels,
} from "../../../models/_module.mjs";
import { Panel } from "../../../pseudo-documents/_module.mjs";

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
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Armament"];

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

    /** @returns {Teriock.Panels.PanelChip[]} */
    get _classificationChips() {
      return Panel.toChips(
        TERIOCK.DISPLAY.icons.manifest.equipment.classifications,
        "TERIOCK.SYSTEMS.Armament.FIELDS.classifications.label",
        this._classificationTags,
      );
    }

    /**
     * Equipment classes tags.
     * @returns {Teriock.Display.DisplayTag[]}
     */
    get _classificationTags() {
      return Array.from(this.classifications).map(t => {
        return {
          label: TERIOCK.CONFIG.equipment.classifications[t]?.label ?? getName(`classification:${t}`),
          tooltip: "TERIOCK.SYSTEMS.Armament.FIELDS.classifications.label",
        };
      });
    }

    /** @returns {Teriock.Panels.PanelChip[]} */
    get _defenseChips() {
      const icons = TERIOCK.DISPLAY.icons.manifest;
      return Panel.toChips(icons.interaction.block, "TERIOCK.SYSTEMS.Armament.PANELS.defense", [
        this.av.value
        && { icon: icons.armament.av, label: _loc("TERIOCK.SYSTEMS.Armament.PANELS.av", { value: this.av.value }) },
        this.bv.value && { icon: icons.armament.bv, label: this.summarizedBlock },
        this.spellTurning ? _loc("TERIOCK.TERMS.Properties.spellTurning") : "",
      ]);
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
          label: _loc("TERIOCK.SYSTEMS.Armament.FIELDS.range.short.raw.label"),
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

    /** @returns {Teriock.Panels.PanelChip[]} */
    get _offenseChips() {
      const icons = TERIOCK.DISPLAY.icons.manifest;
      return Panel.toChips(icons.interaction.attack, "TERIOCK.SYSTEMS.Armament.PANELS.offense", [
        { icon: this.piercing.icon, label: this.piercing.label },
        { icon: icons.ui.damage, label: this.damageTag },
        FormulaField.exists(this.hitBonus)
        && {
          icon: icons.armament.hitBonus,
          label: _loc("TERIOCK.SYSTEMS.Armament.PANELS.hitBonus", { value: this.hitBonus }),
        },
        this.attackPenalty
        && {
          icon: icons.armament.ap,
          label: _loc("TERIOCK.SYSTEMS.Armament.PANELS.attackPenalty", { value: this.attackPenalty }),
        },
        this.warded ? _loc("TERIOCK.TERMS.Properties.warded") : "",
      ]);
    }

    /** @returns {Teriock.Panels.PanelChip[]} */
    get _rangeChips() {
      return Panel.toChips(
        TERIOCK.DISPLAY.icons.manifest.ability.range,
        "TERIOCK.SYSTEMS.Armament.FIELDS.range.label",
        [{ icon: TERIOCK.DISPLAY.icons.manifest.armament.reach, label: this.meleeTag }, this.rangedTag],
      );
    }

    /**
     * Formatted damage.
     * @returns {string}
     */
    get damageTag() {
      if (!this.hasAttack) { return ""; }
      const value = secondaryFormat(this.damage.base, this.damage.twoHanded, { secondFilter: FormulaField.exists });
      const types = ["damage", "drain"].filter(c => this.commands.has(c)).map(c =>
        _loc(`TERIOCK.SYSTEMS.Armament.PANELS.${c}`)
      );
      return [value, listFormat(types, { style: "short" })].filterJoin(" ");
    }

    /** @inheritDoc */
    get embedParts() {
      const parts = super.embedParts;
      return Object.assign(parts, {
        text: dotJoin([this.damageTag, ...this._defenseChips.flatMap(b => b.wrappers), parts.text]),
      });
    }

    /** @inheritDoc */
    get executionIcon() {
      return this.hasAttack ? TERIOCK.DISPLAY.icons.manifest.ui.damage : super.executionIcon;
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
        _loc("TERIOCK.SYSTEMS.Armament.PANELS.melee"),
        reach.unitType === "finite" && FormulaField.exists(reach.raw)
          ? _loc("TERIOCK.MODELS.BaseUnit.FORMAT", {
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
      return [_loc("TERIOCK.SYSTEMS.Armament.PANELS.ranged"), this.rangeTag].filterJoin(" ");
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
      return _loc("TERIOCK.MODELS.BaseUnit.FORMAT", {
        number: secondaryFormat(long.raw, this.range.short.raw, { reverse: true, secondFilter: FormulaField.exists }),
        unit: _loc(long.symbol),
      });
    }

    /**
     * Summary of attack stats.
     * @returns {string}
     */
    get summarizedAttack() {
      return dotJoin(this._offenseChips.flatMap(b => b.wrappers));
    }

    /**
     * Summary of block stats.
     * @returns {string}
     */
    get summarizedBlock() {
      return _loc("TERIOCK.SYSTEMS.Armament.PANELS.bv", { value: this.bv.value });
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
    getEmbedContextMenuEntries(doc) {
      const entries = [{
        group: "usage",
        icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.equipment.twoHanded, "contextMenu"),
        label: _loc("TERIOCK.SYSTEMS.Equipment.USAGE.twoHanded"),
        onClick: this.execute.bind(this, { twoHanded: true }),
        visible: this.parent.isOwner && this.hasTwoHandedAttack,
      }];
      return [...entries, ...super.getEmbedContextMenuEntries(doc)];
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
      if (this.kind === "magic") { this.damage.types.add("magic"); }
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
          _loc("TERIOCK.SYSTEMS.Armament.FIELDS.style.named", { name: getName(`style:${this.style}`) }),
        );
      }
    }
  }

  return ArmamentSystem;
}
