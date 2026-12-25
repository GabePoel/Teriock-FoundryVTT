import { mergeMetadata } from "../../../utils/_module.mjs";
import { ApplicableEffectSystem } from "./abstract/_module.mjs";

/**
 * Insanity-specific effect data model.
 * @extends {ApplicableEffectSystem}
 */
export default class InsanitySystem extends ApplicableEffectSystem {
  /** @inheritDoc */
  static metadata = mergeMetadata(super.metadata, {
    childTypes: ["ability", "fluency"],
    icon: TERIOCK.DISPLAY.icons.manifest.document.insanity,
    img: TERIOCK.DISPLAY.thumbnails.manifest.document.insanity,
    initialKind: "negative",
    labelPlural: "TYPES.ActiveEffect.insanities",
    type: "insanity",
  });

  /** @inheritDoc */
  async _preCreate(data, options, user) {
    const yes = await super._preCreate(data, options, user);
    if (yes === false) { return false; }

    this.parent.updateSource(
      foundry.utils.mergeObject({
        system: { effectTypes: ["insanity"], insanityLevel: TERIOCK.CONST.METAPHYSICS_LEVELS.MINOR },
      }, data),
    );
  }
}
