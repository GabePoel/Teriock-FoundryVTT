import { socialStatusField } from "../../../../../../fields/tools/builders.mjs";
import { Panel } from "../../../../../../pseudo-documents/_module.mjs";

/**
 * @import AbstractActorSystem from "../../abstract-actor-system.mjs";
 */

const { fields } = foundry.data;

/**
 * Actor data model mixin that handles display.
 * @template {MixinBase<typeof AbstractActorSystem>} T
 * @param {T} Base
 */
export default function ActorInformationPart(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.ActorInformationPartData}
   * @property {TeriockActor} parent
   */
  class ActorInformationPart
    extends /** @type {InitializedDataModel<T, Teriock.Models.ActorInformationPartData>} */ (Base)
  {
    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        description: new fields.HTMLField(),
        socialStatus: socialStatusField({ blankLabel: "TERIOCK.SOCIAL_STATUS.Inherit" }),
      });
    }

    /** @inheritDoc */
    static migrateData(source, options) {
      if (typeof source.notes === "string") {
        source.description ||= source.notes;
        delete source.notes;
      }
      return super.migrateData(source, options);
    }

    /**
     * Social status panel chips.
     * @returns {Teriock.Panels.PanelChip[]}
     */
    get _socialStatusChips() {
      return Panel.toChips(
        TERIOCK.DISPLAY.icons.manifest.socialStatus.level,
        "TERIOCK.SOCIAL_STATUS.FIELDS.socialStatus.label",
        [TERIOCK.CONFIG.socialStatus.levels[this.socialStatus]],
      );
    }

    /**
     * Includes the factions of active affiliated children.
     * @inheritDoc
     */
    get affiliations() {
      return this.parent.previewedTags.affiliation.filter(d => d.active).reduce(
        (set, d) => set.union(d.system.factions),
        super.affiliations,
      );
    }

    /** @inheritDoc */
    getRollData() {
      return Object.assign(super.getRollData(), { social: this.socialStatus ?? 0 });
    }

    /** @inheritDoc */
    prepareBaseData() {
      const socialStatuses = this.parent.previewedTypes.backstory.map(b => b.system.socialStatus).filter(s =>
        s !== null
      );
      this.socialStatus ??= socialStatuses.length ? Math.max(...socialStatuses) : null;
      super.prepareBaseData();
    }
  }

  return ActorInformationPart;
}
