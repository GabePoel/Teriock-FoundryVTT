import { listFormat } from "../../../helpers/localization.mjs";
import { mergeMetadata, mixClasses } from "../../../utils/_module.mjs";
import { TriggerWidgetMixin } from "../mixins/_module.mjs";
import { BaseExpiration } from "./abstract/_module.mjs";

/**
 * @extends {BaseExpiration}
 * @mixes TriggerWidget
 */
export default class TriggerExpiration extends mixClasses(BaseExpiration, TriggerWidgetMixin) {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { type: "trigger" });

  /** @inheritDoc */
  get _formPaths() {
    return [...super._formPaths, ...this._triggerPaths];
  }

  /**
   * Only applicable effects expire from triggers.
   * @inheritDoc
   */
  get documentAllowsTrigger() {
    return super.documentAllowsTrigger
      && Boolean(this.actor?.previewedTags.applicable.includes(this.getNearestDocument()));
  }

  /** @inheritDoc */
  get subtitle() {
    const choices = this._triggerChoices;
    return listFormat(this.activeTriggers.map(t => choices[t].label), { type: "disjunction" });
  }

  /** @inheritDoc */
  async _onFire(scope) {
    const effect = this.getNearestDocument();
    const activation = this.attempt(this.type, scope);
    if (!activation || !this.actor) { return; }
    const key = `expiration:${effect.uuid}`;
    scope.chatDataBySource[key] ??= this.actor.prepareTriggeredChatData(
      this.getTriggerLabel(scope),
      effect,
      "expiration",
    );
    scope.chatDataBySource[key].system.activations.push(activation);
  }

  /** @inheritDoc */
  getTriggerLabel(context) {
    return context.trigger ?? super.getTriggerLabel(context);
  }
}
