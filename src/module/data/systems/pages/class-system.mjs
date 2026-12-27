import { mergeMetadata, resolveDocuments } from "../../../utils/_module.mjs";
import { BaseClassSystem } from "./abstract/_module.mjs";

/**
 * @extends {BaseClassSystem}
 */
export default class ClassSystem extends BaseClassSystem {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.class,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.class,
    type: "class",
  });

  /**
   * The specializations of this class.
   * @returns {Promise<TeriockJournalEntryPage<"specialization">[]>}
   */
  async getSpecializations() {
    return resolveDocuments(
      game.teriock.classes.getChildren(this.parent.identifier, "specialization", { permission: "LIMITED" }),
    );
  }
}
