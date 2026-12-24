import { EmbeddableDataMixin, PanelDataMixin } from "../../data/mixins/_module.mjs";
import { ThresholdRoll } from "../../dice/rolls/_module.mjs";
import { dotJoin, mixClasses } from "../../utils/_module.mjs";
import { BaseDocumentMixin } from "../mixins/_module.mjs";

/**
 * @import { InitiativeModifierModel } from "../../data/models/modifier-models/_module.mjs";
 */

const { Combatant } = foundry.documents;

/**
 * The Teriock Combatant implementation.
 * @extends {Combatant}
 * @mixes BaseDocument
 * @mixes PanelData
 */
export default class TeriockCombatant
  extends mixClasses(Combatant, BaseDocumentMixin, EmbeddableDataMixin, PanelDataMixin)
{
  /** @inheritDoc */
  get embedParts() {
    const parts = super.embedParts;
    return Object.assign(parts, {
      inactive: this.isDefeated,
      struck: this.isDefeated,
      subtitle: _loc("DOCUMENT.Combatant"),
      text: dotJoin([
        this.isDefeated ? _loc("COMBATANT.FIELDS.defeated.label") : "",
        this.hidden ? _loc("COMBATANT.FIELDS.hidden.label") : "",
        parts.text,
      ]),
    });
  }

  /**
   * The initiative model to use.
   * @returns {InitiativeModifierModel}
   */
  get initiativeModel() {
    return this.actor?.system?.initiative ?? this.system.initiative;
  }

  /**
   * Whether this is the commander of its CombatantGroup.
   * @returns {boolean}
   * @category Groups
   */
  get isCommander() {
    return this.group?.system.commander === this;
  }

  /**
   * Whether this is a minion of its CombatantGroup's commander.
   * @returns {boolean}
   * @category Groups
   */
  get isMinion() {
    return this.group?.system.checkIfMinion(this) ?? false;
  }

  /**
   * The Combatants that act on this Combatant's turn.
   * @returns {TeriockCombatant[]}
   * @category Groups
   */
  get turnMembers() {
    return this.group?.system.turnMembers ?? [this];
  }

  /** @inheritDoc */
  get typeIcon() {
    if (this.isCommander) { return TERIOCK.DISPLAY.icons.manifest.combat.commander; }
    if (this.isMinion) { return TERIOCK.DISPLAY.icons.manifest.combat.minion; }
    return super.typeIcon;
  }

  /** @inheritDoc */
  get typeLabel() {
    if (this.isCommander) { return _loc("TERIOCK.COMBATANT_GROUP.FIELDS.commanderId.label"); }
    if (this.isMinion) { return _loc("TERIOCK.COMBATANT.Minion"); }
    return super.typeLabel;
  }

  /**
   * @inheritDoc
   * @version 371
   */
  _getInitiativeFormula() {
    return this.initiativeModel.rollable;
  }

  /**
   * @inheritDoc
   * @category Groups
   */
  _prepareGroup() {
    // Fix for core leaving the group even when it doesn't exist.
    this.group = null;
    super._prepareGroup();
    // Core only shares a CombatantGroup's initiative once it is set.
    if (this.group) { this.initiative = this.group.initiative; }
  }

  /**
   * @inheritDoc
   * @version 371
   */
  getInitiativeRoll(formula) {
    formula ||= this._getInitiativeFormula();
    const rollData = this.actor?.getRollData() || {};
    const { competence } = this.initiativeModel;
    // Chips match `InitiativeExecution`.
    const rollOptions = {
      chips: competence.proficient
        ? [{ icon: competence.icon, label: competence.label, tooltip: "TERIOCK.COMPETENCE.Competence" }]
        : [],
    };
    return new ThresholdRoll(formula, rollData, rollOptions);
  }
}
