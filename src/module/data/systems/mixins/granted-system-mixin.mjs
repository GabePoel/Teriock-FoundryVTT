import { mergeMetadata } from "../../../utils/_module.mjs";

/**
 * Data mixin for systems granted by equipment.
 * @template {MixinBase} T
 * @param {T} Base
 */
export default function GrantedSystemMixin(Base) {
  /** @mixin */
  class GrantedSystem extends Base {
    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, { tags: { granted: true } });
  }

  return GrantedSystem;
}
