import { TeriockDialog } from "../../../applications/api/_module.mjs";
import { BaseRoll } from "../../../dice/rolls/_module.mjs";
import { TeriockChatMessage } from "../../../documents/_module.mjs";
import { getRollIcon, makeIconClass } from "../../../utils/_module.mjs";
import { FormulaField } from "../../fields/_module.mjs";
import { BasePseudoDocument } from "../abstract/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { StatPoolModel } from "../../models/_module.mjs";
 */

/**
 * Stat dice use the pseudo-document `_id` infrastructure, but are only ever derived inside a {@link StatPoolModel}.
 * They are never saved to the database.
 */
export default class StatDie extends BasePseudoDocument {
  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      faces: new fields.NumberField({ integer: true, required: true }),
      index: new fields.NumberField({ integer: true, required: true }),
    });
  }

  /**
   * Flavor.
   * @returns {string}
   */
  get flavor() {
    return this.parent.flavor || "";
  }

  /**
   * Formula representing rolling this die.
   * @returns {string}
   */
  get formula() {
    return `1${this.polyhedral}${this.flavor ? `[${this.flavor}]` : ""}`;
  }

  /**
   * An icon that represents this.
   * @returns {string}
   */
  get icon() {
    return getRollIcon(this.formula);
  }

  /**
   * Name for this die.
   * @returns {string}
   */
  get name() {
    return this.parent.dieName;
  }

  /**
   * String representing this die.
   * @returns {Teriock.Rolls.PolyhedralDie}
   */
  get polyhedral() {
    return /** @type {Teriock.Rolls.PolyhedralDie} */ `d${this.faces}`;
  }

  /**
   * The name of the document that provides this.
   * @returns {string}
   */
  get sourceName() {
    return this.getNearestDocument()?.name ?? "";
  }

  /**
   * Whether this stat die is spent.
   * @returns {boolean}
   */
  get spent() {
    return this.parent.spent.has(this.index);
  }

  /**
   * The stat this modifies.
   * @returns {string}
   */
  get stat() {
    return this.parent.stat || "";
  }

  /**
   * Toggle whether this die is spent.
   * @param {boolean} [spent]
   * @returns {Promise<void>}
   */
  async toggle(spent) {
    spent ??= !this.spent;
    const document = this.getNearestDocument();
    const spentCopy = new Set(document.system.statDice[this.stat].spent);
    if (spent) { spentCopy.add(this.index); }
    else { spentCopy.delete(this.index); }
    await document.update({ [`system.statDice.${this.stat}.spent`]: spentCopy.toObject() });
  }

  /**
   * Use this die.
   * @param {boolean} [spend]
   * @param {object} [options]
   * @param {Teriock.System.FormulaString} [options.substitution]
   * @returns {Promise<void>}
   */
  async use(spend = true, { substitution } = {}) {
    let proceed = !this.spent;
    if (this.spent) {
      if (!game.settings.get("teriock", "confirmStatDiceRerolls")) { proceed = true; }
      else {
        proceed = await TeriockDialog.confirm({
          content: _loc("TERIOCK.STAT_POOL.RerollContent"),
          modal: true,
          rejectClose: false,
          window: {
            icon: makeIconClass(getRollIcon(this.formula), "title"),
            title: _loc("TERIOCK.STAT_POOL.RerollTitle"),
          },
        });
      }
    }
    if (proceed) {
      let formula = this.formula;
      if (FormulaField.exists(substitution)) { formula = FormulaField.substitute(formula, substitution); }
      const roll = new BaseRoll(formula, this.parent.getRollData(), {
        flavor: _loc("TERIOCK.DICE.Named", { value: this.parent.dieName }),
      });
      await roll.evaluate();
      const callback = this.parent.callback;
      await callback(roll.total);
      const messageData = {
        rolls: [roll],
        speaker: TeriockChatMessage.getSpeaker({ actor: this.parent.parent.parent.actor }),
        system: { panels: this.parent.panels.filter(Boolean).map(p => new teriock.data.pseudoDocuments.Panel(p)) },
        type: "interactive",
      };
      await TeriockChatMessage.create(messageData, { teriock: { defaultMode: true } });
      if (spend) { await this.toggle(true); }
    }
  }
}
