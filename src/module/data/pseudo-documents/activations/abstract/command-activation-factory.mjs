import { mergeMetadata } from "../../../../utils/_module.mjs";
import BaseActivation from "./base-activation/base-activation.mjs";

const { fields } = foundry.data;

/**
 * A factory function to build a simple activation from a command.
 * @param {Teriock.Keys.Command} key
 * @returns {typeof BaseActivation}
 */
export default function CommandActivationFactory(key) {
  /**
   * @property {object} options
   */
  class CommandActivation extends BaseActivation {
    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, { type: key });

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), { options: new fields.ObjectField() });
    }

    /** @inheritDoc */
    get label() {
      return this.display.label || game.teriock.commands.getValue(key, "label", this.options);
    }

    /** @inheritDoc */
    get onlyArmaments() {
      return Boolean(TERIOCK.CONFIG.command[key].armaments);
    }

    /** @inheritDoc */
    get onlyPlayable() {
      return Boolean(TERIOCK.CONFIG.command[key].playable);
    }

    /** @inheritDoc */
    get reversible() {
      return Boolean(TERIOCK.CONFIG.command[key].reverse);
    }

    /** @inheritDoc */
    get selectedActors() {
      return TERIOCK.CONFIG.command[key].shared ? game.actors.rollers : super.selectedActors;
    }

    /** @inheritDoc */
    get typeIcon() {
      return this.display.icon || game.teriock.commands.getValue(key, "icon", this.options) || this.metadata.icon;
    }

    /** @inheritDoc */
    _notify(action) {
      const key = action === "primary"
        ? "TERIOCK.ACTIVATION.TYPES.command.NOTIFICATIONS.Executed"
        : "TERIOCK.ACTIVATION.TYPES.command.NOTIFICATIONS.Reversed";
      ui.notifications.success(key, { format: { command: _loc(this.label) }, localize: true });
    }

    /** @inheritDoc */
    async _primaryAction() {
      return game.teriock.commands.run(key, this.actors, { event: this.event, ...this.options });
    }

    /** @inheritDoc */
    async _secondaryAction() {
      return game.teriock.commands.reverse(key, this.actors, { event: this.event, ...this.options });
    }

    /** @inheritDoc */
    getLocalRollData() {
      return Object.assign(super.getLocalRollData(), game.teriock.commands.getRollData(key, this.options));
    }
  }

  return CommandActivation;
}
