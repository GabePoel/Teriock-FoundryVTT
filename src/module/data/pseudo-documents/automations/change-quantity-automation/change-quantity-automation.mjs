import { BaseRoll } from "../../../../dice/rolls/_module.mjs";
import { fromIdentifierLocal, mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { FormulaField, IdentifierField } from "../../../fields/_module.mjs";
import { rollableFormulaField } from "../../../fields/tools/builders.mjs";
import { ChangeQuantityActivation } from "../../activations/_module.mjs";
import { BaseAutomation } from "../abstract/_module.mjs";
import { TriggerAutomationMixin } from "../mixins/_module.mjs";

const { fields } = foundry.data;

/**
 * @extends {BaseAutomation}
 * @mixes TriggerAutomation
 */
export default class ChangeQuantityAutomation extends mixClasses(BaseAutomation, TriggerAutomationMixin) {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.AUTOMATIONS.ChangeQuantity"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { requires: { consumable: true }, type: "changeQuantity" });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      formula: rollableFormulaField(),
      identifier: new IdentifierField(),
      targetParent: new fields.BooleanField({ initial: true }),
    });
  }

  /**
   * Find the best consumable document.
   * @param {Partial<Teriock.Automations.GetActivationsOptions> & Partial<Teriock.System.TriggerScope>} [options]
   * @returns {Promise<TeriockActiveEffect|TeriockItem|null>}
   */
  async #findConsumable(options = {}) {
    let doc = this.getNearestDocument();
    if (this.targetParent) { return doc?.system?.consumption?.enabled ? doc : null; }
    if (!this.identifier) { return null; }
    let consumable;
    while (doc && !consumable) {
      const candidate = await fromIdentifierLocal(this.identifier, doc);
      if (candidate?.system?.consumption?.enabled) { consumable = candidate; }
      if (typeof doc.getMaster === "function") { doc = await doc.getMaster(); }
      else { doc = null; }
    }
    if (!consumable) {
      const actor = options?.actor ?? options?.execution?.actor ?? this.getNearestDocument()?.actor;
      if (!actor) { return null; }
      consumable = await fromIdentifierLocal(this.identifier, actor);
    }
    return consumable?.system?.consumption?.enabled ? consumable : null;
  }

  /**
   * Formula resolved by the execution if there is one.
   * @param {Teriock.Automations.GetActivationsOptions} [options]
   * @returns {Teriock.System.FormulaString}
   */
  #formula(options = {}) {
    return options?.execution?._resolveString(this.formula) ?? this.formula;
  }

  /** @inheritDoc */
  get _formPaths() {
    const paths = ["targetParent"];
    if (!this.targetParent) { paths.push("identifier"); }
    paths.push(...["formula", ...super._formPaths]);
    return paths;
  }

  /** @inheritDoc */
  get documentAllowsTrigger() {
    return this.targetParent || super.documentAllowsTrigger;
  }

  /** @inheritDoc */
  get formTips() {
    const tips = super.formTips;
    if (this.targetParent && !this.getNearestDocument()?.system?.consumption?.enabled) {
      tips.unshift({ level: "error", text: "TERIOCK.AUTOMATIONS.ChangeQuantity.NOTIFICATIONS.parentNotConsumable" });
    }
    return tips;
  }

  /** @inheritDoc */
  get isPassive() {
    return this.targetParent || super.isPassive;
  }

  /** @inheritDoc */
  get subtitle() {
    return game.teriock.identifiers.getName(this.identifier, { forced: true });
  }

  /** @inheritDoc */
  async _getActivations(options = {}) {
    const rollData = Object.assign(this.getRollData(), options?.rollData ?? {});
    const formula = BaseRoll.replaceFormulaData(this.#formula(options), rollData);
    if (!FormulaField.exists(formula)) { return []; }
    const consumable = await this.#findConsumable(options);
    if (!consumable) { return []; }
    if (consumable.system.quantity.value <= 0 && BaseRoll.maxValue(formula, rollData) <= 0) { return []; }
    if (
      consumable.system.quantity.value >= consumable.system.quantity.max && BaseRoll.minValue(formula, rollData) >= 0
    ) {
      return [];
    }
    return [
      new ChangeQuantityActivation({
        consumable: consumable.uuid,
        formula,
        messageMode: options?.execution?._messageMode ?? null,
        triggerLabel: this.constructor._getTriggerChoices(true)[options?.trigger]?.label ?? "",
      }),
    ];
  }

  /** @inheritDoc */
  _makeFormGroup(path, groupConfig = {}, inputConfig = {}, config = {}) {
    if (path === "identifier") {
      inputConfig.suggestions = this.actor?.previewed.getNames({ filter: d => d.system?.consumption?.enabled });
    }
    return super._makeFormGroup(path, groupConfig, inputConfig, config);
  }
}
