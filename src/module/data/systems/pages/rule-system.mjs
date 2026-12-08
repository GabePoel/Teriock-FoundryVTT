import { mergeMetadata } from "../../../utils/_module.mjs";
import { BasePageSystem } from "./abstract/_module.mjs";

/**
 * @extends {BasePageSystem}
 */
export default class RuleSystem extends BasePageSystem {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.core,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.rule,
    tags: { developer: true },
    type: "rule",
  });
}
