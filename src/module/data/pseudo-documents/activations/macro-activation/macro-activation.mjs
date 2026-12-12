import TeriockChatMessage from "../../../../documents/chat-message/chat-message.mjs";
import { mergeMetadata } from "../../../../utils/_module.mjs";
import { BaseActivation } from "../abstract/_module.mjs";

const { fields } = foundry.data;

export default class MacroActivation extends BaseActivation {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.macro,
    type: "macro",
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      primaryMacro: new fields.DocumentUUIDField({ type: "Macro" }),
      scope: new fields.ObjectField(),
      secondaryMacro: new fields.DocumentUUIDField({ type: "Macro" }),
    });
  }

  /**
   * Execute one of this activation's macros.
   * @param {UUID<TeriockMacro>} uuid
   * @returns {Promise<void>}
   */
  async #execute(uuid) {
    if (!uuid) { return; }
    const macro = await fromUuid(uuid);
    await macro?.execute(this.#getScope());
  }

  /**
   * The scope that this activation's macros are executed with.
   * @returns {object}
   */
  #getScope() {
    return Object.assign({
      activation: this,
      actor: this.actors.length > 0
        ? this.actors[0]
        : TeriockChatMessage.getSpeakerActor(TeriockChatMessage.getSpeaker()),
      actors: this.actors,
      event: this.event,
      message: this.getNearestDocument(),
      speaker: TeriockChatMessage.getSpeaker(),
      tokens: this.tokens,
    }, this.scope ?? {});
  }

  /** @inheritDoc */
  get reversible() {
    return Boolean(this.secondaryMacro);
  }

  /** @inheritDoc */
  async _primaryAction() {
    await this.#execute(this.primaryMacro);
  }

  /** @inheritDoc */
  async _secondaryAction() {
    await this.#execute(this.secondaryMacro);
  }
}
