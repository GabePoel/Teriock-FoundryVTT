import { mixClasses } from "../../../../../utils/_module.mjs";
import { BaseSystemMixin, CommonSystemMixin, ReferenceSystemMixin } from "../../../mixins/_module.mjs";

const { TypeDataModel } = foundry.abstract;

/**
 * @import { TeriockToken } from "../../../../../canvas/placeables/_module.mjs";
 */

/**
 * @extends {TypeDataModel}
 * @mixes BaseSystem
 * @mixes CommonSystem
 * @mixes ReferenceSystem
 */
export default class AbstractActorSystem
  extends mixClasses(TypeDataModel, BaseSystemMixin, CommonSystemMixin, ReferenceSystemMixin)
{
  /** @inheritDoc */
  get _inputContextKey() {
    return "actor";
  }

  /**
   * Performs post-update operations for the actor.
   * @param {ID<TeriockUser>} _userId - The user who made the change.
   * @returns {Promise<void>}
   */
  async postUpdate(_userId) {}

  /** @inheritDoc */
  prepareCleanupData() {
    this.prepareVirtualEffects();
    super.prepareCleanupData();
  }

  /**
   * Add statuses and explanations for "virtual effects". These are things that would otherwise be represented with
   * {@link TeriockActiveEffect}s, but that we want to be able to add synchronously during the update cycle. Any of
   * these effects that should be shown on the token need to be manually added to {@link TeriockToken._drawEffects}.
   */
  prepareVirtualEffects() {}
}
