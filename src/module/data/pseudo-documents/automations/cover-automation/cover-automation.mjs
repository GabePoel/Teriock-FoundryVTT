import { mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import commandActivations from "../../activations/command-activations.mjs";
import { BaseAutomation } from "../abstract/_module.mjs";
import { TriggerAutomationMixin } from "../mixins/_module.mjs";

const { fields } = foundry.data;

/**
 * @extends {BaseAutomation}
 * @mixes TriggerAutomation
 */
export default class CoverAutomation extends mixClasses(BaseAutomation, TriggerAutomationMixin) {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.AUTOMATION.TYPES.cover"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { type: "cover" });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), { reverse: new fields.BooleanField() });
  }

  /** @inheritDoc */
  get _formPaths() {
    return ["reverse", ...super._formPaths];
  }

  /** @inheritDoc */
  async _getActivations() {
    if (this.reverse) { return [new commandActivations.uncover()]; }
    return [new commandActivations.cover()];
  }
}
