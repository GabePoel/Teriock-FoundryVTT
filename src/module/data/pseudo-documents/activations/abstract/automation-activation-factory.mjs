import { mergeMetadata } from "../../../../utils/_module.mjs";
import BaseActivation from "./base-activation/base-activation.mjs";

/**
 * @param {typeof BaseAutomation} Automation
 * @returns {typeof BaseActivation}
 */
export default function AutomationActivationFactory(Automation) {
  class AutomationActivation extends BaseActivation {
    /** @inheritDoc */
    static metadata = mergeMetadata(super.metadata, {
      pseudos: Automation.metadata.pseudos,
      type: Automation.metadata.type,
    });

    /** @inheritDoc */
    static defineSchema() {
      const automationSchema = Automation.defineSchema();
      delete automationSchema.disabled;
      delete automationSchema.disabledToggles;
      delete automationSchema.display;
      return Object.assign(super.defineSchema(), automationSchema);
    }

    /** @inheritDoc */
    static migrateData(source, options) {
      return super.migrateData(Automation.migrateData(source, options), options);
    }
  }

  return AutomationActivation;
}
