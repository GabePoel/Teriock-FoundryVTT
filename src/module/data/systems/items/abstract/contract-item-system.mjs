import { mixClasses } from "../../../../utils/_module.mjs";
import { ArmorSuppressionSystemMixin, AttunableSystemMixin } from "../../mixins/_module.mjs";
import SimpleItemSystem from "./simple-item-system.mjs";

/**
 * Shared data model for simple items that represent contracts.
 * @extends {SimpleItemSystem}
 * @mixes ArmorSuppressionSystem
 * @mixes AttunableSystem
 */
export default class ContractItemSystem
  extends mixClasses(SimpleItemSystem, ArmorSuppressionSystemMixin, AttunableSystemMixin)
{
  /** @inheritDoc */
  static get _initialNeedsAttunement() {
    return false;
  }

  /** @inheritDoc */
  get chips() {
    const chips = super.chips;
    if (this._shouldShowTier) { chips.push(this._attunableChip); }
    return chips;
  }

  /** @inheritDoc */
  async _preCreate(data, options, user) {
    const yes = await super._preCreate(data, options, user);
    if (yes === false) { return false; }

    this.parent.updateSource(foundry.utils.mergeObject({ system: { effectTypes: ["contract"] } }, data));
  }
}
