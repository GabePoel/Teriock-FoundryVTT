import { TeriockTextEditor } from "../../../../applications/ux/_module.mjs";
import { mergeMetadata } from "../../../../utils/_module.mjs";
import { BaseAutomation } from "../abstract/_module.mjs";

const { fields, LightData } = foundry.data;

/**
 * Modified light data that allows for blank type and color values so live updating works.
 * @inheritDoc
 */
class AutomationLightData extends LightData {
  /** @inheritDoc */
  static defineSchema() {
    const schema = super.defineSchema();
    schema.animation.fields.type.blank = true;
    schema.color.blank = true;
    return schema;
  }
}

export default class LightAutomation extends BaseAutomation {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, { tags: { changes: true, passive: true }, type: "light" });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), { light: new fields.EmbeddedDataField(AutomationLightData) });
  }

  /** @returns {Teriock.Changes.ChangeData[]} */
  getChanges() {
    return this.actor?.system.settings.getSetting("autoLighting")
      ? [{
        key: "light",
        phase: TERIOCK.CONFIG.change.defaultPhase,
        priority: Math.max(this.light.dim ?? 0, this.light.bright ?? 0),
        target: "token",
        type: "override",
        value: this.light,
      }]
      : [];
  }

  /** @inheritDoc */
  async getEditor(config = {}) {
    const html = await TeriockTextEditor.renderTemplate("templates/scene/token/light.hbs", {
      colorationTechniques: foundry.canvas.rendering.shaders.AdaptiveLightingShader.SHADER_TECHNIQUES,
      gridUnits: _loc("MEASUREMENT.GridUnits"),
      lightAnimations: this.light.negative ? CONFIG.Canvas.darknessAnimations : CONFIG.Canvas.lightAnimations,
      lightFields: this.getFieldForProperty("light").fields,
      rootId: [config.rootId, this.localPath].filterJoin("-"),
      source: this._source,
    });
    const element = foundry.utils.parseHTML(html);
    element.className = "standard-form";
    element.querySelectorAll("[name]").forEach((el) => {
      el.setAttribute("name", el.getAttribute("name").replace("system.automations.element.light", this.localPath));
    });
    return element;
  }
}
