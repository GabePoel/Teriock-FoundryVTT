import { getName, mergeMetadata } from "../../../../utils/_module.mjs";
import { SlugField } from "../../../fields/_module.mjs";
import { BaseClassSystem } from "../abstract/_module.mjs";

/**
 * A specialized version of a class.
 * @extends {BaseClassSystem}
 */
export default class SpecializationSystem extends BaseClassSystem {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.specialization,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.specialization,
    type: "specialization",
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), { class: new SlugField({ types: ["class"] }) });
  }

  /** @inheritDoc */
  get chips() {
    return [
      ...super.chips,
      this.class
      && {
        icon: TERIOCK.DISPLAY.icons.manifest.document.class,
        label: getName(`class:${this.class}`),
        tooltip: "TERIOCK.RANK.FIELDS.class.label",
      },
    ].filter(Boolean);
  }

  /** @inheritDoc */
  _initialize(options = {}) {
    super._initialize(options);
    this.prepareClassData();
  }

  /**
   * Prepare the class data.
   */
  prepareClassData() {
    const { classes, identifiers } = game.teriock;
    if (!identifiers.initialized) { return; }
    this.archetype ??= classes.getInherited(this).archetype;
  }
}

Hooks.once("teriock.identifiersInit", () => {
  const packs = game.packs.filter(p => p.documentName === "JournalEntry");
  for (const j of [game.journal, ...packs].flatMap(c => c.contents)) {
    j.pages.documentsByType.specialization.forEach(p => p.system.prepareClassData());
  }
});
