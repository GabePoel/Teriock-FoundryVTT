import { getName, mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { ExtendedSetField, IdentifierField, SlugField } from "../../../fields/_module.mjs";
import { RankSystem } from "../../items/_module.mjs";
import { InstructionsSystemMixin } from "../../mixins/_module.mjs";
import { BasePageSystem } from "../abstract/_module.mjs";

/**
 * @extends {BasePageSystem}
 * @mixes InstructionsSystem
 */
export default class ClassSystem extends mixClasses(BasePageSystem, InstructionsSystemMixin) {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.Rank"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: RankSystem.metadata.icon,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.class,
    tags: { developer: true },
    type: "class",
  });

  /** @inheritDoc */
  static get subtypes() {
    return TERIOCK.CONFIG.class.subtypes;
  }

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      archetype: new SlugField({
        choices: TERIOCK.CONFIG.class.archetypes,
        initial: "everyman",
        nullable: false,
        required: true,
        types: ["archetype"],
      }),
      ranks: new ExtendedSetField(new IdentifierField({ types: ["rank"] }), {
        label: "TERIOCK.DOCUMENTS.Item.rank.plural",
      }),
    });
  }

  /** @inheritDoc */
  get _displayInputs() {
    return [...super._displayInputs, "system.archetype", "system.ranks"];
  }

  /** @inheritDoc */
  get _displayTags() {
    return [...super._displayTags, getName(`archetype:${this.archetype}`)];
  }

  /** @inheritDoc */
  get _panelBars() {
    return [{
      icon: TERIOCK.CONFIG.class.archetypes[this.archetype]?.icon,
      label: _loc("TERIOCK.SYSTEMS.Rank.FIELDS.archetype.label"),
      wrappers: [getName(`archetype:${this.archetype}`)],
    }];
  }
}
