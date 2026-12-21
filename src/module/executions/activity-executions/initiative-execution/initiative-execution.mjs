import { TeriockChatMessage } from "../../../documents/_module.mjs";
import { mixClasses } from "../../../utils/_module.mjs";
import { DocumentExecution } from "../../abstract/_module.mjs";
import { ThresholdExecutionMixin } from "../../mixins/_module.mjs";

/**
 * @extends {DocumentExecution}
 * @mixes ThresholdExecution
 */
export default class InitiativeExecution extends mixClasses(DocumentExecution, ThresholdExecutionMixin) {
  /**
   * @inheritDoc
   * @category Groups
   */
  get _dialogDocuments() {
    const docs = super._dialogDocuments;
    if (this.source.documentName === "CombatantGroup") {
      docs[0].label = _loc("DOCUMENT.CombatantGroup");
      const name = _loc("DOCUMENT.Combatant");
      docs.push({
        document: this.roller,
        editable: true,
        label: name,
        selectHint: _loc("TERIOCK.SELECT.NamedHint", { name: name.toLocaleLowerCase(game.i18n.lang) }),
        selectTitle: _loc("TERIOCK.SELECT.Named", { name }),
        getChoices: () => [...this.source.members],
        update: roller => {
          this.roller = /** @type {TeriockCombatant} */ (roller);
          this._actor = this.roller.actor;
          this.updateSource({
            base: this.roller.initiativeModel.base,
            bonus: this.roller.initiativeModel.bonus,
            "competence.raw": this.roller.initiativeModel.competence.raw,
          });
        },
      });
    }
    return docs;
  }

  /** @inheritDoc */
  get canShareRolls() {
    return false;
  }

  /** @inheritDoc */
  get chatData() {
    return foundry.utils.mergeObject(super.chatData, {
      "core.initiativeRoll": true,
      flavor: this.flavor,
      speaker: TeriockChatMessage.getSpeaker({
        actor: this.roller.actor,
        alias: this.source.name,
        img: this.source.img,
        token: this.roller.token,
      }),
    });
  }

  /** @inheritDoc */
  get flavor() {
    return _loc("COMBAT.RollsInitiative", { name: foundry.utils.escapeHTML(this.source.name) });
  }

  /** @inheritDoc */
  get icon() {
    return TERIOCK.DISPLAY.icons.manifest.roll.initiative;
  }

  /** @inheritDoc */
  get modifier() {
    return this.roller?.initiativeModel ?? null;
  }

  /** @inheritDoc */
  get name() {
    return _loc("TERIOCK.COMBATANT.NamedInitiative", { name: foundry.utils.escapeHTML(this.source.name) });
  }

  /** @inheritDoc */
  async _buildRolls() {
    this.rolls.push(this.roller.getInitiativeRoll(this.formula));
  }

  /** @inheritDoc */
  async _buildSourcePanel() {
    return /** @type {const} */ (false);
  }

  /**
   * @inheritDoc
   * @param {Teriock.Execution.ConstructionOptions<Teriock.Execution.InitiativeExecutionOptions>} [options]
   */
  _configure(options = {}) {
    super._configure(options);
    if (!options.messageMode && this.roller?.hidden) { this._messageMode = "gm"; }
  }

  /** @inheritDoc */
  _determineCompetence(options) {
    return this.roller?.initiativeModel?.competence.raw ?? super._determineCompetence(options);
  }

  /**
   * @inheritDoc
   * @param {Record<string, any>} data
   * @param {Teriock.Execution.ConstructionOptions<Teriock.Execution.InitiativeExecutionOptions>} [options]
   * @returns {Record<string, any>}
   * @category Groups
   */
  _initializeSource(data, options = {}) {
    this.roller = options.roller ?? options.source?.system.turnHolder ?? options.source;
    return super._initializeSource(data, options);
  }

  /** @inheritDoc */
  _resolveActor(options) {
    return options.actor ?? this.roller?.actor ?? game.actors.default;
  }

  /** @inheritDoc */
  getLocalRollData() {
    return {};
  }

  /** @inheritDoc */
  getRollData() {
    return this.roller?.actor?.getRollData?.() ?? {};
  }
}
