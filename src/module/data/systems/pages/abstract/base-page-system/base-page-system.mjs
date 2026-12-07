import { mergeMetadata, mixClasses } from "../../../../../utils/_module.mjs";
import {
  BaseSystemMixin,
  IdentifierSystemMixin,
  InstructionsSystemMixin,
  ReferenceSystemMixin,
  UncommonSystemMixin,
} from "../../../mixins/_module.mjs";

const { fields } = foundry.data;
const { TypeDataModel } = foundry.abstract;

/**
 * Base page data model.
 * @extends {TypeDataModel}
 * @mixes BaseSystem
 * @mixes UncommonSystem
 * @mixes IdentifierSystem
 * @mixes InstructionsSystem
 * @mixes ReferenceSystem
 */
export default class BasePageSystem
  extends mixClasses(
    TypeDataModel,
    BaseSystemMixin,
    UncommonSystemMixin,
    IdentifierSystemMixin,
    InstructionsSystemMixin,
    ReferenceSystemMixin,
  )
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.BasePage"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    descriptionPath: "text.content",
    documentName: "JournalEntryPage",
    tags: { blocks: true },
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      img: new fields.FilePathField({ categories: ["IMAGE"] }),
      showImg: new fields.BooleanField({ initial: true }),
    });
  }

  /** @inheritDoc */
  get _defaultEmbedType() {
    return "description";
  }

  /** @inheritDoc */
  get _displayInputs() {
    return [...super._displayInputs, {
      choices: {
        "": _loc("JOURNAL.Uncategorized"),
        ...Object.fromEntries(
          this.parent.parent?.categories.contents.sort((a, b) => a.sort - b.sort).map(c => [c.id, c.name]) ?? [],
        ),
      },
      path: "category",
    }, {
      choices: Object.fromEntries(
        Array.fromRange(3, 1).map(level => [level, _loc("JOURNALENTRYPAGE.Level", { level })]),
      ),
      path: "title.level",
    }];
  }

  /** @inheritDoc */
  get _displayToggles() {
    return [...super._displayToggles, "title.show", "system.showImg"];
  }

  /** @inheritDoc */
  get isPassive() {
    return false;
  }

  /** @inheritDoc */
  async _preCreate(data, options, user) {
    const yes = await super._preCreate(data, options, user);
    if (yes === false) { return false; }

    this.parent.updateSource(foundry.utils.mergeObject({ system: { img: this.metadata.img } }, data));
  }

  /** @inheritDoc */
  getRollData() {
    return {};
  }
}
