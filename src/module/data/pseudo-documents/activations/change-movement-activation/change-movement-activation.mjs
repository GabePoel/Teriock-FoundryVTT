import { listFormat } from "../../../../helpers/localization.mjs";
import { mergeMetadata } from "../../../../utils/_module.mjs";
import ChangeMovementAutomation from "../../automations/change-movement-automation/change-movement-automation.mjs";
import { AutomationActivationFactory } from "../abstract/_module.mjs";

export default class ChangeMovementActivation extends AutomationActivationFactory(ChangeMovementAutomation) {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { check: "tokens", icon: "ms-sprint" });

  /**
   * @param {string} movementAction
   * @returns {string}
   */
  static getLabel(movementAction) {
    return _loc(CONFIG.Token.movement.actions[movementAction].label);
  }

  /** @inheritDoc */
  get label() {
    return this.display.label
      || ChangeMovementActivation.getLabel(this.movementAction)
      || _loc(this.constructor.typeLabel);
  }

  /** @inheritDoc */
  get typeIcon() {
    return this.symbol || CONFIG.Token.movement.actions[this.movementAction]?.icon || this.metadata.icon;
  }

  /** @inheritDoc */
  _notify(action, result) {
    const primary = action === "primary";
    const movement = ChangeMovementActivation.getLabel(this.movementAction);
    if (result.changed.length) {
      const key = primary
        ? "TERIOCK.ACTIVATION.TYPES.changeMovement.NOTIFICATIONS.Changed"
        : "TERIOCK.ACTIVATION.TYPES.changeMovement.NOTIFICATIONS.Reverted";
      ui.notifications.success(key, {
        format: { movement, tokens: listFormat(result.changed.map(t => t.name)) },
        localize: true,
      });
    }
    if (result.unchanged.length) {
      const key = primary
        ? "TERIOCK.ACTIVATION.TYPES.changeMovement.NOTIFICATIONS.Already"
        : "TERIOCK.ACTIVATION.TYPES.changeMovement.NOTIFICATIONS.NotReverted";
      ui.notifications.warn(key, {
        format: { movement, tokens: listFormat(result.unchanged.map(t => t.name)) },
        localize: true,
      });
    }
  }

  /** @inheritDoc */
  async _primaryAction() {
    const result = { changed: [], unchanged: [] };
    for (const t of this.tokenDocuments) {
      if (t.movementAction === this.movementAction) {
        result.unchanged.push(t);
        continue;
      }
      await t.update({ "flags.teriock.previousMovementAction": t.movementAction, movementAction: this.movementAction });
      result.changed.push(t);
    }
    return result;
  }

  /** @inheritDoc */
  async _secondaryAction() {
    const result = { changed: [], unchanged: [] };
    for (const t of this.tokenDocuments) {
      const previous = t.getFlag("teriock", "previousMovementAction");
      if (t.movementAction !== this.movementAction || !previous || previous === this.movementAction) {
        result.unchanged.push(t);
        continue;
      }
      await t.update({ "flags.teriock.previousMovementAction": this.movementAction, movementAction: previous });
      result.changed.push(t);
    }
    return result;
  }
}
