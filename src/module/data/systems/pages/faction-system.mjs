import { mergeMetadata } from "../../../utils/_module.mjs";
import { BasePageSystem } from "./abstract/_module.mjs";

/**
 * Description of a faction that backstories can belong to.
 * @extends {BasePageSystem}
 */
export default class FactionSystem extends BasePageSystem {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.faction,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.faction,
    type: "faction",
  });
}
