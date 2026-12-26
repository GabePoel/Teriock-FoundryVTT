import { ThresholdRoll } from "../../../../../../../dice/rolls/_module.mjs";
import { prefixObject } from "../../../../../../../utils/_module.mjs";
import { LocalDocumentField } from "../../../../../../fields/_module.mjs";
import { PiercingModel } from "../../../../../../models/_module.mjs";
import InitiativeModifierModel from "../../../../../../models/modifier-models/initiative-modifier-model.mjs";

/**
 * @import PlayableActorSheetSidebarPart from "../../../../../../../applications/sheets/actor-sheets/abstract/playable/parts/playable-actor-sheet-sidebar-part.mjs";
 * @import AbstractActorSystem from "../../abstract-actor-system.mjs";
 */

const { fields } = foundry.data;

/**
 * Determine if a wielded document is valid.
 * @param {TeriockItem<"body"|"equipment">} doc
 */
function filterWielded(doc) {
  if (!doc.metadata.tags.armament || !doc.active) { return false; }
  return doc.type !== "equipment" || doc.system.equipped;
}

/**
 * Actor data model that handles combat.
 *
 * Relevant wiki pages:
 * - [Combat](https://wiki.teriock.com/index.php/Core:Combat)
 *
 * @template {MixinBase<typeof AbstractActorSystem>} T
 * @param {T} Base
 */
