import { DocumentExecution } from "../abstract/_module.mjs";

/**
 * @property {TeriockActiveEffect<"attunement">} source
 */
export default class AttunementExecution extends DocumentExecution {
  /** @type {boolean} */
  #deattune = false;

  /** @inheritDoc */
  get _dialogButtons() {
    const [useButton] = super._dialogButtons;
    return [useButton, {
      action: "confirm",
      icon: TERIOCK.DISPLAY.icons.manifest.attunable.deattune,
      label: "TERIOCK.ATTUNABLE.Deattune",
      name: "deattune",
      callback: () => (this.#deattune = true),
    }];
  }

  /** @inheritDoc */
  async _buildChips() {
    await super._buildChips();
    if (this.#deattune) {
      this.chips.push({
        icon: TERIOCK.DISPLAY.icons.manifest.attunable.deattune,
        label: "TERIOCK.ATTUNEMENT.Deattuned",
        tooltip: "TYPES.ActiveEffect.attunement",
      });
    }
  }

  /** @inheritDoc */
  async _postExecute() {
    if (this.#deattune) { await this.source.system.deattune(); }
    return super._postExecute();
  }
}
