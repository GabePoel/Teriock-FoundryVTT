import BaseDetectionMode from "./base-detection-mode.mjs";

const { OutlineOverlayFilter } = foundry.canvas.rendering.filters;
const { fields } = foundry.data;

/**
 * @import { CanvasVisibilityTestConfiguration } from "@client/_types.mjs";
 * @import { PointVisionSource } from "@client/canvas/sources/_module.mjs";
 * @import { TokenDetectionMode } from "@common/documents/_types.mjs";
 */

/**
 * Reveals illusions or transformations on tokens that are already visible. Never detects tokens on its own.
 *
 * Relevant wiki pages:
 * - [True Sight](https://wiki.teriock.com/index.php/Ability:True_Sight)
 *
 * @property {"illusionLevel"|"transformationLevel"} level - The metaphysics level this reveals, capped by the viewer's
 *   matching detection level.
 * @property {Color} outlineColor - The outline color of revealed tokens.
 */
export default class MetaphysicsDetectionMode extends BaseDetectionMode {
  /** @inheritDoc */
  static BLOCKING_STATUSES = { sight: { src: ["blind"], tgt: [] } };

  /** @inheritDoc */
  static defineSchema() {
    return Object.assign(super.defineSchema(), {
      level: new fields.StringField({ choices: ["illusionLevel", "transformationLevel"], required: true }),
      outlineColor: new fields.ColorField({ initial: "#ffffff", nullable: false }),
    });
  }

  /** @type {PIXI.Filter} */
  #revealFilter;

  /**
   * The filter rendered on revealed tokens.
   * @returns {PIXI.Filter}
   */
  get revealFilter() {
    return (this.#revealFilter ??= OutlineOverlayFilter.create({
      knockout: true,
      outlineColor: [...this.outlineColor.rgb, 1],
    }));
  }

  /** @inheritDoc */
  _canDetect(visionSource, target) {
    const cap = visionSource.object.actor?.system.detection[this.level] ?? TERIOCK.CONST.METAPHYSICS_LEVELS.NONE;
    const effects = target?.actor?.appliedEffects ?? [];
    if (
      !effects.some(e =>
        e.system.isPassive && e.system[this.level] > TERIOCK.CONST.METAPHYSICS_LEVELS.NONE
        && e.system[this.level] <= cap
      )
    ) {
      return false;
    }
    return super._canDetect(visionSource, target);
  }

  /**
   * Test whether a vision source reveals this mode's metaphysics on a target.
   * @param {PointVisionSource} visionSource
   * @param {TokenDetectionMode} mode
   * @param {CanvasVisibilityTestConfiguration} config
   * @returns {boolean}
   */
  testReveal(visionSource, mode, config) {
    return super.testVisibility(visionSource, mode, config);
  }

  /** @inheritDoc */
  testVisibility() {
    return false;
  }
}
