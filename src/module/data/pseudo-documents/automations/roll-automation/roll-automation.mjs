import { mergeMetadata, migrateCommand, mixClasses, objectMap } from "../../../../utils/_module.mjs";
import FormulaField from "../../../fields/formula-field/formula-field.mjs";
import { RollActivation } from "../../activations/_module.mjs";
import { BaseAutomation } from "../abstract/_module.mjs";
import { TriggerAutomationMixin } from "../mixins/_module.mjs";

const { fields } = foundry.data;

/**
 * @extends {BaseAutomation}
 * @mixes TriggerAutomation
 */
export default class RollAutomation extends mixClasses(BaseAutomation, TriggerAutomationMixin) {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.AUTOMATION.TYPES.roll"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { type: "roll" });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      command: new fields.StringField({
        blank: true,
        choices: objectMap(TERIOCK.CONFIG.command, i => i.numeric?.deal, {
          localize: true,
          none: true,
          filter: c => c.numeric,
        }),
        initial: null,
        nullable: true,
      }),
      formula: new FormulaField({ deterministic: false, nullable: true, placeholder: _loc("COMMON.None") }),
    });
  }

  /** @inheritDoc */
  static migrateData(source, options) {
    if (source.command) { source.command = migrateCommand(source.command); }
    return super.migrateData(source, options);
  }

  /** @inheritDoc */
  get _formPaths() {
    return ["command", "formula", "hr", ...this._triggerDisplayPaths];
  }

  /** @inheritDoc */
  get subtitle() {
    return TERIOCK.CONFIG.command[this.command]?.numeric?.deal ?? "";
  }

  /** @inheritDoc */
  async _getActivations(options = {}) {
    const formula = options?.execution?._resolveString(this.formula) ?? this.formula;
    if (formula) {
      return [new RollActivation({ command: this.command, formula })];
    }
    return [];
  }
}
