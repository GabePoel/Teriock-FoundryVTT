import { DocumentSelector } from "../../../../applications/dialogs/_module.mjs";
import { dotJoin, getName, mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { fieldField, tradecraftField } from "../../../fields/tools/builders.mjs";
import { ThresholdDataMixin } from "../../../mixins/_module.mjs";
import { CompetenceDisplaySystemMixin, RevealableSystemMixin } from "../../mixins/_module.mjs";
import { CleanedEffectSystem } from "../abstract/_module.mjs";

/**
 * Fluency-specific effect data model.
 *
 * Relevant wiki pages:
 * - [Tradecraft Fluencies](https://wiki.teriock.com/index.php/Core:Tradecraft_Fluencies)
 *
 * @extends {CleanedEffectSystem}
 * @mixes RevealableSystem
 * @mixes CompetenceDisplaySystem
 * @mixes ThresholdData
 */
export default class FluencySystem
  extends mixClasses(CleanedEffectSystem, RevealableSystemMixin, CompetenceDisplaySystemMixin, ThresholdDataMixin)
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.FLUENCY"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    icon: TERIOCK.DISPLAY.icons.manifest.document.fluency,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.fluency,
    importable: true,
    initialCompetence: 2,
    labelPlural: "TYPES.ActiveEffect.fluencies",
    tags: { executable: true },
    type: "fluency",
  });

  /** @inheritDoc */
  static get executionClass() {
    return teriock.executions.child.FluencyExecution;
  }

  /**
   * @param {object} [context]
   * @param {string} [context.tradecraft]
   * @returns {string|null}
   */
  static defaultName({ tradecraft }) {
    return tradecraft ? _loc("TERIOCK.FLUENCY.Named", { tradecraft }) : null;
  }

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      field: fieldField({ info: "core:tradecrafts", required: true }),
      tradecraft: tradecraftField({ info: "core:tradecrafts", required: true }),
    });
  }

  /** @inheritDoc */
  static async importDocument(createOptions = {}) {
    const selected = await DocumentSelector.selectFromConfig({
      globalIdentifiers: Object.keys(TERIOCK.CONFIG.tradecraft.tradecrafts).map(t => `tradecraft:${t}`),
    }, {
      openable: true,
      resolve: true,
      title: _loc("TERIOCK.SELECT.Named", { name: _loc("TERIOCK.TRADECRAFT.Tradecraft") }),
    });
    const tc = selected?.[0];
    if (!tc) { return null; }
    return {
      img: tc.img,
      name: ActiveEffect.implementation.defaultName({
        pack: createOptions.pack,
        parent: createOptions.parent,
        tradecraft: tc.name,
        type: "fluency",
      }),
      system: { field: tc.system.field, tradecraft: tc.system.slug },
      type: "fluency",
    };
  }

  /** @inheritDoc */
  get _displayInputs() {
    const tradecrafts = Object.entries(TERIOCK.CONFIG.tradecraft.tradecrafts).filter(([, c]) =>
      c.field === this._source.field
    );
    return [...super._displayInputs, "system.field", {
      choices: Object.fromEntries(tradecrafts),
      path: "system.tradecraft",
    }];
  }

  /** @inheritDoc */
  get embedParts() {
    const parts = super.embedParts;
    parts.subtitle = TERIOCK.CONFIG.tradecraft.tradecrafts[this.tradecraft]?.label;
    parts.text = dotJoin([TERIOCK.CONFIG.tradecraft.fields[this.field].label, parts.text]);
    return parts;
  }

  /** @inheritDoc */
  get isPassive() {
    return false;
  }

  /** @inheritDoc */
  async _preCreate(data, options, user) {
    // Fluencies should always be fluent.
    const competence = this._source.competence.raw;

    const yes = await super._preCreate(data, options, user);
    if (yes === false) { return false; }

    this.parent.updateSource({ "system.competence.raw": competence });

    if (!foundry.utils.hasProperty(data, "img")) {
      this.parent.updateSource({ img: TERIOCK.DISPLAY.thumbnails.manifest.tradecraft.artist });
    }
  }

  /** @inheritDoc */
  async _preUpdate(changes, options, user) {
    const yes = await super._preUpdate(changes, options, user);
    if (yes === false) { return false; }

    const field = foundry.utils.getProperty(changes, "system.field");
    const tradecrafts = TERIOCK.CONFIG.tradecraft.tradecrafts;
    const tc = foundry.utils.getProperty(changes, "system.tradecraft") ?? this._source.tradecraft;
    if (field && tradecrafts[tc]?.field !== field) {
      foundry.utils.setProperty(
        changes,
        "system.tradecraft",
        Object.keys(tradecrafts).find(k => tradecrafts[k].field === field),
      );
    }

    if (
      Object.values(TERIOCK.DISPLAY.thumbnails.manifest.tradecraft).includes(this.parent.img)
      && !foundry.utils.hasProperty(changes, "img")
    ) {
      let tradecraft = this.tradecraft;
      if (foundry.utils.hasProperty(changes, "system.tradecraft")) {
        tradecraft = foundry.utils.getProperty(changes, "system.tradecraft");
      }
      foundry.utils.setProperty(changes, "img", TERIOCK.CONFIG.tradecraft.tradecrafts[tradecraft]?.img);
    }
  }

  /** @inheritDoc */
  getLocalRollData() {
    return Object.assign(super.getLocalRollData(), {
      [`field.${this.field}`]: 1,
      [`tradecraft.${this.tradecraft}`]: 1,
    });
  }

  /** @inheritDoc */
  async getPanelParts() {
    return {
      ...(await super.getPanelParts()),
      chips: this._withKindChip([{
        icon: TERIOCK.CONFIG.tradecraft.fields[this.field].icon,
        label: _loc("TERIOCK.FLUENCY.FIELDS.field.label"),
        wrappers: [TERIOCK.CONFIG.tradecraft.fields[this.field].label],
      }, {
        icon: TERIOCK.CONFIG.tradecraft.tradecrafts[this.tradecraft].icon,
        label: _loc("TERIOCK.TRADECRAFT.Tradecraft"),
        wrappers: [getName(`tradecraft:${this.tradecraft}`)],
      }]),
    };
  }

  /** @inheritDoc */
  prepareBaseData() {
    super.prepareBaseData();
    // Enforce matching tradecraft/field
    this.field = TERIOCK.CONFIG.tradecraft.tradecrafts[this._source.tradecraft]?.field ?? this._source.field;
  }

  /** @inheritDoc */
  prepareDescriptionData() {
    super.prepareDescriptionData();
    this.appendToDescription(
      "tradecraft",
      `<p>@Embed[tradecraft:${this.tradecraft} description inline]</p>`,
      TERIOCK.CONFIG.tradecraft.tradecrafts[this.tradecraft]?.label,
    );
  }
}
