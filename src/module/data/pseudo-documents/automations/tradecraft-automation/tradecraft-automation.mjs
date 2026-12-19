import { DocumentSelector } from "../../../../applications/dialogs/_module.mjs";
import { listFormat } from "../../../../helpers/localization.mjs";
import { mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { tradecraftsField } from "../../../fields/tools/builders.mjs";
import commandActivations from "../../activations/command-activations.mjs";
import { OverrideCompetencePseudoDocumentMixin } from "../../mixins/_module.mjs";
import { ThresholdAutomation } from "../abstract/_module.mjs";
import { TriggerAutomationMixin } from "../mixins/_module.mjs";

const { fields } = foundry.data;

/**
 * @extends {ThresholdAutomation}
 * @mixes TriggerAutomation
 * @mixes OverrideCompetenceWidget
 */
export default class TradecraftAutomation
  extends mixClasses(ThresholdAutomation, TriggerAutomationMixin, OverrideCompetencePseudoDocumentMixin)
{
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.AUTOMATIONS.Tradecraft"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { tags: { interactInExecution: true }, type: "tradecraft" });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      all: new fields.BooleanField({ initial: false }),
      automatic: new fields.BooleanField({ initial: true }),
      multi: new fields.BooleanField(),
      tradecrafts: tradecraftsField(),
    });
  }

  /** @type {Teriock.Keys.Tradecraft[]|null} */
  #chosen = null;

  /** @inheritDoc */
  get _formPaths() {
    return [
      "tradecrafts",
      "hr",
      ...this._selectionPaths,
      "hr",
      ...this._triggerDisplayPaths,
      "hr",
      "circumstance",
      "threshold",
      ...this._competencePaths,
    ];
  }

  /**
   * Paths relating to how tradecrafts get selected.
   * @returns {string[]}
   */
  get _selectionPaths() {
    const paths = ["multi"];
    if (this.multi) { paths.push("all"); }
    if (!this.multi || !this.all) { paths.push("automatic"); }
    return paths;
  }

  /** @inheritDoc */
  get makesOneActivation() {
    return false;
  }

  /** @inheritDoc */
  get subtitle() {
    return listFormat(Array.from(this.tradecrafts, t => TERIOCK.CONFIG.tradecraft.tradecrafts[t]?.label ?? t));
  }

  /**
   * Select one or more configured tradecrafts.
   * @returns {Promise<Teriock.Keys.Tradecraft[]|false>}
   */
  async _choose() {
    const choices = Array.from(this.tradecrafts).filter(Boolean);
    const documents = await DocumentSelector.selectFromConfig({
      auto: this.automatic,
      globalIdentifiers: choices.map(c => `tradecraft:${c}`),
      multi: this.multi,
    }, {
      nullable: !this.multi,
      title: _loc("TERIOCK.DIALOGS.Select.Name.title", { name: _loc("TERIOCK.COMMON.Tradecraft") }),
    });
    if (documents === false) { return false; }
    return (documents ?? []).map(d => d.system.slug);
  }

  /** @inheritDoc */
  async _getActivations(options = {}) {
    const selected = this.#chosen ?? Array.from(this.tradecrafts).filter(Boolean);
    if (!selected.length) { return []; }
    const rollData = options.rollData ?? options.execution?.getRollData?.() ?? {};
    const threshold = await this.getThreshold(rollData);
    return selected.map(tradecraft =>
      new commandActivations.tradecraft({
        display: this.getDisplayData(threshold),
        options: { circumstance: this.circumstance, competence: this.getCompetence(options), threshold, tradecraft },
      })
    );
  }

  /** @inheritDoc */
  async cleanupExecution() {
    this.#chosen = null;
  }

  /** @inheritDoc */
  async interactOnExecutionInput() {
    const chosen = this.interactInExecution ? await this._choose() : null;
    if (chosen === false) { return false; }
    this.#chosen = chosen;
  }
}