export default function ActorCombatPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.ActorCombatPartData}
   * @property {TeriockActor} parent
   */
  class ActorCombatPart extends /** @type {InitializedDataModel<T, Teriock.Models.ActorCombatPartData>} */ (Base) {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        defense: new fields.SchemaField({
          ac: new fields.NumberField({ initial: null, integer: true, nullable: true }),
          av: new fields.SchemaField({
            base: new fields.NumberField({ initial: 0 }),
            natural: new fields.NumberField({ initial: 0 }),
            value: new fields.NumberField({ initial: 0 }),
            worn: new fields.NumberField({ initial: 0 }),
          }, { persisted: false }),
          bv: new fields.NumberField({ initial: null, integer: true, nullable: true }),
          cc: new fields.NumberField({ initial: TERIOCK.CONFIG.actor.defaults.ac, persisted: false }),
        }),
        initiative: new fields.EmbeddedDataField(InitiativeModifierModel),
        offense: new fields.SchemaField({
          piercing: new fields.EmbeddedDataField(PiercingModel),
          sb: new fields.BooleanField({ initial: false }),
          warded: new fields.BooleanField({ initial: false }),
        }),
        wielding: new fields.SchemaField({
          attacker: new LocalDocumentField(foundry.documents.BaseItem, { filter: filterWielded }),
          blocker: new LocalDocumentField(foundry.documents.BaseItem, { filter: filterWielded }),
        }),
      });
    }

    /**
     * Get defense roll data.
     * @returns {object}
     */
    #getDefenseRollData() {
      return {
        ac: this.defense.ac,
        av: this.defense.av.value,
        "av.base": this.defense.av.base,
        "av.nat": this.defense.av.natural,
        "av.worn": this.defense.av.worn,
        bv: this.defense.bv,
        cc: this.defense.cc,
      };
    }

    /**
     * Get offense roll data.
     * @returns {object}
     */
    #getOffenseRollData() {
      const weaponAv0 = Boolean(this.wielding.attacker?.system.piercing.av0);
      const naturalAv0 = this.offense.piercing.av0;
      const hasAv0 = weaponAv0 || naturalAv0;
      const weaponUb = Boolean(this.wielding.attacker?.system.piercing.ub);
      const naturalUb = this.offense.piercing.ub;
      const hasUb = weaponUb || naturalUb;
      const weaponWarded = Boolean(this.wielding.attacker?.system.warded);
      return {
        ap: this.parent.defaultCombatant?.system.attackPenalty ?? 0,
        av0: Number(hasAv0) * 2,
        sb: this.offense.sb ? this.scaling.p : 0,
        ub: Number(hasUb),
        warded: Number(weaponWarded),
      };
    }

    /**
     * Natural armor.
     * @returns {(TeriockItem<"body">|TeriockItem<"equipment">)[]}
     */
    get naturalArmor() {
      return [
        ...this.parent.previewedTypes.body.filter(b => b.active),
        ...this.parent.previewedTypes.equipment.filter(e =>
          e.system.equipped && e.active && e.master?.type === "species"
        ),
      ];
    }

    /**
     * Worn armor.
     * @returns {TeriockItem<"equipment">[]}
     */
    get wornArmor() {
      return this.parent.previewedTypes.equipment.filter(e =>
        e.system.equipped && e.active && e.master?.type !== "species"
      );
    }

    /**
     * Get defense totals.
     * @param {{ ac?: number, bv?: number }} [initial] - Values to start from.
     * @returns {{ ac: number, bv: number, cc: number }}
     * @remarks This is a standalone method because {@link PlayableActorSheetSidebarPart} uses it to determine the raw
     * defense values before cover or changes modify them. We need this since there's no `_source` data.
     */
    getDefense(initial = {}) {
      const source = this._source.defense;
      let { ac = source.ac ?? TERIOCK.CONFIG.actor.defaults.ac, bv = source.bv ?? 0 } = initial;
      if (source.ac === null) { ac += this.defense.av.value; }
      if (source.bv === null) { bv += this.wielding.blocker?.system.bv.value || 0; }
      return { ac, bv, cc: ac + bv };
    }

    /** @inheritDoc */
    getRollData() {
      const rollData = super.getRollData();
      Object.assign(rollData, {
        ...this.#getDefenseRollData(),
        ...this.#getOffenseRollData(),
        ...prefixObject(this.initiative.getLocalRollData(), "initiative"),
      });
      return rollData;
    }

    /** @inheritDoc */
    prepareBaseData() {
      super.prepareBaseData();
      // Base AV is what's used for suppressing things with a maximum AV. It's calculated form the raw AV of each piece
      // of equipped equipment prior to any effects modifying it and regardless of whether it's shattered. This is
      // actually correct given the rules as written.
      const worn = this.parent.previewedTypes.equipment.filter(e =>
        e.system.equipped
        && (!e.system.consumption.enabled || e.system.quantity.value >= 1)
        && e.master?.type !== "species"
      );
      this.defense.av.base = Math.max(0, ...worn.map(e => e.system.av.raw));
      this.defense.ac ??= TERIOCK.CONFIG.actor.defaults.ac;
      this.defense.bv ??= 0;
    }

    /** @inheritDoc */
    prepareSpecialData() {
      super.prepareSpecialData();
      this.defense.av.worn = Math.max(0, ...this.wornArmor.map(a => a.system.av.value));
      this.defense.av.natural = Math.max(0, ...this.naturalArmor.map(a => a.system.av.value));
      this.defense.av.value = Math.max(0, this.defense.av.natural, this.defense.av.worn);
      Object.assign(this.defense, this.getDefense(this.defense));
    }

    /**
     * Rolls an attack.
     *
     * Relevant wiki pages:
     * - [Attack Interaction](https://wiki.teriock.com/index.php/Core:Attack_Interaction)
     *
     * @param {Partial<Teriock.Execution.AttackExecutionOptions>} [options] - Options for the roll.
     * @returns {Promise<void>}
     */
    async rollAttack(options = {}) {
      const data = { ...options };
      if (options.event) {
        const parsed = ThresholdRoll.parseEvent(options.event);
        Object.assign(data, parsed.data);
        Object.assign(options, parsed.options);
      }
      if (typeof options.armament === "string") { options.armament = await fromUuid(options.armament); }
      await teriock.executions.activity.AttackRollExecution.create(data, { ...options, actor: this.parent });
    }
  }

  return ActorCombatPart;
}
