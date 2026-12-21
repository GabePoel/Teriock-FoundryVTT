import { BaseRoll } from "../../../dice/rolls/_module.mjs";
import { toId } from "../../../utils/_module.mjs";
import { BaseDataModel } from "../../abstract/_module.mjs";
import { FormulaField } from "../../fields/_module.mjs";
import { StatDie } from "../../pseudo-documents/_module.mjs";

const { fields } = foundry.data;
const { Collection } = foundry.utils;

/**
 * @property {StattedSystem} parent
 * @implements {Teriock.Functionality.StatProvider}
 */
export default class StatPoolModel extends BaseDataModel {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.MODELS.BaseStatPool"];

  /** @inheritDoc */
  static defineSchema() {
    return {
      disabled: new fields.BooleanField({ initial: false }),
      formula: new FormulaField({
        blank: true,
        deterministic: false,
        nullable: false,
        placeholder: _loc("TERIOCK.COMMON.None"),
        required: true,
      }),
      spent: new fields.SetField(new fields.NumberField()),
    };
  }

  /**
   * Config entry for this pool's stat.
   * @returns {Teriock.Config.StatEntry}
   */
  get #config() {
    return TERIOCK.CONFIG.stat[this.stat];
  }

  /**
   * A collection of all the dice within this pool.
   * @type {Collection<ID<StatDie>, StatDie>}
   */
  dice = new Collection();

  /**
   * Total stat value of all the dice in this pool.
   * @type {number}
   */
  value = 0;

  /**
   * @returns {(amount: number) => Promise<void>}
   */
  get callback() {
    return async amount => {
      const actor = this.actor;
      if (!actor) { return; }
      const critical = actor.statuses.has("critically-wounded") || actor.statuses.has("dead");
      const before = actor.system[this.stat].value;
      await game.teriock.commands.reverse(this.#config?.command, [actor], { amount });
      if (!critical && actor.system[this.stat].value > before) { await actor.run("awaken"); }
    };
  }

  /**
   * Name for a die in this pool.
   * @returns {string}
   */
  get dieName() {
    return _loc(this.#config.pool.panel.name);
  }

  /**
   * Flavor to apply to stat dice.
   * @returns {string}
   */
  get flavor() {
    return this.stat;
  }

  /**
   * Whether this has dice.
   * @returns {boolean}
   */
  get hasDice() {
    return FormulaField.exists(this.formula);
  }

  /**
   * Icon for this pool's current enabled/disabled state.
   * @returns {string}
   */
  get icon() {
    return this.disabled ? this.#config.pool.icons.disabled : this.#config.pool.icons.enabled;
  }

  /**
   * @returns {Teriock.Panels.PanelParts[]}
   */
  get panels() {
    const panels = [{
      blocks: [{ text: _loc(this.#config.pool.panel.text), title: _loc("TERIOCK.MODELS.BaseStatPool.PANELS.title") }],
      chips: [],
      icon: this.#config.icon,
      img: this.#config.pool.img,
      name: this.dieName,
    }];
    if (this.stat === "hp" && this.actor?.statuses.has("critically-wounded")) {
      panels.push({
        blocks: [{
          text: TERIOCK.STATUSES.conditions["critically-wounded"].description,
          title: _loc("TERIOCK.MODELS.BaseStatPool.PANELS.title"),
        }],
        chips: [],
        icon: teriock.data.systems.effects.ConditionSystem.metadata.icon,
        img: TERIOCK.STATUSES.conditions["critically-wounded"].img,
        name: TERIOCK.STATUSES.conditions["critically-wounded"].name,
      });
    } else if (this.stat === "hp" && this.actor?.statuses.has("unconscious")) {
      panels.push({
        blocks: [{
          text: "@Embed[keyword:awaken description inline]",
          title: _loc("TERIOCK.MODELS.BaseStatPool.PANELS.title"),
        }],
        chips: [],
        icon: TERIOCK.DISPLAY.icons.manifest.effect.awaken,
        img: TERIOCK.DISPLAY.thumbnails.manifest.effect.awakening,
        name: _loc("TERIOCK.EFFECTS.Common.awaken"),
      });
    }
    return panels;
  }

  /**
   * The stat this corresponds to.
   * @returns {Teriock.Keys.DieStat}
   */
  get stat() {
    return this.schema.name;
  }

  /** @inheritDoc */
  prepareStatDice() {
    const dice = [];
    if (!this.disabled && FormulaField.exists(this.formula)) {
      const roll = new BaseRoll(this.formula, this.getRollData());
      roll.evaluateSync({ minimize: true });
      const terms = roll.dice;
      let index = 0;
      for (const term of terms) {
        for (let i = 0; i < term.number; i++) {
          const statDie = new StatDie({
            _id: toId(this.parent.parent.collectionName + this.parent.parent.id + this.stat + index.toString(), {
              hash: true,
            }),
            faces: term.faces,
            index,
          }, { parent: this });
          dice.push(statDie);
          index++;
        }
      }
    }
    this.dice = new Collection(dice.map(d => [d.id, d]));
    this.value = dice.reduce((total, die) => ((die.faces + 1) / 2).toNearest(1, "round") + total, 0);
  }

  /** @inheritDoc */
  prepareUpdaterContext() {
    const data = _loc("TERIOCK.MODELS.BaseStatPool.PANELS.summary", { formula: this.formula, value: this.value });
    return {
      abbreviation: this.#config.abbreviation,
      action: "updateStatDice",
      data,
      dataset: { stat: this.stat },
      icon: this.icon,
      source: this.formula === this._source.formula ? data : this._source.formula,
    };
  }
}
