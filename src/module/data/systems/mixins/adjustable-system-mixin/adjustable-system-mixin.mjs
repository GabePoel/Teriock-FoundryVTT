const { fields } = foundry.data;

/**
 * Relevant wiki pages:
 * - [Improved](https://wiki.teriock.com/index.php/Keyword:Improved)
 * - [Limited](https://wiki.teriock.com/index.php/Keyword:Limited)
 *
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function AdjustableSystemMixin(Base) {
  /**
   * @mixin
   * @implements {Teriock.Models.AdjustableSystemData}
   */
  class AdjustableSystem extends /** @type {InitializedDataModel<T, Teriock.Models.AdjustableSystemData>} */ (Base) {
    /** @inheritDoc */
    static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Adjustable"];

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        badge: new fields.StringField(),
        improvement: new fields.HTMLField({ info: "keyword:improved" }),
        limitation: new fields.HTMLField({ info: "keyword:limited" }),
      });
    }

    /** @inheritDoc */
    static migrateData(source, options) {
      if (source.kind === "intrinsic") {
        source.ignoredSuppressions = [...new Set([...source.ignoredSuppressions ?? [], "dampened", "deattuned"])];
        if (this.metadata.type === "ability") {
          source.preservedPaths = [...new Set([...source.preservedPaths ?? [], "system.ignoredSuppressions"])];
        }
      }
      return super.migrateData(source, options);
    }

    /** @inheritDoc */
    get _displayFields() {
      return [...super._displayFields, { path: "system.improvement" }, { path: "system.limitation" }];
    }

    /** @inheritDoc */
    get _displayInputs() {
      return [...super._displayInputs, "system.badge"];
    }

    /** @inheritDoc */
    get _nameBadge() {
      return this.badge || "";
    }

    /** @inheritDoc */
    get _nameTags() {
      const tags = [];
      if (this.limitation) {
        tags.push(_loc("TERIOCK.SYSTEMS.Adjustable.NAME.limited"));
      }
      if (this.improvement) {
        tags.push(_loc("TERIOCK.SYSTEMS.Adjustable.NAME.improved"));
      }
      return [...tags, ...super._nameTags];
    }
  }

  return AdjustableSystem;
}
