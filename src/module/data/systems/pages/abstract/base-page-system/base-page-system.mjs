import { choicesWithNone } from "../../../../../helpers/localization.mjs";
import { makeIconClass, mergeMetadata, mixClasses } from "../../../../../utils/_module.mjs";
import {
  BaseSystemMixin,
  IdentifierSystemMixin,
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
 * @mixes ReferenceSystem
 */
export default class BasePageSystem
  extends mixClasses(TypeDataModel, BaseSystemMixin, UncommonSystemMixin, IdentifierSystemMixin, ReferenceSystemMixin)
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.SYSTEMS.BasePage"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    descriptionPath: "text.content",
    documentName: "JournalEntryPage",
    tags: { blocks: true },
  });

  /**
   * The initial subtype. Pages with one must always have a subtype.
   * @returns {string}
   */
  static get defaultSubtype() {
    return "";
  }

  /**
   * Subtypes that determine the identifier type of these pages.
   * @returns {Record<string, Teriock.Config.PageSubtypeEntry>}
   */
  static get subtypes() {
    return {};
  }

  /** @inheritDoc */
  static _onChangeCreateDialog(dialog) {
    super._onChangeCreateDialog(dialog);
    const form = dialog.element.querySelector("form");
    const field = this.schema.fields.subtype;
    if (!field) { return; }
    if (!form.elements["system.subtype"]) {
      const group = field.toFormGroup({ hint: "" }, { choices: this.subtypeChoices(), name: "system.subtype" });
      group.dataset.systemField = "";
      (form.elements.type ?? form.elements["system.slug"]).closest(".form-group").after(group);
    }
    const icon = this.subtypes[form.elements["system.subtype"].value]?.icon ?? this.metadata.icon;
    dialog.window.icon.className = `window-icon ${makeIconClass(icon, "title")}`;
  }

  /**
   * @param {object} [context]
   * @param {string} [context.subtype]
   * @returns {string|null}
   */
  static defaultName({ subtype }) {
    return this.subtypes[subtype || this.defaultSubtype]?.label ?? null;
  }

  /** @inheritDoc */
  static defineSchema() {
    const schema = Object.assign(super.defineSchema(), {
      img: new fields.FilePathField({ categories: ["IMAGE"] }),
      showImg: new fields.BooleanField({ initial: true }),
    });
    if (!foundry.utils.isEmpty(this.subtypes)) {
      schema.subtype = new fields.StringField({
        blank: !this.defaultSubtype,
        choices: this.defaultSubtype ? this.subtypes : choicesWithNone(this.subtypes),
        initial: this.defaultSubtype,
        required: true,
      });
    }
    return schema;
  }

  /**
   * Subtype choices to offer, leaving out developer subtypes unless in developer mode.
   * @param {string} [current] - A subtype to offer regardless.
   * @returns {Record<string, { label: string }>}
   */
  static subtypeChoices(current) {
    const developer = game.settings.get("teriock", "developerMode");
    const choices = Object.fromEntries(
      Object.entries(this.subtypes).filter(([k, s]) => developer || !s.developer || k === current),
    );
    return this.defaultSubtype ? choices : choicesWithNone(choices);
  }

  /** @inheritDoc */
  get _defaultEmbedType() {
    return "description";
  }

  /** @inheritDoc */
  get _displayInputs() {
    return [
      ...super._displayInputs,
      {
        choices: {
          "": _loc("JOURNAL.Uncategorized"),
          ...Object.fromEntries(
            this.parent.parent?.categories.contents.sort((a, b) => a.sort - b.sort).map(c => [c.id, c.name]) ?? [],
          ),
        },
        path: "category",
      },
      ...(this.schema.fields.subtype
        ? [{ choices: this.constructor.subtypeChoices(this.subtype), path: "system.subtype" }]
        : []),
      {
        choices: Object.fromEntries(
          Array.fromRange(3, 1).map(level => [level, _loc("JOURNALENTRYPAGE.Level", { level })]),
        ),
        path: "title.level",
      },
    ];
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
  getRollData() {
    return {};
  }

  /** @inheritDoc */
  prepareBaseData() {
    super.prepareBaseData();
    this.img ||= this.constructor.subtypes[this.subtype]?.img ?? this.metadata.img;
  }
}
