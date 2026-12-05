import { mergeMetadata, mixClasses } from "../../../utils/_module.mjs";
import { BaseSystemMixin, ReferenceSystemMixin, UncommonSystemMixin } from "../mixins/_module.mjs";

const { TypeDataModel } = foundry.abstract;

/**
 * @extends {TypeDataModel}
 * @mixes BaseSystem
 * @mixes UncommonSystem
 * @mixes ReferenceSystem
 */
export default class BaseCardSystem
  extends mixClasses(TypeDataModel, BaseSystemMixin, UncommonSystemMixin, ReferenceSystemMixin)
{
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { documentName: "Card", type: "base" });
}
