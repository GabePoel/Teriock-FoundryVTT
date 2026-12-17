import { mergeMetadata } from "../../../../utils/_module.mjs";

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
    static metadata = mergeMetadata(super.metadata, { kinds: _replace(TERIOCK.CONFIG.effect.kind) });

    /** @inheritDoc */
    static defineSchema() {
      return Object.assign(super.defineSchema(), {
        badge: new fields.StringField(),
        improvement: new fields.HTMLField(),
        limitation: new fields.HTMLField(),
      });
    }

    /** @inheritDoc */
    get _displayAddOptions() {
      const options = super._displayAddOptions;
      if (!this.badge) {
        options.push({
          id: "badge",
          label: "TERIOCK.SYSTEMS.BaseEffect.FIELDS.badge.label",
          update: { "system.badge": "x" },
        });
      }
      return options;
    }

    /** @inheritDoc */
    get _displayFields() {
      return [...super._displayFields, { path: "system.improvement" }, { path: "system.limitation" }];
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

    /** @inheritDoc */
    get needsAttunement() {
      return this.kind !== "intrinsic" && super.needsAttunement;
    }

    /** @inheritDoc */
    _isSuppressedDampened() {
      return this.kind !== "intrinsic" && super._isSuppressedDampened();
    }
  }

  return AdjustableSystem;
}
