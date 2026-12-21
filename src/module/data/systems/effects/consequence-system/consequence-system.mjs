import { mergeMetadata, mixClasses } from "../../../../utils/_module.mjs";
import { associationsField } from "../../../fields/tools/builders.mjs";
import { MorphSystemMixin } from "../../mixins/_module.mjs";
import { ExecutedEffectSystem } from "../abstract/_module.mjs";

/**
 * Effect-specific effect data model.
 * @extends {ExecutedEffectSystem}
 * @mixes MorphSystem
 */
export default class ConsequenceSystem extends mixClasses(ExecutedEffectSystem, MorphSystemMixin) {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    childTypes: [
      "ability",
      "backstory",
      "blessing",
      "body",
      "curse",
      "equipment",
      "familiar",
      "fluency",
      "pact",
      "power",
      "rank",
      "resource",
      "scar",
      "sorcery",
      "species",
    ],
    icon: TERIOCK.DISPLAY.icons.manifest.document.consequence,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.consequence,
    initialKind: "neutral",
    labelPlural: "TYPES.ActiveEffect.consequences",
    type: "consequence",
  });

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), { associations: associationsField() });
  }

  /** @inheritDoc */
  async getPanelParts() {
    const parts = await super.getPanelParts();
    parts.associations.push(...this.associations);
    return parts;
  }
}
