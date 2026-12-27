import { mergeMetadata, migrateCommand, mixClasses, objectMap } from "../../../../utils/_module.mjs";
import { TakeActivation } from "../../activations/_module.mjs";
import { BaseAutomation } from "../abstract/_module.mjs";
import { TriggerAutomationMixin } from "../mixins/_module.mjs";

const { fields } = foundry.data;

/**
 * @extends {BaseAutomation}
 * @mixes TriggerAutomation
 */
export default class TakeAutomation extends mixClasses(BaseAutomation, TriggerAutomationMixin) {
  /** @inheritDoc */
  static LOCALIZATION_PREFIXES = [...super.LOCALIZATION_PREFIXES, "TERIOCK.AUTOMATION.TYPES.take"];

  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { type: "take" });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      amount: new fields.NumberField({ nullable: true, placeholder: _loc("COMMON.Default") }),
      command: new fields.StringField({
        choices: objectMap(TERIOCK.CONFIG.command, i => i.numeric?.take, { localize: true, filter: c => c.numeric }),
        initial: "damage",
        nullable: false,
        required: true,
      }),
      morganti: new fields.BooleanField(),
      options: new fields.ObjectField(),
      toDebt: new fields.BooleanField(),
    });
  }

  /** @inheritDoc */
  static migrateData(source, options) {
    if (source.command) { source.command = migrateCommand(source.command); }
    return super.migrateData(source, options);
  }

  /** @inheritDoc */
  get _formPaths() {
    const paths = ["command", "amount"];
    if (TERIOCK.CONFIG.command[this.command]?.numeric?.morganti) { paths.push("morganti"); }
    if (TERIOCK.CONFIG.command[this.command]?.numeric?.options?.includes("toDebt")) { paths.push("toDebt"); }
    paths.push("hr", ...this._triggerDisplayPaths);
    return paths;
  }

  /** @inheritDoc */
  get subtitle() {
    return TERIOCK.CONFIG.command[this.command]?.numeric?.take ?? "";
  }

  /** @inheritDoc */
  async _getActivations({ execution } = {}) {
    if (this.command) {
      return [
        new TakeActivation({
          amount: this.amount ?? execution?.rolls.find(r => r._harms?.includes(this.getNearestDocument()))?.total,
          command: this.command,
          morganti: this.morganti,
          options: this.options,
          toDebt: this.toDebt,
        }),
      ];
    }
    return [];
  }
}
