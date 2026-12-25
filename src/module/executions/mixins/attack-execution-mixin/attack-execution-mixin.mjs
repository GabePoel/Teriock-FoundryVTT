import { AmmunitionExecutionMixin, ThresholdExecutionMixin } from "../_module.mjs";
import { FormulaField } from "../../../data/fields/_module.mjs";
import { rollableFormulaField } from "../../../data/fields/tools/builders.mjs";
import { PiercingModel } from "../../../data/models/_module.mjs";
import { BaseRoll, ThresholdRoll } from "../../../dice/rolls/_module.mjs";
import { mixClasses, prefixObject } from "../../../utils/_module.mjs";

/**
 * @import BaseExecution from "../../abstract/base-execution/base-execution.mjs";
 */

const { fields } = foundry.data;

/**
 * Mixin for executions that can make an attack roll.
 * @template {MixinBase<typeof BaseExecution>} T
 * @param {T} Base
 */
export default function AttackExecutionMixin(Base) {
  /**
   * @mixes AmmunitionExecution
   * @mixes ThresholdExecution
   * @mixin
   * @implements {Teriock.Execution.AttackExecutionData}
   */
  class AttackExecution
    extends mixClasses(
      /** @type {InitializedDataModel<T, Teriock.Execution.AttackExecutionData>} */ (Base),
      ThresholdExecutionMixin,
      AmmunitionExecutionMixin,
    )
  {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.EXECUTION.TYPES.attack"];

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        existingAttackPenalty: new fields.NumberField({ initial: 0, integer: true, max: 0, nullable: false }),
        incurredAttackPenalty: rollableFormulaField(),
        piercing: new fields.EmbeddedDataField(PiercingModel),
        sb: new fields.BooleanField({ label: "TERIOCK.ACTOR.FIELDS.offense.sb.label" }),
        useArmament: new fields.BooleanField(),
        vitals: new fields.BooleanField({ label: "TERIOCK.ARMAMENT.FIELDS.vitals.label" }),
        warded: new fields.BooleanField({ label: "TERIOCK.ATTACK.FIELDS.warded.label" }),
      });
    }

    /** @type {number} */
    attackPenalty;

    /** @inheritDoc */
    get _ammunitionArmament() {
      return this.isContact ? this.armament : null;
    }

    /**
     * Whether an armament's warded state carries over to this.
     * @returns {boolean}
     */
    get _armamentWardedApplies() {
      return this.isAttack;
    }

    /**
     * The attack penalty incurred before any armament is taken into account.
     * @returns {Teriock.System.FormulaString}
     */
    get _baseAttackPenalty() {
      return "0";
    }

    /**
     * Whether limbs are targeted before any armament is taken into account.
     * @returns {boolean}
     */
    get _baseLimb() {
      return false;
    }

    /**
     * The piercing level before any armament is taken into account.
     * @returns {Teriock.System.PiercingLevel}
     */
    get _basePiercing() {
      return this.actor?.system.offense.piercing.raw ?? TERIOCK.CONST.PIERCING_LEVELS.NONE;
    }

    /**
     * Whether vitals are targeted before any armament is taken into account.
     * @returns {boolean}
     */
    get _baseVitals() {
      return false;
    }

    /**
     * Whether this is warded before any armament is taken into account.
     * @returns {boolean}
     */
    get _baseWarded() {
      return false;
    }

    /** @inheritDoc */
    get _dialogDocuments() {
      const docs = super._dialogDocuments;
      if (this.isContact) {
        docs.push({
          document: this.armament,
          editable: true,
          label: _loc("TYPES.Item.armament"),
          nullable: true,
          getChoices: () => this.actor?.previewedTags.armament.filter(a => a.active) ?? [],
          update: armament => this._updateArmament(armament),
        });
        if (this._usesAmmunition) { docs.push(this._ammunitionDialogDocument); }
      }
      return docs;
    }

    /**
     * Deterministic bonuses that don't stack.
     * @returns {Teriock.System.FormulaString[]}
     */
    get _exclusiveBonuses() {
      return this.isAttack && this.sb ? ["@sb"] : [];
    }

    /** @inheritDoc */
    get _formPaths() {
      return [
        "competence.raw",
        ...this._preAttackFormPaths,
        ...super._formPaths.filter(p => p !== "competence.raw"),
        ...this._postAttackFormPaths,
      ];
    }

    /**
     * Form paths shown after the shared threshold paths.
     * @returns {string[]}
     */
    get _postAttackFormPaths() {
      const paths = [];
      if (this.isAttack) { paths.push("sb", "vitals"); }
      paths.push("warded");
      if (this._usesAmmunition && this.ammunition) { paths.push("consumeAmmunition"); }
      return paths;
    }

    /**
     * Form paths shown before the shared threshold paths.
     * @returns {string[]}
     */
    get _preAttackFormPaths() {
      const paths = [];
      if (this.isAttack) {
        paths.push("piercing.raw", "existingAttackPenalty");
        if (this.actor?.inCombat) { paths.push("incurredAttackPenalty"); }
      }
      return paths;
    }

    /** @inheritDoc */
    get chatData() {
      return foundry.utils.mergeObject(super.chatData, { system: { armament: this.armament?.uuid ?? null } });
    }

    /** @inheritDoc */
    get defaultFormula() {
      const bonuses = this._exclusiveBonuses;
      const bonus = bonuses.length > 1 ? `max(${bonuses.join(", ")})` : (bonuses[0] ?? "");
      if (!this.isAttack) { return FormulaField.add(super.defaultFormula, bonus); }
      return FormulaField.sum(super.defaultFormula, "@ap", this.piercing.av0 ? "@av0" : "", bonus);
    }

    /** @inheritDoc */
    get flavor() {
      if (!this.isAttack) { return super.flavor; }
      let flavor = _loc("TERIOCK.DICE.AttackRoll");
      if (this.piercing.ub) { flavor = _loc("TERIOCK.ATTACK.UnblockableFlavor", { flavor }); }
      if (this.warded) { flavor = _loc("TERIOCK.ATTACK.WardedFlavor", { flavor }); }
      return flavor;
    }

    /**
     * If this is an attack interaction.
     * @returns {boolean}
     */
    get isAttack() {
      return true;
    }

    /**
     * Does this require physical contact with the target?
     * @returns {boolean}
     */
    get isContact() {
      return this.useArmament;
    }

    /** @inheritDoc */
    get isRoll() {
      return this.isAttack;
    }

    /**
     * @inheritDoc
     * @returns {Promise<false|void>}
     */
    async _buildChips() {
      await super._buildChips();
      const icons = TERIOCK.DISPLAY.icons.manifest;
      if (this.isAttack) {
        if (this.piercing.av0) {
          this.chips.push({
            icon: this.piercing.icon,
            label: this.piercing.label,
            tooltip: "TERIOCK.PIERCING.FIELDS.raw.label",
          });
        }
        if (this.sb) {
          this.chips.push({
            icon: icons.document.style,
            label: "TERIOCK.ACTOR.SIDEBAR.SB",
            tooltip: "TERIOCK.ACTOR.FIELDS.offense.sb.label",
          });
        }
      }
      if (this.warded) {
        this.chips.push({
          icon: icons.interaction.attack,
          label: "TERIOCK.ATTACK.FIELDS.warded.label",
          tooltip: "TERIOCK.ARMAMENT.Offense",
        });
      }
      if (this.vitals) {
        this.chips.push({
          icon: icons.ability.target,
          label: "TERIOCK.ABILITY.TARGETS.vitals",
          tooltip: "TERIOCK.ABILITY.FIELDS.targets.label",
        });
      }
    }

    /**
     * @inheritDoc
     * @returns {Promise<false|void>}
     */
    async _buildRolls() {
      if (!this.isAttack) { return super._buildRolls(); }
      const styles = { dice: { classes: ["attack"] }, total: { classes: ["attack"] } };
      const generalRollOptions = Object.assign(this.rollOptions, { styles });
      generalRollOptions.thresholds.push(...ThresholdRoll.defaultOptions.thresholds);
      if (this.piercing.ub) {
        generalRollOptions.styles.dice.icon = TERIOCK.DISPLAY.icons.manifest.piercing.ub;
        generalRollOptions.styles.dice.classes.push("ub");
        generalRollOptions.styles.dice.tooltip = "TERIOCK.PIERCING.Unblockable";
      }
      for (const [target, rollIds] of this.targets) {
        const rollOptions = foundry.utils.deepClone(generalRollOptions);
        if (target.actor) {
          let threshold = target.actor.system.defense.cc;
          let comparison = "gte";
          if (this.piercing.ub && (this.warded || !target.actor.system.wielding.blocker?.system.spellTurning)) {
            threshold = target.actor.system.defense.ac;
            comparison = "gt";
          }
          if (this.limb) { threshold += TERIOCK.CONFIG.combat.targetThresholdDeltas.limb; }
          else if (this.vitals) { threshold += TERIOCK.CONFIG.combat.targetThresholdDeltas.vitals; }
          rollOptions.thresholds = [...ThresholdRoll.defaultOptions.thresholds, {
            comparison,
            inverse: true,
            level: TERIOCK.CONST.THRESHOLD_LEVELS.SUCCESS,
            target: threshold,
            type: "roll",
          }];
        }
        const roll = new ThresholdRoll(this.formula, this.getRollData(), rollOptions);
        rollIds.add(roll.id);
        this.rolls.push(roll);
      }
      if (this.rolls.length === 0) {
        this.rolls.push(new ThresholdRoll(this.formula, this.getRollData(), generalRollOptions));
      }
    }

    /**
     * Logic to pick the ammunition this attacks with.
     */
    _determineDefaultAmmunition() {
      if (!this.isContact) { return; }
      this.ammunition = this.armament?.system.defaultAmmunition ?? null;
    }

    /**
     * Logic to pick the armament this attacks with.
     * @returns {TeriockItem<"body"|"equipment">|null}
     */
    _determineDefaultArmament() {
      return this.actor?.system.wielding.attacker ?? null;
    }

    /**
     * Resolves piercing by comparing the base value, armament, and actor offense.
     * @param {Teriock.Execution.AttackExecutionOptions} [options]
     * @returns {Teriock.System.PiercingLevel}
     */
    _determinePiercing(options = {}) {
      if (options.piercing !== undefined) { return options.piercing; }
      let raw = this._basePiercing;
      if (this.armament && this.isContact) {
        raw = Math.max(raw, this.armament.system.piercing.raw, this.actor?.system.offense.piercing.raw || 0);
      }
      return raw;
    }

    /** @inheritDoc */
    _getCombatantUpdates(combatant) {
      const updates = super._getCombatantUpdates(combatant);
      if (this.isAttack) { updates["system.attackPenalty"] = combatant.system.attackPenalty + this.attackPenalty; }
      return updates;
    }

    /** @inheritDoc */
    async _getTargets() {
      for (const target of game.user.targets) { this.targets.set(target, new Set()); }
    }

    /**
     * @inheritDoc
     * @param {Teriock.Execution.ConstructionOptions<Teriock.Execution.AttackExecutionOptions>} [options]
     */
    _initialize(options = {}) {
      super._initialize(options);
      // Only construction passes options. Resets and source updates re-initialize without them. Not that those should
      // ever matter though since executions are never saved to the database.
      if (!("strict" in options)) { return; }
      this._updateArmament(options.armament || this._determineDefaultArmament(), options);
      this.limb = this._resolveLimb(options);
      let existingAttackPenalty = Number(this.combatant?.system.attackPenalty);
      if (Number.isNaN(existingAttackPenalty)) { existingAttackPenalty = 0; }
      this.updateSource({ existingAttackPenalty: Math.min(existingAttackPenalty, 0) });
    }

    /**
     * Prepare the attack penalty that making this attack incurs.
     * @returns {Promise<void>}
     */
    async _prepareAttackPenalty() {
      if (this.isAttack && FormulaField.exists(this.incurredAttackPenalty)) {
        this.attackPenalty = await BaseRoll.getValue(this.incurredAttackPenalty, this.getRollData());
      } else { this.attackPenalty = 0; }
    }

    /**
     * @inheritDoc
     * @returns {Promise<false|void>}
     */
    async _prepareUpdates() {
      await this._prepareAttackPenalty();
      return super._prepareUpdates();
    }

    /**
     * Determines the formula for attack penalties.
     * @param {Teriock.Execution.AttackExecutionOptions} [options]
     * @returns {Teriock.System.FormulaString}
     */
    _resolveAttackPenalty(options = {}) {
      if (typeof options.attackPenalty === "string") { return options.attackPenalty; }
      if (!this.isAttack || !this.combatant) { return "0"; }
      return this.isContact && this.armament ? this.armament.system.attackPenalty : this._baseAttackPenalty;
    }

    /**
     * Determines if limbs are being targeted.
     * @param {Teriock.Execution.AttackExecutionOptions} [options]
     * @returns {boolean}
     */
    _resolveLimb(options = {}) {
      return typeof options.limb === "boolean" ? options.limb : this.isContact && this._baseLimb;
    }

    /**
     * Determines if vitals are being targeted.
     * @param {Teriock.Execution.AttackExecutionOptions} [options]
     * @returns {boolean}
     */
    _resolveVitals(options = {}) {
      if (typeof options.vitals === "boolean") { return options.vitals; }
      const armamentVitals = this.armament?.system.vitals && this.isAttack;
      return this.isContact && armamentVitals ? true : this._baseVitals;
    }

    /**
     * Determines if the execution is warded.
     * @param {Teriock.Execution.AttackExecutionOptions} [options]
     * @returns {boolean}
     */
    _resolveWarded(options = {}) {
      if (typeof options.warded === "boolean") { return options.warded; }
      const armamentWarded = (this.armament?.system.warded && this._armamentWardedApplies)
        || this.actor?.system.offense.warded;
      return this.isContact && armamentWarded ? true : this._baseWarded;
    }

    /**
     * Update the armament and re-derive dependent execution values.
     * @param {TeriockItem<"body"|"equipment">|null} armament
     * @param {Teriock.Execution.AttackExecutionOptions} [options]
     */
    _updateArmament(armament, options = {}) {
      this.armament = armament ?? null;
      this._determineDefaultAmmunition();
      this.updateSource({
        bonus: (this.isAttack && this.isContact && this.armament?.system.hitBonus) || "",
        incurredAttackPenalty: this._resolveAttackPenalty(options),
        "piercing.raw": this._determinePiercing(options),
        sb: Boolean(options.sb ?? ((this.armament && this.isContact) ? this.actor?.system.offense.sb : false)),
        vitals: this._resolveVitals(options),
        warded: this._resolveWarded(options),
      });
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), {
        ap: this.existingAttackPenalty,
        av0: Number(this.piercing.av0) * 2,
        hit: this.armament?.system.hitBonus ?? 0,
        sb: this.sb ? this.actor?.system.scaling.p ?? 0 : 0,
        ub: Number(this.piercing.ub),
        warded: Number(this.warded),
      });
    }

    /** @inheritDoc */
    getRollData() {
      return Object.assign(
        super.getRollData(),
        prefixObject(this.armament?.system.getLocalRollData() ?? {}, "armament"),
      );
    }

    /** @inheritDoc */
    getScope(scope = {}) {
      return { ...super.getScope(), ...(this.armament ? { armament: this.armament } : {}), ...scope };
    }
  }

  return AttackExecution;
}
