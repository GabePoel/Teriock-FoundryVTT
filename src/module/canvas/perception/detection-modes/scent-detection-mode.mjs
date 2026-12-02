import BaseDetectionMode from "./base-detection-mode.mjs";

const { OutlineOverlayFilter } = foundry.canvas.rendering.filters;
const { Color } = foundry.utils;

/**
 * Relevant wiki pages:
 * - [Scent Seeing](https://wiki.teriock.com/index.php/Ability:Scent_Seeing)
 */
export default class ScentDetectionMode extends BaseDetectionMode {
  /** @inheritDoc */
  static getDetectionFilter() {
    return (this._detectionFilter ??= OutlineOverlayFilter.create({
      knockout: true,
      outlineColor: [...Color.from(TERIOCK.DISPLAY.colors.perception.smell).rgb, 1],
      wave: true,
    }));
  }

  /** @inheritDoc */
  get isScent() {
    return true;
  }
}
