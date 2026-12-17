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
      return Object.assign(super.defineSchema(), { description: new fields.HTMLField() });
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
     * Includes the factions of active affiliated children.
     * @inheritDoc
     */
    get affiliations() {
      return this.parent.previewedTags.affiliation.filter(d => d.active).reduce(
        (set, d) => set.union(d.system.factions),
        super.affiliations,
      );
    }
  }

  return ActorInformationPart;
}
