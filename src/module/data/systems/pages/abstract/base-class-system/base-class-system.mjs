import { getName, resolveDocuments } from "../../../../../utils/_module.mjs";
import { SlugField } from "../../../../fields/_module.mjs";
import BasePageSystem from "../base-page-system/base-page-system.mjs";

/**
 * System data model for things that ranks can be parts of. IDK a cleaner description.
 * @extends {BasePageSystem}
 */
export default class BaseClassSystem extends BasePageSystem {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.RANK"];

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), { archetype: new SlugField({ types: ["archetype"] }) });
  }

  /** @inheritDoc */
  get chips() {
    return [
      this.archetype
      && {
        icon: TERIOCK.DISPLAY.icons.manifest.document.archetype,
        label: getName(`archetype:${this.archetype}`),
        tooltip: "TERIOCK.RANK.FIELDS.archetype.label",
      },
    ].filter(Boolean);
  }

  /**
   * The ranks that this provides.
   * @returns {Promise<TeriockItem<"rank">[]>}
   */
  async getRanks() {
    return resolveDocuments(
      game.teriock.classes.getChildren(this.parent.identifier, "rank", { permission: "LIMITED" }),
    );
  }
}
