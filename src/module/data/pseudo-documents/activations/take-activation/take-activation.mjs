import { listFormat } from "../../../../helpers/localization.mjs";
import { mergeMetadata, toClass } from "../../../../utils/_module.mjs";
import TakeAutomation from "../../automations/take-automation/take-automation.mjs";
import { AutomationActivationFactory } from "../abstract/_module.mjs";

export default class TakeActivation extends AutomationActivationFactory(TakeAutomation) {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { icon: TERIOCK.DISPLAY.icons.manifest.results.baseCrit });

  /**
   * The amount this should apply.
   * @returns {number|null}
   */
  get #amount() {
    return this.amount ?? this.getNearestDocument()?.rolls?.find(r => r.commands?.includes(this.command))?.total
      ?? null;
  }

  /**
   * Whether to show a dialog.
   * @returns {boolean}
   */
  get #showDialog() {
    if (typeof this.#amount !== "number") { return true; }
    const showDialog = game.settings.get("teriock", "showRollDialogs");
    return this.event.ctrlKey ? !showDialog : showDialog;
  }

  /** @inheritDoc */
  get cssClass() {
    return toClass([super.cssClass, `${TERIOCK.CONFIG.command[this.command]?.slug}-button`]);
  }

  /** @inheritDoc */
  get label() {
    return this.display.label || TERIOCK.CONFIG.command[this.command]?.numeric?.take
      || _loc(this.constructor.typeLabel);
  }

  /** @inheritDoc */
  get onlyArmaments() {
    return Boolean(TERIOCK.CONFIG.command[this.command].armaments);
  }

  /** @inheritDoc */
  get onlyPlayable() {
    return Boolean(TERIOCK.CONFIG.command[this.command].playable);
  }

  /** @inheritDoc */
  get reversible() {
    return Boolean(TERIOCK.CONFIG.command[this.command].reverse);
  }

  get tooltip() {
    const tooltip = TERIOCK.CONFIG.command[this.command]?.numeric?.tooltip;
    if (typeof this.#amount !== "number" || !tooltip) { return ""; }
    return typeof tooltip === "function" ? tooltip({ amount: this.#amount }) : _loc(tooltip, { amount: this.#amount });
  }

  /** @inheritDoc */
  get typeIcon() {
    return this.display.icon || game.teriock.commands.getValue(this.command, "icon") || this.metadata.icon;
  }

  /** @inheritDoc */
  _notify(action, result) {
    const key = action === "primary"
      ? "TERIOCK.ACTIVATION.TYPES.take.NOTIFICATIONS.Applied"
      : "TERIOCK.ACTIVATION.TYPES.take.NOTIFICATIONS.Reversed";
    const message = _loc(key, {
      actor: listFormat(result.actors.map(a => a.fullName)),
      amount: result.amount,
      command: this.label,
    });
    if (result.morganti) { ui.notifications.morganti(message); }
    else { ui.notifications.success(message); }
  }

  /** @inheritDoc */
  async _primaryAction() {
    return game.teriock.commands.run(this.command, this.actors, {
      ...this.options,
      amount: this.#amount,
      morganti: this.morganti,
      showDialog: this.#showDialog,
      toDebt: this.toDebt,
    });
  }

  /** @inheritDoc */
  async _secondaryAction() {
    return game.teriock.commands.reverse(this.command, this.actors, {
      ...this.options,
      amount: this.#amount,
      toDebt: this.toDebt,
    });
  }

  /** @inheritDoc */
  getLocalRollData() {
    return Object.assign(super.getLocalRollData(), game.teriock.commands.getRollData(this.command, this.options));
  }
}
