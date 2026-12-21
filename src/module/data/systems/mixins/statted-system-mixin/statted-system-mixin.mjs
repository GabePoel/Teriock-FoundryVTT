import { makeIcon, mergeMetadata } from "../../../../utils/_module.mjs";
import { StatPoolModel } from "../../../models/_module.mjs";

const { fields } = foundry.data;

const POOL_STATS = Object.keys(TERIOCK.CONFIG.stat).filter(k => TERIOCK.CONFIG.stat[k].pool?.enabled);

/**
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function StattedSystemMixin(Base) {
  /**
   * @implements {Teriock.Functionality.StatProvider}
   * @mixin
   * @implements {Teriock.Models.StattedSystemData}
   */
  class StattedSystem extends /** @type {InitializedDataModel<T, Teriock.Models.StattedSystemData>} */ (Base) {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.STAT"];

    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, { tags: { statted: true } });

    /**
     * The initial stat pool formula to use.
     * @returns {Teriock.System.FormulaString}
     */
    static get _initialStatPoolFormula() {
      return "1d10";
    }

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        statDice: new fields.SchemaField(
          Object.fromEntries(
            POOL_STATS.map(
              k => [
                k,
                new fields.EmbeddedDataField(StatPoolModel, {
                  initial: () => ({ disabled: false, formula: this._initialStatPoolFormula, spent: [] }),
                }),
              ]
            ),
          ),
          { info: "core:hit-points-and-mana-points" },
        ),
      });
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [
        ...super._displayInputs,
        ...POOL_STATS.map(k => ({
          fieldset: "statDice",
          group: "stats",
          label: _loc(`TERIOCK.STAT.FIELDS.statDice.${k}.label`),
          path: `system.statDice.${k}.formula`,
        })),
      ];
    }

    /** @inheritDoc */
    get _embedIcons() {
      return [
        ...POOL_STATS.map(stat => {
          const disabled = this.statDice[stat].disabled;
          return {
            action: `toggle${stat.capitalize()}DiceDoc`,
            icon: this.statDice[stat].icon,
            tooltip: _loc(`TERIOCK.STAT.Dice${disabled ? "Disabled" : "Enabled"}`, {
              dice: _loc(`TERIOCK.STAT.FIELDS.statDice.${stat}.label`),
            }),
            onClick: async () => {
              await this.parent.update({ [`system.statDice.${stat}.disabled`]: !disabled });
            },
            visible: () => this.parent.isEditable && this._canToggleStatDice(stat) && this.statDice[stat].hasDice,
          };
        }),
        ...super._embedIcons,
      ];
    }

    /** @returns {Teriock.Panels.PanelChip[]} */
    get _statChips() {
      return POOL_STATS.filter(k => this.statDice[k].hasDice).map(k => ({
        icon: TERIOCK.CONFIG.stat[k].icon,
        label: _loc("TERIOCK.STAT.StatDice"),
        wrappers: [
          _loc("TERIOCK.STAT.DiceCount", {
            dice: _loc(`TERIOCK.STAT.FIELDS.statDice.${k}.label`),
            value: this.statDice[k].formula,
          }),
        ],
      }));
    }

    /**
     * Whether stat dice on this document can be toggled.
     * @param {Teriock.Keys.DieStat} _stat
     * @returns {boolean}
     */
    _canToggleStatDice(_stat) {
      return true;
    }

    /** @inheritDoc */
    getEmbedContextMenuEntries(doc) {
      const entries = super.getEmbedContextMenuEntries(doc);
      if (!doc?.isOwner) { return entries; }
      for (const stat of POOL_STATS) {
        const canToggle = this._canToggleStatDice(stat) && this.statDice[stat].hasDice;
        const dice = _loc(`TERIOCK.STAT.FIELDS.statDice.${stat}.label`);
        entries.push({
          group: "control",
          icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.stat[`${stat}On`], "contextMenu"),
          label: _loc("TERIOCK.STAT.EnableDice", { dice }),
          onClick: async () => {
            await this.parent.update({ [`system.statDice.${stat}.disabled`]: false });
          },
          visible: () =>
            this.statDice[stat].disabled && canToggle && this.parent._checkValidEditorDocument(doc, { self: false }),
        }, {
          group: "control",
          icon: makeIcon(TERIOCK.DISPLAY.icons.manifest.stat[`${stat}Off`], "contextMenu"),
          label: _loc("TERIOCK.STAT.DisableDice", { dice }),
          onClick: async () => {
            await this.parent.update({ [`system.statDice.${stat}.disabled`]: true });
          },
          visible: () =>
            !this.statDice[stat].disabled && canToggle && this.parent._checkValidEditorDocument(doc, { self: false }),
        });
      }
      return entries;
    }

    /** @inheritDoc */
    getLocalRollData() {
      const data = super.getLocalRollData();
      for (const stat of POOL_STATS) {
        const pool = this.statDice[stat];
        const faces = pool.dice.filter(d => !d.spent).map(d => d.faces);
        Object.assign(data, {
          [`${stat}.dice.largest`]: faces.length ? Math.max(...faces) : 0,
          [`${stat}.dice.max`]: pool.dice.size,
          [`${stat}.dice.smallest`]: faces.length ? Math.min(...faces) : 0,
          [`${stat}.dice`]: faces.length,
          [`${stat}.disabled`]: Number(pool.disabled),
          [`${stat}.formula`]: pool.formula || 0,
          [stat]: pool.value,
        });
      }
      return data;
    }

    /** @inheritDoc */
    prepareSpecialData() {
      super.prepareSpecialData();
      if (!this.actor) { this.prepareStatDice(); }
    }

    /** @inheritDoc */
    prepareStatDice() {
      for (const stat of POOL_STATS) {
        if (!this._canToggleStatDice(stat)) { this.statDice[stat].disabled = true; }
        this.statDice[stat].prepareStatDice();
      }
    }
  }

  return StattedSystem;
}
