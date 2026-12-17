import { BaseDataModel } from "../../data/abstract/_module.mjs";
import { FormulaField } from "../../data/fields/_module.mjs";
import { BaseRoll } from "../../dice/rolls/_module.mjs";
import { makeIconClass, objectMap } from "../../utils/_module.mjs";
import { ResolvableDialog } from "../api/_module.mjs";
import { TeriockTextEditor } from "../ux/_module.mjs";

const { fields } = foundry.data;

/**
 * @import { ApplicationConfiguration } from "@client/applications/_types.mjs";
 * @import { HandlebarsTemplatePart } from "@client/applications/api/handlebars-application.mjs";
 */

class CostPayerOptions extends BaseDataModel {
  /** @inheritDoc */
  static defineSchema() {
    return {
      heightened: new fields.NumberField({
        initial: 0,
        integer: true,
        label: _loc("TERIOCK.SYSTEMS.Ability.DIALOG.VariableCosts.heightened"),
        min: 0,
      }),
      primary: new fields.SchemaField(
        Object.fromEntries(
          Object.entries(TERIOCK.CONFIG.stat).map((
            [k, v],
          ) => [k, new FormulaField({ initial: "", label: v.label, placeholder: "0" })]),
        ),
      ),
      tweaks: new fields.SchemaField(
        Object.fromEntries(
          Object.entries(TERIOCK.CONFIG.cost.tweaks).map((
            [k, v],
          ) => [k, new fields.NumberField({ integer: true, label: v.label, min: 0, placeholder: "0" })]),
        ),
      ),
    };
  }
}

CostPayerOptions.preLocalize();

export default class CostPayer extends ResolvableDialog {
  /** @type {Partial<ApplicationConfiguration & Teriock.Application._ApplicationConfiguration>} */
  static DEFAULT_OPTIONS = {
    actions: { ok: this._onConfirm },
    classes: ["dynamic-select", "dialog"],
    form: { closeOnSubmit: false, submitOnChange: false },
    position: { width: 450 },
    tag: "form",
    window: {
      contentClasses: ["standard-form"],
      icon: makeIconClass(TERIOCK.DISPLAY.icons.manifest.ability.cost, "title"),
    },
  };

  /** @type {Record<string, HandlebarsTemplatePart>} */
  static PARTS = {
    options: { scrollable: [""], template: "teriock/dialogs/cost-payer" },
    footer: { template: "templates/generic/form-footer.hbs" },
  };

  /**
   * Confirm cost payment and resolve the dialog with numerical costs.
   * @param {PointerEvent} event
   * @returns {Promise<void>}
   * @this {CostPayer}
   */
  static async _onConfirm(event) {
    event?.preventDefault();
    this._finish(await this.#resolveCosts());
    await this.close();
  }

  /**
   * Open and use the cost payer.
   * @param {AbilityExecution} execution
   * @param {Partial<ApplicationConfiguration> & { autoPay?: boolean }} [options]
   * @returns {Promise<{ costs: Record<string, number>, heightened: number, sources: Record<string, (TeriockActiveEffect|TeriockItem)[]> }|false>}
   */
  static async prompt(execution, options = {}) {
    const { autoPay, ...appOptions } = options;
    const payer = new this({ ...appOptions, execution });
    if (!payer.#requiresInteraction() && (autoPay || !payer.#costs.size)) { return payer.#resolveCosts(); }
    return super.prompt({ ...appOptions, execution });
  }

  /**
   * @param {Partial<ApplicationConfiguration> & { execution: AbilityExecution}} options
   */
  constructor(options) {
    super(options);
    this._registerModelFields(CostPayerOptions, "costOptions");
    if (!options.execution) { console.error("Cost payer must have an ability execution."); }
    this.#execution = options.execution;
    Object.assign(this.state.costOptions.primary, options.execution.costs);
    this.#automations = this.#execution.automations.getTypeSync("cost", { active: true });
    Object.assign(this.state.costOptions.tweaks, this.#ability.system.costs.tweaks);
    this.state.sources = {};
    this.#costs = new Set(
      Object.entries(this.#ability.system.costs.primary).filter(([k, v]) =>
        FormulaField.exists(v.formula) || this.#ability.system.hasSection(`cost${k.capitalize()}`)
      ).map(([k, _v]) => k),
    );
    if (this.#execution.canHeighten) { this.#costs.add("mp"); }
    for (const k of this.#automations.flatMap(a => a.stats)) { this.#costs.add(k); }
    const actor = this.#execution.actor;
    const consumptions = actor?.system.automations.getTypeSync("consumption", { active: true }) ?? [];
    for (const k of this.#costs) {
      if (FormulaField.exists(this.#ability.system.costs.primary[k].formula)) {
        this.state.costOptions.primary[k] = this.#ability.system.costs.primary[k].formula;
      }
      this.#sources[k] = actor?.previewed.filter(d =>
        consumptions.some(a => a.getNearestDocument() === d && a.canPay(this.#ability, k))
      ) ?? [];
    }
    const rollData = this.#execution.getRollData();
    for (const a of this.#automations) {
      for (const k of a.stats) {
        this.state.costOptions.primary[k] = a.modifyCost(k, this.state.costOptions.primary[k]);
      }
      for (const k of Object.keys(TERIOCK.CONFIG.cost.tweaks)) {
        this.state.costOptions.tweaks[k] = a.modifyTweak(k, Number(this.state.costOptions.tweaks[k]) || 0, rollData);
      }
    }
  }

  /** @type {CostAutomation[]} */
  #automations = [];

  /** @type {Set<string>} */
  #costs = new Set();

  /** @type {AbilityExecution} */
  #execution;

  /** @type {Record<string, string>} */
  #hints = {};

  /** @type {boolean} */
  #hintsPrepared = false;

  /** @type {Record<string, (TeriockActiveEffect|TeriockItem)[]>} */
  #sources = {};

  /**
   * The ability this is paying costs for.
   * @returns {TeriockActiveEffect<"ability">}
   */
  get #ability() {
    return this.#execution.source;
  }

  /**
   * Tweaks whose corresponding primary cost is included on this ability.
   * @returns {string[]}
   */
  #includedTweaks() {
    return Object.entries(TERIOCK.CONFIG.cost.tweaks).filter(([_k, v]) => this.#costs.has(v.primary)).map(([k, _v]) =>
      k
    );
  }

  /**
   * Enrich cost description and heightening hints once so they can render directly in the template.
   * @returns {Promise<void>}
   */
  async #prepareHints() {
    if (this.#hintsPrepared) { return; }
    this.#hintsPrepared = true;
    const description = this.#ability._source.description;
    const keys = { heightened: "heightened", ...objectMap(TERIOCK.CONFIG.stat, (_v, k) => `cost${k.capitalize()}`) };
    for (const [k, section] of Object.entries(keys)) {
      const text = TeriockTextEditor.getSection(description, section);
      if (text) { this.#hints[k] = await TeriockTextEditor.enrichHTML(text, { relativeTo: this.#ability }); }
    }
  }

  /**
   * Whether user input is required before costs can be resolved.
   * @returns {boolean}
   */
  #requiresInteraction() {
    if (this.#execution.canHeighten) { return true; }
    return Object.entries(this.#ability.system.costs.primary).some(([k, v]) =>
      this.#ability.system.hasSection(`cost${k.capitalize()}`) && !FormulaField.exists(v.formula)
      && !this.#execution.options[`no${k.capitalize()}`]
    );
  }

  /**
   * Evaluate primary formulas, apply heightening and tweaks, and return numerical costs.
   * @returns {Promise<{ costs: Record<Teriock.Keys.PrimaryCost, number>, heightened: number, sources: Record<Teriock.Keys.PrimaryCost, (TeriockActiveEffect|TeriockItem)[]> }>}
   */
  async #resolveCosts() {
    const heightened = Number(this.state.costOptions.heightened) || 0;
    const rollData = Object.assign(this.#execution.getRollData(), { h: heightened });
    /** @type {Record<string, number>} */
    const costs = Object.fromEntries(Object.keys(TERIOCK.CONFIG.stat).map(k => [k, 0]));
    const sources = {};
    for (const k of this.#costs) {
      costs[k] = await BaseRoll.getValue(this.state.costOptions.primary[k] || "0", rollData) || 0;
      sources[k] = this.#sources[k].filter((_d, i) => this.state.sources[k]?.[i]);
    }
    costs.mp += heightened;
    for (const k of this.#includedTweaks()) {
      const { multiplier, primary } = TERIOCK.CONFIG.cost.tweaks[k];
      costs[primary] += multiplier * (Number(this.state.costOptions.tweaks[k]) || 0);
    }
    return { costs, heightened, sources };
  }

  /** @inheritDoc */
  get _fallbackFinishValue() {
    return false;
  }

  /** @inheritDoc */
  get title() {
    return _loc("TERIOCK.DIALOGS.CostPayer.TITLE", { name: this.#ability.fullName });
  }

  /** @inheritDoc */
  _onChangeForm(formConfig, event) {
    super._onChangeForm(formConfig, event);
    if (!event.target.name?.startsWith("state.sources")) { this.render(); }
  }

  /** @inheritDoc */
  async _onFirstRender(context, options) {
    await super._onFirstRender(context, options);
    this.element.querySelector(".form-footer button")?.focus();
  }

  /** @inheritDoc */
  async _preparePartContext(partId, context, options) {
    context = await super._preparePartContext(partId, context, options);
    if (partId === "options") {
      await this.#prepareHints();
      const fields = this.models.costOptions.schema.fields;
      if (this.#execution.canHeighten) {
        context.heightened = {
          field: fields.heightened,
          hint: this.#hints.heightened,
          max: this.#execution.actor?.system.scaling.p,
          name: "state.costOptions.heightened",
          value: this.state.costOptions.heightened,
        };
      }
      context.primaryCosts = Array.from(this.#costs).map(k => {
        const field = fields.primary.fields[k];
        return {
          field,
          hint: this.#hints[k],
          integer: k !== "gp",
          key: k,
          name: `state.costOptions.primary.${k}`,
          placeholder: "0",
          sources: Object.fromEntries(
            this.#sources[k].map((
              d,
              i,
            ) => [`state.sources.${k}.${i}`, {
              checked: this.state.sources[k]?.[i],
              img: d.img,
              name: d.name,
              subtitle: d.system.remainingString,
              text: d.master !== this.#execution.actor && d.master?.name,
              uuid: d.uuid,
            }]),
          ),
          sourcesHint: _loc("TERIOCK.DIALOGS.CostPayer.sources", {
            key: TERIOCK.CONFIG.stat[k].label.toLocaleLowerCase(game.i18n.lang),
          }),
          value: this.state.costOptions.primary[k],
        };
      });
      context.tweakFields = this.#includedTweaks().map(k => ({
        field: fields.tweaks.fields[k],
        key: k,
        min: 0,
        name: `state.costOptions.tweaks.${k}`,
        value: this.state.costOptions.tweaks[k] || undefined,
      }));
    }
    return context;
  }
}
